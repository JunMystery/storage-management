package handler

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type DocumentTemplateHandler struct {
	tmplRepo       domain.DocumentTemplateRepository
	presetRepo     domain.DocumentTemplatePresetRepository
	previewService *service.DocumentPreviewService
}

func NewDocumentTemplateHandler(
	tmplRepo domain.DocumentTemplateRepository,
	presetRepo domain.DocumentTemplatePresetRepository,
	previewService *service.DocumentPreviewService,
) *DocumentTemplateHandler {
	return &DocumentTemplateHandler{
		tmplRepo:       tmplRepo,
		presetRepo:     presetRepo,
		previewService: previewService,
	}
}

func (h *DocumentTemplateHandler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.tmplRepo.List(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, list)
}

func (h *DocumentTemplateHandler) GetByCode(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	tmpl, err := h.tmplRepo.GetByCode(r.Context(), code)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, tmpl)
}

type UpdateTemplateXMLRequest struct {
	XMLContent string `json:"xml_content"`
}

func (h *DocumentTemplateHandler) UpdateXML(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	var req UpdateTemplateXMLRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.XMLContent == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := h.tmplRepo.UpdateXML(r.Context(), code, req.XMLContent); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"status": "ok", "message": "Template updated successfully"})
}

func (h *DocumentTemplateHandler) Preview(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	var req struct {
		XMLContent string `json:"xml_content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	res, err := h.previewService.PreviewTemplate(code, req.XMLContent)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, res)
}

func (h *DocumentTemplateHandler) RestoreDefault(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	tmpl, err := h.previewService.RestoreDefault(r.Context(), code)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, tmpl)
}

func (h *DocumentTemplateHandler) ListPresets(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	presets, err := h.presetRepo.ListByTemplateCode(r.Context(), code)
	if err != nil {
		Error(w, err)
		return
	}
	if presets == nil {
		presets = []domain.DocumentTemplatePreset{}
	}
	JSON(w, http.StatusOK, presets)
}

func (h *DocumentTemplateHandler) SavePreset(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	slotStr := chi.URLParam(r, "slot")
	slot, err := strconv.Atoi(slotStr)
	if err != nil || slot < 1 || slot > 3 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	var req struct {
		Name       string `json:"name"`
		XMLContent string `json:"xml_content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.XMLContent == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	name := req.Name
	if name == "" {
		name = fmt.Sprintf("Mẫu %d", slot)
	}

	preset := &domain.DocumentTemplatePreset{
		TemplateCode: code,
		SlotNumber:   slot,
		Name:         name,
		XMLContent:   req.XMLContent,
		UpdatedAt:    time.Now().UTC(),
	}

	if err := h.presetRepo.SavePreset(r.Context(), preset); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, preset)
}

func (h *DocumentTemplateHandler) DeletePreset(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")
	slotStr := chi.URLParam(r, "slot")
	slot, err := strconv.Atoi(slotStr)
	if err != nil || slot < 1 || slot > 3 {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if err := h.presetRepo.DeletePreset(r.Context(), code, slot); err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, map[string]string{"message": "Preset deleted successfully"})
}
