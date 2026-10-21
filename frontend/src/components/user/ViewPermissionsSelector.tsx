import React from 'react';
import { CheckSquare, Square, Check, X, Layout } from 'lucide-react';
import { AVAILABLE_VIEWS } from './constants';
import { useI18n } from '../../i18n/useI18n';
import { getLocalizedView } from './permissionI18n';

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
    <div className="border border-border rounded-2xl overflow-hidden bg-surface shadow-sm h-[58vh] min-h-[460px] flex flex-col">
      {/* Header Banner */}
      <div className="p-4 bg-surface-elevated/40 border-b border-border flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-xs font-bold text-foreground flex items-center space-x-2">
            <Layout className="w-4 h-4 text-emerald-400" />
            <span>{t('users.allowedScreens')}</span>
            <span className="text-[11px] font-mono px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">
              {allowedViews.length}/{AVAILABLE_VIEWS.length}
            </span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {t('users.allowedScreensDesc')}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t('common.selectAll')}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface text-slate-300 border border-border text-xs font-semibold transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t('common.clear')}</span>
          </button>
        </div>
      </div>

      {/* Grid of Screens */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {AVAILABLE_VIEWS.map((rawView) => {
            const view = getLocalizedView(t, rawView);
            const isChecked = allowedViews.includes(view.id);

            return (
              <div
                key={view.id}
                onClick={() => onToggleView(view.id)}
                className={`p-3 rounded-xl border transition-all select-none cursor-pointer flex items-start space-x-3 ${
                  isChecked
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-foreground shadow-sm'
                    : 'bg-surface-elevated/40 border-border hover:border-slate-500 text-slate-400'
                }`}
              >
                <div className="mt-0.5 shrink-0 text-emerald-400">
                  {isChecked ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isChecked ? 'text-foreground' : 'text-slate-300'}`}>
                      {view.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{view.id}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {view.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
