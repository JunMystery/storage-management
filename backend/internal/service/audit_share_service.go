package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

var (
	ErrTokenExpired = errors.New("audit share token has expired")
	ErrTokenRevoked = errors.New("audit share token has been revoked")
	ErrTokenInvalid = errors.New("invalid audit share token")
)

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}

func generateSecureTokenString() (string, error) {
	bytes := make([]byte, 24)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}

func (s *AuditService) CreateShareToken(
	ctx context.Context,
	cycleCountID string,
	tokenType domain.AuditTokenType,
	assignedUserID *string,
	workerName *string,
	durationHours int,
	createdByUserID string,
) (*domain.AuditShareToken, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}
	if cc.Status == domain.CycleCountStatusCompleted || cc.Status == domain.CycleCountStatusCancelled {
		return nil, errors.New("cannot create share link for completed or cancelled audit session")
	}

	if durationHours <= 0 {
		durationHours = 48
	}

	rawToken, err := generateSecureTokenString()
	if err != nil {
		return nil, fmt.Errorf("failed to generate secure token: %w", err)
	}

	now := time.Now().UTC()
	token := &domain.AuditShareToken{
		ID:              uuid.New().String(),
		CycleCountID:    cycleCountID,
		TokenType:       tokenType,
		TokenHash:       hashToken(rawToken),
		RawToken:        rawToken,
		AssignedUserID:  assignedUserID,
		WorkerName:      workerName,
		CreatedByUserID: createdByUserID,
		ExpiresAt:       now.Add(time.Duration(durationHours) * time.Hour),
		CreatedAt:       now,
		UpdatedAt:       now,
	}

	if err := s.auditRepo.CreateShareToken(ctx, token); err != nil {
		return nil, err
	}

	token.RawToken = rawToken
	return token, nil
}

func (s *AuditService) VerifyShareToken(
	ctx context.Context,
	rawToken string,
) (*domain.AuditShareToken, *domain.CycleCount, error) {
	if rawToken == "" {
		return nil, nil, ErrTokenInvalid
	}

	tokenHash := hashToken(rawToken)
	token, err := s.auditRepo.GetShareTokenByHash(ctx, tokenHash)
	if err != nil {
		return nil, nil, ErrTokenInvalid
	}

	if token.RevokedAt != nil {
		return nil, nil, ErrTokenRevoked
	}
	if token.ExpiresAt.Before(time.Now().UTC()) {
		return nil, nil, ErrTokenExpired
	}

	cc, err := s.auditRepo.GetCycleCountByID(ctx, token.CycleCountID)
	if err != nil {
		return nil, nil, err
	}

	token.RawToken = rawToken
	return token, cc, nil
}

func (s *AuditService) ClaimShareToken(
	ctx context.Context,
	rawToken string,
	staffUserID string,
) error {
	token, cc, err := s.VerifyShareToken(ctx, rawToken)
	if err != nil {
		return err
	}

	if err := s.auditRepo.ClaimShareToken(ctx, token.ID, staffUserID); err != nil {
		return err
	}

	return s.auditRepo.AssignUsers(ctx, cc.ID, []string{staffUserID}, staffUserID)
}

func (s *AuditService) ListShareTokens(ctx context.Context, cycleCountID string) ([]domain.AuditShareToken, error) {
	return s.auditRepo.ListShareTokens(ctx, cycleCountID)
}

func (s *AuditService) RevokeShareToken(ctx context.Context, tokenID string) error {
	return s.auditRepo.RevokeShareToken(ctx, tokenID)
}

func (s *AuditService) KioskRecordScan(
	ctx context.Context,
	rawToken string,
	barcode string,
	countedQty int,
	scannedByType string,
	scannedByName string,
	locationID *string,
	targetAssetID *string,
	targetItemID *string,
) (*domain.AuditScanRecord, error) {
	_, cc, err := s.VerifyShareToken(ctx, rawToken)
	if err != nil {
		return nil, err
	}

	if cc.Status != domain.CycleCountStatusInProgress && cc.Status != domain.CycleCountStatusDraft {
		return nil, errors.New("audit session is not currently active for scanning")
	}

	if countedQty <= 0 {
		countedQty = 1
	}

	assetID, itemID, err := s.ResolveScanTarget(ctx, barcode, targetAssetID, targetItemID)
	if err != nil {
		return nil, err
	}

	scanNotes := fmt.Sprintf("[%s: %s] scanned barcode %s", scannedByType, scannedByName, barcode)
	if err := s.auditRepo.RecordScan(ctx, cc.ID, assetID, itemID, locationID, countedQty, scanNotes); err != nil {
		return nil, err
	}

	rec := &domain.AuditScanRecord{
		ID:                uuid.New().String(),
		CycleCountID:      cc.ID,
		AssetID:           assetID,
		ItemID:            itemID,
		ScannedByType:     scannedByType,
		ScannedByName:     scannedByName,
		ScannedLocationID: locationID,
		CountedQty:        countedQty,
		Barcode:           barcode,
		CreatedAt:         time.Now().UTC(),
	}

	if err := s.auditRepo.RecordScanLog(ctx, rec); err != nil {
		return nil, err
	}

	return rec, nil
}

func (s *AuditService) ListScanRecords(ctx context.Context, cycleCountID string, limit int) ([]domain.AuditScanRecord, error) {
	return s.auditRepo.ListScanRecords(ctx, cycleCountID, limit)
}
