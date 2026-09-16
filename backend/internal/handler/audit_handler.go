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
	var req service.StartAuditInput
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	cc, err := h.auditService.StartCycleCount(r.Context(), req, userID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, cc)
}

func (h *AuditHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.auditService.DeleteCycleCount(r.Context(), id); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Audit ticket deleted successfully"})
}

func (h *AuditHandler) RecordScan(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		Barcode           string  `json:"barcode"`
		Code              string  `json:"code"`
		LocationID        *string `json:"location_id,omitempty"`
		ScannedLocationID *string `json:"scanned_location_id,omitempty"`
		Notes             string  `json:"notes"`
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

	cc, err := h.auditService.RecordScan(r.Context(), id, barcode, locID, req.Notes)
	if err != nil {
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

func (h *AuditHandler) StartReconcile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if _, err := h.checkCanAudit(r, id); err != nil {
		Error(w, err)
		return
	}
	cc, err := h.auditService.StartReconciliation(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) Reopen(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	cc, err := h.auditService.ReopenAudit(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) Complete(w http.ResponseWriter, r *http.Request) {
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

	cc, err := h.auditService.FinalizeAndComplete(r.Context(), id, userID, req.Notes)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

func (h *AuditHandler) AssignUsers(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req struct {
		UserIDs []string `json:"user_ids"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	var role domain.Role = domain.RoleOperator
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
		role = domain.Role(claims.Role)
	}

	cc, err := h.auditService.AssignUsersToAudit(r.Context(), id, req.UserIDs, userID, role)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, cc)
}

