package service

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"html"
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

