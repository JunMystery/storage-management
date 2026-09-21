package handler

import (
	"mime"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type PhotoHandler struct {
	photoService *service.PhotoService
}

func NewPhotoHandler(photoService *service.PhotoService) *PhotoHandler {
	return &PhotoHandler{photoService: photoService}
}

func (h *PhotoHandler) UploadAssetPhoto(w http.ResponseWriter, r *http.Request) {
	assetID := chi.URLParam(r, "id")
	if assetID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	file, _, err := r.FormFile("photo")
	if err != nil {
		file, _, err = r.FormFile("file")
		if err != nil {
			Error(w, domain.ErrInvalidInput)
			return
		}
	}
	defer file.Close()

	url, err := h.photoService.SaveAssetPhoto(r.Context(), assetID, file)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"photo_url": url, "image_url": url})
}

func (h *PhotoHandler) DeleteAssetPhoto(w http.ResponseWriter, r *http.Request) {
	assetID := chi.URLParam(r, "id")
	if assetID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := h.photoService.DeleteAssetPhoto(r.Context(), assetID); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (h *PhotoHandler) UploadItemPhoto(w http.ResponseWriter, r *http.Request) {
	itemID := chi.URLParam(r, "id")
	if itemID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	file, _, err := r.FormFile("photo")
	if err != nil {
		file, _, err = r.FormFile("file")
		if err != nil {
			Error(w, domain.ErrInvalidInput)
			return
		}
	}
	defer file.Close()

	url, err := h.photoService.SaveItemPhoto(r.Context(), itemID, file)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"photo_url": url, "image_url": url})
}

func (h *PhotoHandler) DeleteItemPhoto(w http.ResponseWriter, r *http.Request) {
	itemID := chi.URLParam(r, "id")
	if itemID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := h.photoService.DeleteItemPhoto(r.Context(), itemID); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (h *PhotoHandler) ServePhoto(w http.ResponseWriter, r *http.Request) {
	entityType := chi.URLParam(r, "entityType")
	if entityType != "assets" && entityType != "items" && entityType != "avatars" {
		http.Error(w, "Not found", http.StatusNotFound)
		return
	}

	filename := filepath.Base(chi.URLParam(r, "filename"))
	if filename == "." || filename == "/" || strings.Contains(filename, "..") {
		http.Error(w, "Invalid filename", http.StatusBadRequest)
		return
	}

	diskPath := filepath.Join(service.PhotoBaseDir, entityType, filename)
	if _, err := os.Stat(diskPath); os.IsNotExist(err) {
		http.Error(w, "Photo not found", http.StatusNotFound)
		return
	}

	ext := strings.ToLower(filepath.Ext(diskPath))
	mimeType := mime.TypeByExtension(ext)
	if mimeType == "" {
		switch ext {
		case ".webp":
			mimeType = "image/webp"
		case ".png":
			mimeType = "image/png"
		case ".jpg", ".jpeg":
			mimeType = "image/jpeg"
		default:
			mimeType = "application/octet-stream"
		}
	}

	w.Header().Set("Content-Type", mimeType)
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "public, max-age=86400")
	http.ServeFile(w, r, diskPath)
}
