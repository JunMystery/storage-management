import React, { useEffect, useState } from 'react';
import { History, Search, RefreshCw, Filter } from 'lucide-react';
import { MovementLedgerEntry } from '../types';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { TransactionDetailView } from './details/TransactionDetailView';
import { useEntityDetail } from '../components/details/useEntityDetail';
import { Button } from '../components/common/Button';
import { TextInput } from '../components/common/TextInput';
import { Select } from '../components/common/Select';
import { typography } from '../theme';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Movement Types' },
  { value: 'mount', label: 'Mount' },
  { value: 'unmount', label: 'Unmount' },
  { value: 'relocate', label: 'Relocate' },
  { value: 'receive', label: 'Receive' },
  { value: 'dispatch', label: 'Dispatch' },
  { value: 'adjust', label: 'Stock Adjust' },
  { value: 'audit_reconciliation', label: 'Audit Reconcile' },
  { value: 'decommission', label: 'Decommission' },
];

export const TransactionsView: React.FC = () => {
  const { t } = useI18n();
  const [transactions, setTransactions] = useState<MovementLedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedTx, setSelectedTx] = useState<MovementLedgerEntry | null>(null);

  const { registerNavigationHandlers } = useEntityDetail();

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      let url = '/api/v1/ledger?limit=100';
      if (typeFilter !== 'all') {
        url += '&movement_type=' + encodeURIComponent(typeFilter);
      }
      const res = await request<MovementLedgerEntry[]>(url);
      setTransactions(res || []);
    } catch (err) {
      console.error('Failed to load transaction ledger:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [typeFilter]);

  useEffect(() => {
    registerNavigationHandlers({
      onNavigateToFullTransaction: (txId: string) => {
        const found = transactions.find((t) => t.id === txId);
        if (found) {
          setSelectedTx(found);
        } else {
          request<MovementLedgerEntry[]>('/api/v1/ledger')
            .then((list) => {
              const match = Array.isArray(list) ? list.find((t) => t.id === txId) : null;
              if (match) setSelectedTx(match);
            })
            .catch(() => {});
        }
      },
    });
  }, [transactions, registerNavigationHandlers]);

  const filteredTransactions = transactions.filter((tx) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (tx.notes && tx.notes.toLowerCase().includes(q)) ||
      (tx.asset_tag && tx.asset_tag.toLowerCase().includes(q)) ||
      (tx.item_sku && tx.item_sku.toLowerCase().includes(q)) ||
      (tx.user_name && tx.user_name.toLowerCase().includes(q)) ||
      (tx.reference_ticket && tx.reference_ticket.toLowerCase().includes(q))
    );
  });

  if (selectedTx) {
    return (
      <TransactionDetailView
        transaction={selectedTx}
        onBack={() => setSelectedTx(null)}
      />
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className={typography.pageTitle + ' flex items-center space-x-2.5'}>
            <History className="w-5 h-5 text-emerald-400" />
            <span>{t('transactions.title')}</span>
          </h1>
          <p className={typography.caption + ' mt-0.5'}>{t('transactions.subtitle')}</p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            variant="secondary"
            onClick={loadTransactions}
            title={t('common.refresh')}
            icon={<RefreshCw className={'w-4 h-4 ' + (isLoading ? 'animate-spin' : '')} />}
          />
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface border border-border rounded-xl p-3 shadow-md flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:w-80">
          <TextInput
            placeholder={t('transactions.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-4 h-4 text-slate-400" />}
          />
        </div>

        <div className="w-full md:w-auto">
          <Select
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            icon={<Filter className="w-3.5 h-3.5 text-slate-400" />}
          />
        </div>
      </div>

      {/* Table Component */}
      <div className="bg-surface border border-border rounded-xl shadow-lg overflow-hidden">
        <TransactionTable
          transactions={filteredTransactions}
          isLoading={isLoading}
          onSelectTransaction={(tx) => setSelectedTx(tx)}
        />
      </div>
    </div>
  );
};
