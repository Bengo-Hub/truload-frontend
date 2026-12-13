'use client';

import { MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkingStationSwitcher } from '@/components/layout/WorkingStationSwitcher';
import { useSelectedStationId } from '@/hooks/useWorkingStation';
import { getIsPlatformOwner } from '@/lib/auth/token';
import { useAuthStore } from '@/stores/auth.store';

/**
 * HQ users browse all stations by default, but a weighing has to happen at one station.
 * True when an HQ user has not picked a working station yet.
 */
export function useNeedsWorkingStation(): boolean {
  const user = useAuthStore((s) => s.user);
  const selectedId = useSelectedStationId();
  if (!user?.isHqUser) return false;
  if (typeof window !== 'undefined' && getIsPlatformOwner()) return false;
  return !selectedId;
}

/** Inline prompt shown on weighing screens until an HQ user picks a station. */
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
            You are viewing all stations. Weighing is recorded against one station, so select it first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WorkingStationSwitcher alwaysShow allowAllStations={false} className="w-full max-w-none" />
        </CardContent>
      </Card>
    </div>
  );
}
