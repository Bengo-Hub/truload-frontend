/**
 * A System Admin with KURA HQ as working station could weigh, and the weighings were saved under HQ.
 */
import { renderHook } from '@testing-library/react';
import { useNeedsWorkingStation } from '@/components/layout/WorkingStationRequired';
import { useAuthStore } from '@/stores/auth.store';

let mockSelected: string | null = null;
let mockStations: { id: string; isHq?: boolean }[] = [];
jest.mock('@/stores/auth.store', () => ({ useAuthStore: jest.fn() }));
jest.mock('@/hooks/useWorkingStation', () => ({
  useSelectedStationId: () => mockSelected,
  useSetWorkingStation: () => jest.fn(),
}));
jest.mock('@/hooks/queries/useWeighingQueries', () => ({
  useMyStations: () => ({ data: mockStations, isSuccess: true }),
}));

function needsStation(user: object, selected: string | null) {
  mockSelected = selected;
  (useAuthStore as unknown as jest.Mock).mockImplementation((select) => select({ user }));
  return renderHook(() => useNeedsWorkingStation()).result.current;
}

describe('useNeedsWorkingStation', () => {
  beforeEach(() => {
    mockStations = [{ id: 'hq', isHq: true }, { id: 'kisumu' }];
  });

  it('asks for a station while HQ is the working station', () => {
    expect(needsStation({ stationId: 'western' }, 'hq')).toBe(true);
    expect(needsStation({ stationId: 'hq' }, null)).toBe(true);
    expect(needsStation({ isHqUser: true, stationId: 'hq' }, null)).toBe(true);
  });

  it('lets users weigh at a field station', () => {
    expect(needsStation({ stationId: 'hq' }, 'kisumu')).toBe(false);
    expect(needsStation({ stationId: 'kisumu' }, null)).toBe(false);
  });

  it('lets a tenant whose only station is HQ weigh there', () => {
    mockStations = [{ id: 'hq', isHq: true }];
    expect(needsStation({ isHqUser: true, stationId: 'hq' }, 'hq')).toBe(false);
  });
});
