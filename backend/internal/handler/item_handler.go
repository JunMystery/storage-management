package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type ItemHandler struct {
	itemService    *service.ConsumableService
	cascadeService *service.ItemCascadeService
	assetService   *service.AssetService
}

func NewItemHandler(itemService *service.ConsumableService, cascadeService *service.ItemCascadeService, assetService *service.AssetService) *ItemHandler {
	return &ItemHandler{
		itemService:    itemService,
		cascadeService: cascadeService,
		assetService:   assetService,
	}
}

func (h *ItemHandler) List(w http.ResponseWriter, r *http.Request) {
	var category, categoryID *string
	if c := r.URL.Query().Get("category"); c != "" {
		category = &c
	}
	if cid := r.URL.Query().Get("category_id"); cid != "" {
		categoryID = &cid
	}
	var departmentID *string
	if did := r.URL.Query().Get("department_id"); did != "" {
		departmentID = &did
	}
	includeSub := r.URL.Query().Get("include_subcategories") == "true"
	lowStockOnly := r.URL.Query().Get("low_stock") == "true"

	filter := domain.ItemListFilter{
		Category:             category,
		CategoryID:           categoryID,
		DepartmentID:         departmentID,
		IncludeSubcategories: includeSub,
		LowStockOnly:         lowStockOnly,
	}

	items, err := h.itemService.ListItems(r.Context(), filter)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, items)
}

func (h *ItemHandler) Create(w http.ResponseWriter, r *http.Request) {
	var req service.CreateItemInput
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.SKU == "" || req.Name == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.UnitOfMeasure == "" {
		req.UnitOfMeasure = "pcs"
	}

	item, err := h.itemService.CreateItem(r.Context(), req)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, item)
}

func (h *ItemHandler) BulkCreate(w http.ResponseWriter, r *http.Request) {
	var req []domain.Item
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	if len(req) == 0 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	created, err := h.itemService.BulkCreateItems(r.Context(), req)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, created)
}

func (h *ItemHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	item, err := h.itemService.GetItem(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, item)
}

func (h *ItemHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	var req service.UpdateItemInput
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Name == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	item, err := h.itemService.UpdateItem(r.Context(), id, req)
	if err != nil {
		Error(w, err)
		return
	}
	if h.cascadeService != nil {
		_ = h.cascadeService.CascadeModelSpecs(r.Context(), item)
	}
	JSON(w, http.StatusOK, item)
}

func (h *ItemHandler) Adjust(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		LocationID string  `json:"location_id"`
		DeltaQty   float64 `json:"delta_qty"`
		Reason     string  `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.DeltaQty > 0 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	if err := h.itemService.AdjustStock(r.Context(), id, req.LocationID, req.DeltaQty, performedBy, req.Reason); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "stock adjusted successfully"})
}

func (h *ItemHandler) Issue(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		LocationID      string  `json:"location_id"`
		Quantity        float64 `json:"quantity"`
		Reason          string  `json:"reason"`
		ReferenceTicket string  `json:"reference_ticket"`
		AssetTag        string  `json:"asset_tag"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Quantity <= 0 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	if err := h.itemService.IssueStock(r.Context(), id, req.LocationID, req.Quantity, performedBy, req.Reason, req.ReferenceTicket, req.AssetTag); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "parts issued successfully"})
}

func (h *ItemHandler) Intake(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		LocationID string  `json:"location_id"`
		Quantity   float64 `json:"quantity"`
		Reason     string  `json:"reason"`
		PONumber   string  `json:"po_number"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Quantity <= 0 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
	}

	if err := h.itemService.IntakeStock(r.Context(), id, req.LocationID, req.Quantity, performedBy, req.Reason, req.PONumber); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "stock intake confirmed"})
}

func (h *ItemHandler) GetSerials(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var locID *string
	if l := r.URL.Query().Get("location_id"); l != "" {
		locID = &l
	}
	if h.assetService == nil {
		JSON(w, http.StatusOK, []any{})
		return
	}
	serials, err := h.assetService.GetItemSerials(r.Context(), id, locID)
	if err != nil {
		Error(w, err)
		return
	}
	if serials == nil {
		serials = []domain.Asset{}
	}
	JSON(w, http.StatusOK, serials)
}
