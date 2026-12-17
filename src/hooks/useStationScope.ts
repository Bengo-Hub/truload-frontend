'use client';

import { useSelectedStationId } from '@/hooks/useWorkingStation';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Which stations a page shows to the signed-in user. Same rule as the backend:
 * - Admins (Superuser, HQ, System Admin) see every station and start on all of them.
 * - Everyone else sees their assigned stations and starts on the one they work at.
 */
export function useStationScope() {
  const user = useAuthStore((s) => s.user);
  const selectedStationId = useSelectedStationId();
  const canSeeAllStations =
    !!user?.isSuperUser || !!user?.isHqUser || !!user?.roles?.some((r) => r.toLowerCase() === 'system admin');

  return {
    user,
    canSeeAllStations,
    /** The station a page starts on; undefined means all stations. */
    defaultStationId: canSeeAllStations ? undefined : (selectedStationId ?? user?.stationId ?? undefined),
  };
}
