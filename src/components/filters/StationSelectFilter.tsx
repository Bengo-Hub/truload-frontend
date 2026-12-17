'use client';

/**
 * Centralized station filter for list/report pages.
 * - Admins (Superuser, HQ, System Admin): "All stations" plus every station, starting on all.
 * - Everyone else: only the stations they are assigned to, starting on the one they work at. With
 *   a single station the field is locked.
 * It only filters the page. The working station, where new records are saved, is changed in the
 * header switcher.
 */

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMyStations, useStations } from '@/hooks/queries/useWeighingQueries';
import { useSelectedStationId } from '@/hooks/useWorkingStation';
import { useAuthStore } from '@/stores/auth.store';
import { useCallback, useEffect, useRef } from 'react';

export interface StationSelectFilterProps {
  /** Current filter value (station id or 'all'). */
  value?: string | null;
  /** Called when selection changes: station id, or undefined for "all" (admins only). */
  onValueChange?: (stationId: string | undefined) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  /** Optional: called after the user picks another station. */
  onStationChange?: () => void;
}

const ALL_STATIONS_VALUE = 'all';

export function StationSelectFilter({
  value,
  onValueChange,
  label = 'Station',
  placeholder = 'All stations',
  className,
  onStationChange,
}: StationSelectFilterProps) {
  const user = useAuthStore((s) => s.user);
  // Same rule as the backend, which gives these users records from every station.
  const canSeeAllStations =
    !!user?.isSuperUser || !!user?.isHqUser || !!user?.roles?.some((r) => r.toLowerCase() === 'system admin');
  const { data: allStations = [] } = useStations();
  const { data: myStations = [] } = useMyStations(!!user && !canSeeAllStations);
  const stations = canSeeAllStations ? allStations : myStations;

  const selectedWorkingStation = useSelectedStationId();
  const workingStationId = canSeeAllStations ? undefined : (selectedWorkingStation ?? user?.stationId ?? undefined);

  // The page starts on the station the user works at, and follows it when they switch.
  const syncedRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!workingStationId || syncedRef.current === workingStationId) return;
    syncedRef.current = workingStationId;
    onValueChange?.(workingStationId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workingStationId]);

  const handleChange = useCallback(
    (newValue: string) => {
      onValueChange?.(newValue === ALL_STATIONS_VALUE ? undefined : newValue);
      onStationChange?.();
    },
    [onValueChange, onStationChange]
  );

  if (!canSeeAllStations && stations.length <= 1) {
    return (
      <div className={className}>
        {label && <Label className="text-xs text-gray-500">{label}</Label>}
        <div
          className="flex h-10 cursor-not-allowed items-center rounded-md border border-gray-200 bg-muted/60 px-3 text-sm text-gray-600 opacity-90"
          aria-disabled="true"
          title="You can only view data for your assigned station."
        >
          {stations[0]?.name ?? (workingStationId ? 'Your station' : 'No station assigned')}
        </div>
      </div>
    );
  }

  const effectiveValue = value && value !== ALL_STATIONS_VALUE ? value : (workingStationId ?? ALL_STATIONS_VALUE);

  return (
    <div className={className}>
      {label && <Label className="text-xs text-gray-500">{label}</Label>}
      <Select value={effectiveValue} onValueChange={handleChange}>
        <SelectTrigger className="h-10">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {canSeeAllStations && <SelectItem value={ALL_STATIONS_VALUE}>{placeholder}</SelectItem>}
          {stations.map((s) => (
            <SelectItem key={s.id} value={s.id}>
              {s.name}
              {s.isHq ? ' (HQ)' : ''}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
