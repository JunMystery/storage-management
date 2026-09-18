package handler

import (
	"net/http"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/JunMystery/storage-management/backend/internal/web"
	"github.com/go-chi/chi/v5"
	chiMiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

type RouterDependencies struct {
	AuthService        *service.AuthService
	UserService        *service.UserService
	LocationService    *service.LocationService
	AssetService       *service.AssetService
	ConsumableService  *service.ConsumableService
	ItemCascadeService *service.ItemCascadeService
	LedgerService      *service.LedgerService
	ProcurementService *service.ProcurementService
	TransferService    *service.TransferService
	AuditService       *service.AuditService
	SyncService        *service.SyncService
	CategoryService    *service.CategoryService
	VendorService      *service.VendorService
	PhotoService       *service.PhotoService
	DepartmentService  *service.DepartmentService
	DocService         *service.DocumentTemplateService
	WarrantyService    *service.WarrantyService
	TmplRepo           domain.DocumentTemplateRepository
	PresetRepo         domain.DocumentTemplatePresetRepository
	AllowedOrigins     []string
}

func NewRouter(deps RouterDependencies) *chi.Mux {
	r := chi.NewRouter()

	allowedOrigins := deps.AllowedOrigins
	if len(allowedOrigins) == 0 {
		allowedOrigins = []string{"http://localhost:5173", "http://localhost:11259", "http://127.0.0.1:5173", "http://127.0.0.1:11259"}
	}

	// 1. Global Middleware
	r.Use(chiMiddleware.RequestID)
	r.Use(chiMiddleware.RealIP)
	r.Use(chiMiddleware.Logger)
	r.Use(chiMiddleware.Recoverer)
	r.Use(SecurityHeaders)
	r.Use(GlobalBodyLimit)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   allowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// 2. Handlers Initialization
	mw := NewMiddleware(deps.AuthService)
	authLimiter := NewIPRateLimiter(30, time.Minute)
	authH := NewAuthHandler(deps.AuthService)
	userH := NewUserHandler(deps.UserService)
	locH := NewLocationHandler(deps.LocationService)
	assetH := NewAssetHandler(deps.AssetService)
	itemH := NewItemHandler(deps.ConsumableService, deps.ItemCascadeService, deps.AssetService)
	ledgerH := NewLedgerHandler(deps.LedgerService)
	orderH := NewOrderHandler(deps.ProcurementService)
	auditH := NewAuditHandler(deps.AuditService)
	var transferH *TransferHandler
	if deps.TransferService != nil {
		transferH = NewTransferHandler(deps.TransferService)
	}
	var syncH *SyncHandler
	if deps.SyncService != nil {
		syncH = NewSyncHandler(deps.SyncService)
	}
	var categoryH *CategoryHandler
	if deps.CategoryService != nil { categoryH = NewCategoryHandler(deps.CategoryService) }
	var vendorH *VendorHandler
	if deps.VendorService != nil { vendorH = NewVendorHandler(deps.VendorService) }
	var photoH *PhotoHandler
	if deps.PhotoService != nil { photoH = NewPhotoHandler(deps.PhotoService) }
	var deptH *DepartmentHandler
	if deps.DepartmentService != nil { deptH = NewDepartmentHandler(deps.DepartmentService) }
	var docH *DocumentHandler
	if deps.DocService != nil && deps.TransferService != nil && deps.WarrantyService != nil {
		docH = NewDocumentHandler(deps.DocService, deps.TransferService, deps.WarrantyService)
	}
	var tmplH *DocumentTemplateHandler
	if deps.TmplRepo != nil {
		previewSvc := service.NewDocumentPreviewService(deps.DocService, deps.WarrantyService, deps.TmplRepo)
		tmplH = NewDocumentTemplateHandler(deps.TmplRepo, deps.PresetRepo, previewSvc)
	}

	// 3. Health & Static Uploads Endpoint
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		JSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	if photoH != nil {
		r.Get("/api/v1/photos/{entityType}/{filename}", photoH.ServePhoto)
	}

	// 4. REST API Route Tree
	r.Route("/api/v1", func(api chi.Router) {
		api.Route("/auth", func(auth chi.Router) {
			auth.Get("/status", authH.GetStatus)
			auth.With(authLimiter.Limit).Post("/setup", authH.Setup)
			auth.With(authLimiter.Limit).Post("/login", authH.Login)
			auth.Post("/refresh", authH.Refresh)
			auth.Post("/logout", authH.Logout)
			auth.With(mw.Authenticate).Get("/me", authH.Me)
		})

		// Protected Route Tree
		api.Group(func(protected chi.Router) {
			protected.Use(mw.Authenticate)

			// Locations
			protected.Route("/locations", func(loc chi.Router) {
				loc.Get("/", locH.ListTree)
				loc.Get("/tree", locH.ListTree)
				loc.Get("/search", locH.Search)
				loc.Get("/barcode/{barcode}", locH.GetByBarcode)
				loc.Get("/{id}", locH.GetByID)
				loc.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/", locH.Create)
				loc.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/{id}/generate-partitions", locH.GeneratePartitions)
				loc.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Put("/{id}", locH.Update)
				loc.With(mw.RequireRoles(domain.RoleAdmin)).Delete("/{id}", locH.Delete)
			})

			// Assets
			protected.Route("/assets", func(ast chi.Router) {
				ast.Get("/", assetH.List)
				ast.Get("/{id}", assetH.GetByID)
				ast.Get("/barcode/{barcode}", assetH.GetByBarcode)
				ast.Get("/rack/{rackID}/elevation", assetH.GetRackElevation)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/", assetH.Create)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/bulk", assetH.BulkCreate)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Put("/{id}", assetH.Update)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Delete("/{id}", assetH.Delete)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/mount", assetH.Mount)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/unmount", assetH.Unmount)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/relocate", assetH.Relocate)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/shift", assetH.Shift)
				ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/reserve", assetH.Reserve)
				if docH != nil {
					ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/warranty", docH.SendAssetToWarranty)
				}
				if photoH != nil {
					ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/photo", photoH.UploadAssetPhoto)
					ast.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}/photo", photoH.DeleteAssetPhoto)
				}
			})

			// Items / Consumables (Parts)
			protected.Route("/items", func(itm chi.Router) {
				itm.Get("/", itemH.List)
				itm.Get("/{id}", itemH.GetByID)
				itm.Get("/{id}/serials", itemH.GetSerials)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/", itemH.Create)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/bulk", itemH.BulkCreate)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Put("/{id}", itemH.Update)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/adjust", itemH.Adjust)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/issue", itemH.Issue)
				itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/intake", itemH.Intake)
				if photoH != nil {
					itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Post("/{id}/photo", photoH.UploadItemPhoto)
					itm.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager, domain.RoleOperator)).Delete("/{id}/photo", photoH.DeleteItemPhoto)
				}
			})

			// Taxonomy / Categories
			if categoryH != nil {
				protected.Route("/categories", func(cat chi.Router) {
					cat.Get("/", categoryH.List)
					cat.Get("/{id}", categoryH.GetByID)
					cat.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Post("/", categoryH.Create)
					cat.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Put("/{id}", categoryH.Update)
					cat.With(mw.RequireRoles(domain.RoleAdmin, domain.RoleManager)).Delete("/{id}", categoryH.Delete)
				})
			}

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
		})
	})

	// 5. Embedded SPA Fallback Handler for Web App GUI
	spa := web.NewSPAHandler()
	r.Handle("/*", spa)

	return r
}
