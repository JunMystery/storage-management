package service

const DefaultTransferNoteXML = `<?xml version="1.0" encoding="UTF-8"?>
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
  <signatures>
    <role key="creator" label="Người lập phiếu">{{.PerformedBy}}</role>
    <role key="sender" label="Bên giao"></role>
    <role key="receiver" label="Bên nhận"></role>
    <role key="approver" label="Thủ kho / Duyệt"></role>
  </signatures>
</document>`

const DefaultWarrantyNoteXML = `<?xml version="1.0" encoding="UTF-8"?>
<document type="warranty_note" title="GIẤY BÀN GIAO THIẾT BỊ ĐI BẢO HÀNH">
  <metadata>
    <field key="ticket_number" label="Số biên nhận / RMA">{{.TicketNumber}}</field>
    <field key="created_at" label="Ngày gửi">{{.FormattedDate}}</field>
    <field key="vendor" label="Đơn vị bảo hành">{{.VendorName}}</field>
    <field key="sender" label="Người gửi">{{.SenderName}}</field>
    <field key="expected_return_date" label="Hẹn trả dự kiến">{{.ExpectedReturnDate}}</field>
    <field key="issue" label="Mô tả lỗi">{{.IssueDescription}}</field>
  </metadata>
  <table name="items">
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="index">{{add $i 1}}</cell>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="asset_tag">{{$item.AssetTag}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="notes">{{$item.Notes}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
  <signatures>
    <role key="sender" label="Đại diện bên gửi">{{.SenderName}}</role>
    <role key="vendor_rep" label="Đại diện bên nhận BH"></role>
    <role key="approver" label="Trưởng bộ phận duyệt"></role>
  </signatures>
</document>`

func GetDefaultXMLByCode(code string) string {
	switch code {
	case "transfer_note":
		return DefaultTransferNoteXML
	case "warranty_note":
		return DefaultWarrantyNoteXML
	default:
		return ""
	}
}

func GetSampleTransferDocData() TransferDocData {
	return TransferDocData{
		TransferNumber: "RELOC-PREVIEW-001",
		FormattedDate:  "18/09/2026 14:30",
		SourceDeptName: "Kho Thiết Bị Trung Tâm",
		DestDeptName:   "Phòng Kỹ Thuật Hạ Tầng & Hệ Thống",
		PerformedBy:    "Admin Quản Trị",
		Reason:         "Điều chuyển định kỳ phục vụ dự án",
		Items: []TransferDocItem{
			{Name: "Dell EMC PowerEdge R750", Identifier: "SRV-2026-001", SerialNumber: "SN-DELL-99881", Quantity: 1, Unit: "Cái", DestLocationName: "Tủ Rack 01 - U10"},
			{Name: "Cisco Catalyst 9300 48P", Identifier: "SW-2026-042", SerialNumber: "FCW2219B0X1", Quantity: 2, Unit: "Cái", DestLocationName: "Tủ Rack 02 - U24"},
		},
	}
}

func GetSampleWarrantyDocData() WarrantyDocData {
	return WarrantyDocData{
		TicketNumber:       "RMA-DELL-2026-09",
		FormattedDate:      "18/09/2026 14:30",
		VendorName:         "Dell Global Support VN & Đối Tác",
		RMANumber:          "RMA-DELL-2026-09",
		SenderName:         "Admin Quản Trị",
		ExpectedReturnDate: "25/09/2026",
		IssueDescription:   "Khởi động không lên nguồn, lỗi RAM khe cắm 3",
		Items: []WarrantyDocItem{
			{Name: "Dell EMC PowerEdge R750 (Server)", AssetTag: "SRV-2026-001", SerialNumber: "SN-DELL-99881", Notes: "Lỗi RAM socket 3, chập nguồn phụ"},
		},
	}
}
