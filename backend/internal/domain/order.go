package domain

import (
	"context"
	"time"
)

type InvoiceType string
type PaymentStatus string
type OrderType string
type OrderStatus string
type TransferStatus string

const (
	InvoiceTypeVendorPurchase InvoiceType = "vendor_purchase"
	InvoiceTypeCustomerSales  InvoiceType = "customer_sales"
	InvoiceTypeServiceRMA     InvoiceType = "service_rma"

	PaymentStatusUnpaid        PaymentStatus = "unpaid"
	PaymentStatusPartiallyPaid PaymentStatus = "partially_paid"
	PaymentStatusPaid          PaymentStatus = "paid"
	PaymentStatusVoid          PaymentStatus = "void"

	OrderTypeInboundPO        OrderType = "inbound_po"
	OrderTypeOutboundDispatch OrderType = "outbound_dispatch"
	OrderTypeRMAReturn        OrderType = "rma_return"

	OrderStatusDraft           OrderStatus = "draft"
	OrderStatusPendingApproval OrderStatus = "pending_approval"
	OrderStatusApproved        OrderStatus = "approved"
	OrderStatusInProgress      OrderStatus = "in_progress"
	OrderStatusCompleted       OrderStatus = "completed"
	OrderStatusRejected        OrderStatus = "rejected"
	OrderStatusCancelled       OrderStatus = "cancelled"

	TransferStatusPending    TransferStatus = "pending"
	TransferStatusInTransit  TransferStatus = "in_transit"
	TransferStatusCompleted  TransferStatus = "completed"
	TransferStatusCancelled  TransferStatus = "cancelled"
)

type Invoice struct {
	ID                 string        `json:"id"`
	InvoiceNumber      string        `json:"invoice_number"`
	InvoiceType        InvoiceType   `json:"invoice_type"`
	EntityName         string        `json:"entity_name"`
	TotalAmount        float64       `json:"total_amount"`
	TaxAmount          float64       `json:"tax_amount"`
	Currency           string        `json:"currency"`
	PaymentStatus      PaymentStatus `json:"payment_status"`
	IssueDate          time.Time     `json:"issue_date"`
	DueDate            *time.Time    `json:"due_date,omitempty"`
	PaidDate           *time.Time    `json:"paid_date,omitempty"`
	AttachmentFilePath string        `json:"attachment_file_path,omitempty"`
	FileName           string        `json:"file_name,omitempty"`
	FileSize           int64         `json:"file_size,omitempty"`
	FileType           string        `json:"file_type,omitempty"`
	VendorID           *string       `json:"vendor_id,omitempty"`
	Notes              string        `json:"notes,omitempty"`
	CreatedAt          time.Time     `json:"created_at"`
	UpdatedAt          time.Time     `json:"updated_at"`
}

type OrderItem struct {
	ID                string    `json:"id"`
	OrderID           string    `json:"order_id"`
	ItemID            string    `json:"item_id"`
	ItemName          string    `json:"item_name,omitempty"`
	ItemSKU           string    `json:"item_sku,omitempty"`
	IsSerialized      bool      `json:"is_serialized"`
	SerialNumbers     []string  `json:"serial_numbers,omitempty"`
	QuantityRequested int       `json:"quantity_requested"`
	QuantityFulfilled int       `json:"quantity_fulfilled"`
	UnitPrice         float64   `json:"unit_price"`
	Subtotal          float64   `json:"subtotal"`
	Status            string    `json:"status"`
	CreatedAt         time.Time `json:"created_at"`
}

