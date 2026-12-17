/**
 * Dashboard Filter Context
 * Manages filter state shared across dashboard components.
 * Default station: all stations for admins, the working station for everyone else (useStationScope).
 */

'use client';

import { useStationScope } from '@/hooks/useStationScope';
import { getEatTodayDateOnly } from '@/lib/utils/dateRange';
import { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';

export interface DashboardFilters {
  dateFrom: string;
  dateTo: string;
  stationId: string;
  weighingType: string;
  controlStatus: string;
}

interface DashboardFilterContextValue {
  filters: DashboardFilters;
  setFilter: <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => void;
  setFilters: (filters: Partial<DashboardFilters>) => void;
  resetFilters: () => void;
}

const getDefaultDateRange = () => {
  // EAT-anchored, not `new Date().toISOString().split('T')[0]` (converts to UTC first, which can
  // shift "today" by a day for a viewer whose local clock is ahead of UTC near midnight EAT — the
  // exact class of bug `src/lib/utils/dateRange.ts` exists to prevent).
  const todayEat = getEatTodayDateOnly();
  const [y, m, d] = todayEat.split('-').map(Number);
  const thirtyDaysAgo = new Date(Date.UTC(y, m - 1, d));
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

  return {
    dateFrom: thirtyDaysAgo.toISOString().split('T')[0],
    dateTo: todayEat,
  };
};

/** stationId stays undefined until the user picks one, so the default follows the signed-in user. */
type ChosenFilters = Omit<DashboardFilters, 'stationId'> & { stationId?: string };

const getDefaultFilters = (): ChosenFilters => ({
  ...getDefaultDateRange(),
  stationId: undefined,
  weighingType: 'all',
  controlStatus: 'all',
});

const DashboardFilterContext = createContext<DashboardFilterContextValue | null>(null);

export function DashboardFilterProvider({ children }: { children: ReactNode }) {
  const { defaultStationId } = useStationScope();
  const [chosen, setChosen] = useState<ChosenFilters>(getDefaultFilters);

  const filters = useMemo<DashboardFilters>(
    () => ({ ...chosen, stationId: chosen.stationId ?? defaultStationId ?? 'all' }),
    [chosen, defaultStationId]
  );

  // The station list only offers what the user may see, and the API enforces it.
  const setFilters = useCallback((newFilters: Partial<DashboardFilters>) => {
    setChosen((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const setFilter = useCallback(<K extends keyof DashboardFilters>(
    key: K,
    value: DashboardFilters[K]
  ) => {
    setChosen((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => setChosen(getDefaultFilters()), []);

  const value = useMemo(
    () => ({ filters, setFilter, setFilters, resetFilters }),
    [filters, setFilter, setFilters, resetFilters]
  );

  return (
    <DashboardFilterContext.Provider value={value}>
      {children}
    </DashboardFilterContext.Provider>
  );
}

export function useDashboardFilters() {
  const context = useContext(DashboardFilterContext);
  if (!context) {
    throw new Error('useDashboardFilters must be used within a DashboardFilterProvider');
  }
  return context;
}
