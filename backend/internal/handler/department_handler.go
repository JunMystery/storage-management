package handler

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

type DepartmentHandler struct {
	deptService *service.DepartmentService
}

func NewDepartmentHandler(deptService *service.DepartmentService) *DepartmentHandler {
	return &DepartmentHandler{deptService: deptService}
}

func (h *DepartmentHandler) ListDepartments(w http.ResponseWriter, r *http.Request) {
	list, err := h.deptService.ListDepartments(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, list)
}

func (h *DepartmentHandler) GetDepartment(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	dept, err := h.deptService.GetDepartment(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, dept)
}

func (h *DepartmentHandler) CreateDepartment(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Code        string `json:"code"`
		Name        string `json:"name"`
		Description string `json:"description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	dept, err := h.deptService.CreateDepartment(r.Context(), input.Code, input.Name, input.Description)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, dept)
}

func (h *DepartmentHandler) UpdateDepartment(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var input struct {
		Code        string `json:"code"`
		Name        string `json:"name"`
		Description string `json:"description"`
		IsActive    bool   `json:"is_active"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	dept, err := h.deptService.UpdateDepartment(r.Context(), id, input.Code, input.Name, input.Description, input.IsActive)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, dept)
}

func (h *DepartmentHandler) DeleteDepartment(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.deptService.DeleteDepartment(r.Context(), id); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "department deleted"})
}

func (h *DepartmentHandler) ListMembers(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	members, err := h.deptService.GetDepartmentMembers(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, members)
}

func (h *DepartmentHandler) AssignMember(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var input struct {
		UserID    string                `json:"user_id"`
		Role      domain.DepartmentRole `json:"role"`
		IsPrimary bool                  `json:"is_primary"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := h.deptService.AssignMember(r.Context(), input.UserID, id, input.Role, input.IsPrimary); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "member assigned"})
}

func (h *DepartmentHandler) RemoveMember(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	userID := chi.URLParam(r, "userId")
	if err := h.deptService.RemoveMember(r.Context(), userID, id); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "member removed"})
}

func (h *DepartmentHandler) AcceptCrossDeptTransfer(w http.ResponseWriter, r *http.Request) {
	transferID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := ""
	if claims != nil {
		userID = claims.UserID
	}

	if err := h.deptService.AcceptCrossDeptTransfer(r.Context(), transferID, userID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "cross-department transfer accepted"})
}

func (h *DepartmentHandler) RejectCrossDeptTransfer(w http.ResponseWriter, r *http.Request) {
	transferID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := ""
	if claims != nil {
		userID = claims.UserID
	}

	var input struct {
		Reason string `json:"reason"`
	}
	_ = json.NewDecoder(r.Body).Decode(&input)

	if err := h.deptService.RejectCrossDeptTransfer(r.Context(), transferID, userID, input.Reason); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "cross-department transfer rejected"})
}

func (h *DepartmentHandler) GetMyDepartments(w http.ResponseWriter, r *http.Request) {
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	if claims == nil || claims.UserID == "" {
		Error(w, domain.ErrUnauthorized)
		return
	}
	list, err := h.deptService.GetUserDepartments(r.Context(), claims.UserID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, list)
}

func (h *DepartmentHandler) ListPendingTransfers(w http.ResponseWriter, r *http.Request) {
	deptID := r.URL.Query().Get("dept_id")
	transfers, err := h.deptService.ListPendingTransfers(r.Context(), deptID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, transfers)
}

func (h *DepartmentHandler) RegisterRoutes(r chi.Router) {
	r.Route("/departments", func(d chi.Router) {
		d.Get("/", h.ListDepartments)
		d.Get("/my", h.GetMyDepartments)
		d.Get("/{id}", h.GetDepartment)
		d.Post("/", h.CreateDepartment)
		d.Put("/{id}", h.UpdateDepartment)
		d.Delete("/{id}", h.DeleteDepartment)
		d.Get("/{id}/members", h.ListMembers)
		d.Post("/{id}/members", h.AssignMember)
		d.Delete("/{id}/members/{userId}", h.RemoveMember)
	})
	r.Route("/transfers/dept", func(tr chi.Router) {
		tr.Get("/pending", h.ListPendingTransfers)
		tr.Post("/{id}/accept", h.AcceptCrossDeptTransfer)
		tr.Post("/{id}/reject", h.RejectCrossDeptTransfer)
	})
}
