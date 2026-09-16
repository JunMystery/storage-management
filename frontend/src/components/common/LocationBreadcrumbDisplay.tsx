import React, { useState, useEffect } from 'react';
import { MapPin, ChevronRight } from 'lucide-react';
import { Location } from '../../types';
import { request } from '../../lib/api';
import { useI18n } from '../../i18n/useI18n';

interface LocationBreadcrumbDisplayProps {
  locationId?: string;
  locations?: Location[];
  fallback?: string;
  className?: string;
  showIcon?: boolean;
}

const locationCache = new Map<string, Location>();

function findLocationInList(locs: Location[], id: string): Location | null {
  for (const loc of locs) {
    if (loc.id === id) return loc;
    if (loc.children && loc.children.length > 0) {
      const found = findLocationInList(loc.children, id);
      if (found) return found;
    }
  }
  return null;
}

export const LocationBreadcrumbDisplay: React.FC<LocationBreadcrumbDisplayProps> = ({
  locationId,
  locations,
  fallback,
  className = '',
  showIcon = true,
}) => {
  const { t } = useI18n();
  const [resolvedLoc, setResolvedLoc] = useState<Location | null>(() => {
    if (!locationId) return null;
    if (locationCache.has(locationId)) return locationCache.get(locationId)!;
    if (locations && locations.length > 0) {
      const match = findLocationInList(locations, locationId);
      if (match) {
        locationCache.set(locationId, match);
        return match;
      }
    }
    return null;
  });

  useEffect(() => {
    if (!locationId) {
      setResolvedLoc(null);
      return;
    }

    if (locationCache.has(locationId)) {
      setResolvedLoc(locationCache.get(locationId)!);
      return;
    }

    if (locations && locations.length > 0) {
      const match = findLocationInList(locations, locationId);
      if (match) {
        locationCache.set(locationId, match);
        setResolvedLoc(match);
        return;
      }
    }

    let isCancelled = false;
    request<Location>(`/api/v1/locations/${locationId}`)
      .then((loc) => {
        if (!isCancelled && loc) {
          locationCache.set(locationId, loc);
          setResolvedLoc(loc);
        }
      })
      .catch(() => {
        // Fallback or ignore
      });

    return () => {
      isCancelled = true;
    };
  }, [locationId, locations]);

  if (!locationId) {
    return (
      <span className={`text-slate-400 italic text-xs ${className}`}>
        {fallback || t('details.unassignedLocation')}
      </span>
    );
  }

  const pathSegments = resolvedLoc?.name_path
    ? resolvedLoc.name_path.split('/').map((s) => s.trim()).filter(Boolean)
    : resolvedLoc?.name
    ? [resolvedLoc.name]
    : null;

  if (!pathSegments || pathSegments.length === 0) {
    return (
      <span className={`font-mono text-slate-300 text-xs truncate ${className}`} title={locationId}>
        {resolvedLoc?.name || locationId}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center flex-wrap gap-1 text-xs ${className}`}>
      {showIcon && <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
      {pathSegments.map((segment, idx) => {
        const isLast = idx === pathSegments.length - 1;
        return (
          <React.Fragment key={idx}>
            <span
              className={`truncate max-w-[140px] sm:max-w-[200px] ${
                isLast
                  ? 'font-semibold text-emerald-300'
                  : 'text-slate-400 hover:text-slate-300 transition-colors'
              }`}
              title={segment}
            >
              {segment}
            </span>
            {!isLast && <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />}
          </React.Fragment>
        );
      })}
    </div>
  );
};
