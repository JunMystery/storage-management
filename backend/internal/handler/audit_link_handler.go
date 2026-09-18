package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type CreateLinkRequest struct {
	TokenType      domain.AuditTokenType `json:"token_type"`
	AssignedUserID *string               `json:"assigned_user_id,omitempty"`
	WorkerName     *string               `json:"worker_name,omitempty"`
	DurationHours  int                   `json:"duration_hours,omitempty"`
}

func (h *AuditHandler) CreateLink(w http.ResponseWriter, r *http.Request) {
	cycleCountID := chi.URLParam(r, "id")
	var req CreateLinkRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	token, err := h.auditService.CreateShareToken(
		r.Context(),
		cycleCountID,
		req.TokenType,
		req.AssignedUserID,
		req.WorkerName,
		req.DurationHours,
		userID,
	)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusCreated, token)
}

func (h *AuditHandler) ListLinks(w http.ResponseWriter, r *http.Request) {
	cycleCountID := chi.URLParam(r, "id")
	tokens, err := h.auditService.ListShareTokens(r.Context(), cycleCountID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, tokens)
}

func (h *AuditHandler) RevokeLink(w http.ResponseWriter, r *http.Request) {
	linkID := chi.URLParam(r, "linkId")
	if err := h.auditService.RevokeShareToken(r.Context(), linkID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Audit share link revoked successfully"})
}

func (h *AuditHandler) ListScanHistory(w http.ResponseWriter, r *http.Request) {
	cycleCountID := chi.URLParam(r, "id")
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 50
	}
	records, err := h.auditService.ListScanRecords(r.Context(), cycleCountID, limit)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, records)
}

// --- Kiosk Public Endpoints (Accessible via share token) ---

func (h *AuditHandler) GetKioskSession(w http.ResponseWriter, r *http.Request) {
	rawToken := r.URL.Query().Get("token")
	if rawToken == "" {
		Error(w, domain.ErrUnauthorized)
		return
	}

	token, cc, err := h.auditService.VerifyShareToken(r.Context(), rawToken)
	if err != nil {
		Error(w, err)
		return
	}

	scanHistory, _ := h.auditService.ListScanRecords(r.Context(), cc.ID, 30)

	response := map[string]any{
		"token":        token,
		"session":      cc,
		"scan_history": scanHistory,
	}
	JSON(w, http.StatusOK, response)
}

type KioskScanRequest struct {
	Token         string  `json:"token"`
	Barcode       string  `json:"barcode"`
	CountedQty    int     `json:"counted_qty"`
	ScannedByType string  `json:"scanned_by_type"`
	ScannedByName string  `json:"scanned_by_name"`
	LocationID    *string `json:"location_id,omitempty"`
	AssetID       *string `json:"asset_id,omitempty"`
	ItemID        *string `json:"item_id,omitempty"`
}

func (h *AuditHandler) KioskScan(w http.ResponseWriter, r *http.Request) {
	var req KioskScanRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Token == "" || req.Barcode == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.ScannedByName == "" {
		req.ScannedByName = "Anonymous Worker"
	}
	if req.ScannedByType == "" {
		req.ScannedByType = "worker"
	}

	record, err := h.auditService.KioskRecordScan(
		r.Context(),
		req.Token,
		req.Barcode,
		req.CountedQty,
		req.ScannedByType,
		req.ScannedByName,
		req.LocationID,
		req.AssetID,
		req.ItemID,
	)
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

	_, cc, _ := h.auditService.VerifyShareToken(r.Context(), req.Token)
	history, _ := h.auditService.ListScanRecords(r.Context(), record.CycleCountID, 30)

	JSON(w, http.StatusOK, map[string]any{
		"record":       record,
		"session":      cc,
		"scan_history": history,
	})
}

type KioskClaimRequest struct {
	Token       string `json:"token"`
	StaffUserID string `json:"staff_user_id"`
}

func (h *AuditHandler) KioskClaimStaff(w http.ResponseWriter, r *http.Request) {
	var req KioskClaimRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Token == "" || req.StaffUserID == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if claims, ok := r.Context().Value(UserContextKey).(*service.JWTClaims); ok && claims != nil {
		req.StaffUserID = claims.UserID
	}

	if err := h.auditService.ClaimShareToken(r.Context(), req.Token, req.StaffUserID); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"message": "Audit session claimed successfully"})
}

func (h *AuditHandler) RegisterRoutes(protected chi.Router, public chi.Router, mw *Middleware) {
	// Public Kiosk Endpoints
	public.Route("/audits/kiosk", func(kiosk chi.Router) {
		kiosk.Get("/session", h.GetKioskSession)
		kiosk.Post("/scan", h.KioskScan)
		kiosk.Post("/claim", h.KioskClaimStaff)
	})

	// Protected Audit Endpoints
	protected.Route("/audits", func(aud chi.Router) {
		aud.Get("/", h.List)
		aud.Get("/{id}", h.Get)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/", h.Start)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Put("/{id}/assignees", h.AssignUsers)
		aud.With(mw.RequireRoles(domain.RoleAdmin)).Delete("/{id}", h.Delete)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/scan", h.RecordScan)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Put("/{id}/items/{itemId}", h.UpdateItem)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}/items/{itemId}", h.DeleteItem)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/reconcile", h.StartReconcile)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/start-reconcile", h.StartReconcile)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/reopen", h.Reopen)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/complete", h.Complete)

		// Share links & Scan history
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/links", h.CreateLink)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Get("/{id}/links", h.ListLinks)
		aud.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}/links/{linkId}", h.RevokeLink)
		aud.Get("/{id}/scan-history", h.ListScanHistory)
	})
}
