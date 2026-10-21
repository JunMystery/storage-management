package handler

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/go-chi/chi/v5"
)

type NumberingHandler struct {
	repo domain.NumberingRepository
}

func NewNumberingHandler(repo domain.NumberingRepository) *NumberingHandler {
	return &NumberingHandler{repo: repo}
}

func (h *NumberingHandler) ListRules(w http.ResponseWriter, r *http.Request) {
	rules, err := h.repo.ListRules(r.Context())
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, rules)
}

type UpdateNumberingRuleRequest struct {
	Prefix          string `json:"prefix"`
	Pattern         string `json:"pattern"`
	ResetPeriod     string `json:"reset_period"`
	CurrentSequence int64  `json:"current_sequence"`
}

func (h *NumberingHandler) UpdateRule(w http.ResponseWriter, r *http.Request) {
	entityType := chi.URLParam(r, "entity_type")
	if entityType == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	var req UpdateNumberingRuleRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	if req.Prefix == "" || req.Pattern == "" {
		Error(w, domain.ErrInvalidInput)
		return
	}

	rule := &domain.NumberingRule{
		EntityType:      entityType,
		Prefix:          req.Prefix,
		Pattern:         req.Pattern,
		ResetPeriod:     req.ResetPeriod,
		CurrentSequence: req.CurrentSequence,
	}

	if err := h.repo.UpdateRule(r.Context(), rule); err != nil {
		Error(w, err)
		return
	}

	updated, err := h.repo.GetRule(r.Context(), entityType)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, updated)
}

type PreviewPatternRequest struct {
	Prefix   string `json:"prefix"`
	Pattern  string `json:"pattern"`
	Sequence int64  `json:"sequence"`
	DeptCode string `json:"dept_code"`
	LocCode  string `json:"loc_code"`
}

type PreviewPatternResponse struct {
	Sample string `json:"sample"`
}

func (h *NumberingHandler) PreviewRule(w http.ResponseWriter, r *http.Request) {
	var req PreviewPatternRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	seq := req.Sequence
	if seq <= 0 {
		seq = 1
	}

	sample := domain.FormatPattern(req.Pattern, req.Prefix, time.Now().UTC(), seq, req.DeptCode, req.LocCode)
	JSON(w, http.StatusOK, PreviewPatternResponse{Sample: sample})
}
