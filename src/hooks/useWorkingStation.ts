'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  WORKING_STATION_CHANGED_EVENT,
  getSelectedStationId,
  setSelectedStationId,
} from '@/lib/auth/token';

function subscribe(onChange: () => void) {
  window.addEventListener(WORKING_STATION_CHANGED_EVENT, onChange);
  // Another tab changing the station updates this one too.
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(WORKING_STATION_CHANGED_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** The selected working station id (null when none is selected). Re-renders when it changes. */
export function useSelectedStationId(): string | null {
  return useSyncExternalStore(subscribe, getSelectedStationId, () => null);
}

/**
 * Changes the working station and refetches everything, since nearly every request is
 * scoped by the X-Station-ID header (my-station, tickets, weighing, dashboards).
 */
export function useSetWorkingStation() {
  const queryClient = useQueryClient();
  return useCallback(
    (stationId: string | null) => {
      if (getSelectedStationId() === stationId) return;
      setSelectedStationId(stationId);
      void queryClient.invalidateQueries();
    },
    [queryClient]
  );
}
