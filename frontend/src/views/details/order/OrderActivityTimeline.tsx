import React from 'react';
import { OrderActivity } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { PlusCircle, Send, CheckCircle, PackageCheck, Clock, User } from 'lucide-react';

interface OrderActivityTimelineProps {
  activities?: OrderActivity[];
}

export const OrderActivityTimeline: React.FC<OrderActivityTimelineProps> = ({ activities = [] }) => {
  const { t, formatDate } = useI18n();

  if (activities.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-slate-400 bg-surface-elevated/40 rounded-xl border border-border/80">
        {t('procurement.noActivitiesRecorded')}
      </div>
    );
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <PlusCircle className="w-3.5 h-3.5 text-sky-400" />;
      case 'submitted_approval':
        return <Send className="w-3.5 h-3.5 text-amber-400" />;
      case 'approved':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />;
      case 'received':
        return <PackageCheck className="w-3.5 h-3.5 text-teal-400" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-3 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
      {activities.map((act) => (
        <div key={act.id} className="relative group">
          <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-surface border border-border flex items-center justify-center shadow-sm">
            {getActionIcon(act.action)}
          </div>
          <div className="p-3 bg-surface border border-border/80 rounded-xl space-y-1 shadow-sm transition-all group-hover:border-border">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <User className="w-3 h-3 text-slate-400" />
                <span>{act.performed_by_name || 'System'}</span>
              </span>
              <span className="text-slate-400 font-mono text-[10px]">{formatDate(act.created_at)}</span>
            </div>
            <p className="text-xs text-slate-300 font-mono leading-relaxed">{act.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
