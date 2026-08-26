import React, { useEffect, useState, useMemo } from 'react';
import { History, Download, RefreshCw, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { MovementLedgerEntry } from '../types';
import { request } from '../lib/api';
import { useI18n } from '../i18n/useI18n';
import { TransactionTable } from '../components/transactions/TransactionTable';

interface LedgerResponse {
  data: MovementLedgerEntry[];
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}

export const TransactionsView: React.FC = () => {
  const { t } = useI18n();
  const [transactions, setTransactions] = useState<MovementLedgerEntry[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [limit, setLimit] = useState<number>(25);
  const [offset, setOffset] = useState<number>(0);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      let url = `/api/v1/ledger?limit=${limit}&offset=${offset}`;
      if (selectedType) {
        url += `&movement_type=${selectedType}`;
      }
      const res = await request<MovementLedgerEntry[] | LedgerResponse>(url);
      if (Array.isArray(res)) {
        setTransactions(res);
        setTotalRecords(res.length);
      } else if (res && Array.isArray((res as any).data)) {
        setTransactions((res as any).data);
        setTotalRecords((res as any).meta?.total ?? (res as any).data.length);
      } else {
        setTransactions([]);
        setTotalRecords(0);
      }
    } catch (err) {
      console.error('Failed to load transaction history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [limit, offset, selectedType]);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return transactions;
    const q = searchQuery.toLowerCase();
    return transactions.filter(
      (tx) =>
        (tx.asset_tag && tx.asset_tag.toLowerCase().includes(q)) ||
        (tx.item_sku && tx.item_sku.toLowerCase().includes(q)) ||
        (tx.user_name && tx.user_name.toLowerCase().includes(q)) ||
        (tx.notes && tx.notes.toLowerCase().includes(q)) ||
        (tx.reference_ticket && tx.reference_ticket.toLowerCase().includes(q)) ||
        (tx.source_name_path && tx.source_name_path.toLowerCase().includes(q)) ||
        (tx.dest_name_path && tx.dest_name_path.toLowerCase().includes(q))
    );
  }, [transactions, searchQuery]);

  const exportCSV = () => {
    const headers = ['Timestamp', 'Type', 'Asset / SKU', 'Quantity', 'Origin', 'Destination', 'Operator', 'Notes'];
    const rows = filteredTransactions.map((tx) => [
      `"${tx.timestamp}"`,
      `"${tx.movement_type}"`,
      `"${tx.asset_tag || tx.item_sku || tx.asset_id || tx.item_id || '-'}"`,
      tx.quantity,
      `"${tx.source_name_path || '-'}"`,
      `"${tx.dest_name_path || '-'}"`,
      `"${tx.user_name || tx.performed_by_user_id || '-'}"`,
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `transactions_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(totalRecords / limit));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
            <History className="w-5 h-5 text-emerald-400" />
            {t('transactions.title')}
          </h1>
          <p className="text-xs text-slate-400 mt-1">{t('transactions.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchTransactions()}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-slate-700/60 text-slate-300 rounded-lg text-xs font-medium border border-border transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{t('common.refresh')}</span>
          </button>

          <button
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('transactions.exportCsv')}</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface p-4 rounded-xl border border-border flex flex-col sm:flex-row gap-3 items-center justify-between shadow-md">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('transactions.searchPlaceholder')}
            className="w-full bg-surface-elevated border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setOffset(0);
            }}
            className="bg-surface-elevated border border-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">{t('transactions.allTypes')}</option>
            <option value="inbound">{t('transactions.inbound')}</option>
            <option value="deployment">{t('transactions.deployment')}</option>
            <option value="relocation">{t('transactions.relocation')}</option>
            <option value="unmount">{t('transactions.unmount')}</option>
            <option value="adjustment">{t('transactions.adjustment')}</option>
            <option value="outbound">{t('transactions.outbound')}</option>
          </select>

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setOffset(0);
            }}
            className="bg-surface-elevated border border-border rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="10">10 / page</option>
            <option value="25">25 / page</option>
            <option value="50">50 / page</option>
            <option value="100">100 / page</option>
          </select>
        </div>
      </div>

      {/* Transaction Table Card */}
      <div className="bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
        <TransactionTable transactions={filteredTransactions} isLoading={isLoading} />

        {/* Pagination Footer */}
        <div className="p-3 border-t border-border bg-surface-elevated/20 flex items-center justify-between text-xs text-slate-400">
          <span>
            {t('transactions.totalRecords')}: <strong className="text-white font-mono">{totalRecords}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOffset(Math.max(0, offset - limit))}
              disabled={offset === 0 || isLoading}
              className="p-1 rounded bg-surface border border-border text-slate-300 hover:bg-surface-elevated disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-slate-200">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setOffset(offset + limit)}
              disabled={offset + limit >= totalRecords || isLoading}
              className="p-1 rounded bg-surface border border-border text-slate-300 hover:bg-surface-elevated disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
