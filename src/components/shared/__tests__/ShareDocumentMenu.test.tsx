import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShareDocumentMenu } from '@/components/shared/ShareDocumentMenu';
import { triggerBlobDownload } from '@/lib/api/reports';

jest.mock('@/lib/api/reports', () => ({ triggerBlobDownload: jest.fn() }));

const pdf = new Blob(['x'], { type: 'application/pdf' });

async function openMenu() {
  const user = userEvent.setup();
  render(<ShareDocumentMenu blob={pdf} fileName="Receipt_1.pdf" title="Receipt 1" />);
  await user.click(screen.getByRole('button', { name: 'Share' }));
  return user;
}

describe('ShareDocumentMenu', () => {
  beforeEach(() => jest.clearAllMocks());
  afterEach(() => {
    delete (navigator as { share?: unknown }).share;
    delete (navigator as { canShare?: unknown }).canShare;
  });

  it('saves the document and opens WhatsApp with the message', async () => {
    const open = jest.spyOn(window, 'open').mockReturnValue(null);
    const user = await openMenu();
    expect(screen.queryByText('Send file with an app')).toBeNull();
    await user.click(screen.getByText('WhatsApp'));

    expect(open).toHaveBeenCalledWith('https://wa.me/?text=Receipt%201', '_blank', 'noopener,noreferrer');
    expect(triggerBlobDownload).toHaveBeenCalledWith(pdf, 'Receipt_1.pdf');
  });

  it('attaches the file itself where the device allows it', async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share, canShare: () => true });
    const user = await openMenu();
    await user.click(screen.getByText('Send file with an app'));

    expect(share.mock.calls[0][0].files[0].name).toBe('Receipt_1.pdf');
    expect(triggerBlobDownload).not.toHaveBeenCalled();
  });

  it('cannot be used before the document has loaded', () => {
    render(<ShareDocumentMenu blob={null} fileName="a.pdf" title="A" />);
    expect((screen.getByRole('button', { name: 'Share' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
