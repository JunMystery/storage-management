package handler

import (
	"encoding/json"
	"net/http"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type DocumentHandler struct {
	docService      *service.DocumentTemplateService
	transferService *service.TransferService
	warrantyService *service.WarrantyService
}

func NewDocumentHandler(
	docService *service.DocumentTemplateService,
	transferService *service.TransferService,
	warrantyService *service.WarrantyService,
) *DocumentHandler {
	return &DocumentHandler{
		docService:      docService,
		transferService: transferService,
		warrantyService: warrantyService,
	}
}

// GetTransferDocument returns XML or JSON payload of the rendered transfer document.
func (h *DocumentHandler) GetTransferDocument(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	t, err := h.transferService.GetTransfer(r.Context(), id)
	if err != nil || t == nil {
		Error(w, domain.ErrNotFound)
		return
	}

	operatorName := "Admin / System"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		operatorName = claims.Username
	}

	xmlDoc, htmlPrint, err := h.docService.RenderTransferDocument(r.Context(), t, t.Items, operatorName)
	if err != nil {
		Error(w, err)
		return
	}

	if r.URL.Query().Get("format") == "xml" {
		w.Header().Set("Content-Type", "application/xml; charset=utf-8")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(xmlDoc))
		return
	}

	JSON(w, http.StatusOK, map[string]interface{}{
		"transfer_id":     t.ID,
		"transfer_number": t.TransferNumber,
		"xml_content":     xmlDoc,
		"print_html":      htmlPrint,
	})
}

// GetTransferPrint returns the standalone printable A4 HTML view for browser printing.
func (h *DocumentHandler) GetTransferPrint(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	t, err := h.transferService.GetTransfer(r.Context(), id)
	if err != nil || t == nil {
		http.Error(w, "Transfer not found", http.StatusNotFound)
		return
	}

	operatorName := "Admin / System"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		operatorName = claims.Username
	}

	_, htmlPrint, err := h.docService.RenderTransferDocument(r.Context(), t, t.Items, operatorName)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte(htmlPrint))
}

// SendAssetToWarranty dispatches an asset to warranty status and returns XML/HTML documents.
func (h *DocumentHandler) SendAssetToWarranty(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var req service.SendWarrantyInput
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	operatorName := "Admin"
	if claims := GetUserFromContext(r.Context()); claims != nil {
		operatorName = claims.Username
	}

	res, err := h.warrantyService.SendToWarranty(r.Context(), id, req, operatorName)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, res)
}
