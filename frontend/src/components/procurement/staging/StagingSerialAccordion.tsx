import React from 'react';
import { Tag, MapPin, CornerDownRight } from 'lucide-react';
import { Location } from '../../../types';
import { useI18n } from '../../../i18n/useI18n';
import { ComboBox } from '../../common/ComboBox';
import { StagedSerialUnit } from './StagingIntakeTypes';

export type { StagedSerialUnit };

interface StagingSerialAccordionProps {
  serials: StagedSerialUnit[];
  locations: Location[];
  onUpdateSerialDest: (assetId: string, destLocationId: string) => void;
}

export const StagingSerialAccordion: React.FC<StagingSerialAccordionProps> = ({
  serials,
  locations,
  onUpdateSerialDest,
}) => {
  const { t } = useI18n();

  return (
    <div className="bg-surface-elevated/60 border-t border-border/60 px-4 py-3 space-y-2 animate-in fade-in duration-150">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
        <CornerDownRight className="w-3.5 h-3.5 text-emerald-400" />
        <span>{t('procurement.serialNumbersList')} ({serials.length})</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {serials.map((sn, idx) => {
          const isAssigned = Boolean(sn.destLocationId);
          return (
            <div
              key={sn.assetId}
              className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                isAssigned
                  ? 'bg-surface border-border/80'
                  : 'bg-amber-500/5 border-amber-500/20'
              }`}
            >
              <div className="min-w-0 flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500 w-4">{idx + 1}</span>
                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="font-mono font-bold text-xs text-foreground truncate">{sn.serialNumber}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{sn.assetTag}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 w-52">
                <MapPin className={`w-3.5 h-3.5 shrink-0 ${isAssigned ? 'text-emerald-400' : 'text-slate-400'}`} />
                <ComboBox
                  size="sm"
                  value={sn.destLocationId}
                  onChange={(val) => onUpdateSerialDest(sn.assetId, val)}
                  options={locations.map((loc) => ({
                    value: loc.id,
                    label: loc.name_path || loc.name,
                    sublabel: loc.code ? `Code: ${loc.code}` : undefined,
                  }))}
                  placeholder={t('procurement.targetLocationPlaceholder')}
                  allowClear
                  className={`w-full ${!isAssigned ? '[&>button]:border-amber-500/40 [&>button]:bg-amber-500/5' : ''}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
