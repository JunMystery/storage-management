package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

func (h *OrderHandler) ReceiveAssets(w http.ResponseWriter, r *http.Request) {
	var req domain.BatchReceiveAssetsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	res, err := h.procurementService.BatchReceiveAssets(r.Context(), req, userID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, res)
}

func (h *OrderHandler) ReceiveItem(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	var req struct {
		OrderItemID      string                          `json:"order_item_id"`
		Quantity         int                             `json:"quantity"`
		TargetLocationID string                          `json:"target_location_id"`
		AssetsData       []service.ReceiveAssetItemInput `json:"assets_data,omitempty"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	if err := h.procurementService.ReceiveOrderItem(
		r.Context(),
		orderID,
		req.OrderItemID,
		req.Quantity,
		req.TargetLocationID,
		userID,
		req.AssetsData,
	); err != nil {
		Error(w, err)
		return
	}

	refreshed, err := h.procurementService.GetOrderByID(r.Context(), orderID)
	if err != nil {
		JSON(w, http.StatusOK, map[string]string{"message": "Item received successfully"})
		return
	}
	JSON(w, http.StatusOK, refreshed)
}

func (h *OrderHandler) BatchIntakePO(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	var req domain.BatchPOIntakeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}
	if req.OrderID == "" {
		req.OrderID = orderID
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	res, err := h.procurementService.BatchIntakePO(r.Context(), req, userID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, res)
}
