package domain

import (
	"context"
	"time"
)

type DocumentTemplate struct {
	ID           string    `json:"id"`
	Code         string    `json:"code"`
	Name         string    `json:"name"`
	TemplateType string    `json:"template_type"`
	XMLContent   string    `json:"xml_content"`
	Description  string    `json:"description,omitempty"`
	IsActive     bool      `json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type DocumentTemplateRepository interface {
	GetByCode(ctx context.Context, code string) (*DocumentTemplate, error)
	List(ctx context.Context) ([]DocumentTemplate, error)
	UpdateXML(ctx context.Context, code string, xmlContent string) error
	Create(ctx context.Context, tmpl *DocumentTemplate) error
}

type DocumentTemplatePreset struct {
	ID           string    `json:"id"`
	TemplateCode string    `json:"template_code"`
	SlotNumber   int       `json:"slot_number"`
	Name         string    `json:"name"`
	XMLContent   string    `json:"xml_content"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type DocumentTemplatePresetRepository interface {
	ListByTemplateCode(ctx context.Context, code string) ([]DocumentTemplatePreset, error)
	SavePreset(ctx context.Context, preset *DocumentTemplatePreset) error
	DeletePreset(ctx context.Context, code string, slot int) error
}
