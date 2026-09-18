package service

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"html"
	"strings"
	textTemplate "text/template"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type SendWarrantyInput struct {
	VendorID           string     `json:"vendor_id"`
	RMANumber          string     `json:"rma_number"`
	ExpectedReturnDate *time.Time `json:"expected_return_date,omitempty"`
	IssueDescription   string     `json:"issue_description"`
	Notes              string     `json:"notes,omitempty"`
}

type WarrantyResponse struct {
	AssetID            string `json:"asset_id"`
	AssetTag           string `json:"asset_tag"`
	Status             string `json:"status"`
	XMLContent         string `json:"xml_content"`
	PrintHTML          string `json:"print_html"`
	TicketNumber       string `json:"ticket_number"`
	ExpectedReturnDate string `json:"expected_return_date,omitempty"`
}

type WarrantyDocItem struct {
	Name         string
	AssetTag     string
	SerialNumber string
	Notes        string
}

type WarrantyDocData struct {
	TicketNumber       string
	FormattedDate      string
	VendorName         string
	RMANumber          string
	SenderName         string
	ExpectedReturnDate string
	IssueDescription   string
	Items              []WarrantyDocItem
}

type WarrantyService struct {
	assetRepo  domain.AssetRepository
	vendorRepo domain.VendorRepository
	tmplRepo   domain.DocumentTemplateRepository
}

func NewWarrantyService(
	assetRepo domain.AssetRepository,
	vendorRepo domain.VendorRepository,
	tmplRepo domain.DocumentTemplateRepository,
) *WarrantyService {
	return &WarrantyService{
		assetRepo:  assetRepo,
		vendorRepo: vendorRepo,
		tmplRepo:   tmplRepo,
	}
}

func (s *WarrantyService) SendToWarranty(ctx context.Context, assetID string, in SendWarrantyInput, operatorName string) (*WarrantyResponse, error) {
	asset, err := s.assetRepo.GetByID(ctx, assetID)
	if err != nil || asset == nil {
		return nil, domain.ErrNotFound
	}

	vendorName := "Đối tác bảo hành"
	if in.VendorID != "" {
		if v, err := s.vendorRepo.GetByID(ctx, in.VendorID); err == nil && v != nil {
			vendorName = v.Name
		}
	}

	now := time.Now().UTC()
	ticketNumber := fmt.Sprintf("RMA-%s-%d", now.Format("060102"), now.Unix()%10000)
	if in.RMANumber != "" {
		ticketNumber = in.RMANumber
	}

	// Update asset status
	asset.Status = domain.AssetStatusUnderWarranty
	warrantyNote := fmt.Sprintf("[Gửi bảo hành] Ngày %s | Đơn vị: %s | RMA: %s | Lỗi: %s",
		now.Format("02/01/2006"), vendorName, ticketNumber, in.IssueDescription)
	if asset.Notes != "" {
		asset.Notes = warrantyNote + "\n" + asset.Notes
	} else {
		asset.Notes = warrantyNote
	}
	asset.UpdatedAt = now

	if err := s.assetRepo.Update(ctx, asset); err != nil {
		return nil, fmt.Errorf("failed to update asset status: %w", err)
	}

	// Fetch template from DB or fallback
	tmpl, err := s.tmplRepo.GetByCode(ctx, "warranty_note")
	xmlTmplContent := ""
	if err == nil && tmpl != nil && tmpl.XMLContent != "" {
		xmlTmplContent = tmpl.XMLContent
	} else {
		return nil, errors.New("warranty template not found")
	}

	expDateStr := "Chưa xác định"
	if in.ExpectedReturnDate != nil {
		expDateStr = in.ExpectedReturnDate.Format("02/01/2006")
	}

	data := WarrantyDocData{
		TicketNumber:       ticketNumber,
		FormattedDate:      now.Format("02/01/2006 15:04"),
		VendorName:         vendorName,
		RMANumber:          ticketNumber,
		SenderName:         operatorName,
		ExpectedReturnDate: expDateStr,
		IssueDescription:   in.IssueDescription,
		Items: []WarrantyDocItem{
			{
				Name:         fmt.Sprintf("%s %s (%s)", asset.Manufacturer, asset.ModelName, asset.DeviceType),
				AssetTag:     asset.AssetTag,
				SerialNumber: asset.SerialNumber,
				Notes:        in.IssueDescription,
			},
		},
	}

	xmlData := WarrantyDocData{
		TicketNumber:       data.TicketNumber,
		FormattedDate:      data.FormattedDate,
		VendorName:         html.EscapeString(data.VendorName),
		RMANumber:          html.EscapeString(data.RMANumber),
		SenderName:         html.EscapeString(data.SenderName),
		ExpectedReturnDate: html.EscapeString(data.ExpectedReturnDate),
		IssueDescription:   html.EscapeString(data.IssueDescription),
		Items: []WarrantyDocItem{
			{
				Name:         html.EscapeString(data.Items[0].Name),
				AssetTag:     html.EscapeString(data.Items[0].AssetTag),
				SerialNumber: html.EscapeString(data.Items[0].SerialNumber),
				Notes:        html.EscapeString(data.Items[0].Notes),
			},
		},
	}

	funcMap := textTemplate.FuncMap{
		"add":    func(a, b int) int { return a + b },
		"escape": html.EscapeString,
	}
	parsedTmpl, err := textTemplate.New("xml").Funcs(funcMap).Parse(xmlTmplContent)
	if err != nil {
		return nil, fmt.Errorf("failed to parse warranty template: %w", err)
	}

	var xmlBuf bytes.Buffer
	if err := parsedTmpl.Execute(&xmlBuf, xmlData); err != nil {
		return nil, fmt.Errorf("failed to bind warranty template: %w", err)
	}

	htmlPrint := s.buildPrintableHTML(data)

	return &WarrantyResponse{
		AssetID:            asset.ID,
		AssetTag:           asset.AssetTag,
		Status:             string(asset.Status),
		XMLContent:         xmlBuf.String(),
		PrintHTML:          htmlPrint,
		TicketNumber:       ticketNumber,
		ExpectedReturnDate: expDateStr,
	}, nil
}

