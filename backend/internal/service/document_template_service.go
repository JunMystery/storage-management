package service

import (
	"bytes"
	"context"
	"fmt"
	"html"
	textTemplate "text/template"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type DocumentTemplateService struct {
	tmplRepo  domain.DocumentTemplateRepository
	locRepo   domain.LocationRepository
	deptRepo  domain.DepartmentRepository
	assetRepo domain.AssetRepository
}

func NewDocumentTemplateService(
	tmplRepo domain.DocumentTemplateRepository,
	locRepo domain.LocationRepository,
	deptRepo domain.DepartmentRepository,
	assetRepo domain.AssetRepository,
) *DocumentTemplateService {
	return &DocumentTemplateService{
		tmplRepo:  tmplRepo,
		locRepo:   locRepo,
		deptRepo:  deptRepo,
		assetRepo: assetRepo,
	}
}



// RenderTransferDocument hydrates transfer data into the transfer_note XML and generates printable HTML.
func (s *DocumentTemplateService) RenderTransferDocument(ctx context.Context, t *domain.Transfer, items []domain.TransferItem, operatorName string) (string, string, error) {
	tmpl, err := s.tmplRepo.GetByCode(ctx, "transfer_note")
	xmlTmplContent := ""
	if err == nil && tmpl != nil && tmpl.XMLContent != "" {
		xmlTmplContent = tmpl.XMLContent
	} else {
		// Fallback default XML
		xmlTmplContent = `<?xml version="1.0" encoding="UTF-8"?>
<document type="transfer_note" title="PHIẾU ĐIỀU CHUYỂN THIẾT BỊ / VẬT TƯ">
  <metadata>
    <field key="ticket_number" label="Số phiếu">{{.TransferNumber}}</field>
    <field key="created_at" label="Ngày lập">{{.FormattedDate}}</field>
    <field key="from_dept" label="Đơn vị chuyển">{{.SourceDeptName}}</field>
    <field key="to_dept" label="Đơn vị nhận">{{.DestDeptName}}</field>
    <field key="performed_by" label="Người thực hiện">{{.PerformedBy}}</field>
    <field key="reason" label="Lý do">{{.Reason}}</field>
  </metadata>
  <table name="items">
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="index">{{add $i 1}}</cell>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="identifier">{{$item.Identifier}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="quantity">{{$item.Quantity}}</cell>
        <cell key="unit">{{$item.Unit}}</cell>
        <cell key="destination">{{$item.DestLocationName}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
</document>`
	}

	// Resolve Department Names
	srcDeptName := "Kho Tổng / Chung"
	if t.SourceDepartmentID != nil && *t.SourceDepartmentID != "" {
		if d, err := s.deptRepo.GetByID(ctx, *t.SourceDepartmentID); err == nil && d != nil {
			srcDeptName = d.Name
		}
	}
	dstDeptName := "Kho Tổng / Chung"
	if t.DestDepartmentID != nil && *t.DestDepartmentID != "" {
		if d, err := s.deptRepo.GetByID(ctx, *t.DestDepartmentID); err == nil && d != nil {
			dstDeptName = d.Name
		}
	}

	docItems := make([]TransferDocItem, 0, len(items))
	for _, it := range items {
		name := it.Name
		ident := it.Identifier
		serial := ""
		if it.AssetID != nil && *it.AssetID != "" && s.assetRepo != nil {
			if a, err := s.assetRepo.GetByID(ctx, *it.AssetID); err == nil && a != nil {
				if a.SerialNumber != "" {
					serial = a.SerialNumber
				}
				if name == "" || name == "Thiết bị / Vật tư" {
					name = fmt.Sprintf("%s %s", a.Manufacturer, a.ModelName)
				}
				if ident == "" {
					ident = a.AssetTag
				}
			}
		}
		if name == "" {
			name = "Thiết bị / Vật tư"
		}
		if ident == "" {
			ident = "—"
		}
		if serial == "" {
			serial = "—"
		}
		locName := it.DestLocationName
		if locName == "" && it.DestLocationID != "" {
			if l, err := s.locRepo.GetByID(ctx, it.DestLocationID); err == nil && l != nil {
				locName = l.Name
			}
		}
		docItems = append(docItems, TransferDocItem{
			Name:             name,
			Identifier:       ident,
			SerialNumber:     serial,
			Quantity:         it.Quantity,
			Unit:             "Cái/Bộ",
			DestLocationName: locName,
		})
	}

	performed := operatorName
	if performed == "" {
		performed = t.RequestedByUserID
	}
	reason := t.Reason
	if reason == "" {
		reason = "Điều chuyển phục vụ công việc"
	}

	data := TransferDocData{
		TransferNumber: t.TransferNumber,
		FormattedDate:  t.CreatedAt.Format("02/01/2006 15:04"),
		SourceDeptName: srcDeptName,
		DestDeptName:   dstDeptName,
		PerformedBy:    performed,
		Reason:         reason,
		Items:          docItems,
	}

	xmlData := TransferDocData{
		TransferNumber: data.TransferNumber,
		FormattedDate:  data.FormattedDate,
		SourceDeptName: html.EscapeString(data.SourceDeptName),
		DestDeptName:   html.EscapeString(data.DestDeptName),
		PerformedBy:    html.EscapeString(data.PerformedBy),
		Reason:         html.EscapeString(data.Reason),
		Items:          make([]TransferDocItem, len(data.Items)),
	}
	for i, it := range data.Items {
		xmlData.Items[i] = TransferDocItem{
			Name:             html.EscapeString(it.Name),
			Identifier:       html.EscapeString(it.Identifier),
			SerialNumber:     html.EscapeString(it.SerialNumber),
			Quantity:         it.Quantity,
			Unit:             html.EscapeString(it.Unit),
			DestLocationName: html.EscapeString(it.DestLocationName),
		}
	}

	// 1. Render XML with template
	funcMap := textTemplate.FuncMap{
		"add":    func(a, b int) int { return a + b },
		"escape": html.EscapeString,
	}
	parsedTmpl, err := textTemplate.New("xml").Funcs(funcMap).Parse(xmlTmplContent)
	if err != nil {
		return "", "", fmt.Errorf("failed to parse document template: %w", err)
	}

	var xmlBuf bytes.Buffer
	if err := parsedTmpl.Execute(&xmlBuf, xmlData); err != nil {
		return "", "", fmt.Errorf("failed to execute XML data binding: %w", err)
	}

	// 2. Generate A4 Printable HTML
	htmlPrint := s.buildPrintableHTML(data)

	return xmlBuf.String(), htmlPrint, nil
}


