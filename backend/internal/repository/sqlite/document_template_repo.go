package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type DocumentTemplateRepo struct {
	db *DB
}

func NewDocumentTemplateRepo(db *DB) *DocumentTemplateRepo {
	return &DocumentTemplateRepo{db: db}
}

func (r *DocumentTemplateRepo) GetByCode(ctx context.Context, code string) (*domain.DocumentTemplate, error) {
	query := `
		SELECT id, code, name, template_type, xml_content, COALESCE(description, ''), is_active, created_at, updated_at
		FROM document_templates
		WHERE code = ? AND is_active = 1
		LIMIT 1
	`
	row := r.db.QueryRowContext(ctx, query, code)

	var t domain.DocumentTemplate
	var desc string
	err := row.Scan(&t.ID, &t.Code, &t.Name, &t.TemplateType, &t.XMLContent, &desc, &t.IsActive, &t.CreatedAt, &t.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, domain.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	t.Description = desc
	return &t, nil
}

func (r *DocumentTemplateRepo) List(ctx context.Context) ([]domain.DocumentTemplate, error) {
	query := `
		SELECT id, code, name, template_type, xml_content, COALESCE(description, ''), is_active, created_at, updated_at
		FROM document_templates
		ORDER BY template_type ASC, name ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]domain.DocumentTemplate, 0)
	for rows.Next() {
		var t domain.DocumentTemplate
		var desc string
		if err := rows.Scan(&t.ID, &t.Code, &t.Name, &t.TemplateType, &t.XMLContent, &desc, &t.IsActive, &t.CreatedAt, &t.UpdatedAt); err != nil {
			return nil, err
		}
		t.Description = desc
		list = append(list, t)
	}
	return list, rows.Err()
}

func (r *DocumentTemplateRepo) UpdateXML(ctx context.Context, code string, xmlContent string) error {
	now := time.Now().UTC()
	query := `
		UPDATE document_templates
		SET xml_content = ?, updated_at = ?
		WHERE code = ?
	`
	res, err := r.db.ExecContext(ctx, query, xmlContent, now, code)
	if err != nil {
		return err
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *DocumentTemplateRepo) Create(ctx context.Context, t *domain.DocumentTemplate) error {
	if t.ID == "" {
		t.ID = uuid.NewString()
	}
	now := time.Now().UTC()
	t.CreatedAt = now
	t.UpdatedAt = now

	query := `
		INSERT INTO document_templates (id, code, name, template_type, xml_content, description, is_active, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query, t.ID, t.Code, t.Name, t.TemplateType, t.XMLContent, t.Description, t.IsActive, t.CreatedAt, t.UpdatedAt)
	return err
}
