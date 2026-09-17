package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

func (h *OrderHandler) DeleteOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userRole = domain.Role(claims.Role)
	}

	if err := h.procurementService.DeleteDraftOrder(r.Context(), orderID, userID, userRole); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Order draft discarded successfully"})
}

func (h *OrderHandler) SubmitForApproval(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	updated, err := h.procurementService.SubmitForApproval(r.Context(), orderID, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, updated)
}

func (h *OrderHandler) RejectOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	var req struct {
		Reason string `json:"reason"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	updated, err := h.procurementService.RejectOrder(r.Context(), orderID, req.Reason, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, updated)
}

func (h *OrderHandler) ListActivities(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	acts, err := h.procurementService.ListOrderActivities(r.Context(), orderID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, acts)
}

func (h *OrderHandler) UpdateOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	var req struct {
		Notes            *string `json:"notes"`
		ReferenceTicket  *string `json:"reference_ticket"`
		VendorPONumber   *string `json:"vendor_po_number"`
		InvoiceID        *string `json:"invoice_id"`
		TargetLocationID *string `json:"target_location_id"`
		Currency         *string `json:"currency"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	updated, err := h.procurementService.UpdateDraftOrder(
		r.Context(),
		orderID,
		req.Notes,
		req.ReferenceTicket,
		req.VendorPONumber,
		req.InvoiceID,
		req.TargetLocationID,
		req.Currency,
		userID,
		userName,
		userRole,
	)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, updated)
}

func (h *OrderHandler) ConfirmDelivery(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	updated, err := h.procurementService.ConfirmGoodsDelivery(r.Context(), orderID, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, updated)
}

func (h *OrderHandler) CancelOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	var req struct {
		Reason string `json:"reason"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	updated, err := h.procurementService.CancelOrder(r.Context(), orderID, req.Reason, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, updated)
}
