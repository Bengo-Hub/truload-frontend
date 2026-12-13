'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, FileText, Info, Loader2, PenLine, ShieldCheck, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';
import {
  SavedSignatureField,
  isSignatureValueReady,
  type SignatureValue,
} from '@/components/shared/SavedSignatureField';
import { SettlementStatusBadge } from '@/components/case/SettlementStatusBadge';
import { useDocumentPreview } from '@/hooks/useDocumentPreview';
import { useHasPermission } from '@/hooks/useAuth';
import {
  useCaseSettlements,
  useConfirmSettlement,
  useCreateSettlement,
  usePartySignSettlement,
  useSettlementPrefill,
  useUploadScannedSettlement,
} from '@/hooks/queries/useSettlementQueries';
import {
  SETTLEMENT_SCAN_ACCEPT,
  SETTLEMENT_SCAN_MAX_BYTES,
  downloadSettlementPdf,
  type SettlementDto,
  type SettlementFormDto,
  type SettlementPartyRole,
  type SettlementPrefillDto,
  type SettlementPrefillPartyDto,
} from '@/lib/api/settlements';
import { cn } from '@/lib/utils';

const ROLE_LABEL: Record<SettlementPartyRole, string> = {
  driver: 'Driver',
  owner: 'Owner',
};

const GENDERS = ['Male', 'Female', 'Other'];

const STEPS = ['Details', 'Party signature', 'Officer confirmation', 'Done'] as const;

function apiMessage(error: unknown, fallback: string): string {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  if (typeof data === 'string' && data) return data;
  if (data && typeof data === 'object') {
    const o = data as { message?: string; title?: string; error?: string };
    return o.message || o.title || o.error || fallback;
  }
  return fallback;
}

const kes = (n: number) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(n);
const kg = (n: number) => `${Math.round(n).toLocaleString()} kg`;

/** Latest live (not void) settlement for a role. */
export function activeSettlementFor(
  settlements: SettlementDto[],
  role: SettlementPartyRole
): SettlementDto | undefined {
  return settlements
    .filter((s) => s.partyRole === role && s.status !== 'void')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

/**
 * True when the driver signed as the owner too, so the owner needs no separate settlement.
 * Uses the server flag and also the live driver settlement, so the owner tab updates
 * as soon as the driver draft is saved.
 */
export function isOwnerCoveredByDriver(
  party: SettlementPrefillPartyDto,
  settlements: SettlementDto[]
): boolean {
  if (party.partyRole !== 'owner') return false;
  if (activeSettlementFor(settlements, 'owner')) return false;
  return !!party.coveredByDriver || !!activeSettlementFor(settlements, 'driver')?.driverIsOwner;
}

/** The dialog opens on the driver, who is usually the one at the station. */
function defaultRole(prefill: SettlementPrefillDto): SettlementPartyRole | undefined {
  return prefill.parties.find((p) => p.partyRole === 'driver')?.partyRole ?? prefill.parties[0]?.partyRole;
}

interface SettlementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  /** Tab to open on. Defaults to the driver. */
  initialRole?: SettlementPartyRole;
}

