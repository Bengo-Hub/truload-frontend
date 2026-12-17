/**
 * The dashboard locked a System Admin to their home station: it showed zero revenue for a day with
 * payments elsewhere, and picking another station did nothing.
 */
import { act, renderHook } from '@testing-library/react';
import { DashboardFilterProvider, useDashboardFilters } from '@/contexts/DashboardFilterContext';
import { useAuthStore } from '@/stores/auth.store';

jest.mock('@/stores/auth.store', () => ({ useAuthStore: jest.fn() }));
jest.mock('@/hooks/useWorkingStation', () => ({ useSelectedStationId: () => 'kisumu' }));

function dashboardFor(user: object) {
  (useAuthStore as unknown as jest.Mock).mockImplementation((select) => select({ user }));
  return renderHook(() => useDashboardFilters(), { wrapper: DashboardFilterProvider }).result;
}

describe('DashboardFilterProvider', () => {
  it('starts a System Admin on all stations and lets them pick one and reset', () => {
    const dashboard = dashboardFor({ roles: ['System Admin'], stationId: 'western' });
    expect(dashboard.current.filters.stationId).toBe('all');

    act(() => dashboard.current.setFilter('stationId', 'western'));
    expect(dashboard.current.filters.stationId).toBe('western');

    act(() => dashboard.current.resetFilters());
    expect(dashboard.current.filters.stationId).toBe('all');
  });

  it('starts an officer on the station they work at', () => {
    const dashboard = dashboardFor({ roles: ['Weighing Officer'], stationId: 'western' });
    expect(dashboard.current.filters.stationId).toBe('kisumu');
  });
});
