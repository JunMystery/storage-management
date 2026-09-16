package service

import (
	"context"
	"strings"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

type CategoryService struct {
	repo domain.CategoryRepository
}

func NewCategoryService(repo domain.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

type CreateCategoryInput struct {
	ParentID             *string                       `json:"parent_id,omitempty"`
	Code                 string                        `json:"code"`
	Name                 string                        `json:"name"`
	Description          string                        `json:"description,omitempty"`
	Icon                 string                        `json:"icon,omitempty"`
	Color                string                        `json:"color,omitempty"`
	SortOrder            int                           `json:"sort_order"`
	Classification       domain.CategoryClassification `json:"classification,omitempty"`
	AttributesSchemaJSON string                        `json:"attributes_schema_json,omitempty"`
}

type UpdateCategoryInput struct {
	Code                 string                        `json:"code"`
	Name                 string                        `json:"name"`
	Description          string                        `json:"description,omitempty"`
	Icon                 string                        `json:"icon,omitempty"`
	Color                string                        `json:"color,omitempty"`
	SortOrder            int                           `json:"sort_order"`
	Classification       domain.CategoryClassification `json:"classification,omitempty"`
	AttributesSchemaJSON string                        `json:"attributes_schema_json,omitempty"`
	IsActive             *bool                         `json:"is_active,omitempty"`
}

func (s *CategoryService) CreateCategory(ctx context.Context, input CreateCategoryInput) (*domain.Category, error) {
	code := strings.TrimSpace(strings.ToUpper(input.Code))
	name := strings.TrimSpace(input.Name)
	if code == "" || name == "" {
		return nil, domain.ErrInvalidInput
	}

	icon := strings.TrimSpace(input.Icon)
	if icon == "" {
		icon = "folder"
	}
	color := strings.TrimSpace(input.Color)
	if color == "" {
		color = "emerald"
	}
	classification := input.Classification
	if classification == "" {
		classification = domain.ClassificationGeneral
	}

	cat := &domain.Category{
		ID:                   uuid.New().String(),
		ParentID:             input.ParentID,
		Code:                 code,
		Name:                 name,
		Description:          input.Description,
		Icon:                 icon,
		Color:                color,
		SortOrder:            input.SortOrder,
		Classification:       classification,
		AttributesSchemaJSON: input.AttributesSchemaJSON,
		IsActive:             true,
	}

	if err := s.repo.Create(ctx, cat); err != nil {
		return nil, err
	}
	return cat, nil
}

func (s *CategoryService) UpdateCategory(ctx context.Context, id string, input UpdateCategoryInput) (*domain.Category, error) {
	cat, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	code := strings.TrimSpace(strings.ToUpper(input.Code))
	name := strings.TrimSpace(input.Name)
	if code == "" || name == "" {
		return nil, domain.ErrInvalidInput
	}

	oldNamePath := cat.NamePath
	cat.Code = code
	cat.Name = name
	cat.Description = input.Description
	if input.Icon != "" {
		cat.Icon = input.Icon
	}
	if input.Color != "" {
		cat.Color = input.Color
	}
	cat.SortOrder = input.SortOrder
	if input.Classification != "" {
		cat.Classification = input.Classification
	}
	cat.AttributesSchemaJSON = input.AttributesSchemaJSON
	if input.IsActive != nil {
		cat.IsActive = *input.IsActive
	}

	// Update self name_path
	if cat.ParentID == nil || *cat.ParentID == "" {
		cat.NamePath = cat.Name
	} else {
		parent, err := s.repo.GetByID(ctx, *cat.ParentID)
		if err == nil && parent != nil {
			cat.NamePath = parent.NamePath + " > " + cat.Name
		}
	}

	if err := s.repo.Update(ctx, cat); err != nil {
		return nil, err
	}

	// If name_path changed, update descendants
	if oldNamePath != cat.NamePath {
		_ = s.repo.UpdateSubtreePaths(ctx, cat.IDPath, cat.IDPath, oldNamePath, cat.NamePath)
	}

	return cat, nil
}

func (s *CategoryService) DeleteCategory(ctx context.Context, id string) error {
	childCount, err := s.repo.CountChildren(ctx, id)
	if err != nil {
		return err
	}
	if childCount > 0 {
		return domain.ErrCategoryHasChildren
	}

	itemCount, err := s.repo.CountItems(ctx, id)
	if err != nil {
		return err
	}
	if itemCount > 0 {
		return domain.ErrCategoryHasItems
	}

	return s.repo.Delete(ctx, id)
}

func (s *CategoryService) GetCategory(ctx context.Context, id string) (*domain.Category, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *CategoryService) ListCategoriesFlat(ctx context.Context) ([]domain.Category, error) {
	return s.repo.ListAll(ctx)
}

func (s *CategoryService) ListCategoriesTree(ctx context.Context) ([]*domain.CategoryTreeNode, error) {
	all, err := s.repo.ListAll(ctx)
	if err != nil {
		return nil, err
	}

	nodeMap := make(map[string]*domain.CategoryTreeNode, len(all))
	for _, c := range all {
		nodeMap[c.ID] = &domain.CategoryTreeNode{
			Category: c,
			Children: make([]*domain.CategoryTreeNode, 0),
		}
	}

	var roots []*domain.CategoryTreeNode
	for _, c := range all {
		node := nodeMap[c.ID]
		if c.ParentID == nil || *c.ParentID == "" {
			roots = append(roots, node)
		} else if parent, ok := nodeMap[*c.ParentID]; ok {
			parent.Children = append(parent.Children, node)
		} else {
			roots = append(roots, node)
		}
	}
	return roots, nil
}
