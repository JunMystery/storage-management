import React, { useState, useEffect, useCallback } from 'react';
import { Building2, Plus, Search, Edit2, Trash2, Users, CheckCircle2, XCircle } from 'lucide-react';
import { Department } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { api } from '../../lib/api';
import { dialog } from '../../context/DialogContext';
import { DepartmentModal } from '../../components/admin/DepartmentModal';
import { DepartmentMembersModal } from '../../components/admin/DepartmentMembersModal';
import { useDepartment } from '../../context/DepartmentContext';

export const DepartmentsView: React.FC = () => {
  const { t } = useI18n();
  const { refreshDepartments: refreshGlobalContext } = useDepartment();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingDept, setEditingDept] = useState<Department | null | undefined>(undefined);
  const [membersDept, setMembersDept] = useState<Department | null>(null);

  const loadDepartments = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await api.getDepartments();
      setDepartments(res || []);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const handleDelete = async (dept: Department) => {
    const confirmMsg = t('department.deleteConfirm')
      .replace('{name}', dept.name)
      .replace('{code}', dept.code);
    const ok = await dialog.confirm(confirmMsg, 'danger');
    if (!ok) return;

    try {
      await api.deleteDepartment(dept.id);
      await loadDepartments();
      refreshGlobalContext();
    } catch (err: unknown) {
      dialog.alert(err instanceof Error ? err.message : 'Failed to delete department', 'error');
    }
  };

  const filtered = departments.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(search.toLowerCase()));
    if (!matchesSearch) return false;
    if (filter === 'active') return d.is_active;
    if (filter === 'inactive') return !d.is_active;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-emerald-400" />
            {t('department.title')}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{t('department.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditingDept(null)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('department.addDepartment')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('department.searchPlaceholder')}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex gap-1 bg-surface p-0.5 rounded-lg border border-border text-xs">
          {(['all', 'active', 'inactive'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-2.5 py-1 rounded text-xs transition-colors capitalize ${
                filter === key ? 'bg-emerald-600 text-white font-medium' : 'text-slate-400 hover:text-white'
              }`}
            >
              {key === 'all' ? t('department.filterAll') : key === 'active' ? t('department.filterActive') : t('department.filterInactive')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-hover/50 text-slate-400 border-b border-border font-medium">
              <tr>
                <th className="px-4 py-3">{t('department.code')}</th>
                <th className="px-4 py-3">{t('department.name')}</th>
                <th className="px-4 py-3">{t('department.description')}</th>
                <th className="px-4 py-3">{t('department.members')}</th>
                <th className="px-4 py-3">{t('department.status')}</th>
                <th className="px-4 py-3 text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">{t('department.loading')}</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">{t('department.noDepartmentsFound')}</td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-hover/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-emerald-400">{d.code}</td>
                    <td className="px-4 py-3 font-medium text-white">{d.name}</td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">{d.description || '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setMembersDept(d)}
                        className="inline-flex items-center gap-1 text-slate-300 hover:text-emerald-400 transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{t('department.manageMembers')}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      {d.is_active ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t('department.active')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <XCircle className="w-3.5 h-3.5" />
                          {t('department.inactive')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => setEditingDept(d)}
                        className="p-1 text-slate-400 hover:text-white rounded hover:bg-surface-hover"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(d)}
                        className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingDept !== undefined && (
        <DepartmentModal
          department={editingDept}
          onClose={() => setEditingDept(undefined)}
          onSuccess={() => {
            setEditingDept(undefined);
            loadDepartments();
            refreshGlobalContext();
          }}
        />
      )}

      {membersDept && (
        <DepartmentMembersModal
          department={membersDept}
          onClose={() => {
            setMembersDept(null);
            loadDepartments();
          }}
        />
      )}
    </div>
  );
};
