/**
 * What a compliance rate measures. Mirrors the backend's Common/ComplianceBasis, which computes
 * every rate; the statistics endpoint returns all of them in `complianceRates`.
 */
export type ComplianceBasis = 'gvw' | 'axle' | 'combined' | 'strict';

export const COMPLIANCE_BASES: { value: ComplianceBasis; label: string; hint: string }[] = [
  { value: 'gvw', label: 'GVW', hint: 'Gross weight within the limit; axle warnings count as compliant' },
  { value: 'combined', label: 'GVW and axle', hint: 'Neither a gross nor an axle group overload' },
  { value: 'axle', label: 'Axle', hint: 'No axle group overloaded beyond the allowance' },
  { value: 'strict', label: 'Legal only', hint: 'Only weighings marked Legal; every warning counts against the rate' },
];

/** Default basis for the tenant: GVW for Traffic Act (gross mode), GVW and axle for EAC (split mode). */
export function defaultComplianceBasis(reportingMode?: string): ComplianceBasis {
  return reportingMode === 'split' ? 'combined' : 'gvw';
}

export function complianceBasisLabel(basis?: string): string {
  return COMPLIANCE_BASES.find((b) => b.value === basis)?.label ?? 'GVW';
}
