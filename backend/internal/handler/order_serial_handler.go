package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type ValidateSerialsRequest struct {
	ItemID        string   `json:"item_id"`
	SerialNumbers []string `json:"serial_numbers"`
}

func (h *OrderHandler) ValidateSerials(w http.ResponseWriter, r *http.Request) {
	var req ValidateSerialsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	result, err := h.procurementService.ValidateItemSerials(r.Context(), req.ItemID, req.SerialNumbers)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, result)
}
