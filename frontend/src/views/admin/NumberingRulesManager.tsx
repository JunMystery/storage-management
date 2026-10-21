import React, { useState, useEffect } from 'react';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';
import { ComboBox } from '../../components/common/ComboBox';
import { dialog } from '../../context/DialogContext';
import {
  FileText,
  Tag,
  ArrowRightLeft,
  Truck,
  ClipboardCheck,
  Save,
  Sparkles,
  Loader2,
} from 'lucide-react';

export interface NumberingRule {
  entity_type: string;
  prefix: string;
  pattern: string;
  reset_period: 'yearly' | 'monthly' | 'never';
  current_sequence: number;
  last_reset_year?: number;
  last_reset_month?: number;
  updated_at?: string;
}

const AVAILABLE_TOKENS = [
  '{PREFIX}',
  '{YYYY}',
  '{YY}',
  '{MM}',
  '{DD}',
  '{SEQ:4}',
  '{SEQ:5}',
  '{SEQ:6}',
  '{DEPT}',
  '{LOC}',
];

const formatLocalPreview = (pattern: string, prefix: string, seq: number): string => {
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const yy = yyyy.slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const yyyymmdd = `${yyyy}${mm}${dd}`;

  let res = pattern || '{PREFIX}-{YYYYMMDD}-{SEQ:4}';
  res = res.split('{PREFIX}').join(prefix || 'CODE');
  res = res.split('{YYYY}').join(yyyy);
  res = res.split('{YY}').join(yy);
  res = res.split('{MM}').join(mm);
  res = res.split('{DD}').join(dd);
  res = res.split('{YYYYMMDD}').join(yyyymmdd);
  res = res.split('{DEPT}').join('HAN');
  res = res.split('{LOC}').join('R01');

  if (!res.includes('{SEQ')) {
    res += `-${String(seq || 1).padStart(4, "0")}`;
  }

  res = res.replace(/\{SEQ(?::(\d+))?\}/g, (_, digitsStr) => {
    const digits = digitsStr ? parseInt(digitsStr, 10) : 4;
    return String(seq || 1).padStart(digits, '0');
  });

  return res;
};

