package service

import (
	"context"
	"errors"

	"github.com/JunMystery/storage-management/backend/internal/domain"
)

// CanUserAudit checks if a given user is allowed to conduct scans / count updates on this audit session
func (s *AuditService) CanUserAudit(cc *domain.CycleCount, userID string, role domain.Role) bool {
	if role == domain.RoleAdmin || role == domain.RoleManager {
		return true
	}
	if cc.AuditedByUserID == userID {
		return true
	}
	// If no specific assignees are set, open to any operator
	if len(cc.Assignees) == 0 {
		return true
	}
	for _, a := range cc.Assignees {
		if a.UserID == userID {
			return true
		}
	}
	return false
}

// CanUserAssign checks if a given user is allowed to assign/reassign auditors on this audit ticket
func (s *AuditService) CanUserAssign(cc *domain.CycleCount, userID string, role domain.Role) bool {
	if role == domain.RoleAdmin || role == domain.RoleManager {
		return true
	}
	if cc.AuditedByUserID == userID {
		return true
	}
	return false
}

// AssignUsersToAudit updates the list of assigned auditors on a cycle count ticket
func (s *AuditService) AssignUsersToAudit(
	ctx context.Context,
	cycleCountID string,
	userIDs []string,
	operatorUserID string,
	operatorRole domain.Role,
) (*domain.CycleCount, error) {
	cc, err := s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
	if err != nil {
		return nil, err
	}

	if cc.Status == domain.CycleCountStatusCompleted {
		return nil, errors.New("cannot modify assignees of completed cycle count")
	}

	if !s.CanUserAssign(cc, operatorUserID, operatorRole) {
		return nil, domain.ErrForbidden
	}

	if err := s.auditRepo.AssignUsers(ctx, cycleCountID, userIDs, operatorUserID); err != nil {
		return nil, err
	}

	return s.auditRepo.GetCycleCountByID(ctx, cycleCountID)
}
