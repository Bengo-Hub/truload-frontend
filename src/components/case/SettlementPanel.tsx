'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Ban, FileSignature, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PermissionActionButton } from '@/components/ui/permission-action-button';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';
import {
  SettlementDialog,
  activeSettlementFor,
  isOwnerCoveredByDriver,
} from '@/components/case/SettlementDialog';
import { cn } from '@/lib/utils';
import { SettlementStatusBadge } from '@/components/case/SettlementStatusBadge';
import { useDocumentPreview } from '@/hooks/useDocumentPreview';
import {
  useCaseSettlements,
  useSettlementPrefill,
  useVoidSettlement,
} from '@/hooks/queries/useSettlementQueries';
import {
  downloadSettlementPdf,
  type SettlementDto,
  type SettlementPartyRole,
} from '@/lib/api/settlements';

const ROLE_LABEL: Record<SettlementPartyRole, string> = { driver: 'Driver', owner: 'Owner' };

/**
 * Whether the station invoice is blocked by a missing confirmed settlement.
 * Mirrors the server rule: when the tenant requires it, one confirmed settlement from the driver
 * or the owner is enough. An absent owner never blocks the invoice.
 */
export function useSettlementGate(caseId: string, enabled: boolean) {
  const { data: prefill } = useSettlementPrefill(caseId, enabled);
  const { data: settlements = [] } = useCaseSettlements(enabled ? caseId : undefined);

  return useMemo(() => {
    if (!prefill?.requiredBeforeInvoice) return { blocked: false, reason: '' };
    // Same rule as the server (SettlementService.GetInvoiceBlockReasonAsync): the form is
    // "Driver / Owner", so one confirmed settlement from whichever defendant settles is enough.
    if (settlements.some((s) => s.status === 'confirmed')) return { blocked: false, reason: '' };
    return {
      blocked: true,
      reason:
        'A confirmed out of court settlement from the driver or the owner is required before the invoice can be generated.',
    };
  }, [prefill, settlements]);
}

