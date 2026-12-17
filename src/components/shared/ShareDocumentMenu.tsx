'use client';

import { useState } from 'react';
import { Mail, MessageCircle, MoreHorizontal, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { canShareFile, shareByEmail, shareByWhatsApp, shareFile } from '@/lib/utils/shareDocument';

interface ShareDocumentMenuProps {
  blob: Blob | null;
  fileName: string;
  /** Used as the message text and email subject, e.g. "Receipt RCP-001". */
  title: string;
  disabled?: boolean;
}

/**
 * Share button for any generated document. Where the browser can hand a file to other apps
 * (phones, recent Chrome and Edge) the first option attaches the document itself. WhatsApp and
 * email links cannot carry a file, so those options save the document and open the app with the
 * message ready.
 */
export function ShareDocumentMenu({ blob, fileName, title, disabled }: ShareDocumentMenuProps) {
  const [open, setOpen] = useState(false);
  const canShare = open && !!blob && canShareFile(blob, fileName);

  const handleNativeShare = async () => {
    if (!blob) return;
    try {
      await shareFile(blob, fileName, title);
    } catch {
      toast.error('Could not open sharing on this device. Use WhatsApp or Email instead.');
    }
  };

  const attachNote = `${fileName} was saved to your downloads. Attach it to the message before sending.`;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled || !blob}>
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canShare && (
          <DropdownMenuItem onSelect={() => void handleNativeShare()}>
            <MoreHorizontal className="h-4 w-4 mr-2" />
            Send file with an app
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={() => {
            if (!blob) return;
            shareByWhatsApp(blob, fileName, title);
            toast.info('Opening WhatsApp', { description: attachNote });
          }}
        >
          <MessageCircle className="h-4 w-4 mr-2 text-green-600" />
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            if (!blob) return;
            shareByEmail(blob, fileName, title);
            toast.info('Opening your email', { description: attachNote });
          }}
        >
          <Mail className="h-4 w-4 mr-2 text-blue-600" />
          Email
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
