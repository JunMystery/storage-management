package sqlite

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type DocumentTemplatePresetRepository struct {
	db *DB
}

func NewDocumentTemplatePresetRepository(db *DB) *DocumentTemplatePresetRepository {
	return &DocumentTemplatePresetRepository{db: db}
}

func (r *DocumentTemplatePresetRepository) ListByTemplateCode(ctx context.Context, code string) ([]domain.DocumentTemplatePreset, error) {
	query := `
		SELECT id, template_code, slot_number, name, xml_content, updated_at
		FROM document_template_presets
		WHERE template_code = ?
		ORDER BY slot_number ASC`

	rows, err := r.db.QueryContext(ctx, query, code)
	if err != nil {
		return nil, fmt.Errorf("failed to query presets: %w", err)
	}
	defer rows.Close()

	var presets []domain.DocumentTemplatePreset
	for rows.Next() {
		var p domain.DocumentTemplatePreset
		var updatedAt string
		if err := rows.Scan(&p.ID, &p.TemplateCode, &p.SlotNumber, &p.Name, &p.XMLContent, &updatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan preset: %w", err)
		}
		if t, err := time.Parse(time.RFC3339, updatedAt); err == nil {
			p.UpdatedAt = t
		} else if t, err := time.Parse("2006-01-02 15:04:05", updatedAt); err == nil {
			p.UpdatedAt = t
		} else {
			p.UpdatedAt = time.Now().UTC()
		}
		presets = append(presets, p)
	}

	return presets, nil
}

func (r *DocumentTemplatePresetRepository) SavePreset(ctx context.Context, preset *domain.DocumentTemplatePreset) error {
	if preset.SlotNumber < 1 || preset.SlotNumber > 3 {
		return errors.New("slot number must be between 1 and 3")
	}
	if preset.ID == "" {
		preset.ID = uuid.NewString()
	}
	if preset.UpdatedAt.IsZero() {
		preset.UpdatedAt = time.Now().UTC()
	}

	query := `
		INSERT INTO document_template_presets (id, template_code, slot_number, name, xml_content, updated_at)
		VALUES (?, ?, ?, ?, ?, ?)
		ON CONFLICT(template_code, slot_number) DO UPDATE SET
			name = excluded.name,
			xml_content = excluded.xml_content,
			updated_at = excluded.updated_at`

	_, err := r.db.ExecContext(ctx, query,
		preset.ID,
		preset.TemplateCode,
		preset.SlotNumber,
		preset.Name,
		preset.XMLContent,
		preset.UpdatedAt.Format(time.RFC3339),
	)
	if err != nil {
		return fmt.Errorf("failed to save template preset: %w", err)
	}

	return nil
}

func (r *DocumentTemplatePresetRepository) DeletePreset(ctx context.Context, code string, slot int) error {
	query := `DELETE FROM document_template_presets WHERE template_code = ? AND slot_number = ?`
	_, err := r.db.ExecContext(ctx, query, code, slot)
	if err != nil {
		return fmt.Errorf("failed to delete preset: %w", err)
	}
	return nil
}
