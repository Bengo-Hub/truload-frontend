import { triggerBlobDownload } from '@/lib/api/reports';

function toFile(blob: Blob, fileName: string): File {
  return new File([blob], fileName, { type: blob.type || 'application/octet-stream' });
}

/** True when this browser can hand the file itself to other apps. */
export function canShareFile(blob: Blob, fileName: string): boolean {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [toFile(blob, fileName)] });
  } catch {
    return false;
  }
}

/** Opens the device's share sheet with the file attached. Closing the sheet is not an error. */
export async function shareFile(blob: Blob, fileName: string, title: string): Promise<void> {
  try {
    await navigator.share({ files: [toFile(blob, fileName)], title, text: title });
  } catch (error) {
    if ((error as { name?: string })?.name !== 'AbortError') throw error;
  }
}

/** Saves the document and opens WhatsApp with the message ready. */
export function shareByWhatsApp(blob: Blob, fileName: string, title: string): void {
  // Opened first: browsers only allow a new window directly from the click.
  window.open(`https://wa.me/?text=${encodeURIComponent(title)}`, '_blank', 'noopener,noreferrer');
  triggerBlobDownload(blob, fileName);
}

/** Saves the document and opens the user's email app with the subject and text ready. */
export function shareByEmail(blob: Blob, fileName: string, title: string): void {
  triggerBlobDownload(blob, fileName);
  const body = `Hello,\r\n\r\nPlease find attached: ${title} (${fileName}).\r\n`;
  const link = document.createElement('a');
  link.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  link.click();
}
