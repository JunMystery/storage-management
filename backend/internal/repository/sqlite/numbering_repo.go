package sqlite

import (
	"context"
	"database/sql"
	"fmt"
	"sync"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type NumberingRepo struct {
	db *DB
	mu sync.Mutex
}

func NewNumberingRepo(db *DB) *NumberingRepo {
	return &NumberingRepo{db: db}
}

func (r *NumberingRepo) ListRules(ctx context.Context) ([]domain.NumberingRule, error) {
	query := `
		SELECT entity_type, prefix, pattern, reset_period, current_sequence, last_reset_year, last_reset_month, updated_at
		FROM numbering_rules
		ORDER BY entity_type ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var rules []domain.NumberingRule
	for rows.Next() {
		var nr domain.NumberingRule
		if err := rows.Scan(
			&nr.EntityType,
			&nr.Prefix,
			&nr.Pattern,
			&nr.ResetPeriod,
			&nr.CurrentSequence,
			&nr.LastResetYear,
			&nr.LastResetMonth,
			&nr.UpdatedAt,
		); err != nil {
			return nil, err
		}
		rules = append(rules, nr)
	}
	return rules, nil
}

func (r *NumberingRepo) GetRule(ctx context.Context, entityType string) (*domain.NumberingRule, error) {
	query := `
		SELECT entity_type, prefix, pattern, reset_period, current_sequence, last_reset_year, last_reset_month, updated_at
		FROM numbering_rules
		WHERE entity_type = ?
	`
	var nr domain.NumberingRule
	err := r.db.QueryRowContext(ctx, query, entityType).Scan(
		&nr.EntityType,
		&nr.Prefix,
		&nr.Pattern,
		&nr.ResetPeriod,
		&nr.CurrentSequence,
		&nr.LastResetYear,
		&nr.LastResetMonth,
		&nr.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &nr, nil
}

func (r *NumberingRepo) UpdateRule(ctx context.Context, rule *domain.NumberingRule) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	query := `
		UPDATE numbering_rules
		SET prefix = ?, pattern = ?, reset_period = ?, current_sequence = ?, updated_at = ?
		WHERE entity_type = ?
	`
	res, err := r.db.ExecContext(ctx, query, rule.Prefix, rule.Pattern, rule.ResetPeriod, rule.CurrentSequence, time.Now().UTC(), rule.EntityType)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *NumberingRepo) GenerateNextNumber(ctx context.Context, entityType string, deptCode string, locCode string) (string, error) {
	r.mu.Lock()
	defer r.mu.Unlock()

	rule, err := r.GetRule(ctx, entityType)
	if err != nil {
		return "", fmt.Errorf("failed to load numbering rule: %w", err)
	}

	now := time.Now().UTC()
	curYear := now.Year()
	curMonth := int(now.Month())

	nextSeq := rule.CurrentSequence + 1
	lastYear := rule.LastResetYear
	lastMonth := rule.LastResetMonth

	switch rule.ResetPeriod {
	case domain.ResetPeriodYearly:
		if curYear > rule.LastResetYear {
			nextSeq = 1
			lastYear = curYear
			lastMonth = curMonth
		}
	case domain.ResetPeriodMonthly:
		if curYear > rule.LastResetYear || (curYear == rule.LastResetYear && curMonth > rule.LastResetMonth) {
			nextSeq = 1
			lastYear = curYear
			lastMonth = curMonth
		}
	}

	updateQuery := `
		UPDATE numbering_rules
		SET current_sequence = ?, last_reset_year = ?, last_reset_month = ?, updated_at = ?
		WHERE entity_type = ?
	`
	if _, err := r.db.ExecContext(ctx, updateQuery, nextSeq, lastYear, lastMonth, now, entityType); err != nil {
		return "", fmt.Errorf("failed to increment sequence: %w", err)
	}

	return domain.FormatPattern(rule.Pattern, rule.Prefix, now, nextSeq, deptCode, locCode), nil
}
