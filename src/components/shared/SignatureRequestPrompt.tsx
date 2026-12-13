'use client';

import { useEffect, useState } from 'react';
import { PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SavedSignatureField } from '@/components/shared/SavedSignatureField';
import { useSignatureMeta } from '@/hooks/queries/useSettlementQueries';
import { useHasPermission } from '@/hooks/useAuth';
import { getIsPlatformOwner } from '@/lib/auth/token';

/** Officers who issue tickets, invoices, receipts or prosecution documents sign them. */
const SIGNING_PERMISSIONS = ['weighing.create', 'invoice.create', 'prosecution.create', 'prosecution.settlement.confirm'];
const DISMISS_KEY = 'truload:signature-request-dismissed';

/**
 * Asks an officer once for their signature. Every document they issue then carries it (tickets,
 * invoices, receipts, charge sheets, settlements). "Not now" hides the request until the next
 * sign-in; once saved it is never asked again. It is replaced or deleted from the profile page.
 */
export function SignatureRequestPrompt() {
  const signs = useHasPermission(SIGNING_PERMISSIONS);
  const eligible = signs && !getIsPlatformOwner();
  const { data: meta, isSuccess } = useSignatureMeta(eligible ? 'me' : null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(typeof window !== 'undefined' && sessionStorage.getItem(DISMISS_KEY) === '1');
  }, []);

  const open = eligible && isSuccess && meta?.exists === false && !dismissed;

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PenLine className="h-5 w-5 text-primary" />
            Add your signature
          </DialogTitle>
          <DialogDescription>
            Sign once. Your signature is then added to every document you issue: weight tickets,
            invoices, receipts, charge sheets and settlements. You can replace or delete it on your profile.
          </DialogDescription>
        </DialogHeader>
        <SavedSignatureField owner="me" mode="manage" label="Signature" />
        <DialogFooter>
          <Button variant="ghost" onClick={dismiss}>Not now</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
