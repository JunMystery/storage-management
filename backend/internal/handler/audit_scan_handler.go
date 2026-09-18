package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

// RecordScan records a barcode or location scan during an active cycle count
func (h *AuditHandler) RecordScan(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		Barcode           string  `json:"barcode"`
		Code              string  `json:"code"`
		LocationID        *string `json:"location_id,omitempty"`
		ScannedLocationID *string `json:"scanned_location_id,omitempty"`
		Notes             string  `json:"notes"`
		AssetID           *string `json:"asset_id,omitempty"`
		ItemID            *string `json:"item_id,omitempty"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	barcode := req.Barcode
	if barcode == "" {
		barcode = req.Code
	}
	if barcode == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	locID := req.LocationID
	if locID == nil {
		locID = req.ScannedLocationID
	}
	if _, err := h.checkCanAudit(r, id); err != nil {
		Error(w, err)
		return
	}

	cc, err := h.auditService.RecordScan(r.Context(), id, barcode, locID, req.Notes, req.AssetID, req.ItemID)
	if err != nil {
		var ambigErr *service.AmbiguousSKUError
		if errors.As(err, &ambigErr) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusConflict)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"error":      "multiple_skus_found",
				"message":    ambigErr.Error(),
				"barcode":    ambigErr.Barcode,
				"candidates": ambigErr.Candidates,
			})
			return
		}
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) checkCanAudit(r *http.Request, cycleCountID string) (*domain.CycleCount, error) {
	cc, err := h.auditService.GetCycleCountByID(r.Context(), cycleCountID)
	if err != nil {
		return nil, err
	}
	var callerID string
	var callerRole domain.Role = domain.RoleOperator
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		callerID = claims.UserID
		callerRole = domain.Role(claims.Role)
	}
	if !h.auditService.CanUserAudit(cc, callerID, callerRole) {
		return nil, domain.ErrForbidden
	}
	return cc, nil
}

// UpdateItem updates counted qty and notes for an item in cycle count
func (h *AuditHandler) UpdateItem(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	itemID := chi.URLParam(r, "itemId")
	if _, err := h.checkCanAudit(r, id); err != nil {
		Error(w, err)
		return
	}
	var req struct {
		CountedQty int    `json:"counted_qty"`
		Notes      string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	cc, err := h.auditService.UpdateItemCountedQty(r.Context(), id, itemID, req.CountedQty, req.Notes)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

// DeleteItem removes an item line from cycle count
func (h *AuditHandler) DeleteItem(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	itemID := chi.URLParam(r, "itemId")
	if _, err := h.checkCanAudit(r, id); err != nil {
		Error(w, err)
		return
	}
	cc, err := h.auditService.DeleteItem(r.Context(), id, itemID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}