interface SettlementPanelProps {
  caseId: string;
  readOnly?: boolean;
  /** Controlled open state so the invoice flow can open the dialog. */
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

/** Settlement status per defendant on the Prosecution tab, with the dialog, PDF and Void actions. */
export function SettlementPanel({ caseId, readOnly, dialogOpen, onDialogOpenChange }: SettlementPanelProps) {
  const { data: prefill } = useSettlementPrefill(caseId);
  const { data: settlements = [] } = useCaseSettlements(caseId);
  const voidMutation = useVoidSettlement(caseId);
  const { openPreview, previewProps } = useDocumentPreview();

  const [initialRole, setInitialRole] = useState<SettlementPartyRole | undefined>();
  const [voidTarget, setVoidTarget] = useState<SettlementDto | null>(null);
  const [voidReason, setVoidReason] = useState('');

  const parties = prefill?.parties ?? [];
  const anyConfirmed = settlements.some((s) => s.status === 'confirmed');
  // Nothing to show when settlements are not required and none were started.
  if (!prefill?.requiredBeforeInvoice && settlements.length === 0 && readOnly) return null;

  const openFor = (role?: SettlementPartyRole) => {
    setInitialRole(role);
    onDialogOpenChange(true);
  };

  const handleVoid = async () => {
    if (!voidTarget || !voidReason.trim()) return;
    try {
      await voidMutation.mutateAsync({ id: voidTarget.id, reason: voidReason.trim() });
      toast.success('Settlement voided');
      setVoidTarget(null);
      setVoidReason('');
    } catch {
      toast.error('Could not void the settlement');
    }
  };

  return (
    <div className="border-t pt-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="flex items-center gap-2 font-semibold">
          <FileSignature className="h-4 w-4" />
          Out of court settlement
          {prefill?.requiredBeforeInvoice && (
            <span className="text-xs font-normal text-gray-500">(required before invoice)</span>
          )}
        </h4>
        {!readOnly && (
          <PermissionActionButton
            permission={['prosecution.settlement.create', 'prosecution.settlement.confirm']}
            icon={FileSignature}
            label="Out of court settlement"
            onClick={() => openFor(undefined)}
            className="border"
          />
        )}
      </div>

      {parties.length === 0 && settlements.length === 0 ? (
        <p className="text-sm text-gray-500">No settlement started.</p>
      ) : (
        <ul className="divide-y rounded-md border">
          {parties.map((p) => {
            const s = activeSettlementFor(settlements, p.partyRole);
            const name = s?.partyName || [p.form.firstName, p.form.surname].filter(Boolean).join(' ') || '-';
            const covered = isOwnerCoveredByDriver(p, settlements);
            // One confirmed settlement is enough for the invoice, so a missing one is not a blocker.
            const notNeeded = !s && !covered && anyConfirmed;
            return (
              <li
                key={p.partyRole}
                className={cn(
                  'flex flex-wrap items-center gap-3 px-3 py-2 text-sm',
                  (covered || notNeeded) && 'text-gray-500'
                )}
              >
                <span className="w-16 font-medium">{ROLE_LABEL[p.partyRole]}</span>
                <span className="flex-1 truncate">
                  {name}
                  {s?.partyRole === 'driver' && s.driverIsOwner && (
                    <span className="ml-2 text-xs text-gray-500">(also the owner)</span>
                  )}
                </span>
                {s ? (
                  <SettlementStatusBadge status={s.status} method={s.method} />
                ) : covered ? (
                  <span className="text-xs text-gray-500">Covered by driver</span>
                ) : notNeeded ? (
                  <span className="text-xs text-gray-400">Not needed</span>
                ) : (
                  <span className="text-xs text-gray-500">Not started</span>
                )}
                <div className="flex items-center gap-1">
                  {s?.status === 'confirmed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        openPreview(() => downloadSettlementPdf(s.id), {
                          fileName: `Settlement_${s.documentNumber ?? s.id}.pdf`,
                          title: `Out of court settlement (${ROLE_LABEL[s.partyRole]})`,
                        })
                      }
                    >
                      <FileText className="mr-1 h-4 w-4" />
                      PDF
                    </Button>
                  )}
                  {!readOnly && s?.status !== 'confirmed' && !covered && (
                    <PermissionActionButton
                      permission={['prosecution.settlement.create', 'prosecution.settlement.confirm']}
                      label={s ? 'Continue' : 'Start'}
                      onClick={() => openFor(p.partyRole)}
                    />
                  )}
                  {!readOnly && s && (
                    <PermissionActionButton
                      permission="prosecution.settlement.confirm"
                      icon={Ban}
                      label="Void"
                      destructive
                      onClick={() => setVoidTarget(s)}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {settlements.some((s) => s.status === 'void') && (
        <p className="mt-2 text-xs text-gray-500">
          Voided: {settlements.filter((s) => s.status === 'void').map((s) => `${ROLE_LABEL[s.partyRole]} (${s.voidReason ?? 'no reason'})`).join(', ')}
        </p>
      )}

      <SettlementDialog
        open={dialogOpen}
        onOpenChange={onDialogOpenChange}
        caseId={caseId}
        initialRole={initialRole}
      />

      <Dialog
        open={!!voidTarget}
        onOpenChange={(o) => {
          if (!o) {
            setVoidTarget(null);
            setVoidReason('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Void settlement</DialogTitle>
            <DialogDescription>
              The {voidTarget ? ROLE_LABEL[voidTarget.partyRole].toLowerCase() : ''} settlement for{' '}
              {voidTarget?.partyName} will be voided. A new one can be started afterwards.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1">
            <Label htmlFor="settlement-void-reason">Reason</Label>
            <Textarea
              id="settlement-void-reason"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="Why is this settlement being voided?"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVoidTarget(null)} disabled={voidMutation.isPending}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleVoid}
              disabled={!voidReason.trim() || voidMutation.isPending}
            >
              {voidMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Void settlement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PdfPreviewDialog {...previewProps} />
    </div>
  );
}