type Order struct {
	ID               string          `json:"id"`
	OrderNumber      string          `json:"order_number"`
	OrderType        OrderType       `json:"order_type"`
	Status           OrderStatus     `json:"status"`
	Currency         string          `json:"currency"`
	InvoiceID        *string         `json:"invoice_id,omitempty"`
	AssignedUserID   *string         `json:"assigned_user_id,omitempty"`
	CreatedByUserID  *string         `json:"created_by_user_id,omitempty"`
	CreatedByName    string          `json:"created_by_name,omitempty"`
	ApprovedByUserID *string         `json:"approved_by_user_id,omitempty"`
	ApprovedByName   string          `json:"approved_by_name,omitempty"`
	TargetLocationID *string         `json:"target_location_id,omitempty"`
	DepartmentID     *string         `json:"department_id,omitempty"`
	ReferenceTicket  string          `json:"reference_ticket,omitempty"`
	VendorPONumber   *string         `json:"vendor_po_number,omitempty"`
	Notes            string          `json:"notes,omitempty"`
	Items            []OrderItem     `json:"items,omitempty"`
	Invoices         []Invoice       `json:"invoices,omitempty"`
	Activities       []OrderActivity `json:"activities,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

type Transfer struct {
	ID                  string         `json:"id"`
	TransferNumber      string         `json:"transfer_number"`
	SourceLocationID    *string        `json:"source_location_id,omitempty"`
	DestLocationID      *string        `json:"dest_location_id,omitempty"`
	SourceDepartmentID  *string        `json:"source_department_id,omitempty"`
	DestDepartmentID    *string        `json:"dest_department_id,omitempty"`
	TransferType        string         `json:"transfer_type,omitempty"`
	Status              TransferStatus `json:"status"`
	RequestedByUserID   string         `json:"requested_by_user_id"`
	TransferredByUserID *string        `json:"transferred_by_user_id,omitempty"`
	ApprovedByUserID    *string        `json:"approved_by_user_id,omitempty"`
	Reason              string         `json:"reason,omitempty"`
	Items               []TransferItem `json:"items,omitempty"`
	CreatedAt           time.Time      `json:"created_at"`
	CompletedAt         *time.Time     `json:"completed_at,omitempty"`
}

type TransferItem struct {
	ID               string    `json:"id"`
	TransferID       string    `json:"transfer_id"`
	EntityType       string    `json:"entity_type"` // "asset" | "consumable"
	AssetID          *string   `json:"asset_id,omitempty"`
	ItemID           *string   `json:"item_id,omitempty"`
	SourceLocationID *string   `json:"source_location_id,omitempty"`
	DestLocationID   string    `json:"dest_location_id"`
	Quantity         float64   `json:"quantity"`
	CreatedAt        time.Time `json:"created_at"`

	// Joined display fields
	Identifier         string `json:"identifier,omitempty"`
	Name               string `json:"name,omitempty"`
	SourceLocationName string `json:"source_location_name,omitempty"`
	DestLocationName   string `json:"dest_location_name,omitempty"`
}

type BatchTransferItemInput struct {
	EntityType       string   `json:"entity_type"` // "asset" or "consumable"
	EntityID         string   `json:"entity_id"`   // Asset ID or Item ID
	SourceLocationID *string  `json:"source_location_id,omitempty"`
	DestLocationID   string   `json:"dest_location_id"`
	Quantity         float64  `json:"quantity"`
	SerialNumbers    []string `json:"serial_numbers,omitempty"`
}

type BatchTransferRequest struct {
	Items              []BatchTransferItemInput `json:"items"`
	Reason             string                   `json:"reason,omitempty"`
	PerformedBy        string                   `json:"performed_by,omitempty"`
	SourceDepartmentID *string                  `json:"source_department_id,omitempty"`
	DestDepartmentID   *string                  `json:"dest_department_id,omitempty"`
}

type BatchTransferResponse struct {
	TransferID           string   `json:"transfer_id"`
	ReferenceTicket      string   `json:"reference_ticket"`
	TotalItems           int      `json:"total_items"`
	AssetCount           int      `json:"asset_count"`
	ConsumableCount      int      `json:"consumable_count"`
	TargetLocations      []string `json:"target_locations"`
	PerformedBy          string   `json:"performed_by,omitempty"`
	RequiresDispatchNote bool     `json:"requires_dispatch_note"`
	PrintURL             string   `json:"print_url,omitempty"`
	XMLURL               string   `json:"xml_url,omitempty"`
}

type BatchReceiveAssetsRequest struct {
	OrderID          string   `json:"order_id"`
	OrderItemID      string   `json:"order_item_id"`
	ItemSKU          string   `json:"item_sku"`
	TargetLocationID string   `json:"target_location_id"`
	SerialNumbers    []string `json:"serial_numbers"`
	AssetTagPrefix   string   `json:"asset_tag_prefix"`
	Manufacturer     string   `json:"manufacturer"`
	ModelName        string   `json:"model_name"`
	DeviceType       string   `json:"device_type"`
	FormFactorU      int      `json:"form_factor_u"`
	PowerWatts       int      `json:"power_watts"`
	PurchaseCost     float64  `json:"purchase_cost"`
	WarrantyExpiry   *string  `json:"warranty_expiry"`
	Notes            string   `json:"notes"`
}

type BatchReceiveAssetsResponse struct {
	CreatedAssetsCount int      `json:"created_assets_count"`
	AssetIDs           []string `json:"asset_ids"`
	AssetTags          []string `json:"asset_tags"`
	OrderID            string   `json:"order_id"`
	OrderStatus        string   `json:"order_status"`
}

type StagedLineIntakeInput struct {
	OrderItemID      string   `json:"order_item_id"`
	ItemSKU          string   `json:"item_sku"`
	Quantity         int      `json:"quantity"`
	TargetLocationID string   `json:"target_location_id"`
	SerialNumbers    []string `json:"serial_numbers,omitempty"`
	AssetTagPrefix   string   `json:"asset_tag_prefix,omitempty"`
	Notes            string   `json:"notes,omitempty"`
}

type BatchPOIntakeRequest struct {
	OrderID string                  `json:"order_id"`
	Notes   string                  `json:"notes,omitempty"`
	Lines   []StagedLineIntakeInput `json:"lines"`
}

type BatchPOIntakeResponse struct {
	OrderID            string   `json:"order_id"`
	OrderStatus        string   `json:"order_status"`
	ReceivedItemsCount int      `json:"received_items_count"`
	CreatedAssetsCount int      `json:"created_assets_count"`
	AssetIDs           []string `json:"asset_ids,omitempty"`
	Message            string   `json:"message"`
}

type GenerateAdHocPORequest struct {
	ItemSKU     string  `json:"item_sku"`
	ItemName    string  `json:"item_name"`
	Quantity    int     `json:"quantity"`
	UnitPrice   float64 `json:"unit_price"`
	VendorName  string  `json:"vendor_name"`
	LocationID  string  `json:"location_id"`
	Notes       string  `json:"notes"`
}

type OrderRepository interface {
	CreateOrder(ctx context.Context, order *Order) error
	UpdateOrder(ctx context.Context, order *Order) error
	AddOrderItem(ctx context.Context, orderID string, item *OrderItem) error
	GetOrderByID(ctx context.Context, id string) (*Order, error)
	ListOrders(ctx context.Context, orderType *OrderType, status *OrderStatus) ([]Order, error)
	UpdateOrderStatus(ctx context.Context, id string, status OrderStatus) error
	DeleteOrder(ctx context.Context, id string) error
	ApproveOrderAndAssignNumber(ctx context.Context, id string, orderNumber string, approvedByUserID string) error
	IncrementItemFulfillment(ctx context.Context, orderItemID string, quantity int) error

	CreateInvoice(ctx context.Context, invoice *Invoice) error
	CreateInvoiceAndLinkToOrder(ctx context.Context, invoice *Invoice, orderID string, notes string) error
	GetInvoiceByID(ctx context.Context, id string) (*Invoice, error)
	ListInvoices(ctx context.Context) ([]Invoice, error)
	LinkInvoiceToOrder(ctx context.Context, orderID string, invoiceID string, notes string) error
	UnlinkInvoiceFromOrder(ctx context.Context, orderID string, invoiceID string) error
	GetInvoicesByOrderID(ctx context.Context, orderID string) ([]Invoice, error)
	GetOrdersByInvoiceID(ctx context.Context, invoiceID string) ([]Order, error)

	CreateTransfer(ctx context.Context, transfer *Transfer) error
	GetTransferByID(ctx context.Context, id string) (*Transfer, error)
	UpdateTransferStatus(ctx context.Context, id string, status TransferStatus, completedAt *time.Time) error
	ListPendingDeptTransfers(ctx context.Context, destDeptID string) ([]Transfer, error)
}
