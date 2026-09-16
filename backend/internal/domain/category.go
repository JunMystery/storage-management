package domain

import (
	"context"
	"errors"
	"time"
)

var (
	ErrCategoryNotFound    = errors.New("category not found")
	ErrCategoryHasChildren = errors.New("cannot delete category that contains subcategories")
	ErrCategoryHasItems    = errors.New("cannot delete category that contains items")
	ErrCategoryCodeExists  = errors.New("category code already exists")
)

type CategoryClassification string

const (
	ClassificationGeneral    CategoryClassification = "general"
	ClassificationHardware   CategoryClassification = "hardware_asset"
	ClassificationConsumable CategoryClassification = "consumable_part"
)

type Category struct {
	ID                   string                 `json:"id"`
	ParentID             *string                `json:"parent_id,omitempty"`
	Code                 string                 `json:"code"`
	Name                 string                 `json:"name"`
	Description          string                 `json:"description,omitempty"`
	Icon                 string                 `json:"icon"`
	Color                string                 `json:"color"`
	LevelDepth           int                    `json:"level_depth"`
	SortOrder            int                    `json:"sort_order"`
	IDPath               string                 `json:"id_path"`
	NamePath             string                 `json:"name_path"`
	Classification       CategoryClassification `json:"classification"`
	AttributesSchemaJSON string                 `json:"attributes_schema_json,omitempty"`
	IsActive             bool                   `json:"is_active"`
	ItemCount            int                    `json:"item_count"`
	CreatedAt            time.Time              `json:"created_at"`
	UpdatedAt            time.Time              `json:"updated_at"`
}

type CategoryTreeNode struct {
	Category
	Children []*CategoryTreeNode `json:"children"`
}

type CategoryRepository interface {
	Create(ctx context.Context, cat *Category) error
	GetByID(ctx context.Context, id string) (*Category, error)
	GetByCode(ctx context.Context, code string) (*Category, error)
	ListAll(ctx context.Context) ([]Category, error)
	ListChildren(ctx context.Context, parentID *string) ([]Category, error)
	Update(ctx context.Context, cat *Category) error
	Delete(ctx context.Context, id string) error
	CountChildren(ctx context.Context, id string) (int, error)
	CountItems(ctx context.Context, id string) (int, error)
	UpdateSubtreePaths(ctx context.Context, oldIDPath, newIDPath, oldNamePath, newNamePath string) error
}
