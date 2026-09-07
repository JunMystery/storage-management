import React, { useEffect, useState, useMemo } from 'react';
import { History, Search, RefreshCw } from 'lucide-react';
import { MovementLedgerEntry } from '../types';
import { TransactionGroup, groupLedgerTransactions } from '../types/transactionGroup';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { TransactionMetricsHeader } from '../components/transactions/TransactionMetricsHeader';
import { TransactionDetailView } from './details/TransactionDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { Select } from '../components/common/Select';

export const TransactionsView: React.FC = () => {
  const { t } = useI18n();
  const [rawTransactions, setRawTransactions] = useState<MovementLedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedTx, setSelectedTx] = useState<TransactionGroup | null>(null);

  const typeOptions = [
    { value: 'all', label: t('transactions.allTypes') },
    { value: 'inbound', label: t('transactions.inbound') },
    { value: 'outbound', label: t('transactions.outbound') },
    { value: 'relocation', label: t('transactions.relocation') },
    { value: 'deployment', label: t('transactions.deployment') },
    { value: 'unmount', label: t('transactions.unmount') },
    { value: 'adjustment', label: t('transactions.adjustment') },
    { value: 'rma_out', label: t('transactions.rmaOut') },
    { value: 'rma_in', label: t('transactions.rmaIn') },
  ];

  const { registerNavigationHandlers } = useEntityDetail();

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      let url = '/api/v1/ledger?limit=200';
      if (typeFilter !== 'all') {
        url += '&movement_type=' + encodeURIComponent(typeFilter);
      }
      const res = await request<MovementLedgerEntry[]>(url);
      setRawTransactions(res || []);
    } catch (err) {
      console.error('Failed to load transaction ledger:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [typeFilter]);

  // Group raw ledger entries into distinct transactions (1 index per transaction)
  const transactionGroups = useMemo(() => {
    return groupLedgerTransactions(rawTransactions);
  }, [rawTransactions]);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullTransaction: (txId: string) => {
        const found = transactionGroups.find(
          (g) => g.id === txId || g.items.some((it) => it.id === txId)
        );
        if (found) {
          setSelectedTx(found);
        }
      },
    });
  }, [transactionGroups]);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return transactionGroups;
    const q = searchQuery.toLowerCase();
    return transactionGroups.filter((tx) => {
      return (
        tx.id.toLowerCase().includes(q) ||
        (tx.notes && tx.notes.toLowerCase().includes(q)) ||
        (tx.user_name && tx.user_name.toLowerCase().includes(q)) ||
        (tx.source_name_path && tx.source_name_path.toLowerCase().includes(q)) ||
        (tx.dest_name_path && tx.dest_name_path.toLowerCase().includes(q)) ||
        tx.items.some(
          (it) =>
            (it.asset_tag && it.asset_tag.toLowerCase().includes(q)) ||
            (it.item_sku && it.item_sku.toLowerCase().includes(q))
        )
      );
    });
  }, [transactionGroups, searchQuery]);

  if (selectedTx) {
    return (
      <TransactionDetailView
        transaction={selectedTx}
        onBack={() => setSelectedTx(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
            <History className="w-5 h-5 text-emerald-400" />
            <span>{t('transactions.title')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('transactions.subtitle')}
          </p>
        </div>

        <button
          onClick={loadTransactions}
          title={t('common.refresh')}
          className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground active:scale-90 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI Metrics Header */}
      <TransactionMetricsHeader transactions={filteredTransactions} />

      {/* Filter and Search Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={t('transactions.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="w-full sm:w-56">
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={typeOptions}
            className="w-full text-xs"
          />
        </div>
      </div>

      {/* Main Deduplicated Transaction Ledger Table */}
      <TransactionTable
        transactions={filteredTransactions}
        isLoading={isLoading}
        onSelectTransaction={(tx) => setSelectedTx(tx)}
      />
    </div>
  );
};
