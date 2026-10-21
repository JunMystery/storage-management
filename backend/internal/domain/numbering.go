package domain

import (
	"context"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"
)

const (
	EntityOrderPO      = "order_po"
	EntityAssetTag     = "asset_tag"
	EntityTransaction  = "transaction"
	EntityTransfer     = "transfer"
	EntityAuditSession = "audit_session"
)

const (
	ResetPeriodYearly  = "yearly"
	ResetPeriodMonthly = "monthly"
	ResetPeriodNever   = "never"
)

type NumberingRule struct {
	EntityType      string    `json:"entity_type"`
	Prefix          string    `json:"prefix"`
	Pattern         string    `json:"pattern"`
	ResetPeriod     string    `json:"reset_period"`
	CurrentSequence int64     `json:"current_sequence"`
	LastResetYear   int       `json:"last_reset_year"`
	LastResetMonth  int       `json:"last_reset_month"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type NumberingRepository interface {
	ListRules(ctx context.Context) ([]NumberingRule, error)
	GetRule(ctx context.Context, entityType string) (*NumberingRule, error)
	UpdateRule(ctx context.Context, rule *NumberingRule) error
	GenerateNextNumber(ctx context.Context, entityType string, deptCode string, locCode string) (string, error)
}

var seqRegex = regexp.MustCompile(`\{SEQ(?::(\d+))?\}`)

// FormatPattern formats a pattern string with given tokens and sequence counter.
func FormatPattern(pattern, prefix string, t time.Time, seq int64, deptCode, locCode string) string {
	res := pattern
	if res == "" {
		res = "{PREFIX}-{YYYYMMDD}-{SEQ:4}"
	}

	res = strings.ReplaceAll(res, "{PREFIX}", prefix)
	res = strings.ReplaceAll(res, "{YYYY}", t.Format("2006"))
	res = strings.ReplaceAll(res, "{YY}", t.Format("06"))
	res = strings.ReplaceAll(res, "{MM}", t.Format("01"))
	res = strings.ReplaceAll(res, "{DD}", t.Format("02"))
	res = strings.ReplaceAll(res, "{YYYYMMDD}", t.Format("20060102"))

	dept := deptCode
	if dept == "" {
		dept = "HQ"
	}
	res = strings.ReplaceAll(res, "{DEPT}", dept)

	loc := locCode
	if loc == "" {
		loc = "MAIN"
	}
	res = strings.ReplaceAll(res, "{LOC}", loc)

	if !strings.Contains(pattern, "{SEQ") {
		res += fmt.Sprintf("-%04d", seq)
	}

	res = seqRegex.ReplaceAllStringFunc(res, func(match string) string {
		sub := seqRegex.FindStringSubmatch(match)
		digits := 4
		if len(sub) > 1 && sub[1] != "" {
			if d, err := strconv.Atoi(sub[1]); err == nil && d > 0 && d <= 12 {
				digits = d
			}
		}
		formatStr := fmt.Sprintf("%%0%dd", digits)
		return fmt.Sprintf(formatStr, seq)
	})

	return res
}
