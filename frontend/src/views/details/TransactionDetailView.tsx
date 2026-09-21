import React, { useState } from 'react';
import { TransactionGroup } from '../../types/transactionGroup';
import { ViewHeaderBreadcrumbs } from '../../components/common/ViewHeaderBreadcrumbs';
import { TransactionBadge } from '../../components/transactions/TransactionBadge';
import { PropertyRow, PropertyGroup } from '../../components/common/PropertyRow';
import { useI18n } from '../../i18n/useI18n';
import {
  ArrowRightLeft,
  Printer,
  User,
  Route,
  FileText,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { TransactionManifestTab } from './TransactionManifestTab';

interface TransactionDetailViewProps {
  transaction: TransactionGroup;
  onBack: () => void;
}

export const TransactionDetailView: React.FC<TransactionDetailViewProps> = ({
  transaction,
  onBack,
}) => {
  const { t, formatDateTime } = useI18n();
  const [activeTab, setActiveTab] = useState<'manifest' | 'context' | 'audit'>('manifest');

  const tabs = [
    { id: 'manifest', label: t('details.tabManifest'), icon: Route },
    { id: 'context', label: t('details.tabContext'), icon: FileText },
    { id: 'audit', label: t('details.tabAudit'), icon: Clock },
  ];

  return (
    <div className="space-y-4 animate-view-fade w-full">
      <ViewHeaderBreadcrumbs
        onBack={onBack}
        backLabel={t('transactions.backToLedger')}
        breadcrumbs={[
          { label: t('transactions.title'), onClick: onBack },
          { label: transaction.id, isCurrent: true },
        ]}
        badge={<TransactionBadge type={transaction.movement_type} />}
        actions={
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-surface-elevated hover:bg-surface text-slate-300 hover:text-white border border-border text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            <span>{t('details.printManifest')}</span>
          </button>
        }
      />

      {/* Full-Width Horizontal Hero Summary Bar */}
      <div className="bg-surface/80 backdrop-blur-md border border-border/80 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-center text-xs">
          {/* Ticket & Type */}
          <div className="flex items-center space-x-3 col-span-2 sm:col-span-1">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                {t('transactions.type')}
              </span>
              <h2 className="text-sm font-bold text-foreground font-mono truncate">{transaction.id}</h2>
              <div className="mt-0.5">
                <TransactionBadge type={transaction.movement_type} />
              </div>
            </div>
          </div>

          {/* Total Quantity */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              {t('transactions.totalQty')}
            </span>
            <div className="font-mono font-bold text-lg text-emerald-400">
              {transaction.total_quantity > 0 ? `+${transaction.total_quantity}` : transaction.total_quantity}{' '}
              <span className="text-xs font-medium text-emerald-400/80">{t('transactions.units')}</span>
            </div>
          </div>

          {/* Total Items */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              {t('transactions.totalItemsInTransaction')}
            </span>
            <div className="font-mono font-bold text-base text-amber-400">
              {transaction.item_count}{' '}
              <span className="text-xs font-medium text-amber-400/80">{t('transactions.entity')}</span>
            </div>
          </div>

          {/* Logged User */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              {t('transactions.loggedUser')}
            </span>
            <div className="flex items-center space-x-1.5 font-medium text-xs text-foreground truncate">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{transaction.user_name}</span>
            </div>
          </div>

          {/* Timestamp */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              {t('transactions.timestamp')}
            </span>
            <div className="flex items-center space-x-1.5 font-mono text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{formatDateTime(transaction.timestamp)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar (Full-Width) */}
      <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1 w-full">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-surface-elevated'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Spatial Routing & Manifest (Full-Width) */}
      {activeTab === 'manifest' && <TransactionManifestTab transaction={transaction} />}

      {/* Tab 2: Context & References */}
      {activeTab === 'context' && (
        <div className="space-y-4">
          <PropertyGroup title={t('details.tabContext')} icon={<FileText className="w-4 h-4 text-sky-400" />}>
            <PropertyRow label={t('procurement.referenceTicket')} value={transaction.reference_ticket} icon={<FileText className="w-3.5 h-3.5" />} copyable />
            <PropertyRow label={t('transactions.timestamp')} value={formatDateTime(transaction.timestamp)} icon={<Clock className="w-3.5 h-3.5" />} />
          </PropertyGroup>

          {transaction.notes && (
            <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-2">
              <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">{t('common.notes')}</span>
              <p className="text-xs text-foreground bg-surface-elevated/60 p-3 rounded-xl border border-border/80 font-mono leading-relaxed">{transaction.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Audit Signatures */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <PropertyGroup title={t('details.auditSignatures')} icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}>
            <PropertyRow label={t('transactions.loggedUser')} value={transaction.user_name} icon={<User className="w-3.5 h-3.5" />} />
            <PropertyRow label={t('transactions.timestamp')} value={formatDateTime(transaction.timestamp)} icon={<Clock className="w-3.5 h-3.5" />} />
          </PropertyGroup>

          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300">
            <p>{t('details.rollbackGuidance')}</p>
          </div>
        </div>
      )}
    </div>
  );
};
