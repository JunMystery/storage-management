package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type AuditHandler struct {
	auditService *service.AuditService
}

func NewAuditHandler(auditService *service.AuditService) *AuditHandler {
	return &AuditHandler{auditService: auditService}
}

func (h *AuditHandler) List(w http.ResponseWriter, r *http.Request) {
	var status *domain.CycleCountStatus
	if s := r.URL.Query().Get("status"); s != "" {
		st := domain.CycleCountStatus(s)
		status = &st
	}

	list, err := h.auditService.ListCycleCounts(r.Context(), status)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, list)
}

func (h *AuditHandler) Get(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	cc, err := h.auditService.GetCycleCountByID(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) Start(w http.ResponseWriter, r *http.Request) {
	var req struct {
		TargetLocationID string `json:"target_location_id"`
		Notes            string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	if req.TargetLocationID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	cc, err := h.auditService.StartCycleCount(r.Context(), req.TargetLocationID, userID, req.Notes)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, cc)
}

func (h *AuditHandler) RecordScan(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		Barcode string `json:"barcode"`
		Notes   string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	if req.Barcode == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	cc, err := h.auditService.RecordScan(r.Context(), id, req.Barcode, req.Notes)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) Reconcile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		Notes string `json:"notes"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	cc, err := h.auditService.ReconcileAndComplete(r.Context(), id, userID, req.Notes)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}
