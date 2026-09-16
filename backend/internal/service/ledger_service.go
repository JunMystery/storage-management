package service

import (
	"context"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type LedgerService struct {
	ledgerRepo domain.LedgerRepository
}

func NewLedgerService(ledgerRepo domain.LedgerRepository) *LedgerService {
	return &LedgerService{ledgerRepo: ledgerRepo}
}

func (s *LedgerService) GetRecentMovements(ctx context.Context, limit int) ([]domain.MovementLedgerEntry, error) {
	if limit <= 0 {
		limit = 20
	}
	return s.ledgerRepo.GetRecent(ctx, limit)
}

func (s *LedgerService) FilterLedger(ctx context.Context, filter domain.LedgerFilter) ([]domain.MovementLedgerEntry, int64, error) {
	return s.ledgerRepo.List(ctx, filter)
}
