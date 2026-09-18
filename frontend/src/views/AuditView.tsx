import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { ClipboardCheck, Plus, RefreshCw, Search } from 'lucide-react';
import { CycleCount, Location, Category, User } from '../types';
import { request } from '../lib/api';
import { searchCollection } from '../lib/searchEngine';
import { AuditDetailView } from '../components/audit/AuditDetailView';
import { StartAuditModal } from '../components/audit/StartAuditModal';
import { AuditSessionsGrid } from '../components/audit/AuditSessionsGrid';
import { AuditShareLinkModal } from '../components/audit/AuditShareLinkModal';
import { useI18n } from '../i18n/useI18n';
import { useAuth } from '../context/AuthContext';
import { dialog } from '../context/DialogContext';

const AUDIT_SEARCH_EXTRACTORS = [
  (a: CycleCount) => a.count_number,
  (a: CycleCount) => a.location_name,
  (a: CycleCount) => a.notes,
  (a: CycleCount) => a.scope_type,
];

export const AuditView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [audits, setAudits] = useState<CycleCount[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isStartModalOpen, setIsStartModalOpen] = useState<boolean>(false);
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);
  const [activeAuditDetail, setActiveAuditDetail] = useState<CycleCount | null>(null);
  const [shareAudit, setShareAudit] = useState<CycleCount | null>(null);

  const [scopeType, setScopeType] = useState<'all' | 'category' | 'zone' | 'custom'>('all');
  const [scopeCategoryId, setScopeCategoryId] = useState<string>('');
  const [targetLocationId, setTargetLocationId] = useState<string>('');
  const [isBlind, setIsBlind] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [auditRes, locRes, catRes, userRes] = await Promise.all([
        request<CycleCount[]>('/api/v1/audits'),
        request<Location[]>('/api/v1/locations/tree'),
        request<Category[]>('/api/v1/categories'),
        request<User[]>('/api/v1/users').catch(() => [] as User[]),
      ]);
      setAudits(auditRes || []);
      const locList = locRes || [];
      setLocations(locList);
      setCategories(catRes || []);
      setUsers(userRes || []);
      if (locList.length > 0 && !targetLocationId) {
        setTargetLocationId(locList[0].id);
      }
      if (catRes && catRes.length > 0 && !scopeCategoryId) {
        setScopeCategoryId(catRes[0].id);
      }
    } catch (err) {
      console.error('Failed to load audit sessions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartAudit = async (e: React.FormEvent) => {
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
          target_location_id: (scopeType === 'zone' || scopeType === 'custom') ? targetLocationId : undefined,
          is_blind: isBlind,
          notes,
          assigned_user_ids: assignedUserIds.length > 0 ? assignedUserIds : undefined,
        }),
      });
      setIsStartModalOpen(false);
      setNotes('');
      setAssignedUserIds([]);
      loadData();
      if (newAudit?.id) {
        setSelectedAuditId(newAudit.id);
      }
    } catch (err: any) {
      setModalError(err?.message || t('audits.startError'));
    } finally {
      setIsStarting(false);
    }
  };

  const handleDeleteAudit = async (audit: CycleCount) => {
    try {
      await request(`/api/v1/audits/${audit.id}`, { method: 'DELETE' });
      if (selectedAuditId === audit.id) {
        setSelectedAuditId(null);
      }
      loadData();
    } catch (err: any) {
      dialog.alert(err?.message || t('audits.deleteError'), 'error');
    }
  };

  const loadAuditDetail = useCallback(async (id: string) => {
    try {
      const detail = await request<CycleCount>(`/api/v1/audits/${id}`);
      setActiveAuditDetail(detail);
    } catch (err) {
      console.error('Failed to load audit detail:', err);
    }
  }, []);

  useEffect(() => {
    if (selectedAuditId) {
      loadAuditDetail(selectedAuditId);
    } else {
      setActiveAuditDetail(null);
    }
  }, [selectedAuditId, loadAuditDetail]);

  const activeAudit = activeAuditDetail || audits.find((a) => a.id === selectedAuditId);

  const filteredAudits = useMemo(() => {
    return searchCollection(audits, searchQuery, AUDIT_SEARCH_EXTRACTORS);
  }, [audits, searchQuery]);

  if (activeAudit) {
    return (
      <AuditDetailView
        audit={activeAudit}
        locations={locations}
        users={users}
        onBack={() => {
          setSelectedAuditId(null);
          setActiveAuditDetail(null);
        }}
        onRefresh={() => {
          loadData();
          if (selectedAuditId) {
            loadAuditDetail(selectedAuditId);
          }
        }}
        isAdmin={isAdmin}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
            <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            <span>{t('audits.title')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('audits.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadData}
            title={t('common.refresh')}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground active:scale-90 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          {user?.role !== 'viewer' && (
            <button
              onClick={() => {
                setAssignedUserIds([]);
                setModalError(null);
                setIsStartModalOpen(true);
              }}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{t('audits.startCount')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex items-center space-x-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('common.search')}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Grid */}
      <AuditSessionsGrid
        audits={filteredAudits}
        isLoading={isLoading}
        onSelectAudit={(audit) => setSelectedAuditId(audit.id)}
        onDeleteAudit={handleDeleteAudit}
        onShareAudit={(audit) => setShareAudit(audit)}
        isAdmin={isAdmin}
      />

      {/* Share Modal */}
      <AuditShareLinkModal
        isOpen={!!shareAudit}
        onClose={() => setShareAudit(null)}
        cycleCountId={shareAudit?.id || ''}
        countNumber={shareAudit?.count_number || ''}
      />

      {/* Start Modal */}
      <StartAuditModal
        isOpen={isStartModalOpen}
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
        onClose={() => setIsStartModalOpen(false)}
        onSubmit={handleStartAudit}
      />
    </div>
  );
};
