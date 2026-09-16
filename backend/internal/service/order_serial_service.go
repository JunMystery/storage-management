package service

import (
	"context"
	"fmt"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type SerialValidationResult struct {
	Valid            bool     `json:"valid"`
	DuplicateInBatch []string `json:"duplicate_in_batch"`
	DuplicateInDB    []string `json:"duplicate_in_db"`
	TotalParsed      int      `json:"total_parsed"`
	ErrorMessage     string   `json:"error_message,omitempty"`
}

func CleanAndParseSerials(rawSerials []string) []string {
	var cleaned []string
	for _, s := range rawSerials {
		for _, line := range strings.Split(s, "\n") {
			t := strings.TrimSpace(line)
			if t != "" {
				cleaned = append(cleaned, t)
			}
		}
	}
	return cleaned
}

func ValidateBatchSerials(
	ctx context.Context,
	assetRepo domain.AssetRepository,
	itemID string,
	rawSerials []string,
) (*SerialValidationResult, error) {
	serials := CleanAndParseSerials(rawSerials)
	result := &SerialValidationResult{
		Valid:            true,
		TotalParsed:      len(serials),
		DuplicateInBatch: []string{},
		DuplicateInDB:    []string{},
	}

	if len(serials) == 0 {
		return result, nil
	}

	// 1. Check in-batch duplicates
	seen := make(map[string]bool)
	for _, sn := range serials {
		if seen[sn] {
			result.DuplicateInBatch = append(result.DuplicateInBatch, sn)
			result.Valid = false
		}
		seen[sn] = true
	}

	// 2. Check DB duplicates scoped strictly to this SKU / itemID
	if assetRepo != nil && itemID != "" {
		existing, err := assetRepo.FindExistingItemSerials(ctx, itemID, serials)
		if err != nil {
			return nil, fmt.Errorf("failed to check existing serial numbers: %w", err)
		}
		if len(existing) > 0 {
			result.DuplicateInDB = existing
			result.Valid = false
		}
	}

	if !result.Valid {
		var msgs []string
		if len(result.DuplicateInBatch) > 0 {
			msgs = append(msgs, fmt.Sprintf("trùng lặp trong danh sách nhập: %s", strings.Join(result.DuplicateInBatch, ", ")))
		}
		if len(result.DuplicateInDB) > 0 {
			msgs = append(msgs, fmt.Sprintf("đã tồn tại trong kho cho SKU này: %s", strings.Join(result.DuplicateInDB, ", ")))
		}
		result.ErrorMessage = strings.Join(msgs, "; ")
	}

	return result, nil
}