export const NumberingRulesManager: React.FC = () => {
  const { t } = useI18n();
  const [rules, setRules] = useState<NumberingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingEntity, setSavingEntity] = useState<string | null>(null);

  const loadRules = async () => {
    try {
      setLoading(true);
      const res = await request<NumberingRule[]>('/api/v1/admin/numbering-rules');
      if (res && Array.isArray(res)) {
        setRules(res);
      }
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to load numbering rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRules();
  }, []);

  const handleUpdateField = (entityType: string, field: keyof NumberingRule, val: any) => {
    setRules((prev) =>
      prev.map((r) => (r.entity_type === entityType ? { ...r, [field]: val } : r))
    );
  };

  const handleInsertToken = (entityType: string, token: string) => {
    setRules((prev) =>
      prev.map((r) =>
        r.entity_type === entityType ? { ...r, pattern: `${r.pattern}${token}` } : r
      )
    );
  };

  const handleSave = async (rule: NumberingRule) => {
    try {
      setSavingEntity(rule.entity_type);
      await request<NumberingRule>(`/api/v1/admin/numbering-rules/${rule.entity_type}`, {
        method: 'PUT',
        body: JSON.stringify({
          prefix: rule.prefix,
          pattern: rule.pattern,
          reset_period: rule.reset_period,
          current_sequence: Number(rule.current_sequence) || 0,
        }),
      });
      dialog.alert(t('settings.ruleSavedSuccess'), 'success');
      loadRules();
    } catch (err: any) {
      dialog.alert(err?.message || 'Failed to save rule', 'error');
    } finally {
      setSavingEntity(null);
    }
  };

  const getEntityMeta = (entityType: string) => {
    switch (entityType) {
      case 'order_po':
        return { label: t('settings.entityOrderPO'), icon: <FileText className="w-4 h-4 text-emerald-400" /> };
      case 'asset_tag':
        return { label: t('settings.entityAssetTag'), icon: <Tag className="w-4 h-4 text-sky-400" /> };
      case 'transaction':
        return { label: t('settings.entityTransaction'), icon: <ArrowRightLeft className="w-4 h-4 text-amber-400" /> };
      case 'transfer':
        return { label: t('settings.entityTransfer'), icon: <Truck className="w-4 h-4 text-indigo-400" /> };
      case 'audit_session':
        return { label: t('settings.entityAuditSession'), icon: <ClipboardCheck className="w-4 h-4 text-rose-400" /> };
      default:
        return { label: entityType, icon: <Sparkles className="w-4 h-4 text-slate-400" /> };
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
        <span className="text-xs font-mono">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {rules.map((rule) => {
        const meta = getEntityMeta(rule.entity_type);
        const preview = formatLocalPreview(rule.pattern, rule.prefix, rule.current_sequence + 1);
        const isSaving = savingEntity === rule.entity_type;

        return (
          <div
            key={rule.entity_type}
            className="bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 hover:border-border/80 transition-all"
          >
            {/* Header: Entity Name & Live Preview */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-surface-elevated rounded-xl border border-border">
                  {meta.icon}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">{meta.label}</h4>
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    {rule.entity_type}
                  </span>
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="flex items-center gap-2 bg-surface-elevated/70 border border-emerald-500/30 rounded-xl px-3 py-1.5 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-slate-400">{t('settings.livePreview')}:</span>
                <span className="font-mono font-bold text-xs sm:text-sm text-emerald-400 tracking-wide select-all">
                  {preview}
                </span>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Prefix */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  {t('settings.prefix')}
                </label>
                <input
                  type="text"
                  value={rule.prefix}
                  onChange={(e) => handleUpdateField(rule.entity_type, 'prefix', e.target.value.toUpperCase())}
                  className="input-field text-xs py-1.5 px-2.5 w-full font-mono font-bold uppercase rounded-xl bg-background border border-border focus:border-emerald-500"
                />
              </div>

              {/* Pattern */}
              <div className="md:col-span-5 space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  {t('settings.pattern')}
                </label>
                <input
                  type="text"
                  value={rule.pattern}
                  onChange={(e) => handleUpdateField(rule.entity_type, 'pattern', e.target.value)}
                  className="input-field text-xs py-1.5 px-2.5 w-full font-mono rounded-xl bg-background border border-border focus:border-emerald-500"
                />
              </div>

              {/* Reset Period (ComboBox) */}
              <div className="md:col-span-3 space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  {t('settings.resetPeriod')}
                </label>
                <ComboBox
                  value={rule.reset_period}
                  onChange={(val) => handleUpdateField(rule.entity_type, 'reset_period', val)}
                  options={[
                    { value: 'yearly', label: t('settings.resetYearly') },
                    { value: 'monthly', label: t('settings.resetMonthly') },
                    { value: 'never', label: t('settings.resetNever') },
                  ]}
                  searchable={false}
                  size="sm"
                  className="font-medium text-xs"
                />
              </div>

              {/* Current Sequence & Save */}
              <div className="md:col-span-2 flex items-end gap-2">
                <div className="flex-1 space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300 block truncate" title={t('settings.currentSequence')}>
                    {t('settings.currentSequence')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={rule.current_sequence}
                    onChange={(e) => handleUpdateField(rule.entity_type, 'current_sequence', parseInt(e.target.value, 10) || 0)}
                    className="input-field text-xs py-1.5 px-2.5 w-full font-mono rounded-xl bg-background border border-border text-center"
                  />
                </div>

                <button
                  onClick={() => handleSave(rule)}
                  disabled={isSaving}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center shrink-0"
                  title={t('settings.saveRule')}
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Quick Token Pills */}
            <div className="flex items-center flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] text-slate-400">{t('settings.availableTokens')}</span>
              {AVAILABLE_TOKENS.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => handleInsertToken(rule.entity_type, token)}
                  className="px-2 py-0.5 rounded-lg bg-surface-elevated border border-border hover:border-emerald-500/60 text-[10px] font-mono text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  +{token}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
