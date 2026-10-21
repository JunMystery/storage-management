package handler

import (
	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/go-chi/chi/v5"
)

func mountOpsRoutes(
	protected chi.Router,
	api chi.Router,
	ledgerH *LedgerHandler,
	orderH *OrderHandler,
	auditH *AuditHandler,
	vendorH *VendorHandler,
	transferH *TransferHandler,
	docH *DocumentHandler,
	tmplH *DocumentTemplateHandler,
	userH *UserHandler,
	syncH *SyncHandler,
	deptH *DepartmentHandler,
	mw *Middleware,
) {
	// Movement Ledger
	protected.Route("/ledger", func(ldg chi.Router) {
		ldg.Get("/recent", ledgerH.GetRecent)
		ldg.Get("/", ledgerH.List)
	})

	// Orders & Procurement
	protected.Route("/orders", func(ord chi.Router) {
		ord.Get("/", orderH.ListOrders)
		ord.Get("/{id}", orderH.GetOrder)
		ord.Get("/{id}/activities", orderH.ListActivities)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/", orderH.CreateOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Put("/{id}", orderH.UpdateOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}", orderH.DeleteOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/submit-approval", orderH.SubmitForApproval)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/items", orderH.AddOrderItem)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/validate-serials", orderH.ValidateSerials)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/generate-adhoc-po", orderH.GenerateAdHocPO)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/receive-assets", orderH.ReceiveAssets)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/approve", orderH.ApproveOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/reject", orderH.RejectOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/confirm-delivery", orderH.ConfirmDelivery)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/cancel", orderH.CancelOrder)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/receive", orderH.ReceiveItem)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/intake-staging", orderH.BatchIntakePO)
		ord.Get("/{id}/invoices", orderH.GetOrderInvoices)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/invoices", orderH.AttachOrderInvoice)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/invoices/{invoiceId}/link", orderH.LinkOrderInvoice)
		ord.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}/invoices/{invoiceId}", orderH.UnlinkOrderInvoice)
	})

	// Invoices
	protected.With(mw.RequirePermission("procurement:view")).Route("/invoices", func(inv chi.Router) {
		inv.Get("/", orderH.ListInvoices)
		inv.Get("/{id}", orderH.GetInvoice)
		inv.Get("/{id}/file", orderH.ServeInvoiceFile)
		inv.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/", orderH.CreateInvoice)
	})

	// Cycle Counts & Auditing (Protected & Kiosk)
	auditH.RegisterRoutes(protected, api, mw)

	// Vendors & Suppliers
	if vendorH != nil {
		protected.Route("/vendors", func(vnd chi.Router) {
			vnd.Get("/", vendorH.List)
			vnd.Get("/{id}", vendorH.GetByID)
			vnd.Get("/code/{code}", vendorH.GetByCode)
			vnd.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/", vendorH.Create)
			vnd.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Put("/{id}", vendorH.Update)
			vnd.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Delete("/{id}", vendorH.Delete)
		})
	}

	// Transfers & Batch Relocations
	if transferH != nil {
		protected.Route("/transfers", func(trf chi.Router) {
			trf.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/batch", transferH.BatchTransfer)
			trf.Get("/{id}", transferH.GetByID)
			if docH != nil {
				trf.Get("/{id}/document", docH.GetTransferDocument)
				trf.Get("/{id}/print", docH.GetTransferPrint)
			}
		})
	}

	// Dynamic Document Templates
	if tmplH != nil {
		protected.Route("/document-templates", func(dt chi.Router) {
			dt.Get("/", tmplH.List)
			dt.Get("/{code}", tmplH.GetByCode)
			dt.Get("/{code}/presets", tmplH.ListPresets)
			adm := dt.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager))
			adm.Put("/{code}", tmplH.UpdateXML)
			adm.Post("/{code}/preview", tmplH.Preview)
			adm.Post("/{code}/restore-default", tmplH.RestoreDefault)
			adm.Post("/{code}/presets/{slot}", tmplH.SavePreset)
			adm.Delete("/{code}/presets/{slot}", tmplH.DeletePreset)
		})
	}

	// User Management & Access Control
	protected.Route("/users", func(usr chi.Router) {
		usr.Get("/permissions-catalog", userH.GetPermissionsCatalog)
		usr.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Get("/", userH.List)
		usr.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Get("/{id}/profile", userH.GetProfile)
		usr.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Get("/{id}", userH.GetByID)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Post("/", userH.Create)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Put("/{id}", userH.Update)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Delete("/{id}", userH.Delete)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Put("/{id}/permissions", userH.UpdatePermissions)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Get("/{id}/sessions", userH.ListSessions)
		usr.With(mw.RequireRoles(domain.RoleAdmin)).Delete("/{id}/sessions/{sessionId}", userH.RevokeSession)
	})

	// Delta Synchronization (All Authenticated Roles)
	if syncH != nil {
		protected.Route("/sync", func(syn chi.Router) {
			syn.Get("/delta", syncH.GetDelta)
			syn.Post("/pull", syncH.Pull)
		})
	}

	// Departments & Cross-Department Transfers
	if deptH != nil {
		deptH.RegisterRoutes(protected)
	}
}
