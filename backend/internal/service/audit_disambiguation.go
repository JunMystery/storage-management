package service

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type AmbiguousSKUError struct {
	Barcode    string                     `json:"barcode"`
	Candidates []domain.AuditSkuCandidate `json:"candidates"`
}

func (e *AmbiguousSKUError) Error() string {
	return fmt.Sprintf("multiple_skus_found: serial number %q matches multiple distinct SKUs", e.Barcode)
}

// ResolveScanTarget checks whether the provided barcode/code matches multiple distinct SKUs.
// If targetAssetID or targetItemID is already provided, it validates and returns them directly.
// Otherwise, it queries candidates and returns an AmbiguousSKUError if > 1 distinct SKU is found.
func (s *AuditService) ResolveScanTarget(
	ctx context.Context,
	code string,
	targetAssetID *string,
	targetItemID *string,
) (resolvedAssetID *string, resolvedItemID *string, err error) {
	code = strings.TrimSpace(code)
	if code == "" {
		return nil, nil, errors.New("barcode or serial number cannot be empty")
	}

	// If explicit asset candidate was chosen, verify it matches code
	if targetAssetID != nil && *targetAssetID != "" {
		if s.assetRepo != nil {
			asset, aErr := s.assetRepo.GetByID(ctx, *targetAssetID)
			if aErr == nil && asset != nil {
				if strings.EqualFold(asset.Barcode, code) ||
					strings.EqualFold(asset.AssetTag, code) ||
					strings.EqualFold(asset.SerialNumber, code) {
					return targetAssetID, asset.ItemID, nil
				}
				return nil, nil, errors.New("specified asset does not match the scanned barcode or serial number")
			}
		}
		return targetAssetID, targetItemID, nil
	}

	// If explicit item was chosen, verify it matches code
	if targetItemID != nil && *targetItemID != "" {
		if s.itemRepo != nil {
			item, iErr := s.itemRepo.GetByID(ctx, *targetItemID)
			if iErr == nil && item != nil {
				if strings.EqualFold(item.SKU, code) {
					return nil, targetItemID, nil
				}
			}
		}
		return nil, targetItemID, nil
	}

	if s.assetRepo != nil {
		candidates, cErr := s.assetRepo.FindCandidatesByCode(ctx, code)
		if cErr == nil && len(candidates) > 0 {
			// Check how many distinct SKUs / items are present
			distinctSKUs := make(map[string]bool)
			for _, c := range candidates {
				key := c.SKU
				if key == "" && c.ItemID != nil {
					key = *c.ItemID
				}
				if key == "" {
					key = c.AssetTag
				}
				distinctSKUs[key] = true
			}

			if len(distinctSKUs) > 1 {
				return nil, nil, &AmbiguousSKUError{
					Barcode:    code,
					Candidates: candidates,
				}
			}

			// If only 1 distinct SKU/asset, pick the first candidate
			cand := candidates[0]
			resolvedAssetID = &cand.AssetID
			resolvedItemID = cand.ItemID
			return resolvedAssetID, resolvedItemID, nil
		}
	}

	// Fallback to catalog item by SKU if no asset found
	if s.itemRepo != nil {
		item, iErr := s.itemRepo.GetBySKU(ctx, code)
		if iErr == nil && item != nil {
			return nil, &item.ID, nil
		}
	}

	return nil, nil, errors.New("barcode not recognized: no matching asset or catalog item found")
}
