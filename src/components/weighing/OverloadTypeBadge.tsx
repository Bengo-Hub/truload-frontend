'use client';

import type { OverloadType } from '@/lib/api/dashboard';
import { overloadTypeBadgeClass, overloadTypeLabel } from '@/lib/weighing/overloadType';
import { cn } from '@/lib/utils';

/** Small badge naming the kind of overload: Gross, Axle or Gross + axle. Renders nothing for none. */
export function OverloadTypeBadge({ type, className }: { type?: OverloadType | null; className?: string }) {
  const label = overloadTypeLabel(type);
  if (!label) return null;
  return (
    <span
      className={cn(
        'inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold',
        overloadTypeBadgeClass(type),
        className
      )}
      title={type === 'axle' ? 'Axle group over its limit while the GVW is within tolerance' : undefined}
    >
      {label}
    </span>
  );
}
