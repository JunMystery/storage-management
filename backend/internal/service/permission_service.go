package service

import "github.com/JunMystery/storage-management/backend/internal/domain"

type PermissionItem struct {
	ID          string `json:"id"`
	Label       string `json:"label"`
	Description string `json:"description"`
	IsDangerous bool   `json:"is_dangerous,omitempty"`
}

type PermissionGroup struct {
	Domain      string           `json:"domain"`
	Label       string           `json:"label"`
	Description string           `json:"description"`
	Permissions []PermissionItem `json:"permissions"`
}

type RolePreset struct {
	ID          string   `json:"id"`
	Label       string   `json:"label"`
	Description string   `json:"description"`
	Role        string   `json:"role"`
	Permissions []string `json:"permissions"`
	Views       []string `json:"views"`
}

var allViews = []string{
	"dashboard", "locations", "categories", "catalog", "assets", "inventory",
	"procurement", "vendors", "po-staging", "staging-intake", "scanner", "audits",
	"dispatch", "transactions", "users",
}

var defaultOperationalViews = []string{
	"dashboard", "locations", "categories", "catalog", "assets", "inventory",
	"procurement", "vendors", "po-staging", "staging-intake", "scanner", "audits",
	"dispatch", "transactions",
}

var systemPermissionGroups = []PermissionGroup{
	{
		Domain: "assets", Label: "Hardware Assets", Description: "Physical hardware servers, switches, and rack devices",
		Permissions: []PermissionItem{
			{ID: "assets:view", Label: "View Assets", Description: "Browse and inspect hardware devices"},
			{ID: "assets:create", Label: "Create Assets", Description: "Register new hardware devices into stock"},
			{ID: "assets:edit", Label: "Edit Assets", Description: "Modify asset properties, tags, and configuration"},
			{ID: "assets:delete", Label: "Delete Assets", Description: "Permanently delete hardware devices", IsDangerous: true},
			{ID: "assets:mount", Label: "Mount & Rack", Description: "Mount, unmount, and shift devices in racks"},
			{ID: "assets:lifecycle", Label: "Lifecycle Ops", Description: "Decommission, scrap, or RMA hardware assets"},
		},
	},
	{
		Domain: "inventory", Label: "Stock Inventory", Description: "Consumables, transceivers, cables, and components",
		Permissions: []PermissionItem{
			{ID: "inventory:view", Label: "View Inventory", Description: "Browse consumables and parts catalog"},
			{ID: "inventory:create", Label: "Create Consumables", Description: "Declare new consumable SKUs"},
			{ID: "inventory:edit", Label: "Edit Consumables", Description: "Update threshold and details"},
			{ID: "inventory:adjust", Label: "Adjust Stock", Description: "Perform inventory increment/decrement adjustments"},
			{ID: "inventory:view_cost", Label: "View Cost & Pricing", Description: "Inspect unit cost and valuation metrics", IsDangerous: true},
		},
	},
	{
		Domain: "locations", Label: "Spatial & Racks", Description: "Buildings, rooms, zones, and 42U rack elevation canvas",
		Permissions: []PermissionItem{
			{ID: "locations:view", Label: "View Locations", Description: "Inspect spatial hierarchy and rack layouts"},
			{ID: "locations:create", Label: "Create Locations", Description: "Build new rooms, zones, and racks"},
			{ID: "locations:edit", Label: "Edit Locations", Description: "Alter dimensions and rack power specs"},
			{ID: "locations:delete", Label: "Delete Locations", Description: "Delete locations and racks", IsDangerous: true},
		},
	},
	{
		Domain: "procurement", Label: "Procurement & Orders", Description: "Purchase orders, invoices, and vendor fulfillment",
		Permissions: []PermissionItem{
			{ID: "procurement:view", Label: "View Orders", Description: "Inspect purchase orders and invoices"},
			{ID: "procurement:create", Label: "Create Orders", Description: "Create draft purchase orders and line items"},
			{ID: "procurement:approve", Label: "Approve Orders", Description: "Approve or reject purchase orders", IsDangerous: true},
			{ID: "procurement:cancel", Label: "Cancel Orders", Description: "Cancel active procurement orders"},
			{ID: "procurement:receive", Label: "Receive Orders", Description: "Receive incoming deliveries and items"},
		},
	},
	{
		Domain: "logistics", Label: "Logistics & Transfers", Description: "Inter-location transfers and staging putaway",
		Permissions: []PermissionItem{
			{ID: "logistics:view", Label: "View Logistics", Description: "Inspect transfers and staging inventory"},
			{ID: "logistics:transfer", Label: "Transfer Stock", Description: "Execute batch asset and parts transfers"},
			{ID: "logistics:putaway", Label: "Putaway Intake", Description: "Transfer from staging buffer to production racks"},
		},
	},
	{
		Domain: "audits", Label: "Cycle Counts & Audits", Description: "Floor audits, blind checks, and discrepancy reconciliation",
		Permissions: []PermissionItem{
			{ID: "audits:view", Label: "View Audits", Description: "View audit tickets and reports"},
			{ID: "audits:create", Label: "Start Audit", Description: "Initialize new cycle count tickets"},
			{ID: "audits:scan", Label: "Scan & Count", Description: "Record barcode scans and count quantities"},
			{ID: "audits:reconcile", Label: "Reconcile", Description: "Send audit to reconciliation analysis"},
			{ID: "audits:finalize", Label: "Finalize Audit", Description: "Finalize counts and write ledger adjustments", IsDangerous: true},
			{ID: "audits:delete", Label: "Delete Audit", Description: "Delete audit tickets", IsDangerous: true},
		},
	},
	{
		Domain: "vendors", Label: "Vendors & Suppliers", Description: "OEM vendors, support contacts, and service profiles",
		Permissions: []PermissionItem{
			{ID: "vendors:view", Label: "View Vendors", Description: "Inspect vendor profiles and contracts"},
			{ID: "vendors:create", Label: "Create Vendors", Description: "Register new hardware vendors"},
			{ID: "vendors:edit", Label: "Edit Vendors", Description: "Modify vendor contact and SLA details"},
			{ID: "vendors:delete", Label: "Delete Vendors", Description: "Remove vendor profiles", IsDangerous: true},
		},
	},
	{
		Domain: "users", Label: "User Management & Security", Description: "User accounts, password policies, and role assignment",
		Permissions: []PermissionItem{
			{ID: "users:view", Label: "View Users", Description: "Browse user directory and roles"},
			{ID: "users:create", Label: "Create Users", Description: "Create new user accounts"},
			{ID: "users:edit", Label: "Edit Users", Description: "Modify account properties and passwords"},
			{ID: "users:delete", Label: "Delete Users", Description: "Remove user accounts", IsDangerous: true},
			{ID: "users:permissions", Label: "Manage Permissions", Description: "Modify deep access control matrix", IsDangerous: true},
			{ID: "users:sessions", Label: "Manage Sessions", Description: "Inspect and revoke active login sessions"},
		},
	},
	{
		Domain: "system", Label: "System & Compliance", Description: "Audit trails, logs, and reporting",
		Permissions: []PermissionItem{
			{ID: "system:export", Label: "Export Data", Description: "Download CSV, Excel, and JSON data exports"},
			{ID: "system:logs", Label: "Audit Trails & Logs", Description: "View security audit trails and system ledger"},
		},
	},
}

func GetAllPermissionsCatalog() []PermissionGroup {
	return systemPermissionGroups
}

func GetDefaultPermissionsForRole(role domain.Role) []string {
	return domain.DefaultPermissionsForRole(role)
}

func GetDefaultViewsForRole(role domain.Role) []string {
	return domain.DefaultViewsForRole(role)
}
