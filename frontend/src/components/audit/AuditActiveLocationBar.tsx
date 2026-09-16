import React from 'react';
import { Navigation } from 'lucide-react';
import { Location } from '../../types';
import { ComboBox, ComboBoxOption } from '../common/ComboBox';
import { useI18n } from '../../i18n/useI18n';

interface AuditActiveLocationBarProps {
  locations: Location[];
  activeLocationId: string;
  onSelectLocation: (id: string) => void;
  disabled?: boolean;
}

export const AuditActiveLocationBar: React.FC<AuditActiveLocationBarProps> = ({
  locations,
  activeLocationId,
  onSelectLocation,
  disabled = false,
}) => {
  const { t } = useI18n();

  const locationOptions: ComboBoxOption[] = locations.map((loc) => ({
    value: loc.id,
    label: `${loc.name_path || loc.name} (${loc.location_type})`,
    sublabel: loc.code ? `Identifier: ${loc.code}` : undefined,
  }));

  const activeLoc = locations.find((l) => l.id === activeLocationId);

  return (
    <div className="bg-surface border border-border rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center space-x-2.5">
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
          <Navigation className="w-4 h-4" />
        </div>
        <div>
          <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {t('audits.currentScanLocation')}
          </span>
          <span className="text-xs font-bold text-foreground">
            {activeLoc ? (activeLoc.name_path || activeLoc.name) : t('audits.scanLocationPrompt')}
          </span>
        </div>
      </div>

      <div className="w-full sm:w-80">
        <ComboBox
          options={locationOptions}
          value={activeLocationId}
          onChange={onSelectLocation}
          placeholder={t('locations.searchLocations')}
          searchPlaceholder={t('locations.searchLocations')}
          disabled={disabled}
        />
      </div>
    </div>
  );
};
