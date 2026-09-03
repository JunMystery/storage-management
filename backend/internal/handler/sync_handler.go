package handler

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

type SyncHandler struct {
	syncService *service.SyncService
}

func NewSyncHandler(syncService *service.SyncService) *SyncHandler {
	return &SyncHandler{syncService: syncService}
}

func (h *SyncHandler) GetDelta(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()

	var since time.Time
	if sinceStr := q.Get("since"); sinceStr != "" {
		parsed, err := time.Parse(time.RFC3339, sinceStr)
		if err != nil {
			// Also support millisecond/nanosecond RFC3339 formats
			parsed, err = time.Parse(time.RFC3339Nano, sinceStr)
			if err != nil {
				Error(w, domain.ErrInvalidInput)
				return
			}
		}
		since = parsed
	}

	limit, _ := strconv.Atoi(q.Get("limit"))
	var entities []string
	if ent := q.Get("entities"); ent != "" {
		entities = strings.Split(ent, ",")
	}

	req := domain.DeltaSyncRequest{
		Since:    since,
		Entities: entities,
		Limit:    limit,
	}

	res, err := h.syncService.GetDelta(r.Context(), req)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, res)
}

func (h *SyncHandler) Pull(w http.ResponseWriter, r *http.Request) {
	var req domain.DeltaSyncRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		Error(w, domain.ErrInvalidInput)
		return
	}

	res, err := h.syncService.GetDelta(r.Context(), req)
	if err != nil {
		Error(w, err)
		return
	}

	JSON(w, http.StatusOK, res)
}
