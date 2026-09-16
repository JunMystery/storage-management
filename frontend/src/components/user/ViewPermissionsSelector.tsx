import React from 'react';
import { AVAILABLE_VIEWS } from '../UserModals';
import { useI18n } from '../../i18n/useI18n';

interface ViewPermissionsSelectorProps {
  allowedViews: string[];
  onToggleView: (viewId: string) => void;
  onSelectAll: () => void;
  onReset: () => void;
}

export const ViewPermissionsSelector: React.FC<ViewPermissionsSelectorProps> = ({
  allowedViews,
  onToggleView,
  onSelectAll,
  onReset,
}) => {
  const { t } = useI18n();

  return (
    <div className="pt-2 border-t border-border">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-white">
          {t('users.allowedScreens')}
        </label>
        <div className="flex items-center space-x-2 text-[11px]">
          <button type="button" onClick={onSelectAll} className="text-emerald-400 hover:underline">
            {t('common.selectAll')}
          </button>
          <span className="text-slate-600">|</span>
          <button type="button" onClick={onReset} className="text-slate-400 hover:underline">
            {t('common.clear')}
          </button>
        </div>
      </div>
      <p className="text-[11px] text-slate-400 mb-3">
        {t('users.allowedScreensDesc')}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {AVAILABLE_VIEWS.map((view) => {
          const isChecked = allowedViews.includes(view.id);
          const navLabelKey = `nav.${view.id}`;
          return (
            <label
              key={view.id}
              onClick={() => onToggleView(view.id)}
              className={`flex items-start space-x-2.5 p-2.5 rounded-lg border cursor-pointer select-none transition-all ${
                isChecked
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-white'
                  : 'bg-surface-elevated/40 border-border text-slate-400 opacity-60'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {}}
                className="mt-0.5 rounded border-border text-emerald-600 focus:ring-0"
              />
              <div>
                <div className="text-xs font-semibold flex items-center space-x-1.5">
                  <span>{t(navLabelKey) || view.label}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{view.desc}</div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};
