'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { SettlementMethod, SettlementStatus } from '@/lib/api/settlements';

const STATUS_STYLE: Record<SettlementStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  party_signed: { label: 'Awaiting officer', className: 'bg-amber-100 text-amber-800' },
  confirmed: { label: 'Confirmed', className: 'bg-emerald-100 text-emerald-800' },
  void: { label: 'Void', className: 'bg-red-100 text-red-700' },
};

export function SettlementStatusBadge({
  status,
  method,
  compact,
}: {
  status: SettlementStatus;
  method?: SettlementMethod;
  compact?: boolean;
}) {
  const style = STATUS_STYLE[status] ?? { label: status, className: 'bg-gray-100 text-gray-700' };
  return (
    <Badge className={cn(style.className, compact && 'px-1.5 py-0 text-[10px]')}>
      {style.label}
      {!compact && method === 'scanned' && status === 'confirmed' && ' (paper)'}
    </Badge>
  );
}
