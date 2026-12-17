'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useCaseDocuments, useCaseDocumentSummary } from '@/hooks/queries/useCaseDocumentQueries';
import type { CaseDocumentDto } from '@/lib/api/caseDocuments';
import { apiClient } from '@/lib/api/client';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';
import { useDocumentPreview } from '@/hooks/useDocumentPreview';
import { useCaseSettlements } from '@/hooks/queries/useSettlementQueries';
import { downloadScannedSettlement, downloadSettlementPdf, type SettlementDto } from '@/lib/api/settlements';
import { SettlementStatusBadge } from '@/components/case/SettlementStatusBadge';
import {
  Download,
  FileSignature,
  FileCheck,
  FileText,
  FileWarning,
  Gavel,
  Receipt,
  Scale,
  Shield,
  Upload,
} from 'lucide-react';

const DOCUMENT_TYPE_CONFIG: Record<string, { icon: typeof FileText; color: string; label: string }> = {
  WeightTicket: { icon: Scale, color: 'text-blue-600 bg-blue-50', label: 'Weight Ticket' },
  ChargeSheet: { icon: Gavel, color: 'text-red-600 bg-red-50', label: 'Charge Sheet' },
  Invoice: { icon: FileText, color: 'text-purple-600 bg-purple-50', label: 'Invoice' },
  Receipt: { icon: Receipt, color: 'text-green-600 bg-green-50', label: 'Receipt' },
  CourtMinutes: { icon: FileCheck, color: 'text-amber-600 bg-amber-50', label: 'Court Minutes' },
  SpecialReleaseCertificate: { icon: Shield, color: 'text-orange-600 bg-orange-50', label: 'Special Release' },
  CoverPage: { icon: FileText, color: 'text-indigo-600 bg-indigo-50', label: 'Cover Page' },
  OBExtract: { icon: FileText, color: 'text-teal-600 bg-teal-50', label: 'OB Extract' },
  Subfile: { icon: Upload, color: 'text-gray-600 bg-gray-50', label: 'Subfile' },
  ProhibitionOrder: { icon: Shield, color: 'text-rose-600 bg-rose-50', label: 'Prohibition Order' },
  LoadCorrectionMemo: { icon: FileCheck, color: 'text-cyan-600 bg-cyan-50', label: 'Load Correction Memo' },
  ConditionalLoadCorrectionMemo: { icon: FileWarning, color: 'text-yellow-600 bg-yellow-50', label: 'Conditional LCM' },
  ComplianceCertificate: { icon: Shield, color: 'text-emerald-600 bg-emerald-50', label: 'Compliance Certificate' },
};

function getDocConfig(type: string) {
  return DOCUMENT_TYPE_CONFIG[type] ?? { icon: FileWarning, color: 'text-gray-500 bg-gray-50', label: type };
}

interface DocumentsTabProps {
  caseId: string;
}

export function DocumentsTab({ caseId }: DocumentsTabProps) {
  const { data: documents, isLoading } = useCaseDocuments(caseId);
  const { data: summary } = useCaseDocumentSummary(caseId);
  const { openPreview, previewProps } = useDocumentPreview();
  const { data: settlements = [] } = useCaseSettlements(caseId);

  const handleViewScanned = (settlement: SettlementDto) => {
    const name = `settlement-${settlement.documentNumber ?? settlement.id}-scanned`;
    void openPreview(
      async () => {
        const blob = await downloadScannedSettlement(settlement.id);
        const ext = blob.type === 'application/pdf' ? 'pdf' : blob.type === 'image/png' ? 'png' : 'jpg';
        return { blob, fileName: `${name}.${ext}` };
      },
      { fileName: name, title: `Signed settlement ${settlement.documentNumber ?? ''}`.trim() }
    );
  };

  const handleDownload = (doc: CaseDocumentDto) => {
    // For subfiles with external (non-API) URLs, open in a new tab — these are
    // arbitrary attachments that may not be PDFs and aren't fetched via the API.
    if (doc.documentType === 'Subfile' && doc.downloadUrl && !doc.downloadUrl.startsWith('/api')) {
      window.open(doc.downloadUrl, '_blank');
      return;
    }

    // Preview-first: open the shared dialog (Download / Print) instead of forcing
    // a direct download.
    openPreview(
      async () => {
        // The API returns full paths (/api/v1/...), and apiClient adds that prefix itself.
        const path = doc.downloadUrl.replace(/^\/api\/v1(?=\/)/, '');
        const response = await apiClient.get(path, { responseType: 'blob' });
        return new Blob([response.data], { type: 'application/pdf' });
      },
      { fileName: `${doc.displayName}.pdf`, title: doc.displayName }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SummaryCard label="Total" count={summary.totalDocuments} />
          <SummaryCard label="Weight Tickets" count={summary.weightTickets} />
          <SummaryCard label="Charge Sheets" count={summary.chargeSheets} />
          <SummaryCard label="Invoices" count={summary.invoices + summary.receipts} />
        </div>
      )}

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Case Documents ({documents?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!documents || documents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileWarning className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p>No documents found for this case.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Document</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[60px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => {
                    const config = getDocConfig(doc.documentType);
                    const Icon = config.icon;
                    return (
                      <TableRow key={`${doc.documentType}-${doc.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded ${config.color}`}>
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-xs font-medium">{config.label}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-sm">{doc.displayName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {doc.referenceNo ?? '-'}
                        </TableCell>
                        <TableCell>
                          {doc.status ? (
                            <Badge variant="outline" className="text-xs">
                              {doc.status}
                            </Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {doc.downloadUrl && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleDownload(doc)}
                              title="Preview / Download"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Out of court settlements */}
      {settlements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              Out of court settlements ({settlements.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Party</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Files</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {settlements.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="text-xs font-medium capitalize">{s.partyRole}</TableCell>
                      <TableCell className="text-sm">{s.partyName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.documentNumber ?? '-'}</TableCell>
                      <TableCell>
                        <SettlementStatusBadge status={s.status} method={s.method} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(s.confirmedAt ?? s.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {s.method === 'digital' && (s.status === 'confirmed' || s.status === 'void') && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                openPreview(() => downloadSettlementPdf(s.id), {
                                  fileName: `Settlement_${s.documentNumber ?? s.id}.pdf`,
                                  title: 'Out of court settlement',
                                })
                              }
                            >
                              <Download className="mr-1 h-4 w-4" />
                              PDF
                            </Button>
                          )}
                          {s.hasScannedCopy && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewScanned(s)}
                              disabled={previewProps.isLoading}
                            >
                              <Download className="mr-1 h-4 w-4" />
                              Scanned copy
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <PdfPreviewDialog {...previewProps} />
    </div>
  );
}

function SummaryCard({ label, count }: { label: string; count: number }) {
  return (
    <Card className="p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{count}</p>
    </Card>
  );
}
