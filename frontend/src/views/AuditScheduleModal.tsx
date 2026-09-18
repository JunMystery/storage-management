import React, { useState, useEffect } from 'react';
import { Location, Category, User, CycleCount } from '../types';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { StartAuditModal } from '../components/audit/StartAuditModal';

export interface AuditScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: Location[];
  categories: Category[];
  users: User[];
  onAuditCreated: (newAudit: CycleCount) => void;
}

export const AuditScheduleModal: React.FC<AuditScheduleModalProps> = ({
  isOpen,
  onClose,
  locations,
  categories,
  users,
  onAuditCreated,
}) => {
  const { t } = useI18n();
  const [scopeType, setScopeType] = useState<'all' | 'category' | 'zone' | 'custom'>('all');
  const [scopeCategoryId, setScopeCategoryId] = useState<string>('');
  const [targetLocationId, setTargetLocationId] = useState<string>('');
  const [isBlind, setIsBlind] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setModalError(null);
      setNotes('');
      setAssignedUserIds([]);
      if (locations.length > 0 && !targetLocationId) {
        setTargetLocationId(locations[0].id);
      }
      if (categories.length > 0 && !scopeCategoryId) {
        setScopeCategoryId(categories[0].id);
      }
    }
  }, [isOpen, locations, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scopeType === 'category' && !scopeCategoryId) {
      setModalError(t('audits.selectCategory'));
      return;
    }
    if (scopeType === 'zone' && !targetLocationId) {
      setModalError(t('audits.locationRequired'));
      return;
    }
    setIsStarting(true);
    setModalError(null);
    try {
      const newAudit = await request<CycleCount>('/api/v1/audits', {
        method: 'POST',
        body: JSON.stringify({
          scope_type: scopeType,
          scope_category_id: scopeType === 'category' ? scopeCategoryId : undefined,
          target_location_id: scopeType === 'zone' || scopeType === 'custom' ? targetLocationId : undefined,
          is_blind: isBlind,
          notes,
          assigned_user_ids: assignedUserIds.length > 0 ? assignedUserIds : undefined,
        }),
      });
      onClose();
      if (newAudit) {
        onAuditCreated(newAudit);
      }
    } catch (err: any) {
      setModalError(err?.message || t('audits.startError'));
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <StartAuditModal
      isOpen={isOpen}
      locations={locations}
      categories={categories}
      users={users}
      scopeType={scopeType}
      scopeCategoryId={scopeCategoryId}
      targetLocationId={targetLocationId}
      isBlind={isBlind}
      notes={notes}
      assignedUserIds={assignedUserIds}
      isStarting={isStarting}
      modalError={modalError}
      onScopeTypeChange={setScopeType}
      onScopeCategoryIdChange={setScopeCategoryId}
      onTargetLocationChange={setTargetLocationId}
      onIsBlindChange={setIsBlind}
      onNotesChange={setNotes}
      onAssignedUserIdsChange={setAssignedUserIds}
      onClose={onClose}
      onSubmit={handleSubmit}
    />
  );
};
