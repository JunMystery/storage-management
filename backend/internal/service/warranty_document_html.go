package service

import (
	"fmt"
	"html"
	"strings"
)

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

func (s *WarrantyService) buildPrintableHTML(data WarrantyDocData) string {
	var rows strings.Builder
	for i, it := range data.Items {
		rows.WriteString(fmt.Sprintf(`<tr><td style="text-align:center; padding: 8px; border: 1px solid #334155;">%d</td><td style="padding: 8px; border: 1px solid #334155;"><strong>%s</strong></td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="padding: 8px; border: 1px solid #334155; font-family: monospace;">%s</td><td style="padding: 8px; border: 1px solid #334155;">%s</td></tr>`, i+1, html.EscapeString(it.Name), html.EscapeString(it.AssetTag), html.EscapeString(it.SerialNumber), html.EscapeString(it.Notes)))
	}

	return fmt.Sprintf(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>Phiếu Gửi Bảo Hành - %s</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 13px; line-height: 1.5; }
  .header { text-align: center; margin-bottom: 20px; } .company { font-size: 14px; font-weight: bold; text-transform: uppercase; color: #475569; }
  .title { font-size: 20px; font-weight: bold; margin-top: 5px; color: #0f172a; } .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; font-size: 13px; }
  .meta-item { display: flex; } .meta-label { font-weight: bold; width: 140px; color: #475569; } table { width: 100%%; border-collapse: collapse; margin-bottom: 30px; }
  th { background-color: #f1f5f9; padding: 9px; border: 1px solid #334155; font-weight: bold; text-align: left; }
  .signatures { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; margin-top: 40px; page-break-inside: avoid; }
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
    <div class="title">PHIẾU YÊU CẦU GỬI BẢO HÀNH THIẾT BỊ</div>
    <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Số phiếu: <strong>%s</strong> | Ngày gửi: %s</div>
  </div>
  <div class="meta-grid">
    <div class="meta-item"><span class="meta-label">Nhà cung cấp / BH:</span><span><strong>%s</strong></span></div>
    <div class="meta-item"><span class="meta-label">Số RMA / Đơn:</span><span>%s</span></div>
    <div class="meta-item"><span class="meta-label">Người gửi:</span><span>%s</span></div>
    <div class="meta-item"><span class="meta-label">Dự kiến hoàn thành:</span><span>%s</span></div>
    <div class="meta-item" style="grid-column: span 2;"><span class="meta-label">Mô tả lỗi:</span><span>%s</span></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 6%%; text-align: center;">STT</th>
        <th style="width: 32%%;">Tên thiết bị</th>
        <th style="width: 20%%;">Mã tài sản</th>
        <th style="width: 22%%;">Số Serial</th>
        <th style="width: 20%%;">Ghi chú tình trạng</th>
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
      <div class="sig-title">Quản lý duyệt</div>
      <div class="sig-sub">(Ký, ghi rõ họ tên)</div>
    </div>
    <div>
      <div class="sig-title">Đại diện hãng / NCC</div>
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
