package sqlite

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type CategoryRepo struct {
	db *DB
}

func NewCategoryRepo(db *DB) *CategoryRepo {
	return &CategoryRepo{db: db}
}

func (r *CategoryRepo) Create(ctx context.Context, cat *domain.Category) error {
	cat.IDPath = "/" + cat.ID
	cat.NamePath = cat.Name
	cat.LevelDepth = 0

	if cat.ParentID != nil && *cat.ParentID != "" {
		var pIDPath, pNamePath string
		var pDepth int
		err := r.db.QueryRowContext(ctx,
			`SELECT id_path, name_path, level_depth FROM categories WHERE id = ?`, *cat.ParentID,
		).Scan(&pIDPath, &pNamePath, &pDepth)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return domain.ErrCategoryNotFound
			}
			return err
		}
		cat.IDPath = pIDPath + "/" + cat.ID
		cat.NamePath = pNamePath + " > " + cat.Name
		cat.LevelDepth = pDepth + 1
	}

	cat.CreatedAt = time.Now().UTC()
	cat.UpdatedAt = cat.CreatedAt

	query := `
		INSERT INTO categories (
			id, parent_id, code, name, description, icon, color,
			level_depth, sort_order, id_path, name_path, classification,
			attributes_schema_json, is_active, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := r.db.ExecContext(ctx, query,
		cat.ID, cat.ParentID, cat.Code, cat.Name, cat.Description, cat.Icon, cat.Color,
		cat.LevelDepth, cat.SortOrder, cat.IDPath, cat.NamePath, cat.Classification,
		cat.AttributesSchemaJSON, cat.IsActive, cat.CreatedAt, cat.UpdatedAt,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") && strings.Contains(err.Error(), "code") {
			return domain.ErrCategoryCodeExists
		}
		return err
	}
	return nil
}

func (r *CategoryRepo) GetByID(ctx context.Context, id string) (*domain.Category, error) {
	query := `
		SELECT c.id, c.parent_id, c.code, c.name, c.description, c.icon, c.color,
		       c.level_depth, c.sort_order, c.id_path, c.name_path, c.classification,
		       COALESCE(c.attributes_schema_json, ''), c.is_active, c.created_at, c.updated_at,
		       (SELECT COUNT(*) FROM items i WHERE i.category_id = c.id) as item_count
		FROM categories c
		WHERE c.id = ?
	`
	var cat domain.Category
	var pID, desc sql.NullString
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&cat.ID, &pID, &cat.Code, &cat.Name, &desc, &cat.Icon, &cat.Color,
		&cat.LevelDepth, &cat.SortOrder, &cat.IDPath, &cat.NamePath, &cat.Classification,
		&cat.AttributesSchemaJSON, &cat.IsActive, &cat.CreatedAt, &cat.UpdatedAt,
		&cat.ItemCount,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrCategoryNotFound
		}
		return nil, err
	}
	if pID.Valid {
		cat.ParentID = &pID.String
	}
	if desc.Valid {
		cat.Description = desc.String
	}
	return &cat, nil
}

func (r *CategoryRepo) GetByCode(ctx context.Context, code string) (*domain.Category, error) {
	var id string
	err := r.db.QueryRowContext(ctx, `SELECT id FROM categories WHERE code = ?`, code).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, domain.ErrCategoryNotFound
		}
		return nil, err
	}
	return r.GetByID(ctx, id)
}

func (r *CategoryRepo) ListAll(ctx context.Context) ([]domain.Category, error) {
	query := `
		SELECT c.id, c.parent_id, c.code, c.name, c.description, c.icon, c.color,
		       c.level_depth, c.sort_order, c.id_path, c.name_path, c.classification,
		       COALESCE(c.attributes_schema_json, ''), c.is_active, c.created_at, c.updated_at,
		       (SELECT COUNT(*) FROM items i WHERE i.category_id = c.id) as item_count
		FROM categories c
		ORDER BY c.level_depth ASC, c.sort_order ASC, c.name ASC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []domain.Category
	for rows.Next() {
		var cat domain.Category
		var pID, desc sql.NullString
		if err := rows.Scan(
			&cat.ID, &pID, &cat.Code, &cat.Name, &desc, &cat.Icon, &cat.Color,
			&cat.LevelDepth, &cat.SortOrder, &cat.IDPath, &cat.NamePath, &cat.Classification,
			&cat.AttributesSchemaJSON, &cat.IsActive, &cat.CreatedAt, &cat.UpdatedAt,
			&cat.ItemCount,
		); err != nil {
			return nil, err
		}
		if pID.Valid {
			cat.ParentID = &pID.String
		}
		if desc.Valid {
			cat.Description = desc.String
		}
		result = append(result, cat)
	}
	return result, nil
}

