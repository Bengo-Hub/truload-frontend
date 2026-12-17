/**
 * A System Admin working at a field station was locked to that station, so receipts and invoices
 * from other stations never appeared in the lists although the API returns them.
 */
import { render, screen } from '@testing-library/react';
import { StationSelectFilter } from '@/components/filters/StationSelectFilter';
import { useAuthStore } from '@/stores/auth.store';

jest.mock('@/stores/auth.store', () => ({ useAuthStore: jest.fn() }));
jest.mock('@/hooks/useWorkingStation', () => ({ useSelectedStationId: () => 'hq' }));
jest.mock('@/hooks/queries/useWeighingQueries', () => ({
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
  it('starts a System Admin on all stations without narrowing the list', () => {
    signInAs({ roles: ['System Admin'], stationId: 'kisumu' });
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

  it('keeps other officers on their working station', () => {
    signInAs({ roles: ['Weighing Officer'], stationId: 'kisumu' });
    const onValueChange = jest.fn();
    render(<StationSelectFilter onValueChange={onValueChange} />);

    expect(screen.queryByRole('combobox')).toBeNull();
    expect(onValueChange).toHaveBeenCalledWith('hq');
  });
});
