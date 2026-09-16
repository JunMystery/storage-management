package service

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"image"
	_ "image/gif"
	"image/jpeg"
	_ "image/png"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

const (
	MaxPhotoSizeBytes = 10 << 20 // 10MB upload ceiling
	MaxPhotoDimension = 800      // 800x800 px 1:1 standard
	PhotoBaseDir      = "data/uploads/photos"
)

type PhotoService struct {
	assetRepo domain.AssetRepository
	itemRepo  domain.ItemRepository
}

func NewPhotoService(assetRepo domain.AssetRepository, itemRepo domain.ItemRepository) *PhotoService {
	return &PhotoService{
		assetRepo: assetRepo,
		itemRepo:  itemRepo,
	}
}

// cropAndResizeSquare performs 1:1 center-crop and resizes down to max targetSize if needed
func cropAndResizeSquare(img image.Image, targetSize int) image.Image {
	bounds := img.Bounds()
	w, h := bounds.Dx(), bounds.Dy()
	size := w
	if h < size {
		size = h
	}
	x0 := bounds.Min.X + (w-size)/2
	y0 := bounds.Min.Y + (h-size)/2

	finalSize := size
	if finalSize > targetSize {
		finalSize = targetSize
	}

	dst := image.NewRGBA(image.Rect(0, 0, finalSize, finalSize))
	for y := 0; y < finalSize; y++ {
		srcY := y0 + (y*size)/finalSize
		for x := 0; x < finalSize; x++ {
			srcX := x0 + (x*size)/finalSize
			dst.Set(x, y, img.At(srcX, srcY))
		}
	}
	return dst
}

// SaveAssetPhoto processes and saves a photo for an asset, unlinking any prior photo
func (s *PhotoService) SaveAssetPhoto(ctx context.Context, assetID string, r io.Reader) (string, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return "", err
	}

	photoURL, diskPath, err := s.processAndStore(r, "assets", asset.ID)
	if err != nil {
		return "", err
	}

	// Clean up old file if exists
	if asset.ImageURL != nil && *asset.ImageURL != "" {
		s.removeOldFile(*asset.ImageURL)
	}

	if err := s.assetRepo.UpdatePhoto(ctx, asset.ID, &photoURL); err != nil {
		_ = os.Remove(diskPath)
		return "", err
	}
	return photoURL, nil
}

// DeleteAssetPhoto removes photo for an asset and unlinks file
func (s *PhotoService) DeleteAssetPhoto(ctx context.Context, assetID string) error {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil {
		return err
	}
	if asset.ImageURL != nil && *asset.ImageURL != "" {
		s.removeOldFile(*asset.ImageURL)
		return s.assetRepo.UpdatePhoto(ctx, asset.ID, nil)
	}
	return nil
}

// SaveItemPhoto processes and saves a photo for an item, unlinking any prior photo
func (s *PhotoService) SaveItemPhoto(ctx context.Context, itemID string, r io.Reader) (string, error) {
	item, err := s.itemRepo.GetByID(ctx, itemID)
	if err != nil {
		return "", err
	}

	photoURL, diskPath, err := s.processAndStore(r, "items", item.ID)
	if err != nil {
		return "", err
	}

	if item.ImageURL != nil && *item.ImageURL != "" {
		s.removeOldFile(*item.ImageURL)
	}

	if err := s.itemRepo.UpdatePhoto(ctx, item.ID, &photoURL); err != nil {
		_ = os.Remove(diskPath)
		return "", err
	}
	return photoURL, nil
}

// DeleteItemPhoto removes photo for an item and unlinks file
func (s *PhotoService) DeleteItemPhoto(ctx context.Context, itemID string) error {
	item, err := s.itemRepo.GetByID(ctx, itemID)
	if err != nil {
		return err
	}
	if item.ImageURL != nil && *item.ImageURL != "" {
		s.removeOldFile(*item.ImageURL)
		return s.itemRepo.UpdatePhoto(ctx, item.ID, nil)
	}
	return nil
}

func (s *PhotoService) processAndStore(r io.Reader, entityType, entityID string) (string, string, error) {
	raw, err := io.ReadAll(io.LimitReader(r, MaxPhotoSizeBytes))
	if err != nil {
		return "", "", fmt.Errorf("failed to read image stream: %w", err)
	}
	if len(raw) < 12 {
		return "", "", errors.New("file too small or invalid image data")
	}

	contentType := http.DetectContentType(raw)
	targetDir := filepath.Join(PhotoBaseDir, entityType)
	if err := os.MkdirAll(targetDir, 0755); err != nil {
		return "", "", fmt.Errorf("failed to create photo directory: %w", err)
	}

	timestamp := time.Now().Format("20060102150405")

	// If WebP is uploaded directly (e.g. from canvas client-side compression)
	if isWebP(raw) {
		filename := fmt.Sprintf("%s_%s.webp", entityID, timestamp)
		diskPath := filepath.Join(targetDir, filename)
		if err := os.WriteFile(diskPath, raw, 0644); err != nil {
			return "", "", err
		}
		photoURL := fmt.Sprintf("/api/v1/photos/%s/%s", entityType, filename)
		return photoURL, diskPath, nil
	}

	// Decode standard image (JPEG, PNG, GIF)
	img, _, err := image.Decode(bytes.NewReader(raw))
	if err != nil {
		// Fallback check if detected as jpeg/png
		if strings.HasPrefix(contentType, "image/") {
			filename := fmt.Sprintf("%s_%s.jpg", entityID, timestamp)
			diskPath := filepath.Join(targetDir, filename)
			if err := os.WriteFile(diskPath, raw, 0644); err != nil {
				return "", "", err
			}
			photoURL := fmt.Sprintf("/api/v1/photos/%s/%s", entityType, filename)
			return photoURL, diskPath, nil
		}
		return "", "", fmt.Errorf("unsupported or corrupted image format: %w", err)
	}

	// Crop to 1:1 square & resize if needed
	processed := cropAndResizeSquare(img, MaxPhotoDimension)

	filename := fmt.Sprintf("%s_%s.jpg", entityID, timestamp)
	diskPath := filepath.Join(targetDir, filename)
	out, err := os.Create(diskPath)
	if err != nil {
		return "", "", err
	}
	defer out.Close()

	if err := jpeg.Encode(out, processed, &jpeg.Options{Quality: 85}); err != nil {
		_ = os.Remove(diskPath)
		return "", "", fmt.Errorf("failed to encode processed photo: %w", err)
	}

	photoURL := fmt.Sprintf("/api/v1/photos/%s/%s", entityType, filename)
	return photoURL, diskPath, nil
}

func isWebP(data []byte) bool {
	return len(data) >= 12 && string(data[:4]) == "RIFF" && string(data[8:12]) == "WEBP"
}

func (s *PhotoService) removeOldFile(photoURL string) {
	RemovePhotoFile(photoURL)
}

// RemovePhotoFile unlinks a photo from the local disk
func RemovePhotoFile(photoURL string) {
	// photoURL is in format /api/v1/photos/{entityType}/{filename}
	parts := strings.Split(strings.TrimPrefix(photoURL, "/api/v1/photos/"), "/")
	if len(parts) == 2 {
		entityType, filename := parts[0], filepath.Base(parts[1])
		oldPath := filepath.Join(PhotoBaseDir, entityType, filename)
		_ = os.Remove(oldPath)
	}
}
