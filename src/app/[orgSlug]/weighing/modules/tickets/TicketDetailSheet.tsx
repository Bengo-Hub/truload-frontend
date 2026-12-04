"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
  SheetFooter,
} from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { WeighingTransaction } from '@/lib/api/weighing';
import { formatFee } from '@/lib/weighing-utils';
import { cn } from '@/lib/utils';
import { mayFlagAxles, ticketDisplayStatus } from '@/lib/weighing/overloadType';
import { OverloadTypeBadge } from '@/components/weighing/OverloadTypeBadge';
import { CheckCircle2, Loader2, Printer, Receipt, XCircle } from 'lucide-react';

interface TicketDetailSheetProps {
  ticket: WeighingTransaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrint?: (ticket: WeighingTransaction) => void;
  /** Downloads the raw ESC/POS thermal ticket bytes. Commercial tickets only. */
  onPrintThermal?: (ticket: WeighingTransaction) => void;
  canPrint?: boolean;
  isCommercial?: boolean;
  canApproveToleranceException?: boolean;
  onApproveToleranceException?: (ticket: WeighingTransaction) => Promise<void>;
  isApprovingTolerance?: boolean;
  onRejectToleranceException?: (ticket: WeighingTransaction, reason: string) => Promise<void>;
  isRejectingTolerance?: boolean;
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-KE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatWeight(kg: number) {
  return `${kg.toLocaleString()} kg`;
}

function StatusBadge({ status }: { status: string }) {
  // "NotEvaluated" = a CommercialWeighing tenant with no legal framework configured — pure
  // weight recording, not a violation, so it must NOT read as destructive/red like a real
  // overload. See Organization.SelectedLegalFramework / WeighingService.CalculateComplianceAsync.
  const variant = status === 'LEGAL' || status === 'Compliant'
    ? 'default'
    : status === 'WARNING' || status === 'Warning'
    ? 'secondary'
    : status === 'NotEvaluated'
    ? 'outline'
    : 'destructive';

  return <Badge variant={variant}>{status}</Badge>;
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%]">{value}</span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">{title}</h4>
      <div className="bg-gray-50 rounded-lg px-3">{children}</div>
    </div>
  );
}

/** Same convention as TicketsListView's deck columns: static/multideck tickets carry per-deck weights. */
function isMultideckTicket(ticket: WeighingTransaction): boolean {
  return ticket.weighingType === 'static' || ticket.weighingType === 'multideck';
}

