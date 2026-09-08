import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { Location, BatchTransferItemInput } from '../../types';
import { api } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { useAuth } from '../../context/AuthContext';
import { useAppNavigation } from '../../context/NavigationContext';
import { StagingDockHeader } from '../../components/procurement/staging/StagingDockHeader';
import { StagingUniversalFilter } from '../../components/procurement/staging/StagingUniversalFilter';
import { StagingInventoryTable } from '../../components/procurement/staging/StagingInventoryTable';
import { StagingPutawaySummary } from '../../components/procurement/staging/StagingPutawaySummary';
import { StagedRow, StagedSkuGroup, StagedConsumableItem } from '../../components/procurement/staging/StagingIntakeTypes';
import {
  identifyStagingLocations,
  buildStagingRows,
  filterStagedRows,
  computeStagedMetrics,
} from '../../components/procurement/staging/stagingDataTransform';

export const StagingIntakeView: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { navigateToView } = useAppNavigation();
  const operatorName = user?.full_name || user?.username || '';

  const [locations, setLocations] = useState<Location[]>([]);
  const [stagingLocations, setStagingLocations] = useState<Location[]>([]);
  const [rows, setRows] = useState<StagedRow[]>([]);
  const [expandedSkuIds, setExpandedSkuIds] = useState<Set<string>>(new Set());

  // Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSourceId, setSelectedSourceId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'asset' | 'consumable'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'assigned' | 'unassigned'>('all');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [assetsRes, itemsRes, locsRes] = await Promise.all([
        api.listAssets().catch(() => []),
        api.listItems().catch(() => []),
        api.listLocations().catch(() => []),
      ]);

      const allLocs = locsRes || [];
      setLocations(allLocs);
      const stgLocs = identifyStagingLocations(allLocs);
      setStagingLocations(stgLocs);

      const stgIds = new Set(stgLocs.map((l) => l.id));
      setRows(buildStagingRows(assetsRes || [], itemsRes || [], allLocs, stgIds));
    } catch (err: any) {
      setNotification({ type: 'error', message: err?.message || 'Failed to load staging inventory' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleExpand = (skuId: string) => {
    setExpandedSkuIds((prev) => {
      const next = new Set(prev);
      if (next.has(skuId)) next.delete(skuId);
      else next.add(skuId);
      return next;
    });
  };

  // Main row destination: cascades to all child serials
  const handleUpdateSkuDest = (skuId: string, destId: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== skuId || !r.isSerialized) return r;
        const grp = r as StagedSkuGroup;
        return {
          ...grp,
          destLocationId: destId,
          serials: grp.serials.map((s) => ({ ...s, destLocationId: destId })),
        };
      })
    );
  };

  // Child serial destination override
  const handleUpdateSerialDest = (skuId: string, assetId: string, destId: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== skuId || !r.isSerialized) return r;
        const grp = r as StagedSkuGroup;
        const updatedSerials = grp.serials.map((s) => (s.assetId === assetId ? { ...s, destLocationId: destId } : s));
        const allSame = updatedSerials.length > 0 && updatedSerials.every((s) => s.destLocationId === destId);
        return {
          ...grp,
          destLocationId: allSame ? destId : grp.destLocationId,
          serials: updatedSerials,
        };
      })
    );
  };

  const handleUpdateConsumableQty = (id: string, qty: number) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id === id && !r.isSerialized) {
          const c = r as StagedConsumableItem;
          return { ...c, transferQty: Math.max(1, Math.min(c.stagedQty, qty)) };
        }
        return r;
      })
    );
  };

  const handleUpdateConsumableDest = (id: string, destId: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id === id && !r.isSerialized) {
          const c = r as StagedConsumableItem;
          return { ...c, destLocationId: destId };
        }
        return r;
      })
    );
  };

  const filteredRows = useMemo(
    () => filterStagedRows(rows, { searchQuery, selectedSourceId, selectedType, selectedStatus }),
    [rows, searchQuery, selectedSourceId, selectedType, selectedStatus]
  );

  const handleBatchApplyAll = (destId: string) => {
    if (!destId) return;
    const targetIds = new Set(filteredRows.map((r) => r.id));
    setRows((prev) =>
      prev.map((r) => {
        if (!targetIds.has(r.id)) return r;
        if (r.isSerialized) {
          const grp = r as StagedSkuGroup;
          return {
            ...grp,
            destLocationId: destId,
            serials: grp.serials.map((s) => ({ ...s, destLocationId: destId })),
          };
        }
        return { ...(r as StagedConsumableItem), destLocationId: destId };
      })
    );
  };

  const metrics = useMemo(() => computeStagedMetrics(filteredRows), [filteredRows]);

  const handleCommitTransfer = async () => {
    try {
      setIsSubmitting(true);
      const transferItems: BatchTransferItemInput[] = [];

      filteredRows.forEach((r) => {
        if (r.isSerialized) {
          (r as StagedSkuGroup).serials.forEach((s) => {
            if (s.destLocationId) {
              transferItems.push({
                entity_type: 'asset',
                entity_id: s.assetId,
                source_location_id: s.sourceLocationId || undefined,
                dest_location_id: s.destLocationId,
                quantity: 1,
              });
            }
          });
        } else {
          const c = r as StagedConsumableItem;
          if (c.destLocationId) {
            transferItems.push({
              entity_type: 'consumable',
              entity_id: c.itemId,
              source_location_id: undefined, // Let backend resolve location with active balance
              dest_location_id: c.destLocationId,
              quantity: c.transferQty,
            });
          }
        }
      });

      if (transferItems.length === 0) return;

      const opDisplay = operatorName || 'Operator';
      const res = await api.batchTransfer({
        items: transferItems,
        reason: `Staging Putaway (by ${opDisplay})`,
        performed_by: user?.id,
      });

      setNotification({
        type: 'success',
        message: `${t('procurement.putawaySuccessMessage')} (${res.reference_ticket || res.transfer_id}) • ${t('procurement.operator')}: ${opDisplay}`,
      });
      loadData();
    } catch (err: any) {
      setNotification({ type: 'error', message: err?.message || 'Failed to execute putaway transfer' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <StagingDockHeader
        isLoading={isLoading}
        onRefresh={loadData}
        onBack={() => navigateToView('procurement')}
      />

      {notification && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-foreground ml-2">✕</button>
        </div>
      )}

      <StagingUniversalFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSourceId={selectedSourceId}
        onSourceChange={setSelectedSourceId}
        stagingLocations={stagingLocations}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        allLocations={locations}
        onBatchApplyAll={handleBatchApplyAll}
        onResetFilters={() => {
          setSearchQuery('');
          setSelectedSourceId('all');
          setSelectedType('all');
          setSelectedStatus('all');
        }}
      />

      <StagingInventoryTable
        rows={filteredRows}
        locations={locations}
        expandedSkuIds={expandedSkuIds}
        onToggleExpand={handleToggleExpand}
        onUpdateSkuDest={handleUpdateSkuDest}
        onUpdateSerialDest={handleUpdateSerialDest}
        onUpdateConsumableQty={handleUpdateConsumableQty}
        onUpdateConsumableDest={handleUpdateConsumableDest}
      />

      <StagingPutawaySummary
        totalSkus={metrics.totalSkus}
        totalUnits={metrics.totalUnits}
        assignedCount={metrics.assignedCount}
        unassignedCount={metrics.unassignedCount}
        isSubmitting={isSubmitting}
        operatorName={operatorName}
        onCommitTransfer={handleCommitTransfer}
      />
    </div>
  );
};
