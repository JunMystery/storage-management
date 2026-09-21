package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type LocationHandler struct {
	locService *service.LocationService
}

func NewLocationHandler(locService *service.LocationService) *LocationHandler {
	return &LocationHandler{locService: locService}
}

func (h *LocationHandler) ListTree(w http.ResponseWriter, r *http.Request) {
	deptID := r.URL.Query().Get("department_id")
	locations, err := h.locService.ListTree(r.Context(), deptID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, locations)
}

func (h *LocationHandler) Create(w http.ResponseWriter, r *http.Request) {
	var input service.CreateLocationInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if input.Name == "" || input.LocationType == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	loc, err := h.locService.CreateLocation(r.Context(), input)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, loc)
}

func (h *LocationHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	loc, err := h.locService.GetLocation(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, loc)
}

func (h *LocationHandler) GetByBarcode(w http.ResponseWriter, r *http.Request) {
	barcode := chi.URLParam(r, "barcode")
	loc, err := h.locService.GetByBarcode(r.Context(), barcode)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, loc)
}

func (h *LocationHandler) Search(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query().Get("q")
	deptID := r.URL.Query().Get("department_id")
	locations, err := h.locService.SearchLocations(r.Context(), q, deptID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, locations)
}

func (h *LocationHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		DepartmentID  string `json:"department_id"`
		Name          string `json:"name"`
		LocationType  string `json:"location_type"`
		Aisle         string `json:"aisle"`
		CapacityTotal int    `json:"capacity_total"`
		MetadataJSON  string `json:"metadata_json"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	loc, err := h.locService.UpdateLocation(r.Context(), id, req.Name, req.LocationType, req.Aisle, req.CapacityTotal, req.MetadataJSON, req.DepartmentID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, loc)
}

func (h *LocationHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.locService.DeleteLocation(r.Context(), id); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "location successfully deleted"})
}

func (h *LocationHandler) GeneratePartitions(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var input service.GeneratePartitionsInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	input.ParentID = id

	created, err := h.locService.GeneratePartitions(r.Context(), input)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, created)
}
