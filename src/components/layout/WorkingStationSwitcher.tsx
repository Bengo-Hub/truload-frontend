'use client';

/**
 * Lets a user who works at more than one station pick the station they are working at.
 * The choice is sent as X-Station-ID, so weighing and tickets follow the selected station.
 */

import { useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMyStations } from '@/hooks/queries/useWeighingQueries';
import { useSelectedStationId, useSetWorkingStation } from '@/hooks/useWorkingStation';
import { getIsPlatformOwner } from '@/lib/auth/token';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

const ALL_STATIONS_VALUE = '__all__';

interface WorkingStationSwitcherProps {
  /** Show even when the user has only one station (used by the pick-a-station prompt). */
  alwaysShow?: boolean;
  /** Offer "All stations" for HQ users. Off where a concrete station is needed, such as weighing. */
  allowAllStations?: boolean;
  className?: string;
}

export function WorkingStationSwitcher({
  alwaysShow = false,
  allowAllStations = true,
  className,
}: WorkingStationSwitcherProps) {
  const user = useAuthStore((s) => s.user);
  const isPlatformOwner = typeof window !== 'undefined' && getIsPlatformOwner();
  const { data: stations = [], isSuccess } = useMyStations(!!user && !isPlatformOwner);
  const selectedId = useSelectedStationId();
  const setWorkingStation = useSetWorkingStation();
  const isHqUser = !!user?.isHqUser;

  // Drop a saved station the user can no longer work at.
  useEffect(() => {
    if (!isSuccess || !selectedId) return;
    if (!stations.some((s) => s.id === selectedId)) {
      setWorkingStation(null);
    }
  }, [isSuccess, selectedId, stations, setWorkingStation]);

  if (!user || isPlatformOwner) return null;
  if (!alwaysShow && stations.length <= 1) return null;
  if (stations.length === 0) return null;

  const primaryId = stations.find((s) => s.isPrimary)?.id ?? user.stationId ?? undefined;
  const value = selectedId ?? (isHqUser ? (allowAllStations ? ALL_STATIONS_VALUE : '') : primaryId ?? '');

  const handleChange = (next: string) => {
    const stationId = next === ALL_STATIONS_VALUE ? null : next;
    setWorkingStation(stationId);
    const station = stations.find((s) => s.id === stationId);
    toast.success(station ? `Working at ${station.name}` : 'Showing all stations');
  };

  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger
        className={cn('h-9 w-auto min-w-[10rem] max-w-[16rem] gap-1.5 text-sm', className)}
        aria-label="Working station"
        title="Station you are working at"
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-500" />
        <SelectValue placeholder="Select station" />
      </SelectTrigger>
      <SelectContent>
        {isHqUser && allowAllStations && (
          <SelectItem value={ALL_STATIONS_VALUE}>All stations (reports only)</SelectItem>
        )}
        {stations.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            <span className="truncate">{s.name}</span>
            <span className="ml-1.5 text-xs text-gray-500">{s.code}</span>
            {s.isPrimary && <span className="ml-1.5 text-xs text-gray-500">(primary)</span>}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
