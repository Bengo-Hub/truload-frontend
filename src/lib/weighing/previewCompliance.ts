/**
 * Live compliance preview for the weighing screens, shown before Take Weight.
 *
 * Runs the same engine as offline capture (`computeProvisionalCompliance`, which mirrors the
 * server), so the screen shows exactly what the saved ticket will show: the Act's tolerances,
 * the operational allowance on axle groups, and the server's overall rule (gross over is
 * Overload; an axle group over while gross is inside tolerance is an axle overload warning).
 * Before this, each screen kept its own copy of the rules and could show Overload for a vehicle
 * whose ticket then came out within tolerance.
 */
import type { ToleranceSettingDto } from '@/lib/api/acts';
import {
  computeProvisionalCompliance,
  type OverloadType,
  type ToleranceSettingRef,
} from '@/lib/offline/compliance';
import type { AxleGroupResult, ComplianceStatus } from '@/types/weighing';

export interface PreviewAxleReference {
  axlePosition: number;
  axleGrouping?: string | null;
  axleLegalWeightKg: number;
}

export interface PreviewComplianceInput {
  references: PreviewAxleReference[];
  /** Measured weight per axle position; a missing position counts as 0 (not yet captured). */
  measuredByPosition: Map<number, number>;
  gvwPermissibleKg: number;
  /** AxleConfiguration GVW tolerance override; used only when 1000 kg or more, as on the server. */
  gvwConfigToleranceKg?: number | null;
  legalFramework: string;
  toleranceSettings: ToleranceSettingDto[];
}

export interface PreviewComplianceResult {
  groupResults: AxleGroupResult[];
  gvwMeasuredKg: number;
  gvwToleranceKg: number;
  gvwToleranceDisplay: string;
  gvwEffectiveLimitKg: number;
  gvwOverloadKg: number;
  overallStatus: ComplianceStatus;
  overloadType: OverloadType;
  operationalToleranceKg: number;
}

function axleTypeLabel(count: number, groupLabel: string): string {
  if (count === 1) return groupLabel === 'A' ? 'Steering' : 'Single';
  if (count === 2) return 'Tandem';
  if (count === 3) return 'Tridem';
  if (count === 4) return 'Quad';
  return 'Group';
}

export function computePreviewCompliance(input: PreviewComplianceInput): PreviewComplianceResult {
  const refs = [...input.references].sort((a, b) => a.axlePosition - b.axlePosition);

  // The server only caches active settings; the settings endpoint may also return inactive rows.
  const settings: ToleranceSettingRef[] = input.toleranceSettings
    .filter((t) => t.isActive)
    .map((t) => ({
      code: t.code,
      legalFramework: t.legalFramework,
      tolerancePercentage: t.tolerancePercentage,
      toleranceKg: t.toleranceKg,
      appliesTo: t.appliesTo,
    }));

  const result = computeProvisionalCompliance({
    axles: refs.map((r) => ({
      axleNumber: r.axlePosition,
      measuredWeightKg: input.measuredByPosition.get(r.axlePosition) ?? 0,
      permissibleWeightKg: r.axleLegalWeightKg,
      axleGrouping: r.axleGrouping || 'A',
    })),
    gvwPermissibleKg: input.gvwPermissibleKg,
    gvwConfigToleranceKg: input.gvwConfigToleranceKg ?? null,
    legalFramework: input.legalFramework,
    toleranceSettings: settings,
  });

  const groupResults: AxleGroupResult[] = result.groupResults.map((g) => {
    const groupRefs = refs.filter((r) => (r.axleGrouping || 'A') === g.groupLabel);
    return {
      groupLabel: g.groupLabel,
      axleType: axleTypeLabel(g.axleCount, g.groupLabel),
      axleCount: g.axleCount,
      permissibleKg: g.groupPermissibleKg,
      toleranceKg: g.toleranceKg,
      effectiveLimitKg: g.effectiveLimitKg,
      measuredKg: g.groupWeightKg,
      overloadKg: g.overloadKg,
      pavementDamageFactor:
        g.groupPermissibleKg > 0 ? Math.round(Math.pow(g.groupWeightKg / g.groupPermissibleKg, 4) * 100) / 100 : 0,
      operationalToleranceKg: result.operationalToleranceKg,
      status: g.status,
      axles: groupRefs.map((r) => ({
        axleNumber: r.axlePosition,
        measuredKg: input.measuredByPosition.get(r.axlePosition) ?? 0,
        permissibleKg: r.axleLegalWeightKg,
      })),
    };
  });

  return {
    groupResults,
    gvwMeasuredKg: result.gvwMeasuredKg,
    gvwToleranceKg: result.gvwToleranceKg,
    gvwToleranceDisplay: result.gvwToleranceDisplay,
    gvwEffectiveLimitKg: result.gvwEffectiveLimitKg,
    gvwOverloadKg: result.gvwOverloadKg,
    overallStatus: result.overallStatus,
    overloadType: result.overloadType,
    operationalToleranceKg: result.operationalToleranceKg,
  };
}
