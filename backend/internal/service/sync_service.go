package service

import (
	"context"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type SyncService struct {
	syncRepo domain.SyncRepository
}

func NewSyncService(syncRepo domain.SyncRepository) *SyncService {
	return &SyncService{syncRepo: syncRepo}
}

func (s *SyncService) GetDelta(ctx context.Context, req domain.DeltaSyncRequest) (*domain.DeltaSyncResponse, error) {
	limit := req.Limit
	if limit <= 0 || limit > 500 {
		limit = 200
	}

	entitiesMap := make(map[string]bool)
	for _, e := range req.Entities {
		trimmed := strings.ToLower(strings.TrimSpace(e))
		if trimmed != "" {
			entitiesMap[trimmed] = true
		}
	}
	allEntities := len(entitiesMap) == 0

	serverTime := time.Now().UTC()
	resp := &domain.DeltaSyncResponse{
		ServerTime: serverTime,
		Assets:     []domain.Asset{},
		Locations:  []domain.Location{},
		Items:      []domain.Item{},
		Movements:  []domain.MovementLedgerEntry{},
		Deleted:    []domain.DeletedRecord{},
		HasMore:    false,
	}

	if allEntities || entitiesMap["assets"] {
		assets, err := s.syncRepo.GetDeltaAssets(ctx, req.Since, limit+1)
		if err != nil {
			return nil, err
		}
		if len(assets) > limit {
			resp.HasMore = true
			resp.Assets = assets[:limit]
		} else {
			resp.Assets = assets
		}
	}

	if allEntities || entitiesMap["locations"] {
		locs, err := s.syncRepo.GetDeltaLocations(ctx, req.Since, limit+1)
		if err != nil {
			return nil, err
		}
		if len(locs) > limit {
			resp.HasMore = true
			resp.Locations = locs[:limit]
		} else {
			resp.Locations = locs
		}
	}

	if allEntities || entitiesMap["items"] {
		items, err := s.syncRepo.GetDeltaItems(ctx, req.Since, limit+1)
		if err != nil {
			return nil, err
		}
		if len(items) > limit {
			resp.HasMore = true
			resp.Items = items[:limit]
		} else {
			resp.Items = items
		}
	}

	if allEntities || entitiesMap["movements"] || entitiesMap["ledger"] {
		movements, err := s.syncRepo.GetDeltaMovements(ctx, req.Since, limit+1)
		if err != nil {
			return nil, err
		}
		if len(movements) > limit {
			resp.HasMore = true
			resp.Movements = movements[:limit]
		} else {
			resp.Movements = movements
		}
	}

	// Always sync deleted records unless explicitly filtering out
	if allEntities || entitiesMap["deleted"] || entitiesMap["assets"] || entitiesMap["locations"] || entitiesMap["items"] {
		deleted, err := s.syncRepo.GetDeletedRecords(ctx, req.Since, limit+1)
		if err != nil {
			return nil, err
		}
		if len(deleted) > limit {
			resp.HasMore = true
			resp.Deleted = deleted[:limit]
		} else {
			resp.Deleted = deleted
		}
	}

	return resp, nil
}
