package handler

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type VendorHandler struct {
	vendorService *service.VendorService
}

func NewVendorHandler(vendorService *service.VendorService) *VendorHandler {
	return &VendorHandler{vendorService: vendorService}
}

func (h *VendorHandler) List(w http.ResponseWriter, r *http.Request) {
	search := r.URL.Query().Get("search")
	var activeOnly *bool
	if val := r.URL.Query().Get("active_only"); val != "" {
		b, err := strconv.ParseBool(val)
		if err == nil {
			activeOnly = &b
		}
	}

	vendors, err := h.vendorService.ListVendors(r.Context(), search, activeOnly)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, vendors)
}

func (h *VendorHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	vendor, err := h.vendorService.GetVendorByID(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, vendor)
}

func (h *VendorHandler) GetByCode(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	vendor, err := h.vendorService.GetVendorByCode(r.Context(), code)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, vendor)
}

func (h *VendorHandler) Create(w http.ResponseWriter, r *http.Request) {
	var req domain.CreateVendorRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	vendor, err := h.vendorService.CreateVendor(r.Context(), req)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, vendor)
}

func (h *VendorHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req domain.UpdateVendorRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	vendor, err := h.vendorService.UpdateVendor(r.Context(), id, req)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, vendor)
}

func (h *VendorHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.vendorService.DeleteVendor(r.Context(), id); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "vendor deleted successfully"})
}
