package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

func (h *AssetHandler) GetRackElevation(w http.ResponseWriter, r *http.Request) {
	rackID := chi.URLParam(r, "rackID")
	assets, err := h.assetService.GetRackElevation(r.Context(), rackID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, assets)
}

func (h *AssetHandler) Mount(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		RackLocationID string `json:"rack_location_id"`
		RackUnitStart  int    `json:"rack_unit_start"`
		RackFace       string `json:"rack_face"`
		IsFullDepth    *bool  `json:"is_full_depth"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	isFullDepth := true
	if req.IsFullDepth != nil {
		isFullDepth = *req.IsFullDepth
	}

	asset, err := h.assetService.MountAssetIntoRack(r.Context(), id, req.RackLocationID, req.RackUnitStart, req.RackFace, isFullDepth, performedBy)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) Reserve(w http.ResponseWriter, r *http.Request) {
	var req struct {
		RackLocationID  string `json:"rack_location_id"`
		RackUnitStart   int    `json:"rack_unit_start"`
		RackUnitHeight  int    `json:"rack_unit_height"`
		RackFace        string `json:"rack_face"`
		IsFullDepth     *bool  `json:"is_full_depth"`
		AssignedProject string `json:"assigned_project"`
		Notes           string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	isFullDepth := true
	if req.IsFullDepth != nil {
		isFullDepth = *req.IsFullDepth
	}

	asset, err := h.assetService.ReserveRackSlot(r.Context(), service.ReserveRackSlotInput{
		RackLocationID:  req.RackLocationID,
		RackUnitStart:   req.RackUnitStart,
		RackUnitHeight:  req.RackUnitHeight,
		RackFace:        req.RackFace,
		IsFullDepth:     isFullDepth,
		AssignedProject: req.AssignedProject,
		Notes:           req.Notes,
		PerformedBy:     performedBy,
	})
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, asset)
}

func (h *AssetHandler) Unmount(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		TargetStagingLocationID *string `json:"target_staging_location_id"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	asset, err := h.assetService.UnmountAsset(r.Context(), id, req.TargetStagingLocationID, performedBy)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) Relocate(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		DestLocationID string `json:"dest_location_id"`
		Reason         string `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	asset, err := h.assetService.RelocateAsset(r.Context(), id, req.DestLocationID, performedBy, req.Reason)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) Shift(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		RackUnitStart  int    `json:"rack_unit_start"`
		RackUnitHeight int    `json:"rack_unit_height"`
		RackFace       string `json:"rack_face"`
		IsFullDepth    *bool  `json:"is_full_depth"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	asset, err := h.assetService.ShiftAssetInRack(r.Context(), id, req.RackUnitStart, req.RackUnitHeight, req.RackFace, req.IsFullDepth, performedBy)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}