export default function TicketDetailSheet({
  ticket,
  open,
  onOpenChange,
  onPrint,
  onPrintThermal,
  canPrint,
  isCommercial = false,
  canApproveToleranceException = false,
  onApproveToleranceException,
  isApprovingTolerance = false,
  onRejectToleranceException,
  isRejectingTolerance = false,
}: TicketDetailSheetProps) {
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (!ticket) return null;
  const displayStatus = ticketDisplayStatus(ticket);
  const flagAxles = mayFlagAxles(ticket.overloadType);

  const handleRejectConfirm = async () => {
    if (!ticket || !onRejectToleranceException || !rejectReason.trim()) return;
    await onRejectToleranceException(ticket, rejectReason.trim());
    setRejectReason('');
  };

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <SheetTitle className="truncate">Ticket #{ticket.ticketNumber}</SheetTitle>
              <SheetDescription>
                {ticket.vehicleRegNumber} &mdash; {formatDateTime(ticket.weighedAt)}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <SheetBody className="space-y-5">
          {isCommercial ? (
            <>
              {/* Commercial: Weight Summary hero */}
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-3">Weight Summary</p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-gray-500">Tare</p>
                    <p className="text-lg font-bold text-gray-900">{formatWeight(ticket.tareWeightKg ?? 0)}</p>
                    {ticket.tareSource && (
                      <p className="text-[10px] text-gray-400 capitalize">{ticket.tareSource}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Gross</p>
                    <p className="text-lg font-bold text-gray-900">{formatWeight(ticket.grossWeightKg ?? ticket.gvwMeasuredKg)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Net</p>
                    <p className="text-lg font-bold text-blue-700">
                      {formatWeight(ticket.netWeightKg ?? (ticket.gvwMeasuredKg - (ticket.tareWeightKg ?? 0)))}
                    </p>
                  </div>
                </div>
                {ticket.qualityDeductionKg != null && ticket.qualityDeductionKg > 0 && (
                  <div className="mt-3 pt-3 border-t border-blue-100 flex justify-between text-xs">
                    <span className="text-gray-500">Quality deduction</span>
                    <span className="font-medium text-amber-700">−{formatWeight(ticket.qualityDeductionKg)}</span>
                  </div>
                )}
                {ticket.adjustedNetWeightKg != null && ticket.adjustedNetWeightKg > 0 && (
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-gray-500">Adjusted net</span>
                    <span className="font-bold text-blue-800">{formatWeight(ticket.adjustedNetWeightKg)}</span>
                  </div>
                )}
              </div>

              {/* Ticket Status */}
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-gray-50">
                <StatusBadge status={ticket.controlStatus} />
                {ticket.toleranceExceeded && !ticket.toleranceExceptionApproved && (
                  <span className="text-xs text-amber-700 font-medium">⚠ Tolerance exceeded — pending approval</span>
                )}
                {ticket.toleranceExceeded && ticket.toleranceExceptionApproved && (
                  <span className="text-xs text-green-700 font-medium">✓ Tolerance exception approved</span>
                )}
              </div>

              {/* Vehicle Details */}
              <SectionCard title="Vehicle Details">
                <DetailRow label="Vehicle Registration" value={ticket.vehicleRegNumber} />
                <DetailRow label="Vehicle Make" value={ticket.vehicleMake} />
                <DetailRow label="Trailer Reg No" value={ticket.trailerRegNo} />
                <DetailRow label="Weighing Type" value={ticket.weighingType} />
              </SectionCard>

              {/* Consignment & Cargo */}
              <SectionCard title="Consignment & Cargo">
                <DetailRow label="Consignment No" value={ticket.consignmentNumber} />
                <DetailRow label="Order Reference" value={ticket.orderReference} />
                <DetailRow label="Cargo Type" value={ticket.cargoType || ticket.cargoDescription} />
                <DetailRow label="Seal Numbers" value={ticket.sealNumbers} />
                {ticket.expectedNetWeightKg != null && (
                  <DetailRow label="Expected Net Weight" value={formatWeight(ticket.expectedNetWeightKg)} />
                )}
                {ticket.weightDiscrepancyKg != null && ticket.weightDiscrepancyKg !== 0 && (
                  <DetailRow
                    label="Weight Discrepancy"
                    value={
                      <span className={cn(Math.abs(ticket.weightDiscrepancyKg) > 0 ? 'text-amber-700 font-semibold' : '')}>
                        {ticket.weightDiscrepancyKg > 0 ? '+' : ''}{formatWeight(ticket.weightDiscrepancyKg)}
                      </span>
                    }
                  />
                )}
                <DetailRow label="Tolerance" value={ticket.toleranceDisplay} />
              </SectionCard>

              {/* Parties & Route */}
              <SectionCard title="Parties & Route">
                <DetailRow label="Transporter" value={ticket.transporterName} />
                <DetailRow label="Driver" value={ticket.driverName} />
                <DetailRow label="Origin" value={ticket.sourceLocation} />
                <DetailRow label="Destination" value={ticket.destinationLocation} />
                {ticket.remarks && <DetailRow label="Remarks" value={ticket.remarks} />}
              </SectionCard>

              {/* Weighing Passes */}
              {(ticket.firstWeightKg != null || ticket.secondWeightKg != null) && (
                <SectionCard title="Weighing Passes">
                  {ticket.firstWeightKg != null && (
                    <DetailRow
                      label={`1st Pass (${ticket.firstWeightType ?? '—'})`}
                      value={`${formatWeight(ticket.firstWeightKg)}${ticket.firstWeightAt ? '  · ' + formatDateTime(ticket.firstWeightAt) : ''}`}
                    />
                  )}
                  {ticket.secondWeightKg != null && (
                    <DetailRow
                      label={`2nd Pass (${ticket.secondWeightType ?? '—'})`}
                      value={`${formatWeight(ticket.secondWeightKg)}${ticket.secondWeightAt ? '  · ' + formatDateTime(ticket.secondWeightAt) : ''}`}
                    />
                  )}
                </SectionCard>
              )}

              {/* Deck Weights — multideck/static platform scale only */}
              {isMultideckTicket(ticket) && (
                ticket.deckAWeightKg != null || ticket.deckBWeightKg != null ||
                ticket.deckCWeightKg != null || ticket.deckDWeightKg != null
              ) && (
                <SectionCard title="Deck Weights">
                  <DetailRow label="Deck A" value={ticket.deckAWeightKg != null ? formatWeight(ticket.deckAWeightKg) : undefined} />
                  <DetailRow label="Deck B" value={ticket.deckBWeightKg != null ? formatWeight(ticket.deckBWeightKg) : undefined} />
                  <DetailRow label="Deck C" value={ticket.deckCWeightKg != null ? formatWeight(ticket.deckCWeightKg) : undefined} />
                  <DetailRow label="Deck D" value={ticket.deckDWeightKg != null ? formatWeight(ticket.deckDWeightKg) : undefined} />
                </SectionCard>
              )}

              {/* Fees */}
              {(ticket.totalFeeUsd > 0 || (ticket.totalFeeKes ?? 0) > 0) && (
                <SectionCard title="Billing">
                  <DetailRow
                    label={`Weighing Fee (${ticket.chargingCurrency || 'KES'})`}
                    value={formatFee(ticket.totalFeeUsd, ticket.totalFeeKes, ticket.chargingCurrency)}
                  />
                </SectionCard>
              )}

              {/* Station & Officer */}
              <SectionCard title="Station & Officer">
                <DetailRow label="Station" value={ticket.stationName} />
                <DetailRow label="Station Code" value={ticket.stationCode} />
                <DetailRow label="Weighed By" value={ticket.weighedByUserName} />
                <DetailRow label="Weighed At" value={formatDateTime(ticket.weighedAt)} />
                <DetailRow label="Capture Source" value={ticket.captureSource} />
              </SectionCard>
            </>
          ) : (
            <>
              {/* Enforcement: Compliance Status */}
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-gray-50">
                <Image
                  src={displayStatus === 'compliant'
                    ? '/images/weighing/greenbutton.png'
                    : displayStatus === 'overloaded'
                    ? '/images/weighing/redbutton.jpg'
                    : '/images/weighing/tagged.png'
                  }
                  alt={displayStatus === 'compliant' ? 'Compliant' : 'Non-compliant'}
                  width={36}
                  height={36}
                  className="shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={ticket.controlStatus} />
                    <OverloadTypeBadge type={ticket.overloadType} />
                  </div>
                  {displayStatus === 'compliant' && (
                    <p className="text-sm text-green-600 font-medium mt-0.5">Vehicle is compliant</p>
                  )}
                  {displayStatus !== 'compliant' && ticket.overloadKg > 0 && (
                    <p className="text-sm text-red-600 font-medium mt-0.5">
                      GVW overloaded by {formatWeight(ticket.overloadKg)}
                    </p>
                  )}
                  {flagAxles && (ticket.axleOverloadKg ?? 0) > 0 && (
                    <p className="text-sm text-amber-700 font-medium mt-0.5">
                      Axle group overloaded by {formatWeight(ticket.axleOverloadKg ?? 0)}
                      {(ticket.axleGroupsOverloadedCount ?? 0) > 1 &&
                        ` (${ticket.axleGroupsOverloadedCount} groups)`}
                      {ticket.overloadType === 'axle' && ', GVW within limit'}
                    </p>
                  )}
                </div>
              </div>

              {/* Vehicle & Weighing */}
              <SectionCard title="Vehicle & Weighing">
                <DetailRow label="Vehicle Registration" value={ticket.vehicleRegNumber} />
                <DetailRow label="Vehicle Make" value={ticket.vehicleMake} />
                <DetailRow label="Vehicle Type" value={ticket.vehicleType} />
                <DetailRow label="Axle Configuration" value={ticket.axleConfiguration} />
                <DetailRow label="Weighing Type" value={ticket.weighingType} />
                <DetailRow label="Bound" value={ticket.bound} />
                <DetailRow label="GVW Measured" value={formatWeight(ticket.gvwMeasuredKg)} />
                <DetailRow label="GVW Permissible" value={formatWeight(ticket.gvwPermissibleKg)} />
                <DetailRow label="Overload" value={ticket.overloadKg > 0 ? formatWeight(ticket.overloadKg) : 'None'} />
                {(ticket.totalFeeUsd > 0 || (ticket.totalFeeKes ?? 0) > 0) && (
                  <DetailRow
                    label={`Fee (${ticket.chargingCurrency || 'USD'})`}
                    value={formatFee(ticket.totalFeeUsd, ticket.totalFeeKes, ticket.chargingCurrency)}
                  />
                )}
              </SectionCard>

              {/* Axle Weights */}
              {ticket.weighingAxles && ticket.weighingAxles.length > 0 && (
                <SectionCard title="Axle Weights">
                  {ticket.weighingAxles.map((axle, idx) => {
                    // Per-axle excess inside group tolerance is not an offence: only flag when an axle group is over.
                    const overloaded = flagAxles && (axle.overloadKg ?? 0) > 0;
                    return (
                      <DetailRow
                        key={idx}
                        label={`Axle ${axle.axleNumber ?? idx + 1}`}
                        value={
                          <span className={cn(overloaded && 'text-red-600 font-semibold')}>
                            {formatWeight(axle.measuredWeightKg)}
                            {axle.permissibleWeightKg ? ` / ${formatWeight(axle.permissibleWeightKg)}` : ''}
                            {overloaded && ` (+${formatWeight(axle.overloadKg!)})`}
                          </span>
                        }
                      />
                    );
                  })}
                </SectionCard>
              )}

              {/* People & Route */}
              <SectionCard title="People & Route">
                <DetailRow label="Driver" value={ticket.driverName} />
                <DetailRow label="Transporter" value={ticket.transporterName} />
                <DetailRow label="Origin" value={ticket.sourceLocation} />
                <DetailRow label="Destination" value={ticket.destinationLocation} />
                <DetailRow label="Cargo" value={ticket.cargoType || ticket.cargoDescription} />
                <DetailRow label="Permit" value={ticket.hasPermit ? (ticket.permitNumber || 'Yes') : 'No'} />
              </SectionCard>

              {/* Station & Officer */}
              <SectionCard title="Station & Officer">
                <DetailRow label="Station" value={ticket.stationName} />
                <DetailRow label="Station Code" value={ticket.stationCode} />
                <DetailRow label="Weighed By" value={ticket.weighedByUserName} />
                <DetailRow label="Weighed At" value={formatDateTime(ticket.weighedAt)} />
                <DetailRow label="Capture Source" value={ticket.captureSource} />
                <DetailRow label="Reweigh Cycle" value={ticket.reweighCycleNo > 0 ? `#${ticket.reweighCycleNo}` : undefined} />
              </SectionCard>
            </>
          )}
        </SheetBody>

        {(canPrint && onPrint) || (isCommercial && canApproveToleranceException && ticket.toleranceExceeded && !ticket.toleranceExceptionApproved) ? (
          <SheetFooter className="gap-2">
            {isCommercial && canApproveToleranceException && ticket.toleranceExceeded && !ticket.toleranceExceptionApproved && onApproveToleranceException && (
              <Button
                variant="default"
                className="bg-amber-600 hover:bg-amber-700"
                onClick={() => onApproveToleranceException(ticket)}
                disabled={isApprovingTolerance || isRejectingTolerance}
              >
                {isApprovingTolerance ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Approving...</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4 mr-2" />Approve Tolerance Exception</>
                )}
              </Button>
            )}
            {isCommercial && canApproveToleranceException && ticket.toleranceExceeded && !ticket.toleranceExceptionApproved && onRejectToleranceException && (
              <Button
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-50"
                onClick={() => setShowRejectConfirm(true)}
                disabled={isApprovingTolerance || isRejectingTolerance}
              >
                {isRejectingTolerance ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Rejecting...</>
                ) : (
                  <><XCircle className="h-4 w-4 mr-2" />Reject Tolerance Exception</>
                )}
              </Button>
            )}
            {canPrint && onPrint && (
              <Button variant="outline" onClick={() => onPrint(ticket)}>
                <Printer className="h-4 w-4 mr-2" />
                Print Ticket
              </Button>
            )}
            {isCommercial && canPrint && onPrintThermal && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" onClick={() => onPrintThermal(ticket)}>
                    <Receipt className="h-4 w-4 mr-2" />
                    Print Thermal
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  Downloads raw ESC/POS commands for an 80mm receipt printer. Requires a printer
                  configured to accept raw/generic print jobs on this computer.
                </TooltipContent>
              </Tooltip>
            )}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>

    <AlertDialog
      open={showRejectConfirm}
      onOpenChange={(open) => { setShowRejectConfirm(open); if (!open) setRejectReason(''); }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-700">
            <XCircle className="h-5 w-5" /> Reject Tolerance Exception
          </AlertDialogTitle>
          <AlertDialogDescription>
            Rejecting voids ticket #{ticket.ticketNumber} — the vehicle will need a fresh weighing
            from the start. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-1 px-1">
          <Label htmlFor="ticket-reject-reason">
            Reason <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="ticket-reject-reason"
            placeholder="Explain why this tolerance exception is being rejected..."
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep Transaction</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleRejectConfirm}
            disabled={isRejectingTolerance || !rejectReason.trim()}
            className="bg-red-600 hover:bg-red-700"
          >
            Reject & Void Transaction
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
