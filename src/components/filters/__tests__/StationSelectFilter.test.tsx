/**
 * A System Admin working at a field station was locked to that station, so receipts and invoices
 * from other stations never appeared in the lists although the API returns them.
 */
import { render, screen } from '@testing-library/react';
import { StationSelectFilter } from '@/components/filters/StationSelectFilter';
import { useAuthStore } from '@/stores/auth.store';

jest.mock('@/stores/auth.store', () => ({ useAuthStore: jest.fn() }));
jest.mock('@/hooks/useWorkingStation', () => ({ useSelectedStationId: () => 'hq' }));
let mockMyStations: { id: string; name: string }[] = [];
jest.mock('@/hooks/queries/useWeighingQueries', () => ({
  useMyStations: () => ({ data: mockMyStations }),
  useStations: () => ({
    data: [
      { id: 'hq', name: 'Headquarters' },
      { id: 'kisumu', name: 'Kisumu Mobile Unit 01' },
    ],
  }),
}));

function signInAs(user: object) {
  (useAuthStore as unknown as jest.Mock).mockImplementation((select) => select({ user }));
}

describe('StationSelectFilter', () => {
  it.each([
    ['System Admin', { roles: ['System Admin'], stationId: 'kisumu' }],
    ['HQ user', { roles: ['Station Manager'], isHqUser: true, stationId: 'hq' }],
    ['Superuser', { roles: ['Superuser'], isSuperUser: true }],
  ])('starts a %s on all stations without narrowing the list', (_, user) => {
    signInAs(user);
    const onValueChange = jest.fn();
    render(<StationSelectFilter onValueChange={onValueChange} />);

    expect(screen.getByRole('combobox').textContent).toContain('All stations');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows a System Admin the station the page is filtered by', () => {
    signInAs({ roles: ['System Admin'], stationId: 'hq' });
    render(<StationSelectFilter value="kisumu" onValueChange={jest.fn()} />);

    expect(screen.getByRole('combobox').textContent).toContain('Kisumu Mobile Unit 01');
  });

  it('locks an officer with one station to it', () => {
    mockMyStations = [{ id: 'hq', name: 'Headquarters' }];
    signInAs({ roles: ['Weighing Officer'], stationId: 'kisumu' });
    const onValueChange = jest.fn();
    render(<StationSelectFilter onValueChange={onValueChange} />);

    expect(screen.queryByRole('combobox')).toBeNull();
    expect(onValueChange).toHaveBeenCalledWith('hq');
  });

  it('starts an officer with several stations on the one they work at', () => {
    mockMyStations = [
      { id: 'hq', name: 'Headquarters' },
      { id: 'kisumu', name: 'Kisumu Mobile Unit 01' },
    ];
    signInAs({ roles: ['Weighing Officer'], stationId: 'kisumu' });
    render(<StationSelectFilter onValueChange={jest.fn()} />);

    expect(screen.getByRole('combobox').textContent).toContain('Headquarters');
  });
});
