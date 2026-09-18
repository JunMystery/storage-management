import React, { useState, useEffect, useCallback } from 'react';
import { Building2, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { Vendor } from '../types';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/useI18n';
import { VendorCard } from '../components/vendor/VendorCard';
import { VendorModal } from '../components/vendor/VendorModal';
import { VendorDetailModal } from '../components/vendor/VendorDetailModal';
import { Modal } from '../components/common/Modal';
import { VendorFilterBar } from './VendorFilterBar';

export interface VendorViewProps {
  onSelectVendorOrders?: (vendorName: string) => void;
}

export const VendorView: React.FC<VendorViewProps> = ({ onSelectVendorOrders }) => {
  const { user } = useAuth();
  const { t } = useI18n();

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [inspectingVendor, setInspectingVendor] = useState<Vendor | null>(null);
  const [deletingVendor, setDeletingVendor] = useState<Vendor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const canEdit = user?.role === 'admin' || user?.role === 'manager' || user?.role === 'operator';
  const canDelete = user?.role === 'admin' || user?.role === 'manager';

  const fetchVendorsList = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const activeParam =
        statusFilter === 'active' ? true : statusFilter === 'inactive' ? false : undefined;
      const res = await api.getVendors({
        search: search.trim() || undefined,
        active: activeParam,
      });
      setVendors(res);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to load vendors');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchVendorsList();
  }, [fetchVendorsList]);

  const handleOpenCreate = () => {
    setEditingVendor(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVendor) return;
    setIsDeleting(true);
    try {
      await api.deleteVendor(deletingVendor.id);
      setDeletingVendor(null);
      fetchVendorsList();
    } catch (err: any) {
      setActionError(err?.message || 'Failed to delete vendor');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">{t('vendors.title')}</h1>
              <p className="text-xs text-foreground-muted">{t('vendors.subtitle')}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchVendorsList}
            title={t('common.refresh')}
            className="p-2.5 rounded-xl border border-border bg-surface hover:bg-surface-elevated text-foreground-muted hover:text-foreground transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm hover:shadow transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t('vendors.addVendor')}
            </button>
          )}
        </div>
      </div>

      {/* Stats and Filter Bar */}
      <VendorFilterBar
        totalCount={vendors.length}
        activeCount={vendors.filter((v) => v.is_active).length}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      {actionError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-500">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Grid or Empty */}
      {loading ? (
        <div className="py-16 text-center text-xs text-foreground-muted">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          {t('vendors.loadingVendors')}
        </div>
      ) : vendors.length === 0 ? (
        <div className="py-16 text-center bg-surface border border-border rounded-2xl p-6">
          <Building2 className="w-10 h-10 text-foreground-subtle mx-auto mb-2 opacity-50" />
          <h3 className="text-sm font-semibold text-foreground">{t('vendors.noVendorsFound')}</h3>
          <p className="text-xs text-foreground-muted mt-1 max-w-sm mx-auto">
            {t('vendors.noVendorsFoundDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((v) => (
            <VendorCard
              key={v.id}
              vendor={v}
              canEdit={canEdit}
              canDelete={canDelete}
              onView={(vendor) => setInspectingVendor(vendor)}
              onEdit={handleOpenEdit}
              onDelete={(vendor) => setDeletingVendor(vendor)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <VendorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchVendorsList}
        vendor={editingVendor}
      />

      <VendorDetailModal
        isOpen={!!inspectingVendor}
        onClose={() => setInspectingVendor(null)}
        vendor={inspectingVendor}
        canEdit={canEdit}
        onEdit={handleOpenEdit}
        onSelectOrders={onSelectVendorOrders}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingVendor}
        onClose={() => setDeletingVendor(null)}
        title={t('vendors.deleteVendor')}
        icon={<AlertCircle className="w-5 h-5 text-red-500" />}
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeletingVendor(null)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-foreground bg-surface-elevated hover:bg-surface border border-border transition"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 transition"
            >
              {isDeleting ? t('common.loading') : t('common.delete')}
            </button>
          </div>
        }
      >
        <p className="text-xs text-foreground-muted">
          {t('vendors.deleteVendorConfirm', {
            name: deletingVendor?.name || '',
            code: deletingVendor?.code || '',
          })}
        </p>
      </Modal>
    </div>
  );
};
