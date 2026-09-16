import React, { useState, useEffect, useMemo } from 'react';
import { Hash, AlertCircle, Wand2, Eraser, Filter, Copy, Check } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { api } from '../../../lib/api';

interface POSerialBatchInputProps {
  itemId: string;
  serials: string[];
  onChange: (serials: string[]) => void;
  onValidChange?: (isValid: boolean) => void;
}

export const POSerialBatchInput: React.FC<POSerialBatchInputProps> = ({
  itemId,
  serials,
  onChange,
  onValidChange,
}) => {
  const { t } = useI18n();
  const [text, setText] = useState<string>(() => serials.join('\n'));
  const [dbDuplicates, setDbDuplicates] = useState<string[]>([]);
  const [showGen, setShowGen] = useState<boolean>(false);
  const [genPrefix, setGenPrefix] = useState<string>('SN-');
  const [genStart, setGenStart] = useState<number>(1);
  const [genCount, setGenCount] = useState<number>(10);
  const [copied, setCopied] = useState<boolean>(false);

  const lines = useMemo(() => text.split('\n').map((s) => s.trim()).filter(Boolean), [text]);

  const batchDuplicates = useMemo(() => {
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const s of lines) {
      if (seen.has(s)) dupes.add(s);
      else seen.add(s);
    }
    return Array.from(dupes);
  }, [lines]);

  useEffect(() => {
    onChange(lines);
  }, [lines, onChange]);

  useEffect(() => {
    if (!itemId || lines.length === 0) {
      setDbDuplicates([]);
      onValidChange?.(lines.length > 0 && batchDuplicates.length === 0);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.validateSerials({ item_id: itemId, serial_numbers: lines });
        setDbDuplicates(res.duplicate_in_db || []);
        onValidChange?.(res.valid && batchDuplicates.length === 0);
      } catch {
        onValidChange?.(batchDuplicates.length === 0);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [itemId, lines, batchDuplicates, onValidChange]);

  const handleCleanEmpty = () => setText(lines.join('\n'));
  const handleRemoveDupes = () => setText(Array.from(new Set(lines)).join('\n'));

  const handleGenerate = () => {
    const gen: string[] = [];
    for (let i = 0; i < genCount; i++) {
      gen.push(`${genPrefix}${String(genStart + i).padStart(4, '0')}`);
    }
    setText((prev) => (prev ? `${prev.trim()}\n${gen.join('\n')}` : gen.join('\n')));
    setShowGen(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Hash className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t('procurement.serialNumbersCount', { count: lines.length })}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowGen(!showGen)}
            className="px-2 py-1 text-[11px] font-medium rounded-lg bg-surface-elevated hover:bg-surface border border-border text-slate-300 hover:text-emerald-400 flex items-center gap-1 transition-colors"
          >
            <Wand2 className="w-3 h-3" />
            <span>{t('procurement.autoGenerateSequence')}</span>
          </button>
          {lines.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCleanEmpty}
                title={t('procurement.cleanEmptyLines')}
                className="p-1 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition-colors"
              >
                <Eraser className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleRemoveDupes}
                title={t('procurement.removeDuplicates')}
                className="p-1 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-foreground transition-colors"
              >
                <Filter className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleCopy}
                title={t('procurement.copyAllSerials')}
                className="p-1 rounded-lg bg-surface-elevated hover:bg-surface border border-border text-slate-400 hover:text-emerald-400 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </>
          )}
        </div>
      </div>

      {showGen && (
        <div className="p-2.5 bg-surface-elevated/70 border border-border rounded-xl space-y-2 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">{t('procurement.prefixLabel')}</label>
              <input
                type="text"
                value={genPrefix}
                onChange={(e) => setGenPrefix(e.target.value)}
                className="w-full px-2 py-1 bg-surface border border-border rounded-lg text-xs font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">{t('procurement.startNumLabel')}</label>
              <input
                type="number"
                min={1}
                value={genStart}
                onChange={(e) => setGenStart(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-2 py-1 bg-surface border border-border rounded-lg text-xs font-mono outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">{t('procurement.countLabel')}</label>
              <input
                type="number"
                min={1}
                max={500}
                value={genCount}
                onChange={(e) => setGenCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-2 py-1 bg-surface border border-border rounded-lg text-xs font-mono outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setShowGen(false)}
              className="px-2.5 py-1 text-[11px] rounded-lg text-slate-400 hover:text-foreground"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              className="px-3 py-1 text-[11px] font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {t('procurement.generateAction')}
            </button>
          </div>
        </div>
      )}

      <textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('procurement.serialsPlaceholder')}
        className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-xl text-xs font-mono text-foreground placeholder:text-slate-500 outline-none focus:border-emerald-500 resize-y"
      />

      <div className="text-[10px] text-slate-400 italic">
        {t('procurement.differentSkuAllowedNotice')}
      </div>

      {batchDuplicates.length > 0 && (
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('procurement.duplicateInBatch', { sn: batchDuplicates.join(', ') })}</span>
        </div>
      )}

      {dbDuplicates.length > 0 && (
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('procurement.duplicateInDbForSku', { sn: dbDuplicates.join(', ') })}</span>
        </div>
      )}
    </div>
  );
};
