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
	ProfileService     *service.EmployeeProfileService
	RoleService        *service.RoleService
	TmplRepo           domain.DocumentTemplateRepository
	PresetRepo         domain.DocumentTemplatePresetRepository
	NumberingRepo      domain.NumberingRepository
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
	userH := NewUserHandler(deps.UserService, deps.ProfileService)
	accountH := NewAccountHandler(deps.AuthService, deps.UserService, deps.ProfileService)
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

			protected.Route("/account", func(acc chi.Router) {
				acc.Get("/profile", accountH.GetProfile)
				acc.Put("/profile", accountH.UpdateProfile)
				acc.Post("/avatar", accountH.UploadAvatar)
				acc.Post("/change-password", accountH.ChangePassword)
				acc.Get("/sessions", accountH.ListSessions)
				acc.Delete("/sessions/other", accountH.RevokeOtherSessions)
				acc.Delete("/sessions/{id}", accountH.RevokeSession)
			})

			mountCatalogRoutes(protected, locH, assetH, itemH, categoryH, photoH, docH, mw)
			mountOpsRoutes(protected, api, ledgerH, orderH, auditH, vendorH, transferH, docH, tmplH, userH, syncH, deptH, mw)

			if deps.NumberingRepo != nil {
				numberingH := NewNumberingHandler(deps.NumberingRepo)
				protected.Route("/admin/numbering-rules", func(nr chi.Router) {
					nr.Use(mw.RequireRoles(domain.RoleAdmin))
					nr.Get("/", numberingH.ListRules)
					nr.Put("/{entity_type}", numberingH.UpdateRule)
					nr.Post("/preview", numberingH.PreviewRule)
				})
			}

			if deps.RoleService != nil {
				roleH := NewRoleHandler(deps.RoleService)
				protected.Route("/roles", func(rl chi.Router) {
					rl.Mount("/", roleH.Routes())
				})
			}
		})
	})

	// 5. Embedded SPA Fallback Handler for Web App GUI
	spa := web.NewSPAHandler()
	r.Handle("/*", spa)

	return r
}