func (r *CategoryRepo) ListChildren(ctx context.Context, parentID *string) ([]domain.Category, error) {
	var query string
	var args []interface{}
	if parentID == nil || *parentID == "" {
		query = `SELECT id FROM categories WHERE parent_id IS NULL ORDER BY sort_order ASC, name ASC`
	} else {
		query = `SELECT id FROM categories WHERE parent_id = ? ORDER BY sort_order ASC, name ASC`
		args = append(args, *parentID)
	}
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var ids []string
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}

	var result []domain.Category
	for _, id := range ids {
		c, err := r.GetByID(ctx, id)
		if err != nil {
			return nil, err
		}
		result = append(result, *c)
	}
	return result, nil
}

func (r *CategoryRepo) Update(ctx context.Context, cat *domain.Category) error {
	cat.UpdatedAt = time.Now().UTC()
	query := `
		UPDATE categories SET
			code = ?, name = ?, description = ?, icon = ?, color = ?,
			sort_order = ?, classification = ?, attributes_schema_json = ?,
			is_active = ?, name_path = ?, updated_at = ?
		WHERE id = ?
	`
	_, err := r.db.ExecContext(ctx, query,
		cat.Code, cat.Name, cat.Description, cat.Icon, cat.Color,
		cat.SortOrder, cat.Classification, cat.AttributesSchemaJSON,
		cat.IsActive, cat.NamePath, cat.UpdatedAt, cat.ID,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") && strings.Contains(err.Error(), "code") {
			return domain.ErrCategoryCodeExists
		}
		return err
	}
	return nil
}

func (r *CategoryRepo) Delete(ctx context.Context, id string) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM categories WHERE id = ?`, id)
	return err
}

func (r *CategoryRepo) CountChildren(ctx context.Context, id string) (int, error) {
	var count int
	err := r.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM categories WHERE parent_id = ?`, id).Scan(&count)
	return count, err
}

func (r *CategoryRepo) CountItems(ctx context.Context, id string) (int, error) {
	var count int
	err := r.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM items WHERE category_id = ?`, id).Scan(&count)
	return count, err
}

func (r *CategoryRepo) UpdateSubtreePaths(ctx context.Context, oldIDPath, newIDPath, oldNamePath, newNamePath string) error {
	query := `
		UPDATE categories
		SET id_path = ? || SUBSTR(id_path, ?),
		    name_path = ? || SUBSTR(name_path, ?)
		WHERE id_path LIKE ?
	`
	_, err := r.db.ExecContext(ctx, query,
		newIDPath, len(oldIDPath)+1,
		newNamePath, len(oldNamePath)+1,
		oldIDPath+"/%",
	)
	if err != nil {
		return fmt.Errorf("failed to update subtree paths: %w", err)
	}

	// Also update the category string on items linked to any of these categories
	itemUpdateQuery := `
		UPDATE items
		SET category = (SELECT name_path FROM categories WHERE categories.id = items.category_id)
		WHERE category_id IN (SELECT id FROM categories WHERE id_path LIKE ?)
	`
	_, _ = r.db.ExecContext(ctx, itemUpdateQuery, oldIDPath+"%")
	return nil
}
