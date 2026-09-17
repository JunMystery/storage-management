import React, { useState } from 'react';
import { Building2, Shield, ArrowRightLeft, Menu } from 'lucide-react';
import { useDepartment } from '../../context/DepartmentContext';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { IncomingDeptTransfersModal } from '../../views/logistics/IncomingDeptTransfersModal';
import { UniversalBreadcrumbs } from './UniversalBreadcrumbs';

interface DepartmentHeaderSwitcherProps {
  onToggleMobileSidebar?: () => void;
}

export const DepartmentHeaderSwitcher: React.FC<DepartmentHeaderSwitcherProps> = ({
  onToggleMobileSidebar,
}) => {
  const {
    departments,
    userDepartments,
    currentDepartmentId,
    setCurrentDepartmentId,
    currentRole,
  } = useDepartment();
  const { t } = useI18n();
  const [showTransfersModal, setShowTransfersModal] = useState(false);

  const options: ComboBoxOption[] = [
    {
      value: '',
      label: t('department.allDepartments'),
      sublabel: t('department.scopeAll'),
    },
    ...departments.map((d) => {
      const userDept = userDepartments.find((ud) => ud.department_id === d.id);
      let roleLabel = '';
      if (userDept) {
        if (userDept.role === 'manager') roleLabel = t('department.roleManager');
        else if (userDept.role === 'operator') roleLabel = t('department.roleOperator');
        else roleLabel = t('department.roleViewer');
      }
      return {
        value: d.id,
        label: `${d.name} (${d.code})`,
        sublabel: roleLabel || undefined,
      };
    }),
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 px-1 py-1 border-b border-border/50 pb-2">
      {/* Left: Hamburger (Mobile) + Universal Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open sidebar menu"
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0 flex-1 overflow-hidden">
          <UniversalBreadcrumbs />
        </div>
      </div>

      {/* Right: Department Selector & Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1.5 w-40 sm:w-56">
          <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <ComboBox
              options={options}
              value={currentDepartmentId || ''}
              onChange={(val) => setCurrentDepartmentId(val ? val : null)}
              placeholder={t('department.allDepartments')}
              size="sm"
              className="w-full text-xs"
            />
          </div>
        </div>
        {currentRole && (
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-surface-hover border border-border text-slate-300">
            <Shield className="w-3 h-3 text-emerald-400" />
            {currentRole === 'admin'
              ? 'Super Admin'
              : currentRole === 'manager'
              ? t('department.roleManager')
              : currentRole === 'operator'
              ? t('department.roleOperator')
              : t('department.roleViewer')}
          </span>
        )}

        <button
          type="button"
          onClick={() => setShowTransfersModal(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-surface hover:bg-surface-hover border border-border text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          title={t('department.incomingTransfers')}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden lg:inline">{t('department.incomingTransfers')}</span>
        </button>
      </div>

      {showTransfersModal && (
        <IncomingDeptTransfersModal onClose={() => setShowTransfersModal(false)} />
      )}
    </div>
  );
};