export function SettlementDialog({ open, onOpenChange, caseId, initialRole }: SettlementDialogProps) {
  const { data: prefill, isLoading, error } = useSettlementPrefill(caseId, open);
  const { data: settlements = [] } = useCaseSettlements(open ? caseId : undefined);
  const [tab, setTab] = useState<string>(initialRole ?? '');

  useEffect(() => {
    if (!open) return;
    if (initialRole) setTab(initialRole);
    else if (prefill?.parties[0]) setTab((t) => t || defaultRole(prefill) || '');
  }, [open, initialRole, prefill]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Out of court settlement</DialogTitle>
          <DialogDescription>
            Station level settlement signed by the defendant and confirmed by the officer.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-10 text-sm text-gray-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading settlement details...
          </div>
        )}

        {!isLoading && error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {apiMessage(error, 'Could not load the settlement details for this case.')}
          </p>
        )}

        {prefill && prefill.parties.length === 0 && (
          <p className="text-sm text-gray-500">No defendant is recorded on this case yet.</p>
        )}

        {prefill && prefill.parties.length > 0 && (
          <Tabs value={tab || defaultRole(prefill)} onValueChange={setTab}>
            <TabsList>
              {prefill.parties.map((p) => {
                const s = activeSettlementFor(settlements, p.partyRole);
                return (
                  <TabsTrigger key={p.partyRole} value={p.partyRole} className="gap-2">
                    {ROLE_LABEL[p.partyRole]}
                    {s && <SettlementStatusBadge status={s.status} compact />}
                  </TabsTrigger>
                );
              })}
            </TabsList>
            {prefill.parties.map((p) => (
              <TabsContent key={p.partyRole} value={p.partyRole} className="mt-4">
                {isOwnerCoveredByDriver(p, settlements) ? (
                  <div className="flex items-start gap-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
                    <Info className="mt-0.5 h-5 w-5 shrink-0" />
                    <p>The driver signed as the owner as well; no separate owner settlement is needed.</p>
                  </div>
                ) : (
                  <>
                    {p.partyRole === 'owner' && !activeSettlementFor(settlements, 'owner') && (
                      <p className="mb-4 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                        If the owner is not at the station, the driver&apos;s settlement is enough to issue the
                        invoice. The owner can sign later or send a signed copy.
                      </p>
                    )}
                    <PartySettlementFlow
                      caseId={caseId}
                      prefill={prefill}
                      party={p}
                      settlement={activeSettlementFor(settlements, p.partyRole)}
                      onClose={() => onOpenChange(false)}
                    />
                  </>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// One defendant's flow
// ============================================================================

interface PartySettlementFlowProps {
  caseId: string;
  prefill: SettlementPrefillDto;
  party: SettlementPrefillPartyDto;
  settlement?: SettlementDto;
  onClose: () => void;
}

function stepForStatus(settlement?: SettlementDto): number {
  if (!settlement) return 0;
  if (settlement.status === 'confirmed') return 3;
  if (settlement.status === 'party_signed') return 2;
  return 1;
}

function PartySettlementFlow({ caseId, prefill, party, settlement, onClose }: PartySettlementFlowProps) {
  const canCreate = useHasPermission('prosecution.settlement.create');
  const canConfirm = useHasPermission('prosecution.settlement.confirm');

  const [step, setStep] = useState(() => stepForStatus(settlement));
  const [form, setForm] = useState<SettlementFormDto>(() => ({ ...party.form }));
  const [driverIsOwner, setDriverIsOwner] = useState(() => !!settlement?.driverIsOwner);
  const isDriver = party.partyRole === 'driver';
  const [partySignature, setPartySignature] = useState<SignatureValue | null>(null);
  const [officerSignature, setOfficerSignature] = useState<SignatureValue | null>(null);
  const [ackPayment, setAckPayment] = useState(false);
  const [ackEducation, setAckEducation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createMutation = useCreateSettlement(caseId);
  const partySignMutation = usePartySignSettlement(caseId);
  const confirmMutation = useConfirmSettlement(caseId);
  const uploadMutation = useUploadScannedSettlement(caseId);
  const { openPreview, previewProps } = useDocumentPreview();

  // Follow the server state when the settlement moves on (for example after a scanned upload).
  const status = settlement?.status;
  useEffect(() => {
    setStep((current) => Math.max(current, stepForStatus(settlement)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const savedDriverIsOwner = settlement?.driverIsOwner;
  useEffect(() => {
    if (savedDriverIsOwner !== undefined) setDriverIsOwner(savedDriverIsOwner);
  }, [savedDriverIsOwner]);

  const offenceText = party.partyRole === 'driver' ? prefill.offenceTextDriver : prefill.offenceTextOwner;
  const partyOwner = useMemo(
    () => (party.ownerId ? { ownerType: party.ownerType, ownerId: party.ownerId } : null),
    [party.ownerType, party.ownerId]
  );

  const formValid = !!form.firstName.trim() && !!form.surname.trim() && !!form.idNumber.trim();
  const isConfirmed = status === 'confirmed';
  const canEditDetails = !settlement || settlement.status === 'draft';

  const setField = (key: keyof SettlementFormDto, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const previewPdf = useCallback(
    (s: SettlementDto) =>
      openPreview(() => downloadSettlementPdf(s.id), {
        fileName: `Settlement_${s.documentNumber ?? s.id}.pdf`,
        title: `Out of court settlement (${ROLE_LABEL[s.partyRole]})`,
      }),
    [openPreview]
  );

  const saveDetails = async (): Promise<SettlementDto | null> => {
    try {
      return await createMutation.mutateAsync({
        partyRole: party.partyRole,
        form,
        ...(isDriver ? { driverIsOwner } : {}),
      });
    } catch (error) {
      toast.error(apiMessage(error, 'Could not save the settlement details'));
      return null;
    }
  };

  const handleDetailsNext = async () => {
    if (!formValid) {
      toast.error('First name, surname and ID or passport number are required');
      return;
    }
    const saved = await saveDetails();
    if (saved) setStep(1);
  };

  const handlePartySign = async () => {
    if (!settlement || !partySignature) return;
    try {
      await partySignMutation.mutateAsync({
        id: settlement.id,
        request: {
          ...partySignature,
          acknowledgedPayment: ackPayment,
          acknowledgedEducation: ackEducation,
        },
      });
      toast.success(`${ROLE_LABEL[party.partyRole]} signature recorded`);
      setStep(2);
    } catch (error) {
      toast.error(apiMessage(error, 'Could not record the signature'));
    }
  };

  const handleConfirm = async () => {
    if (!settlement || !officerSignature) return;
    try {
      const confirmed = await confirmMutation.mutateAsync({ id: settlement.id, request: officerSignature });
      toast.success('Settlement confirmed');
      setStep(3);
      previewPdf(confirmed);
    } catch (error) {
      toast.error(apiMessage(error, 'Could not confirm the settlement'));
    }
  };

  const handleScannedFile = async (file: File | undefined) => {
    if (!file) return;
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!SETTLEMENT_SCAN_ACCEPT.split(',').includes(file.type)) {
      toast.error('Upload a PDF, JPG or PNG file');
      return;
    }
    if (file.size > SETTLEMENT_SCAN_MAX_BYTES) {
      toast.error('The file is larger than 10 MB');
      return;
    }
    let target = settlement;
    if (!target) {
      if (!formValid) {
        toast.error('Fill in the first name, surname and ID number before uploading');
        setStep(0);
        return;
      }
      target = (await saveDetails()) ?? undefined;
      if (!target) return;
    }
    try {
      await uploadMutation.mutateAsync({ id: target.id, file });
      toast.success('Signed paper copy uploaded. The settlement is confirmed.');
      setStep(3);
    } catch (error) {
      toast.error(apiMessage(error, 'Could not upload the signed copy'));
    }
  };

  const busy =
    createMutation.isPending ||
    partySignMutation.isPending ||
    confirmMutation.isPending ||
    uploadMutation.isPending;

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <ol className="flex flex-wrap items-center gap-2 text-xs">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={cn(
              'flex items-center gap-1 rounded-full border px-2.5 py-1',
              i === step && 'border-blue-600 bg-blue-50 text-blue-700',
              i < step && 'border-emerald-300 bg-emerald-50 text-emerald-700',
              i > step && 'text-gray-500'
            )}
          >
            {i < step ? <CheckCircle2 className="h-3 w-3" /> : <span>{i + 1}.</span>}
            {label}
          </li>
        ))}
        {settlement && (
          <li className="ml-auto">
            <SettlementStatusBadge status={settlement.status} method={settlement.method} />
          </li>
        )}
      </ol>

      {/* Step 1: review details */}
      {step === 0 && (
        <div className="space-y-4">
          <FactsGrid prefill={prefill} />

          <div className="rounded-md border p-3">
            <p className="text-xs font-medium uppercase text-gray-500">Offence ({ROLE_LABEL[party.partyRole]})</p>
            <p className="mt-1 text-sm">{offenceText}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              <span>
                Fine for this party: <strong>{kes(prefill.perPartyFeeKes)}</strong>
              </span>
              <span>
                Conviction number: <strong>{prefill.convictionNumber}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="First name" required>
              <Input value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} disabled={!canEditDetails} />
            </Field>
            <Field label="Surname" required>
              <Input value={form.surname} onChange={(e) => setField('surname', e.target.value)} disabled={!canEditDetails} />
            </Field>
            <Field label="ID / Passport number" required>
              <Input value={form.idNumber} onChange={(e) => setField('idNumber', e.target.value)} disabled={!canEditDetails} />
            </Field>
            <Field label="Gender">
              <Select value={form.gender ?? ''} onValueChange={(v) => setField('gender', v)} disabled={!canEditDetails}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {GENDERS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Nationality">
              <Input value={form.nationality ?? ''} onChange={(e) => setField('nationality', e.target.value)} disabled={!canEditDetails} />
            </Field>
            <Field label="Address">
              <Input value={form.address ?? ''} onChange={(e) => setField('address', e.target.value)} disabled={!canEditDetails} />
            </Field>
            <Field label="Transporter / Company" className="sm:col-span-2">
              <Input
                value={form.transporterName ?? ''}
                onChange={(e) => setField('transporterName', e.target.value)}
                disabled={!canEditDetails}
              />
            </Field>
          </div>

          {isDriver && (
            <div className="space-y-1 rounded-md border p-3">
              <label className="flex items-start gap-2 text-sm">
                <Checkbox
                  checked={driverIsOwner}
                  onCheckedChange={(v) => setDriverIsOwner(v === true)}
                  disabled={!canEditDetails}
                  className="mt-0.5"
                />
                The driver is also the vehicle owner
              </label>
              {driverIsOwner && (
                <p className="pl-6 text-xs text-gray-600">
                  One settlement covers both the driver and the owner offences.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <ScannedUpload
              inputRef={fileInputRef}
              onFile={handleScannedFile}
              disabled={busy || !canConfirm || isConfirmed}
              pending={uploadMutation.isPending}
            />
            {canEditDetails ? (
              <Button onClick={handleDetailsNext} disabled={busy || !canCreate || !formValid}>
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save and continue
              </Button>
            ) : (
              <Button onClick={() => setStep(stepForStatus(settlement))}>Continue</Button>
            )}
          </div>
          {!canCreate && (
            <p className="text-xs text-amber-700">You do not have permission to create settlements.</p>
          )}
        </div>
      )}

      {/* Step 2: party signature */}
      {step === 1 && settlement && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {settlement.partyName} signs below as the {party.partyRole === 'driver' ? 'driver' : 'owner'}.
          </p>
          <SavedSignatureField
            owner={partyOwner}
            label={`${ROLE_LABEL[party.partyRole]} signature`}
            onChange={setPartySignature}
            disabled={busy}
          />
          <div className="space-y-2 rounded-md border p-3">
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={ackPayment} onCheckedChange={(v) => setAckPayment(v === true)} className="mt-0.5" />
              I admit the offence and agree to pay the fine of {kes(prefill.perPartyFeeKes)} as an out of court
              settlement.
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={ackEducation} onCheckedChange={(v) => setAckEducation(v === true)} className="mt-0.5" />
              I have been educated on axle load limits and undertake not to overload again.
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)} disabled={busy}>
                Back
              </Button>
              <ScannedUpload
                inputRef={fileInputRef}
                onFile={handleScannedFile}
                disabled={busy || !canConfirm}
                pending={uploadMutation.isPending}
              />
            </div>
            <Button
              onClick={handlePartySign}
              disabled={busy || !canCreate || !ackPayment || !ackEducation || !isSignatureValueReady(partySignature)}
            >
              {partySignMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PenLine className="mr-2 h-4 w-4" />
              )}
              Record signature
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: officer confirmation */}
      {step === 2 && settlement && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Signed by {settlement.partyName}
            {settlement.partySignedAt && ` on ${new Date(settlement.partySignedAt).toLocaleString()}`}. Confirm
            the settlement with your signature and station stamp.
          </p>
          <SavedSignatureField owner="me" label="Officer signature" onChange={setOfficerSignature} disabled={busy || !canConfirm} />
          {!canConfirm && (
            <p className="text-xs text-amber-700">You do not have permission to confirm settlements.</p>
          )}
          <div className="flex justify-end border-t pt-4">
            <Button onClick={handleConfirm} disabled={busy || !canConfirm || !isSignatureValueReady(officerSignature)}>
              {confirmMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="mr-2 h-4 w-4" />
              )}
              Confirm settlement
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: done */}
      {step === 3 && settlement && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">
                Settlement {settlement.documentNumber ? `${settlement.documentNumber} ` : ''}confirmed
              </p>
              <p>
                {settlement.method === 'scanned' ? 'Signed paper copy on file.' : 'Signed digitally.'}
                {settlement.officerName && ` Confirmed by ${settlement.officerName}.`}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={() => previewPdf(settlement)}>
              <FileText className="mr-2 h-4 w-4" />
              Preview PDF
            </Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      )}

      <PdfPreviewDialog {...previewProps} />
    </div>
  );
}

// ============================================================================
// Small pieces
// ============================================================================

function FactsGrid({ prefill }: { prefill: SettlementPrefillDto }) {
  const facts: [string, string][] = [
    ['Weighing ticket', prefill.ticketNumber],
    ['Vehicle reg', prefill.vehicleRegNo],
    ['Make', prefill.vehicleMake || '-'],
    ['Number of axles', String(prefill.axleCount)],
    ['GVW', kg(prefill.gvwKg)],
    ['Legal limit', kg(prefill.legalLimitKg)],
    ['Tolerance', kg(prefill.toleranceKg)],
    ['Overload', kg(prefill.overloadKg)],
  ];
  return (
    <div className="grid grid-cols-2 gap-2 rounded-md bg-gray-50 p-3 sm:grid-cols-4">
      {facts.map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-sm font-medium">{value}</p>
        </div>
      ))}
    </div>
  );
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <Label className="text-xs">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </Label>
      {children}
    </div>
  );
}

function ScannedUpload({
  inputRef,
  onFile,
  disabled,
  pending,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onFile: (file: File | undefined) => void;
  disabled?: boolean;
  pending?: boolean;
}) {
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={SETTLEMENT_SCAN_ACCEPT}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={disabled}>
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
        Upload signed paper copy
      </Button>
    </>
  );
}
