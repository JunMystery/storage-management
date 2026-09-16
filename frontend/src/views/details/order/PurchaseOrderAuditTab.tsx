import React from 'react';
import { Order } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { PropertyRow, PropertyGroup } from '../../../components/common/PropertyRow';
import { OrderActivityTimeline } from './OrderActivityTimeline';
import { Clock, User, CheckCircle } from 'lucide-react';

interface PurchaseOrderAuditTabProps {
  order: Order;
}

export const PurchaseOrderAuditTab: React.FC<PurchaseOrderAuditTabProps> = ({ order }) => {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <PropertyGroup title={t('details.auditSignatures')} icon={<Clock className="w-4 h-4 text-emerald-400" />}>
        <PropertyRow
          label={t('procurement.createdBy')}
          value={order.created_by_name || order.created_by_user_id || 'System'}
          icon={<User className="w-3.5 h-3.5 text-sky-400" />}
        />
        <PropertyRow
          label={t('procurement.assignedUser')}
          value={order.assigned_user_id}
          icon={<User className="w-3.5 h-3.5" />}
        />
        <PropertyRow
          label={t('procurement.approvedBy')}
          value={order.approved_by_name || order.approved_by_user_id || t('audits.pending')}
          icon={<CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
        />
      </PropertyGroup>

      <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm space-y-3">
        <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block">
          {t('procurement.activityHistory')}
        </span>
        <OrderActivityTimeline activities={order.activities} />
      </div>
    </div>
  );
};
