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
    <div className="space-y-4 animate-view-fade">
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

      {/* Master-Detail Split Pane (35% Left / 65% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 35% Column: Sticky Summary */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <ArrowRightLeft className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  {t('transactions.type')}
                </span>
                <h2 className="text-sm font-bold text-foreground font-mono truncate">{transaction.id}</h2>
                <div className="mt-1">
                  <TransactionBadge type={transaction.movement_type} />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border/60 space-y-2.5">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('transactions.totalQty')}</span>
                <span className="font-mono font-bold text-lg text-emerald-400">
                  {transaction.total_quantity > 0 ? `+${transaction.total_quantity}` : transaction.total_quantity} {t('transactions.units')}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('transactions.totalItemsInTransaction')}</span>
                <span className="font-mono font-bold text-xs text-amber-400">
                  {transaction.item_count} {t('transactions.entity')}
                </span>
              </div>
              <div className="flex justify-between items-baseline border-t border-border/40 pt-2">
                <span className="text-[10px] uppercase font-semibold text-slate-400">{t('transactions.loggedUser')}</span>
                <span className="font-mono text-xs text-foreground font-bold">{transaction.user_name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 65% Column: Tabs & Detailed Panels */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex border-b border-border/80 text-xs font-semibold bg-surface/60 backdrop-blur-md p-1 rounded-xl gap-1">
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

          {/* Tab 1: Spatial Routing & Manifest */}
          {activeTab === 'manifest' && (
            <TransactionManifestTab transaction={transaction} />
          )}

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
      </div>
    </div>
  );
};
