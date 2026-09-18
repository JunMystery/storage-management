package service

import (
	"bytes"
	"context"
	"encoding/xml"
	"errors"
	"fmt"
	"html"
	"io"
	"strings"
	textTemplate "text/template"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

type PreviewXMLResult struct {
	Valid      bool   `json:"valid"`
	Error      string `json:"error,omitempty"`
	XMLContent string `json:"xml_content,omitempty"`
	PrintHTML  string `json:"print_html,omitempty"`
}

type DocumentPreviewService struct {
	docService *DocumentTemplateService
	wService   *WarrantyService
	tmplRepo   domain.DocumentTemplateRepository
}

func NewDocumentPreviewService(
	docService *DocumentTemplateService,
	wService *WarrantyService,
	tmplRepo domain.DocumentTemplateRepository,
) *DocumentPreviewService {
	return &DocumentPreviewService{
		docService: docService,
		wService:   wService,
		tmplRepo:   tmplRepo,
	}
}

func (s *DocumentPreviewService) PreviewTemplate(code string, rawXML string) (*PreviewXMLResult, error) {
	if strings.TrimSpace(rawXML) == "" {
		return &PreviewXMLResult{Valid: false, Error: "Nội dung XML không được để trống"}, nil
	}

	funcMap := textTemplate.FuncMap{
		"add":    func(a, b int) int { return a + b },
		"escape": html.EscapeString,
	}
	parsedTmpl, err := textTemplate.New("xml").Funcs(funcMap).Parse(rawXML)
	if err != nil {
		return &PreviewXMLResult{Valid: false, Error: fmt.Sprintf("Lỗi cú pháp Template: %v", err)}, nil
	}

	var xmlBuf bytes.Buffer
	var printHTML string

	if code == "warranty_note" {
		data := GetSampleWarrantyDocData()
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
		if err := parsedTmpl.Execute(&xmlBuf, xmlData); err != nil {
			return &PreviewXMLResult{Valid: false, Error: fmt.Sprintf("Lỗi nạp dữ liệu mẫu vào template: %v", err)}, nil
		}
		printHTML = s.wService.buildPrintableHTML(data)
	} else {
		data := GetSampleTransferDocData()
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
		if err := parsedTmpl.Execute(&xmlBuf, xmlData); err != nil {
			return &PreviewXMLResult{Valid: false, Error: fmt.Sprintf("Lỗi nạp dữ liệu mẫu vào template: %v", err)}, nil
		}
		printHTML = s.docService.buildPrintableHTML(data)
	}

	renderedXML := xmlBuf.String()
	decoder := xml.NewDecoder(strings.NewReader(renderedXML))
	for {
		_, err := decoder.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return &PreviewXMLResult{
				Valid:      false,
				Error:      fmt.Sprintf("Cú pháp XML không hợp lệ (XML Parse Error): %v", err),
				XMLContent: renderedXML,
			}, nil
		}
	}

	return &PreviewXMLResult{
		Valid:      true,
		XMLContent: renderedXML,
		PrintHTML:  printHTML,
	}, nil
}

func (s *DocumentPreviewService) RestoreDefault(ctx context.Context, code string) (*domain.DocumentTemplate, error) {
	defaultXML := GetDefaultXMLByCode(code)
	if defaultXML == "" {
		return nil, errors.New("không tìm thấy mẫu mặc định cho mã: " + code)
	}

	if err := s.tmplRepo.UpdateXML(ctx, code, defaultXML); err != nil {
		return nil, fmt.Errorf("không thể khôi phục mẫu mặc định: %w", err)
	}

	return s.tmplRepo.GetByCode(ctx, code)
}
