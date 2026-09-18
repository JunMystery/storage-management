package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type OrderHandler struct {
	procurementService *service.ProcurementService
}

func NewOrderHandler(procurementService *service.ProcurementService) *OrderHandler {
	return &OrderHandler{procurementService: procurementService}
}

func (h *OrderHandler) ListOrders(w http.ResponseWriter, r *http.Request) {
	var orderType *domain.OrderType
	if ot := r.URL.Query().Get("type"); ot != "" {
		t := domain.OrderType(ot)
		orderType = &t
	}
	var status *domain.OrderStatus
	if st := r.URL.Query().Get("status"); st != "" {
		s := domain.OrderStatus(st)
		status = &s
	}

	orders, err := h.procurementService.ListOrders(r.Context(), orderType, status)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, orders)
}

func (h *OrderHandler) GetOrder(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	order, err := h.procurementService.GetOrderByID(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, order)
}

func (h *OrderHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var req domain.Order
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		req.AssignedUserID = &claims.UserID
	}

	order, err := h.procurementService.CreateDraftOrder(r.Context(), &req, userID, userName)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, order)
}

func (h *OrderHandler) AddOrderItem(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	var req domain.OrderItem
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	updatedOrder, err := h.procurementService.AddOrderItemWithAudit(r.Context(), orderID, &req, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, updatedOrder)
}

func (h *OrderHandler) GenerateAdHocPO(w http.ResponseWriter, r *http.Request) {
	var req domain.GenerateAdHocPORequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	userID := "system"
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims != nil {
		userID = claims.UserID
	}

	order, err := h.procurementService.GenerateAdHocPO(r.Context(), req, userID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, order)
}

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

func (h *OrderHandler) ApproveOrder(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	userName := "System"
	userRole := domain.RoleAdmin
	if claims != nil {
		userID = claims.UserID
		userName = claims.Username
		userRole = domain.Role(claims.Role)
	}

	approved, err := h.procurementService.ApproveOrderWithNumber(r.Context(), id, userID, userName, userRole)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, approved)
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

func (h *OrderHandler) ListInvoices(w http.ResponseWriter, r *http.Request) {
	invoices, err := h.procurementService.ListInvoices(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, invoices)
}

func (h *OrderHandler) CreateInvoice(w http.ResponseWriter, r *http.Request) {
	var req domain.Invoice
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	// Security: Prevent client from supplying server-side attachment file paths via raw JSON API
	req.AttachmentFilePath = ""
	req.FileName = ""
	req.FileSize = 0
	req.FileType = ""

	inv, err := h.procurementService.CreateInvoice(r.Context(), &req)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, inv)
}

func (h *OrderHandler) GetInvoice(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	inv, err := h.procurementService.GetInvoiceByID(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, inv)
}
