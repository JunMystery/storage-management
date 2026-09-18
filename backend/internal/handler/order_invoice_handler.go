package handler

import (
	"encoding/json"
	"fmt"
	"mime"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

func (h *OrderHandler) GetOrderInvoices(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	invoices, err := h.procurementService.GetInvoicesForOrder(r.Context(), orderID)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, invoices)
}

func (h *OrderHandler) AttachOrderInvoice(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	if claims != nil {
		userID = claims.UserID
	}

	var inv domain.Invoice
	contentType := r.Header.Get("Content-Type")

	if strings.Contains(contentType, "multipart/form-data") {
		if err := r.ParseMultipartForm(32 << 20); err != nil { // 32MB max
			Error(w, domain.ErrInvalidInput)
			return
		}

		inv.InvoiceNumber = r.FormValue("invoice_number")
		inv.EntityName = r.FormValue("entity_name")
		inv.Notes = r.FormValue("notes")
		inv.Currency = r.FormValue("currency")
		if inv.Currency == "" {
			inv.Currency = "USD"
		}

		if vID := r.FormValue("vendor_id"); vID != "" {
			inv.VendorID = &vID
		}

		if amt, err := strconv.ParseFloat(r.FormValue("total_amount"), 64); err == nil {
			inv.TotalAmount = amt
		}
		if tax, err := strconv.ParseFloat(r.FormValue("tax_amount"), 64); err == nil {
			inv.TaxAmount = tax
		}
		if dateStr := r.FormValue("issue_date"); dateStr != "" {
			if t, err := time.Parse("2006-01-02", dateStr); err == nil {
				inv.IssueDate = t
			}
		}

		file, header, fileErr := r.FormFile("file")
		if fileErr == nil && file != nil {
			defer file.Close()
			created, err := h.procurementService.AttachInvoiceToOrder(
				r.Context(), orderID, &inv, file, header.Filename, header.Size, userID,
			)
			if err != nil {
				Error(w, err)
				return
			}
			JSON(w, http.StatusCreated, created)
			return
		}
	} else {
		var req struct {
			InvoiceNumber string  `json:"invoice_number"`
			EntityName    string  `json:"entity_name"`
			TotalAmount   float64 `json:"total_amount"`
			TaxAmount     float64 `json:"tax_amount"`
			Currency      string  `json:"currency"`
			IssueDate     string  `json:"issue_date"`
			Notes         string  `json:"notes"`
			VendorID      *string `json:"vendor_id"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			Error(w, domain.ErrInvalidInput)
			return
		}
		inv.InvoiceNumber = req.InvoiceNumber
		inv.EntityName = req.EntityName
		inv.TotalAmount = req.TotalAmount
		inv.TaxAmount = req.TaxAmount
		inv.Currency = req.Currency
		if inv.Currency == "" {
			inv.Currency = "USD"
		}
		inv.Notes = req.Notes
		inv.VendorID = req.VendorID
		if req.IssueDate != "" {
			if t, err := time.Parse(time.RFC3339, req.IssueDate); err == nil {
				inv.IssueDate = t
			} else if t, err := time.Parse("2006-01-02", req.IssueDate); err == nil {
				inv.IssueDate = t
			}
		}
	}

	created, err := h.procurementService.AttachInvoiceToOrder(
		r.Context(), orderID, &inv, nil, "", 0, userID,
	)
	if err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusCreated, created)
}

func (h *OrderHandler) LinkOrderInvoice(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	invoiceID := chi.URLParam(r, "invoiceId")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	if claims != nil {
		userID = claims.UserID
	}

	var req struct {
		Notes string `json:"notes"`
	}
	_ = json.NewDecoder(r.Body).Decode(&req)

	if err := h.procurementService.LinkExistingInvoiceToOrder(r.Context(), orderID, invoiceID, req.Notes, userID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Invoice linked successfully"})
}

func (h *OrderHandler) UnlinkOrderInvoice(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "id")
	invoiceID := chi.URLParam(r, "invoiceId")
	claims, _ := r.Context().Value(UserContextKey).(*service.JWTClaims)
	userID := "system"
	if claims != nil {
		userID = claims.UserID
	}

	if err := h.procurementService.UnlinkInvoiceFromOrder(r.Context(), orderID, invoiceID, userID); err != nil {
		Error(w, err)
		return
	}
	JSON(w, http.StatusOK, map[string]string{"message": "Invoice unlinked successfully"})
}

func (h *OrderHandler) ServeInvoiceFile(w http.ResponseWriter, r *http.Request) {
	invoiceID := chi.URLParam(r, "id")
	if invoiceID == "" {
		invoiceID = chi.URLParam(r, "invoiceId")
	}

	inv, err := h.procurementService.GetInvoiceByID(r.Context(), invoiceID)
	if err != nil || inv == nil || inv.AttachmentFilePath == "" {
		http.Error(w, "Attachment file not found", http.StatusNotFound)
		return
	}

	cleanUploadDir := filepath.Clean(service.InvoiceUploadDir)
	cleanPath := filepath.Clean(inv.AttachmentFilePath)

	// Security: Strict containment check to prevent arbitrary file disclosure / path traversal
	rel, err := filepath.Rel(cleanUploadDir, cleanPath)
	if err != nil || strings.HasPrefix(rel, "..") || rel == "." || strings.Contains(rel, "..") {
		http.Error(w, "Access denied: invalid attachment path", http.StatusForbidden)
		return
	}

	if _, err := os.Stat(cleanPath); os.IsNotExist(err) {
		http.Error(w, "File does not exist on server storage", http.StatusNotFound)
		return
	}

	ext := strings.ToLower(filepath.Ext(cleanPath))
	mimeType := mime.TypeByExtension(ext)
	if mimeType == "" {
		switch ext {
		case ".pdf":
			mimeType = "application/pdf"
		case ".xml":
			mimeType = "application/xml"
		case ".json":
			mimeType = "application/json"
		case ".png":
			mimeType = "image/png"
		case ".jpg", ".jpeg":
			mimeType = "image/jpeg"
		default:
			mimeType = "application/octet-stream"
		}
	}

	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Content-Type", mimeType)

	disposition := "attachment"
	switch ext {
	case ".pdf", ".png", ".jpg", ".jpeg", ".webp":
		disposition = "inline"
	}
	safeFileName := filepath.Base(inv.FileName)
	w.Header().Set("Content-Disposition", fmt.Sprintf("%s; filename=%q", disposition, safeFileName))
	http.ServeFile(w, r, cleanPath)
}