func (s *WarrantyService) buildPrintableHTML(data WarrantyDocData) string {
	var rows strings.Builder
	for i, it := range data.Items {
		rows.WriteString(fmt.Sprintf(`<tr><td style="text-align:center; padding: 8px; border: 1px solid #334155;">%d</td><td style="padding: 8px; border: 1px solid #334155;"><strong>%s</strong></td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="padding: 8px; border: 1px solid #334155;">%s</td></tr>`, i+1, html.EscapeString(it.Name), html.EscapeString(it.AssetTag), html.EscapeString(it.SerialNumber), html.EscapeString(it.Notes)))
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>Giấy Bàn Giao Thiết Bị Bảo Hành - %s</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 13px; line-height: 1.5; }
  .header { text-align: center; margin-bottom: 20px; }
  .company { font-size: 14px; font-weight: bold; text-transform: uppercase; color: #475569; }
  .title { font-size: 20px; font-weight: bold; margin-top: 5px; color: #0f172a; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; font-size: 13px; }
  .meta-item { display: flex; }
  .meta-label { font-weight: bold; width: 150px; color: #475569; }
  table { width: 100%%; border-collapse: collapse; margin-bottom: 30px; }
  th { background-color: #f1f5f9; padding: 9px; border: 1px solid #334155; font-weight: bold; text-align: left; }
  .signatures { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; margin-top: 40px; page-break-inside: avoid; }
  .sig-title { font-weight: bold; margin-bottom: 5px; }
  .sig-sub { font-size: 11px; font-style: italic; color: #64748b; margin-bottom: 60px; }
  @media print { .no-print { display: none !important; } }
</style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 20px; text-align: right;">
    <button onclick="window.print()" style="padding: 8px 16px; background: #0284c7; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">In Phiếu (Print)</button>
  </div>
  <div class="header">
    <div class="company">HỆ THỐNG QUẢN LÝ KHO &amp; TÀI SẢN DOANH NGHIỆP</div>
    <div class="title">GIẤY BÀN GIAO THIẾT BỊ ĐI BẢO HÀNH</div>
    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Số phiếu: <strong>%s</strong> | Ngày gửi: %s</div>
  </div>
  <div class="meta-grid">
    <div class="meta-item"><span class="meta-label">Đơn vị bảo hành:</span><span><strong>%s</strong></span></div>
    <div class="meta-item"><span class="meta-label">Số RMA / Biên nhận:</span><span>%s</span></div>
    <div class="meta-item"><span class="meta-label">Người gửi:</span><span>%s</span></div>
    <div class="meta-item"><span class="meta-label">Hẹn trả dự kiến:</span><span>%s</span></div>
    <div class="meta-item" style="grid-column: span 2;"><span class="meta-label">Mô tả hiện trạng:</span><span>%s</span></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 5%%; text-align: center;">STT</th>
        <th style="width: 35%%;">Tên thiết bị</th>
        <th style="width: 20%%;">Mã tài sản</th>
        <th style="width: 25%%;">Số Serial</th>
        <th style="width: 15%%;">Ghi chú lỗi</th>
      </tr>
    </thead>
    <tbody>
      %s
    </tbody>
  </table>
  <div class="signatures">
    <div>
      <div class="sig-title">Đại diện bên gửi</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
      <div>%s</div>
    </div>
    <div>
      <div class="sig-title">Đại diện bên nhận BH</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
    <div>
      <div class="sig-title">Trưởng bộ phận duyệt</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
  </div>
</body>
</html>`,
		data.TicketNumber,
		data.TicketNumber,
		data.FormattedDate,
		html.EscapeString(data.VendorName),
		html.EscapeString(data.RMANumber),
		html.EscapeString(data.SenderName),
		html.EscapeString(data.ExpectedReturnDate),
		html.EscapeString(data.IssueDescription),
		rows.String(),
		html.EscapeString(data.SenderName),
	)
}
