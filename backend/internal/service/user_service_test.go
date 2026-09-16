package service

import (
	"context"
	"testing"

	"github.com/JunMystery/storage-management/backend/internal/domain"
	"github.com/JunMystery/storage-management/backend/internal/repository/sqlite"
	"github.com/google/uuid"
)

func TestUserService_SelfAndLastAdminProtection(t *testing.T) {
	ctx := context.Background()
	db := setupServiceTestDB(t)
	defer db.Close()

	userRepo := sqlite.NewUserRepo(db)
	authService := NewAuthService(userRepo, "secret-key-123456789012345678901234567890", 24)
	userService := NewUserService(userRepo, authService)

	adminID := uuid.NewString()
	_ = userRepo.Create(ctx, &domain.User{
		ID:           adminID,
		Username:     "rootadmin",
		Email:        "root@admin.local",
		PasswordHash: "hash",
		Role:         domain.RoleAdmin,
		IsActive:     true,
	})

	// 1. Test Self-Deletion Prevention
	if err := userService.DeleteUser(ctx, adminID, adminID); err == nil {
		t.Fatalf("expected error deleting self, got nil")
	}

	// 2. Test Last-Admin Deletion Prevention
	otherCallerID := uuid.NewString()
	if err := userService.DeleteUser(ctx, adminID, otherCallerID); err == nil {
		t.Fatalf("expected error deleting last active administrator, got nil")
	}

	// 3. Test Last-Admin Deactivation Prevention
	_, err := userService.UpdateUser(ctx, UpdateUserInput{
		ID:       adminID,
		IsActive: false,
		Role:     domain.RoleAdmin,
	})
	if err == nil {
		t.Fatalf("expected error deactivating last active administrator, got nil")
	}
}
