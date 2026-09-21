import React from 'react';
import { Users, UserPlus, RefreshCw, Shield, Key, FileCode } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

interface UserTableToolbarProps {
  activeTab: 'directory' | 'roles' | 'matrix' | 'security';
  setActiveTab: (tab: 'directory' | 'roles' | 'matrix' | 'security') => void;
  isLoading: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
  onOpenTemplates: () => void;
}

export const UserTableToolbar: React.FC<UserTableToolbarProps> = ({
  activeTab,
  setActiveTab,
  isLoading,
  onRefresh,
  onOpenCreate,
  onOpenTemplates,
}) => {
  const { t } = useI18n();

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-xl p-4 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center space-x-2.5">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>{t('users.title')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">{t('users.subtitle')}</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenTemplates}
            title="Quản lý cấu trúc mẫu phiếu XML hệ thống"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
          >
            <FileCode className="w-4 h-4 text-purple-400" />
            <span>Mẫu Phiếu XML</span>
          </button>
          <button
            onClick={onRefresh}
            title={t('common.refresh')}
            className="p-2 rounded-xl bg-surface-elevated border border-border text-slate-400 hover:text-foreground active:scale-90 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onOpenCreate}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 active:scale-95 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('users.addUser')}</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-border/60 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'directory'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t('users.tabDirectory')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('roles')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'roles'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>{t('users.tabRoles')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>{t('users.tabRoleMatrix')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'security'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-surface-elevated'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>{t('users.tabSecurity')}</span>
        </button>
      </div>
    </>
  );
};
