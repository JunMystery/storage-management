package handler

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type TransferHandler struct {
	transferService *service.TransferService
}

func NewTransferHandler(transferService *service.TransferService) *TransferHandler {
	return &TransferHandler{transferService: transferService}
}

// BatchTransfer handles atomic multi-item multi-destination relocations.
func (h *TransferHandler) BatchTransfer(w http.ResponseWriter, r *http.Request) {
	var req domain.BatchTransferRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	performedBy := "system"
	operatorName := ""
	if claims := GetUserFromContext(r.Context()); claims != nil {
		performedBy = claims.UserID
		operatorName = claims.Username
	} else if req.PerformedBy != "" {
		performedBy = req.PerformedBy
	}

	if operatorName != "" {
		if req.Reason == "" {
			req.Reason = "Staging Putaway (by " + operatorName + ")"
		} else if !strings.Contains(req.Reason, operatorName) {
			req.Reason = req.Reason + " (by " + operatorName + ")"
		}
	}

	res, err := h.transferService.ExecuteBatchTransfer(r.Context(), req, performedBy)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, res)
}

func (h *TransferHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	t, err := h.transferService.GetTransfer(r.Context(), id)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, t)
}
