package service

import (
	"context"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/google/uuid"
)

const InvoiceUploadDir = "data/uploads/invoices"

// AttachInvoiceToOrder saves an uploaded invoice file (if any), creates the invoice, and links it to the order
func (s *ProcurementService) AttachInvoiceToOrder(
	ctx context.Context,
	orderID string,
	inv *domain.Invoice,
	fileReader io.Reader,
	fileName string,
	fileSize int64,
	performedByUserID string,
) (*domain.Invoice, error) {
	// Verify order exists
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return nil, err
	}

	if inv.ID == "" {
		inv.ID = uuid.NewString()
	}
	if inv.InvoiceType == "" {
		inv.InvoiceType = domain.InvoiceTypeVendorPurchase
	}
	if inv.PaymentStatus == "" {
		inv.PaymentStatus = domain.PaymentStatusUnpaid
	}

	// Save file to disk if provided
	if fileReader != nil && fileName != "" {
		if err := os.MkdirAll(InvoiceUploadDir, 0755); err != nil {
			return nil, fmt.Errorf("failed to create upload directory: %w", err)
		}

		cleanFileName := filepath.Base(fileName)
		ext := strings.ToLower(filepath.Ext(cleanFileName))
		safeStoredName := fmt.Sprintf("%s_%s%s", inv.ID, time.Now().Format("20060102150405"), ext)
		diskPath := filepath.Join(InvoiceUploadDir, safeStoredName)

		dst, err := os.Create(diskPath)
		if err != nil {
			return nil, fmt.Errorf("failed to create file on disk: %w", err)
		}
		defer dst.Close()

		written, err := io.Copy(dst, fileReader)
		if err != nil {
			_ = os.Remove(diskPath)
			return nil, fmt.Errorf("failed to write uploaded file: %w", err)
		}

		inv.AttachmentFilePath = diskPath
		inv.FileName = cleanFileName
		inv.FileSize = written
		inv.FileType = ext
	}

	// Create invoice record and link to order atomically in a transaction
	if err := s.orderRepo.CreateInvoiceAndLinkToOrder(ctx, inv, order.ID, ""); err != nil {
		if inv.AttachmentFilePath != "" {
			_ = os.Remove(inv.AttachmentFilePath)
		}
		return nil, fmt.Errorf("failed to create and link invoice: %w", err)
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           order.ID,
			Action:            "invoice_attached",
			PerformedByUserID: performedByUserID,
			Description:       fmt.Sprintf("Đính kèm hóa đơn NCC: %s (%s)", inv.InvoiceNumber, inv.EntityName),
		})
	}

	return s.orderRepo.GetInvoiceByID(ctx, inv.ID)
}

// LinkExistingInvoiceToOrder links an existing invoice to an order (N-N)
func (s *ProcurementService) LinkExistingInvoiceToOrder(
	ctx context.Context,
	orderID string,
	invoiceID string,
	notes string,
	performedByUserID string,
) error {
	order, err := s.orderRepo.GetOrderByID(ctx, orderID)
	if err != nil {
		return err
	}
	inv, err := s.orderRepo.GetInvoiceByID(ctx, invoiceID)
	if err != nil {
		return err
	}

	if err := s.orderRepo.LinkInvoiceToOrder(ctx, order.ID, inv.ID, notes); err != nil {
		return err
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           order.ID,
			Action:            "invoice_linked",
			PerformedByUserID: performedByUserID,
			Description:       fmt.Sprintf("Liên kết hóa đơn NCC: %s (%s)", inv.InvoiceNumber, inv.EntityName),
		})
	}

	return nil
}

// UnlinkInvoiceFromOrder removes association between order and invoice
func (s *ProcurementService) UnlinkInvoiceFromOrder(
	ctx context.Context,
	orderID string,
	invoiceID string,
	performedByUserID string,
) error {
	if err := s.orderRepo.UnlinkInvoiceFromOrder(ctx, orderID, invoiceID); err != nil {
		return err
	}

	if s.activityRepo != nil {
		_ = s.activityRepo.RecordActivity(ctx, &domain.OrderActivity{
			OrderID:           orderID,
			Action:            "invoice_unlinked",
			PerformedByUserID: performedByUserID,
			Description:       fmt.Sprintf("Gỡ liên kết hóa đơn NCC ID: %s", invoiceID),
		})
	}

	return nil
}

// GetInvoicesForOrder returns all invoices linked to an order
func (s *ProcurementService) GetInvoicesForOrder(ctx context.Context, orderID string) ([]domain.Invoice, error) {
	return s.orderRepo.GetInvoicesByOrderID(ctx, orderID)
}
