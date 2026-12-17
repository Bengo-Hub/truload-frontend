/**
 * Document links arrive as full API paths. Passing them to apiClient unchanged requested
 * /api/v1/api/v1/... and every document on the case page answered 404.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { DocumentsTab } from '@/components/case/DocumentsTab';
import { apiClient } from '@/lib/api/client';

const openPreview = jest.fn();

jest.mock('@/lib/api/client', () => ({ apiClient: { get: jest.fn() } }));
jest.mock('@/hooks/useDocumentPreview', () => ({
  useDocumentPreview: () => ({ openPreview, previewProps: {} }),
}));
jest.mock('@/components/shared/PdfPreviewDialog', () => ({ PdfPreviewDialog: () => null }));
jest.mock('@/hooks/queries/useSettlementQueries', () => ({
  useCaseSettlements: () => ({ data: [] }),
  useDownloadScannedSettlement: () => ({}),
}));
jest.mock('@/lib/api/settlements', () => ({ downloadSettlementPdf: jest.fn() }));
jest.mock('@/hooks/queries/useCaseDocumentQueries', () => ({
  useCaseDocumentSummary: () => ({ data: undefined }),
  useCaseDocuments: () => ({
    isLoading: false,
    data: [
      {
        id: 'r1',
        documentType: 'Receipt',
        displayName: 'Receipt - RCP-1',
        downloadUrl: '/api/v1/receipts/r1/pdf',
        createdAt: '2026-12-17T10:06:54Z',
      },
    ],
  }),
}));

it('requests a case document without repeating the API prefix', async () => {
  (apiClient.get as jest.Mock).mockResolvedValue({ data: 'pdf' });
  render(<DocumentsTab caseId="c1" />);

  fireEvent.click(screen.getByTitle('Preview / Download'));
  await openPreview.mock.calls[0][0]();

  expect(apiClient.get).toHaveBeenCalledWith('/receipts/r1/pdf', { responseType: 'blob' });
});
