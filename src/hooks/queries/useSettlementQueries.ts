/**
 * TanStack Query hooks for out of court settlements and saved signatures.
 */

import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import * as settlementApi from '@/lib/api/settlements';
import { QUERY_OPTIONS } from '@/lib/query/config';

export const SETTLEMENT_QUERY_KEYS = {
  settlements: ['settlements'] as const,
  byCase: (caseId: string) => ['settlements', 'by-case', caseId] as const,
  prefill: (caseId: string) => ['settlements', 'prefill', caseId] as const,
  signatures: ['signatures'] as const,
  signatureMeta: (ownerKey: string) => ['signatures', 'meta', ownerKey] as const,
  signatureImage: (ownerKey: string) => ['signatures', 'image', ownerKey] as const,
};

/** Puts the returned settlement into the case list right away so the dialog moves on without waiting. */
function upsertSettlement(queryClient: QueryClient, settlement: settlementApi.SettlementDto) {
  queryClient.setQueryData<settlementApi.SettlementDto[]>(
    SETTLEMENT_QUERY_KEYS.byCase(settlement.caseRegisterId),
    (list) => {
      if (!list) return [settlement];
      const rest = list.filter((s) => s.id !== settlement.id);
      return [settlement, ...rest];
    }
  );
}

/** Settlement changes affect the case, the prosecution (invoice gate) and the settlement lists. */
function invalidateSettlementRelated(queryClient: QueryClient, caseId?: string) {
  queryClient.invalidateQueries({ queryKey: SETTLEMENT_QUERY_KEYS.settlements });
  queryClient.invalidateQueries({ queryKey: ['prosecutions'] });
  queryClient.invalidateQueries({ queryKey: ['invoices'] });
  if (caseId) {
    queryClient.invalidateQueries({ queryKey: ['cases', 'detail', caseId] });
  } else {
    queryClient.invalidateQueries({ queryKey: ['cases'] });
  }
  queryClient.invalidateQueries({ queryKey: ['case-documents'] });
}

// ============================================================================
// Settlement queries
// ============================================================================

export function useCaseSettlements(caseId?: string) {
  return useQuery({
    queryKey: SETTLEMENT_QUERY_KEYS.byCase(caseId ?? ''),
    queryFn: () => settlementApi.getCaseSettlements(caseId!),
    ...QUERY_OPTIONS.dynamic,
    enabled: !!caseId,
  });
}

export function useSettlementPrefill(caseId?: string, enabled = true) {
  return useQuery({
    queryKey: SETTLEMENT_QUERY_KEYS.prefill(caseId ?? ''),
    queryFn: () => settlementApi.getSettlementPrefill(caseId!),
    ...QUERY_OPTIONS.dynamic,
    enabled: !!caseId && enabled,
    retry: false,
  });
}

// ============================================================================
// Settlement mutations
// ============================================================================

export function useCreateSettlement(caseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: settlementApi.CreateSettlementRequest) =>
      settlementApi.createSettlement(caseId, request),
    onSuccess: (data) => {
      upsertSettlement(queryClient, data);
      invalidateSettlementRelated(queryClient, caseId);
    },
  });
}

export function usePartySignSettlement(caseId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: settlementApi.PartySignRequest }) =>
      settlementApi.partySignSettlement(id, request),
    onSuccess: (data) => {
      upsertSettlement(queryClient, data);
      invalidateSettlementRelated(queryClient, caseId);
      queryClient.invalidateQueries({ queryKey: SETTLEMENT_QUERY_KEYS.signatures });
    },
  });
}

export function useConfirmSettlement(caseId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: settlementApi.ConfirmSettlementRequest }) =>
      settlementApi.confirmSettlement(id, request),
    onSuccess: (data) => {
      upsertSettlement(queryClient, data);
      invalidateSettlementRelated(queryClient, caseId);
      queryClient.invalidateQueries({ queryKey: SETTLEMENT_QUERY_KEYS.signatures });
    },
  });
}

export function useUploadScannedSettlement(caseId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      settlementApi.uploadScannedSettlement(id, file),
    onSuccess: (data) => {
      upsertSettlement(queryClient, data);
      invalidateSettlementRelated(queryClient, caseId);
    },
  });
}

export function useVoidSettlement(caseId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      settlementApi.voidSettlement(id, reason),
    onSuccess: (data) => {
      upsertSettlement(queryClient, data);
      invalidateSettlementRelated(queryClient, caseId);
    },
  });
}

/** Downloads the scanned copy and saves it with a sensible file name. */
export function useDownloadScannedSettlement() {
  return useMutation({
    mutationFn: async (settlement: settlementApi.SettlementDto) => {
      const blob = await settlementApi.downloadScannedSettlement(settlement.id);
      return { blob, settlement };
    },
    onSuccess: ({ blob, settlement }) => {
      const ext = blob.type === 'application/pdf' ? 'pdf' : blob.type === 'image/png' ? 'png' : 'jpg';
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `settlement-${settlement.documentNumber ?? settlement.id}-scanned.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
}

// ============================================================================
// Saved signature hooks
// ============================================================================

export function useSignatureMeta(owner?: settlementApi.SignatureOwner | null) {
  const key = owner ? settlementApi.signatureOwnerKey(owner) : '';
  return useQuery({
    queryKey: SETTLEMENT_QUERY_KEYS.signatureMeta(key),
    queryFn: () => settlementApi.getSignatureMeta(owner!),
    ...QUERY_OPTIONS.dynamic,
    enabled: !!owner,
    retry: false,
  });
}

export function useSaveSignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ owner, signatureDataUrl }: { owner: settlementApi.SignatureOwner; signatureDataUrl: string }) =>
      settlementApi.saveSignature(owner, signatureDataUrl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENT_QUERY_KEYS.signatures });
      queryClient.invalidateQueries({ queryKey: ['settlements', 'prefill'] });
    },
  });
}

export function useDeleteSignature() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (owner: settlementApi.SignatureOwner) => settlementApi.deleteSignature(owner),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTLEMENT_QUERY_KEYS.signatures });
      queryClient.invalidateQueries({ queryKey: ['settlements', 'prefill'] });
    },
  });
}
