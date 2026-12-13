import { apiClient } from '@/lib/api/client';

// ============================================================================
// Out of court settlement types (KURA station-level settlement)
// ============================================================================

export type SettlementPartyRole = 'driver' | 'owner';
export type SettlementStatus = 'draft' | 'party_signed' | 'confirmed' | 'void';
export type SettlementMethod = 'digital' | 'scanned';

export interface SettlementFormDto {
  firstName: string;
  surname: string;
  idNumber: string;
  gender?: string;
  nationality?: string;
  address?: string;
  transporterName?: string;
}

export interface SettlementPrefillPartyDto {
  partyRole: SettlementPartyRole;
  ownerType: 'driver' | 'vehicle_owner';
  ownerId?: string;
  form: SettlementFormDto;
  hasSavedSignature: boolean;
  existingSettlementId?: string;
  existingStatus?: string;
  /** Owner party only: a live driver settlement was signed with driverIsOwner, so no owner settlement is needed. */
  coveredByDriver?: boolean;
}

export interface SettlementPrefillDto {
  caseId: string;
  ticketNumber: string;
  vehicleRegNo: string;
  vehicleMake?: string;
  axleCount: number;
  gvwKg: number;
  legalLimitKg: number;
  toleranceKg: number;
  overloadKg: number;
  convictionNumber: number;
  perPartyFeeKes: number;
  offenceTextDriver: string;
  offenceTextOwner: string;
  requiredBeforeInvoice: boolean;
  officerHasSavedSignature: boolean;
  parties: SettlementPrefillPartyDto[];
}

export interface SettlementDto {
  id: string;
  caseRegisterId: string;
  prosecutionCaseId?: string;
  partyRole: SettlementPartyRole;
  status: SettlementStatus;
  method: SettlementMethod;
  documentNumber?: string;
  partyName: string;
  partySignedAt?: string;
  confirmedAt?: string;
  officerName?: string;
  hasScannedCopy: boolean;
  voidReason?: string;
  /** Driver settlement only: the driver is also the vehicle owner, so it covers both offences. */
  driverIsOwner?: boolean;
  createdAt: string;
}

export interface CreateSettlementRequest {
  partyRole: SettlementPartyRole;
  form: SettlementFormDto;
  /** Only sent for the driver. */
  driverIsOwner?: boolean;
}

export interface SignatureInput {
  /** PNG data URL of a freshly drawn signature. Omit when reusing the saved one. */
  signatureDataUrl?: string;
  useSavedSignature: boolean;
  saveToProfile: boolean;
}

export interface PartySignRequest extends SignatureInput {
  acknowledgedPayment: boolean;
  acknowledgedEducation: boolean;
}

export type ConfirmSettlementRequest = SignatureInput;

export const SETTLEMENT_SCAN_MAX_BYTES = 10 * 1024 * 1024;
export const SETTLEMENT_SCAN_ACCEPT = 'application/pdf,image/jpeg,image/png';

// ============================================================================
// Settlement API
// ============================================================================

export async function getCaseSettlements(caseId: string): Promise<SettlementDto[]> {
  const { data } = await apiClient.get<SettlementDto[]>(`/cases/${caseId}/settlements`);
  return data;
}

export async function getSettlementPrefill(caseId: string): Promise<SettlementPrefillDto> {
  const { data } = await apiClient.get<SettlementPrefillDto>(`/cases/${caseId}/settlements/prefill`);
  return data;
}

/** Creates the draft for a party. The server replaces an existing draft for the same case and role. */
export async function createSettlement(
  caseId: string,
  request: CreateSettlementRequest
): Promise<SettlementDto> {
  const { data } = await apiClient.post<SettlementDto>(`/cases/${caseId}/settlements`, request);
  return data;
}

export async function partySignSettlement(id: string, request: PartySignRequest): Promise<SettlementDto> {
  const { data } = await apiClient.post<SettlementDto>(`/settlements/${id}/party-sign`, request);
  return data;
}

export async function confirmSettlement(
  id: string,
  request: ConfirmSettlementRequest
): Promise<SettlementDto> {
  const { data } = await apiClient.post<SettlementDto>(`/settlements/${id}/confirm`, request);
  return data;
}

export async function uploadScannedSettlement(id: string, file: File): Promise<SettlementDto> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await apiClient.post<SettlementDto>(`/settlements/${id}/scanned`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function downloadSettlementPdf(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/settlements/${id}/pdf`, { responseType: 'blob' });
  return data;
}

export async function downloadScannedSettlement(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/settlements/${id}/scanned`, { responseType: 'blob' });
  return data;
}

export async function voidSettlement(id: string, reason: string): Promise<SettlementDto> {
  const { data } = await apiClient.post<SettlementDto>(`/settlements/${id}/void`, { reason });
  return data;
}

// ============================================================================
// Saved signatures (driver, vehicle owner, officer user)
// ============================================================================

export type SignatureOwnerType = 'driver' | 'vehicle_owner' | 'user';

/** Either a specific person or the signed-in officer. */
export type SignatureOwner = { ownerType: SignatureOwnerType; ownerId: string } | 'me';

export interface SignatureMeta {
  exists: boolean;
  updatedAt?: string;
}

function signatureBase(owner: SignatureOwner): string {
  return owner === 'me' ? '/me/signature' : `/signatures/${owner.ownerType}/${owner.ownerId}`;
}

export function signatureOwnerKey(owner: SignatureOwner): string {
  return owner === 'me' ? 'me' : `${owner.ownerType}:${owner.ownerId}`;
}

export async function getSignatureMeta(owner: SignatureOwner): Promise<SignatureMeta> {
  const { data } = await apiClient.get<SignatureMeta>(`${signatureBase(owner)}/meta`);
  return data;
}

/** Returns null when no signature is saved (404). */
export async function getSignatureImage(owner: SignatureOwner): Promise<Blob | null> {
  try {
    const { data } = await apiClient.get<Blob>(signatureBase(owner), { responseType: 'blob' });
    return data;
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 404) return null;
    }
    throw error;
  }
}

export async function saveSignature(owner: SignatureOwner, signatureDataUrl: string): Promise<SignatureMeta> {
  const { data } = await apiClient.put<SignatureMeta>(signatureBase(owner), { signatureDataUrl });
  return data;
}

/** Hard delete. Settlements that were already signed keep their own copy. */
export async function deleteSignature(owner: SignatureOwner): Promise<void> {
  await apiClient.delete(signatureBase(owner));
}
