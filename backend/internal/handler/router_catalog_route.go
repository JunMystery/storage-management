package handler

import (
	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/go-chi/chi/v5"
)

func mountCatalogRoutes(
	protected chi.Router,
	locH *LocationHandler,
	assetH *AssetHandler,
	itemH *ItemHandler,
	categoryH *CategoryHandler,
	photoH *PhotoHandler,
	docH *DocumentHandler,
	mw *Middleware,
) {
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
}
