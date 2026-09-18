package service

import (
	"fmt"
	"html"
	"strings"
)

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
