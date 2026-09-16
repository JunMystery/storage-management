package handler

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type AssetHandler struct {
	assetService *service.AssetService
}

func NewAssetHandler(assetService *service.AssetService) *AssetHandler {
	return &AssetHandler{assetService: assetService}
}

func (h *AssetHandler) List(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))

	filter := domain.AssetFilter{
		Limit:  limit,
		Offset: offset,
	}

	if s := q.Get("status"); s != "" {
		st := domain.AssetStatus(s)
		filter.Status = &st
	}
	if loc := q.Get("location_id"); loc != "" {
		filter.LocationID = &loc
	}
	if dept := q.Get("department_id"); dept != "" {
		filter.DepartmentID = &dept
	}
	if m := q.Get("manufacturer"); m != "" {
		filter.Manufacturer = &m
	}
	if d := q.Get("device_type"); d != "" {
		filter.DeviceType = &d
	}
	if cat := q.Get("category_id"); cat != "" {
		filter.CategoryID = &cat
	}
	if search := q.Get("search"); search != "" {
		filter.SearchQuery = &search
	}

	assets, total, err := h.assetService.ListAssets(r.Context(), filter)
	if err != nil {
		Error(w, err)
		return
	}

	JSONWithMeta(w, http.StatusOK, assets, PageMeta{
		Total:  total,
		Limit:  filter.Limit,
		Offset: filter.Offset,
	})
}

func (h *AssetHandler) Create(w http.ResponseWriter, r *http.Request) {
	var input service.RegisterAssetInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	claims := GetUserFromContext(r.Context())
	if claims != nil {
		input.PerformedBy = claims.UserID
	}

	asset, err := h.assetService.RegisterAsset(r.Context(), input)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, asset)
}

func (h *AssetHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	asset, err := h.assetService.GetAsset(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) GetByBarcode(w http.ResponseWriter, r *http.Request) {
	query := chi.URLParam(r, "barcode")
	asset, err := h.assetService.GetByBarcodeOrTag(r.Context(), query)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req domain.Asset
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	req.ID = id

	performedBy := "system"
	claims := GetUserFromContext(r.Context())
	if claims != nil {
		performedBy = claims.UserID
	}

	existing, err := h.assetService.GetAsset(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}

	// Lock base model specifications if asset is linked to a catalog item
	if existing.ItemID != nil && *existing.ItemID != "" {
		req.Manufacturer = existing.Manufacturer
		req.ModelName = existing.ModelName
		req.DeviceType = existing.DeviceType
		req.FormFactorU = existing.FormFactorU
		req.IsFullDepth = existing.IsFullDepth
		req.PowerWatts = existing.PowerWatts
	}

	// Operators are prohibited from altering serial_number or asset_tag
	if claims != nil && claims.Role != domain.RoleAdmin && claims.Role != domain.RoleManager {
		req.SerialNumber = existing.SerialNumber
		req.AssetTag = existing.AssetTag
	}

	asset, err := h.assetService.UpdateAsset(r.Context(), &req, performedBy)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, asset)
}

func (h *AssetHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	if err := h.assetService.DeleteAsset(r.Context(), id, performedBy); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Asset deleted successfully"})
}

func (h *AssetHandler) BulkCreate(w http.ResponseWriter, r *http.Request) {
	var inputs []service.RegisterAssetInput
	if err := json.NewDecoder(r.Body).Decode(&inputs); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}
	for i := range inputs {
		inputs[i].PerformedBy = performedBy
	}

	created, err := h.assetService.BulkRegisterAssets(r.Context(), inputs)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, created)
}
