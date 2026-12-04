import type { ComplianceTrendData, OverloadReportingMode } from '@/lib/api/dashboard';
import { STATUS_COLORS } from '@/lib/constants/statusColors';

export const AXLE_OVERLOAD_COLOR = '#f97316'; // Tailwind orange-500
export const BOTH_OVERLOAD_COLOR = '#9f1239'; // Tailwind rose-800

export interface TrendSeries {
  dataKey: string;
  name: string;
  color: string;
}

export type SplitTrendPoint = ComplianceTrendData & {
  grossOnly: number;
  grossTotal: number;
  axleOnlyCount: number;
  bothCount: number;
};

/**
 * Builds compliance trend rows and series that keep gross (GVW) and axle overloads apart.
 * gross mode: Legal, Gross overload and Axle overload (GVW within limit).
 * split mode: Legal, Gross only, Axle only and Both.
 * Points from an older server without the split fields fall back to the overloaded count as gross.
 */
export function buildOverloadTrend(
  points: ComplianceTrendData[] | undefined,
  mode: OverloadReportingMode = 'gross',
  options: { includeWarning?: boolean; legalLabel?: string } = {}
): { data: SplitTrendPoint[]; series: TrendSeries[] } {
  const data = (points ?? []).map((p) => {
    const grossTotal = p.grossOverload ?? p.overloaded ?? 0;
    const bothCount = p.both ?? 0;
    return {
      ...p,
      grossTotal,
      grossOnly: Math.max(0, grossTotal - bothCount),
      axleOnlyCount: p.axleOnly ?? 0,
      bothCount,
    };
  });

  const series: TrendSeries[] = [
    { dataKey: 'compliant', name: options.legalLabel ?? 'Legal', color: STATUS_COLORS.compliant },
  ];
  if (mode === 'split') {
    series.push(
      { dataKey: 'grossOnly', name: 'Gross only', color: STATUS_COLORS.overloaded },
      { dataKey: 'axleOnlyCount', name: 'Axle only', color: AXLE_OVERLOAD_COLOR },
      { dataKey: 'bothCount', name: 'Gross + axle', color: BOTH_OVERLOAD_COLOR }
    );
  } else {
    series.push(
      { dataKey: 'grossTotal', name: 'Gross overload', color: STATUS_COLORS.overloaded },
      { dataKey: 'axleOnlyCount', name: 'Axle overload (GVW within limit)', color: AXLE_OVERLOAD_COLOR }
    );
  }
  if (options.includeWarning) {
    series.push({ dataKey: 'warning', name: 'Warning', color: STATUS_COLORS.warning });
  }
  return { data, series };
}
