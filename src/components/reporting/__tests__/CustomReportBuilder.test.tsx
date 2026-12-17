import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { CustomReportBuilder } from '@/components/reporting/CustomReportBuilder';
import { ReportColumnPicker } from '@/components/reporting/ReportColumnPicker';

const mockColumns = ['Ticket #', 'Station', 'Fee'].map((key) => ({ key, label: key, defaultSelected: true }));
const mockGenerate = jest.fn();
const mockConfigs = {
  data: [
    {
      id: 'c1',
      name: 'Fees first',
      module: 'weighing',
      reportType: 'register',
      columns: ['Fee', 'Removed column', 'Station'],
      isDefault: true,
      filtersJson: '{"weighingType":"mobile"}',
      createdAt: '',
      updatedAt: '',
    },
  ],
};
const mockCatalog = {
  data: {
    modules: [
      {
        module: 'weighing',
        displayName: 'Weighing',
        reports: [
          {
            id: 'register',
            name: 'Register',
            description: '',
            module: 'weighing',
            supportedFormats: ['pdf', 'csv'],
            columns: mockColumns,
          },
        ],
      },
    ],
  },
};
const mockNoConfigs = { data: undefined };

jest.mock('@/hooks/queries/useReportQueries', () => ({
  useReportCatalog: () => mockCatalog,
  useDownloadReport: () => ({ mutateAsync: mockGenerate, isPending: false }),
}));
jest.mock('@/hooks/queries/useReportConfigQueries', () => ({
  useReportConfigs: (module: string) => (module ? mockConfigs : mockNoConfigs),
  useSaveReportConfig: () => ({ mutateAsync: jest.fn() }),
  useUpdateReportConfig: () => ({ mutateAsync: jest.fn() }),
  useDeleteReportConfig: () => ({ mutateAsync: jest.fn() }),
}));
jest.mock('@/lib/api/reports', () => ({ triggerBlobDownload: jest.fn() }));
jest.mock('@/components/filters/StationSelectFilter', () => ({ StationSelectFilter: () => null }));
jest.mock('@/components/shared/DateRangePicker', () => ({ DateRangePicker: () => null }));
jest.mock('@/components/ui/select', () => ({
  Select: ({ onValueChange }: { onValueChange: (v: string) => void }) => (
    <button onClick={() => onValueChange('weighing::register')}>pick report</button>
  ),
  SelectContent: () => null,
  SelectGroup: () => null,
  SelectItem: () => null,
  SelectLabel: () => null,
  SelectTrigger: () => null,
  SelectValue: () => null,
}));

function Picker() {
  const [selected, setSelected] = useState(mockColumns.map((c) => c.key));
  return <ReportColumnPicker columns={mockColumns} selected={selected} onChange={setSelected} />;
}

const order = () => screen.getAllByTestId('column-label').map((el) => el.textContent);

beforeEach(() => {
  mockGenerate.mockReset().mockResolvedValue({ blob: new Blob(['x']), fileName: 'r.csv' });
});

describe('ReportColumnPicker', () => {
  it('reorders with the arrows and by dragging', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('button', { name: 'Move Fee up' }));
    expect(order()).toEqual(['Ticket #', 'Fee', 'Station']);

    const dataTransfer = { setData: jest.fn() };
    const [first, , last] = screen.getAllByRole('listitem');
    fireEvent.dragStart(last, { dataTransfer });
    fireEvent.dragOver(first, { dataTransfer });
    fireEvent.drop(first, { dataTransfer });
    expect(order()).toEqual(['Station', 'Ticket #', 'Fee']);
  });

  it('puts a removed column back at the end', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Ticket #' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add Ticket #' }));
    expect(order()).toEqual(['Station', 'Fee', 'Ticket #']);
  });
});

describe('CustomReportBuilder', () => {
  it('opens on the default layout and sends its columns in order, without ones that no longer exist', async () => {
    render(<CustomReportBuilder />);
    fireEvent.click(screen.getByText('pick report'));
    await waitFor(() => expect(order()).toEqual(['Fee', 'Station']));
    expect(screen.queryByRole('button', { name: 'Excel' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'CSV' }));
    await waitFor(() => expect(mockGenerate).toHaveBeenCalled());
    expect(mockGenerate.mock.calls[0][0].filters).toMatchObject({
      columns: ['Fee', 'Station'],
      useDefaults: false,
      weighingType: 'mobile',
    });
  });

  it('will not generate a report with no columns', async () => {
    render(<CustomReportBuilder />);
    fireEvent.click(screen.getByText('pick report'));
    fireEvent.click(await screen.findByRole('button', { name: 'Clear' }));
    expect((screen.getByRole('button', { name: 'CSV' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
