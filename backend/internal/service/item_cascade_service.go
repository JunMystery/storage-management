package service

import (
	"context"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type ItemCascadeService struct {
	assetRepo domain.AssetRepository
}

func NewItemCascadeService(assetRepo domain.AssetRepository) *ItemCascadeService {
	return &ItemCascadeService{assetRepo: assetRepo}
}

// CascadeModelSpecs updates all physical assets linked to this serialized model
// with the base datacenter specifications (Manufacturer, ModelName, DeviceType, FormFactorU, PowerWatts, IsFullDepth).
// Notice: specs_json (custom hardware configurations) on each machine is strictly preserved.
func (s *ItemCascadeService) CascadeModelSpecs(ctx context.Context, item *domain.Item) error {
	if item == nil || !item.IsSerialized || item.ID == "" {
		return nil
	}
	return s.assetRepo.CascadeModelSpecs(
		ctx,
		item.ID,
		item.Manufacturer,
		item.ModelName,
		item.DeviceType,
		item.FormFactorU,
		item.PowerWatts,
		item.IsFullDepth,
	)
}
