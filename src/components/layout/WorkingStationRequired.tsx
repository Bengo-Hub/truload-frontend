'use client';

import { MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkingStationSwitcher } from '@/components/layout/WorkingStationSwitcher';
import { useMyStations } from '@/hooks/queries/useWeighingQueries';
import { useSelectedStationId } from '@/hooks/useWorkingStation';
import { getIsPlatformOwner } from '@/lib/auth/token';
import { weighableStations } from '@/lib/weighing/weighableStations';
import { useAuthStore } from '@/stores/auth.store';

/**
 * A weighing has to happen at one field station. True while an HQ user is on all stations, and
 * while anyone has headquarters as their working station.
 */
export function useNeedsWorkingStation(): boolean {
  const user = useAuthStore((s) => s.user);
  const selectedId = useSelectedStationId();
  const isPlatformOwner = typeof window !== 'undefined' && getIsPlatformOwner();
  const { data: stations = [] } = useMyStations(!!user && !isPlatformOwner);
  if (!user || isPlatformOwner) return false;

  const workingId = selectedId ?? (user.isHqUser ? null : user.stationId);
  if (!workingId) return !!user.isHqUser;
  const working = stations.find((s) => s.id === workingId);
  return !!working && !weighableStations(stations).includes(working);
}

/** Inline prompt shown on weighing screens until a field station is picked. */
export function WorkingStationRequiredCard() {
  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MapPin className="h-5 w-5 text-blue-600" />
            Pick the station you are weighing at
          </CardTitle>
          <CardDescription>
            Weighing is recorded against the station where it happens, not against headquarters or all
            stations. Select it first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WorkingStationSwitcher alwaysShow allowAllStations={false} className="w-full max-w-none" />
        </CardContent>
      </Card>
    </div>
  );
}
