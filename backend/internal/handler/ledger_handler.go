package handler

import (
	"net/http"
	"strconv"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
)

type LedgerHandler struct {
	ledgerService *service.LedgerService
}

func NewLedgerHandler(ledgerService *service.LedgerService) *LedgerHandler {
	return &LedgerHandler{ledgerService: ledgerService}
}

func (h *LedgerHandler) GetRecent(w http.ResponseWriter, r *http.Request) {
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 20
	}

	entries, err := h.ledgerService.GetRecentMovements(r.Context(), limit)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, entries)
}

func (h *LedgerHandler) List(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))

	filter := domain.LedgerFilter{
		Limit:  limit,
		Offset: offset,
	}

	if a := q.Get("asset_id"); a != "" {
		filter.AssetID = &a
	}
	if i := q.Get("item_id"); i != "" {
		filter.ItemID = &i
	}
	if m := q.Get("movement_type"); m != "" {
		mt := domain.MovementType(m)
		filter.MovementType = &mt
	}
	if u := q.Get("user_id"); u != "" {
		filter.UserID = &u
	}
	if start := q.Get("start_date"); start != "" {
		if t, err := time.Parse(time.RFC3339, start); err == nil {
			filter.StartDate = &t
		}
	}
	if end := q.Get("end_date"); end != "" {
		if t, err := time.Parse(time.RFC3339, end); err == nil {
			filter.EndDate = &t
		}
	}

	entries, total, err := h.ledgerService.FilterLedger(r.Context(), filter)
	if err != nil {
		Error(w, err)
		return
	}

	JSONWithMeta(w, http.StatusOK, entries, PageMeta{
		Total:  total,
		Limit:  filter.Limit,
		Offset: filter.Offset,
	})
}
