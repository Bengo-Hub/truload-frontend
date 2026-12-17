'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShareDocumentMenu } from '@/components/shared/ShareDocumentMenu';
import { triggerBlobDownload } from '@/lib/api/reports';
import { Download, Loader2, Printer, X } from 'lucide-react';

interface PdfPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blob: Blob | null;
  fileName: string;
  title?: string;
  isLoading?: boolean;
  orientation?: 'portrait' | 'landscape';
}

export function PdfPreviewDialog({
  open,
  onOpenChange,
  blob,
  fileName,
  title = 'Document Preview',
  isLoading,
  orientation = 'portrait',
}: PdfPreviewDialogProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (blob && (blob.type === 'application/pdf' || blob.type.startsWith('image/'))) {
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
      return () => {
        window.URL.revokeObjectURL(url);
        setPreviewUrl(null);
      };
    }
    setPreviewUrl(null);
  }, [blob]);

  const handleDownload = () => {
    if (blob) triggerBlobDownload(blob, fileName);
  };

  const handlePrint = () => {
    if (!previewUrl) return;
    const printWindow = window.open(previewUrl, '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print();
      });
    }
  };

  const dialogMaxWidth = orientation === 'landscape' ? 'max-w-[95vw]' : 'max-w-[90vw]';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${dialogMaxWidth} h-[90vh] flex flex-col`}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {title}
          </DialogTitle>
          <DialogDescription>{fileName}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 rounded-lg border bg-muted/30 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Generating document...</p>
              </div>
            </div>
          ) : previewUrl && blob?.type.startsWith('image/') ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob, nothing to optimise
            <img src={previewUrl} alt={title} className="h-full w-full object-contain" />
          ) : previewUrl ? (
            <iframe
              src={previewUrl}
              className="w-full h-full"
              title={title}
            />
          ) : blob ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3 text-center">
                <Download className="h-12 w-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Preview not available for this format.
                </p>
                <Button onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download {fileName}
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
          {previewUrl && (
            <Button variant="outline" onClick={handlePrint} disabled={isLoading}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          )}
          <ShareDocumentMenu
            blob={blob}
            fileName={fileName}
            // A generic dialog heading says nothing to the person receiving it.
            title={/preview/i.test(title) ? fileName.replace(/\.\w+$/, '').replace(/_/g, ' ') : title}
            disabled={isLoading}
          />
          <Button onClick={handleDownload} disabled={!blob || isLoading}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
