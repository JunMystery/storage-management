import React, { useState } from 'react';
import { X, Building2, AlertCircle } from 'lucide-react';
import { Department } from '../../types';
import { useI18n } from '../../i18n/useI18n';
import { api } from '../../lib/api';
import { DialogPortal } from '../common/Modal';

interface DepartmentModalProps {
  department?: Department | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DepartmentModal: React.FC<DepartmentModalProps> = ({
  department,
  onClose,
  onSuccess,
}) => {
  const { t } = useI18n();
  const isEditing = !!department;
  const [code, setCode] = useState(department?.code || '');
  const [name, setName] = useState(department?.name || '');
  const [description, setDescription] = useState(department?.description || '');
  const [isActive, setIsActive] = useState(department?.is_active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      if (isEditing) {
        await api.updateDepartment(department.id, {
          code: code.trim(),
          name: name.trim(),
          description: description.trim(),
          is_active: isActive,
        });
      } else {
        await api.createDepartment({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          description: description.trim(),
        });
      }
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DialogPortal isOpen={true} onClose={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-hover/30">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              {isEditing ? t('department.editDepartment') : t('department.addDepartment')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-surface-hover text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t('department.code')} *
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t('department.codePlaceholder')}
              required
              className="w-full text-xs bg-background border border-border rounded-lg px-3 py-2 text-white uppercase focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t('department.name')} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('department.namePlaceholder')}
              required
              className="w-full text-xs bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {t('department.description')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('department.descriptionPlaceholder')}
              className="w-full text-xs bg-background border border-border rounded-lg px-3 py-2 text-white h-20 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {isEditing && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="dept-active"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-border text-emerald-500 focus:ring-0"
              />
              <label htmlFor="dept-active" className="text-xs text-slate-300 cursor-pointer">
                {t('department.active')}
              </label>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs rounded-lg bg-surface-hover text-slate-300 hover:text-white"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
            >
              {isEditing ? t('common.save') : t('common.create')}
            </button>
          </div>
        </form>
      </div>
    </DialogPortal>
  );
};
