import type { OverloadType } from '@/lib/api/dashboard';

/** Minimal ticket shape needed to classify an overload. */
export interface OverloadTicketLike {
  controlStatus?: string | null;
  overloadType?: OverloadType | null;
  overloadKg?: number;
  axleOverloadKg?: number;
}

export type TicketDisplayStatus = 'compliant' | 'warning' | 'overloaded' | 'other';

/**
 * Display status from the server's controlStatus. A 'Warning' with an axle overload means an axle group
 * is over while the GVW is inside tolerance. Never derive status from a hardcoded kg threshold.
 */
export function ticketDisplayStatus(ticket: OverloadTicketLike): TicketDisplayStatus {
  const s = (ticket.controlStatus ?? '').toLowerCase();
  if (s === 'compliant' || s === 'legal') return 'compliant';
  if (s === 'warning' || s === 'toleranceexceeded') return 'warning';
  if (s === 'overloaded' || s === 'overload' || s === 'prohibited') return 'overloaded';
  // Fallback for older tickets without a usable status.
  if (ticket.overloadType === 'gross' || ticket.overloadType === 'both') return 'overloaded';
  if (ticket.overloadType === 'axle') return 'warning';
  return 'other';
}

/** LEGAL / WARNING / OVERLOAD code used by the ticket views and their status icons. */
export function ticketComplianceCode(
  ticket: OverloadTicketLike & { isCompliant?: boolean }
): 'LEGAL' | 'WARNING' | 'OVERLOAD' {
  const status = ticketDisplayStatus(ticket);
  if (status === 'overloaded') return 'OVERLOAD';
  if (status === 'warning') return 'WARNING';
  if (status === 'compliant') return 'LEGAL';
  return ticket.isCompliant ? 'LEGAL' : 'WARNING';
}

/** Label for an overload type badge, or null when there is no overload. */
export function overloadTypeLabel(type?: OverloadType | null): string | null {
  switch (type) {
    case 'gross':
      return 'Gross';
    case 'axle':
      return 'Axle';
    case 'both':
      return 'Gross + axle';
    default:
      return null;
  }
}

export function overloadTypeBadgeClass(type?: OverloadType | null): string {
  switch (type) {
    case 'gross':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'axle':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'both':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    default:
      return 'bg-gray-50 text-gray-600 border-gray-200';
  }
}

/**
 * Whether individual axles may be painted red. Only when the server says an axle group is over
 * (axle or both). For none or gross the axles stay neutral, since a per-axle overload inside group
 * tolerance is not an offence.
 */
export function mayFlagAxles(type?: OverloadType | null): boolean {
  return type === 'axle' || type === 'both';
}
