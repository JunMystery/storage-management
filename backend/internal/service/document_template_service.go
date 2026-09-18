package service

import (
	"bytes"
	"context"
	"fmt"
	"html"
	"strings"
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

type TransferDocItem struct {
	Name             string
	Identifier       string
	SerialNumber     string
	Quantity         float64
	Unit             string
	DestLocationName string
}

type TransferDocData struct {
	TransferNumber string
	FormattedDate  string
	SourceDeptName string
	DestDeptName   string
	PerformedBy    string
	Reason         string
	Items          []TransferDocItem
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

func (s *DocumentTemplateService) buildPrintableHTML(data TransferDocData) string {
	var rows strings.Builder
	for i, it := range data.Items {
		rows.WriteString(fmt.Sprintf(`<tr><td style="text-align:center; padding: 8px; border: 1px solid #334155;">%d</td><td style="padding: 8px; border: 1px solid #334155;"><strong>%s</strong></td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="text-align:center; padding: 8px; border: 1px solid #334155;">%.0f</td><td style="text-align:center; padding: 8px; border: 1px solid #334155;">%s</td><td style="padding: 8px; border: 1px solid #334155;">%s</td></tr>`, i+1, html.EscapeString(it.Name), html.EscapeString(it.Identifier), html.EscapeString(it.SerialNumber), it.Quantity, html.EscapeString(it.Unit), html.EscapeString(it.DestLocationName)))
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>Phiếu Điều Chuyển - %s</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 13px; line-height: 1.5; }
  .header { text-align: center; margin-bottom: 20px; } .company { font-size: 14px; font-weight: bold; text-transform: uppercase; color: #475569; }
  .title { font-size: 20px; font-weight: bold; margin-top: 5px; color: #0f172a; } .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; font-size: 13px; }
  .meta-item { display: flex; } .meta-label { font-weight: bold; width: 140px; color: #475569; } table { width: 100%%; border-collapse: collapse; margin-bottom: 30px; }
  th { background-color: #f1f5f9; padding: 9px; border: 1px solid #334155; font-weight: bold; text-align: left; }
  .signatures { display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; margin-top: 40px; page-break-inside: avoid; }
  .sig-title { font-weight: bold; margin-bottom: 5px; } .sig-sub { font-size: 11px; font-style: italic; color: #64748b; margin-bottom: 60px; }
  @media print { .no-print { display: none !important; } }
</style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 20px; text-align: right;">
    <button onclick="window.print()" style="padding: 8px 16px; background: #0284c7; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">In Phiếu (Print)</button>
  </div>
  <div class="header">
    <div class="company">HỆ THỐNG QUẢN LÝ KHO &amp; TÀI SẢN DOANH NGHIỆP</div>
    <div class="title">PHIẾU ĐIỀU CHUYỂN THIẾT BỊ / VẬT TƯ</div>
    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Số phiếu: <strong>%s</strong> | Ngày lập: %s</div>
  </div>
  <div class="meta-grid">
    <div class="meta-item"><span class="meta-label">Đơn vị chuyển:</span><span><strong>%s</strong></span></div>
    <div class="meta-item"><span class="meta-label">Đơn vị nhận:</span><span><strong>%s</strong></span></div>
    <div class="meta-item"><span class="meta-label">Người thực hiện:</span><span>%s</span></div>
    <div class="meta-item"><span class="meta-label">Lý do điều chuyển:</span><span>%s</span></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 5%%; text-align: center;">STT</th>
        <th style="width: 28%%;">Tên thiết bị / Vật tư</th>
        <th style="width: 18%%;">Mã TS / SKU</th>
        <th style="width: 18%%;">Số Serial</th>
        <th style="width: 7%%; text-align: center;">SL</th>
        <th style="width: 7%%; text-align: center;">ĐVT</th>
        <th style="width: 17%%;">Vị trí đích</th>
      </tr>
    </thead>
    <tbody>
      %s
    </tbody>
  </table>
  <div class="signatures">
    <div>
      <div class="sig-title">Người lập phiếu</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
      <div>%s</div>
    </div>
    <div>
      <div class="sig-title">Bên giao</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
    <div>
      <div class="sig-title">Bên nhận</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
    <div>
      <div class="sig-title">Thủ kho / Duyệt</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
  </div>
</body>
</html>`,
		data.TransferNumber,
		data.TransferNumber,
		data.FormattedDate,
		html.EscapeString(data.SourceDeptName),
		html.EscapeString(data.DestDeptName),
		html.EscapeString(data.PerformedBy),
		html.EscapeString(data.Reason),
		rows.String(),
		html.EscapeString(data.PerformedBy),
	)
}
