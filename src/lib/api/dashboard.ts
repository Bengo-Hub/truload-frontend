import { apiClient } from '@/lib/api/client';

// ============================================================================
// Types
// ============================================================================

export interface DashboardFilterParams {
  dateFrom?: string;
  dateTo?: string;
  stationId?: string;
  weighingType?: string;
  controlStatus?: string;
}

// Statistics Types
export interface CaseStatistics {
  totalCases: number;
  openCases: number;
  escalatedCases: number;
  closedCases: number;
}

export interface HearingStatistics {
  total: number;
  scheduled: number;
  completed: number;
  adjourned: number;
  pendingVerdict: number;
  convictionRate: number;
}

export interface ProsecutionStatistics {
  totalCases: number;
  pendingCases: number;
  invoicedCases: number;
  paidCases: number;
  courtCases: number;
  totalFeesKes: number;
  totalFeesUsd: number;
  collectedFeesKes: number;
  collectedFeesUsd: number;
}

export interface InvoiceStatistics {
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  overdueInvoices: number;
  totalAmountDue: number;
  totalAmountPaid: number;
  totalBalance: number;
  // Per-currency breakdown
  totalAmountDueKes: number;
  totalAmountDueUsd: number;
  totalAmountPaidKes: number;
  totalAmountPaidUsd: number;
  totalBalanceKes: number;
  totalBalanceUsd: number;
}

export interface ReceiptStatistics {
  total: number;
  todayCount: number;
  todayAmount: number;
  totalCollected: number;
  byPaymentMethod: Array<{
    method: string;
    count: number;
    amount: number;
  }>;
  // Per-currency breakdown
  todayAmountKes: number;
  todayAmountUsd: number;
  totalCollectedKes: number;
  totalCollectedUsd: number;
}

export interface YardStatistics {
  totalPending: number;
  releasedToday: number;
  totalEntriesToday: number;
  escalated: number;
  avgProcessingHours: number;
}

export interface VehicleTagStatistics {
  total: number;
  totalOpen: number;
  closedToday: number;
  createdToday: number;
  byCategory: Record<string, number>;
}

export interface WeighingStatistics {
  totalWeighings: number;
  legalCount: number;
  overloadedCount: number;
  warningCount: number;
  complianceRate: number;
  totalFeesKes: number;
  totalFeesUsd: number;
  avgOverloadKg: number;
  totalNetWeightKg: number;
  uniqueTransporters: number;
  /**
   * Computed commercial tariff-engine revenue for the selected range — NOT the same as
   * totalFeesKes above (that's summed from the enforcement axle/overload fee field, which
   * CommercialWeighingService never writes to, so it's always zero for a commercial-only
   * tenant). Sourced from CommercialTariffRule-resolved Invoice/CommercialTariffAccrual rows —
   * see WeighingController.GetStatistics.
   */
  tariffRevenueKes: number;
  /** Count of weighings whose ControlStatus is "ToleranceExceeded" in the selected range. */
  toleranceExceededCount: number;
  /** Weighings over the GVW limit (same as overloadedCount). */
  grossOverloadCount?: number;
  /** Weighings with any axle group over its limit, whatever the GVW. */
  axleOverloadCount?: number;
  /** Axle group over while the GVW stays within tolerance. */
  axleOnlyOverloadCount?: number;
  /** Both GVW and at least one axle group over. */
  bothOverloadCount?: number;
  avgAxleOverloadKg?: number;
  /** gross: Traffic Act style (KURA), axle overloads shown as a side figure. split: gross, axle only and both shown apart (KeNHA). */
  overloadReportingMode?: OverloadReportingMode;
  /** What complianceRate measures (lib/weighing/complianceBasis); defaults to the tenant's mode. */
  complianceBasis?: import('@/lib/weighing/complianceBasis').ComplianceBasis;
  compliantCount?: number;
  /** Every basis side by side: gvw, axle, combined, strict. */
  complianceRates?: Partial<Record<import('@/lib/weighing/complianceBasis').ComplianceBasis, number>>;
}

export type OverloadReportingMode = 'gross' | 'split';

/** Overload kind of one weighing. */
export type OverloadType = 'none' | 'gross' | 'axle' | 'both';

/** Overload filter accepted by ticket search and reports. */
export type OverloadTypeFilter = 'any' | 'gross' | 'gross_only' | 'axle' | 'axle_only' | 'both';

export const OVERLOAD_TYPE_FILTER_OPTIONS: { value: OverloadTypeFilter; label: string }[] = [
  { value: 'any', label: 'Any overload' },
  { value: 'gross', label: 'Gross (GVW) overload' },
  { value: 'gross_only', label: 'Gross only' },
  { value: 'axle', label: 'Axle overload' },
  { value: 'axle_only', label: 'Axle only (GVW within limit)' },
  { value: 'both', label: 'Gross and axle' },
];

// Chart Data Types
export interface TimeSeriesDataPoint {
  name: string;
  [key: string]: string | number;
}

export interface ComplianceTrendData {
  name: string;
  compliant: number;
  overloaded: number;
  warning: number;
  /** GVW over the limit (with or without an axle overload). */
  grossOverload?: number;
  /** An axle group over while the GVW is within tolerance. */
  axleOnly?: number;
  /** GVW and an axle group both over. */
  both?: number;
}

export interface RevenueByStationData {
  stationId: string;
  stationName: string;
  revenueKes: number;
  revenueUsd: number;
  count: number;
  percentage: number;
}

export interface MonthlyRevenueData {
  name: string;
  revenueKes: number;
  revenueUsd: number;
  transactionCount: number;
}

export interface OverloadDistributionData {
  name: string;
  count: number;
  percentage: number;
}

export interface CaseDispositionData {
  name: string;
  value: number;
}

export interface PaymentMethodData {
  name: string;
  value: number;
  amount: number;
}

export interface DriverDemeritData {
  name: string;
  points: number;
  violations: number;
}

export interface StationPerformanceData {
  stationId: string;
  stationName: string;
  totalWeighings: number;
  overloadedCount: number;
  complianceRate: number;
  revenueKes: number;
  revenueUsd: number;
  avgProcessingTime: number;
}

export interface UserStatistics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
}

export interface UsersByStationData {
  name: string;
  count: number;
}

export interface TagTrendData {
  name: string;
  created: number;
  closed: number;
}

export interface TagsByCategoryData {
  name: string;
  value: number;
}

export interface ProsecutionTrendData {
  name: string;
  newCases: number;
  paid: number;
}

export interface ProsecutionByStatusData {
  name: string;
  value: number;
}

// ============================================================================
// Helper to build query params
// ============================================================================

function buildParams(filters?: DashboardFilterParams): Record<string, string> {
  if (!filters) return {};

  const params: Record<string, string> = {};

  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;
  if (filters.stationId && filters.stationId !== 'all') params.stationId = filters.stationId;
  if (filters.weighingType && filters.weighingType !== 'all') params.weighingType = filters.weighingType;
  if (filters.controlStatus && filters.controlStatus !== 'all') params.controlStatus = filters.controlStatus;

  return params;
}

// ============================================================================
// Core Statistics API Functions
// ============================================================================

export async function getCaseStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CaseStatistics>('/case/cases/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getHearingStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<HearingStatistics>('/hearings/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getProsecutionStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ProsecutionStatistics>('/prosecutions/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getInvoiceStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<InvoiceStatistics>('/invoices/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getReceiptStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ReceiptStatistics>('/receipts/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getYardStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<YardStatistics>('/yard-entries/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getVehicleTagStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<VehicleTagStatistics>('/vehicle-tags/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

export async function getWeighingStatistics(filters?: DashboardFilterParams) {
  const response = await apiClient.get<WeighingStatistics>('/weighing-transactions/statistics', {
    params: buildParams(filters),
  });
  return response.data;
}

// ============================================================================
// Chart Data API Functions
// ============================================================================

/**
 * Get compliance trend over time (daily/weekly/monthly)
 */
export async function getComplianceTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ComplianceTrendData[]>(
    '/weighing-transactions/compliance-trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get overload distribution by severity bands
 */
export async function getOverloadDistribution(filters?: DashboardFilterParams) {
  const response = await apiClient.get<OverloadDistributionData[]>(
    '/weighing-transactions/overload-distribution',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get revenue by station
 */
export async function getRevenueByStation(filters?: DashboardFilterParams) {
  const response = await apiClient.get<RevenueByStationData[]>(
    '/receipts/revenue-by-station',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get monthly revenue trend
 */
export async function getMonthlyRevenue(filters?: DashboardFilterParams) {
  const response = await apiClient.get<MonthlyRevenueData[]>(
    '/receipts/monthly-revenue',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get case disposition breakdown
 */
export async function getCaseDisposition(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CaseDispositionData[]>(
    '/case/cases/disposition-breakdown',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get case trend over time
 */
export async function getCaseTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TimeSeriesDataPoint[]>(
    '/case/cases/trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get payment methods breakdown
 */
export async function getPaymentMethods(filters?: DashboardFilterParams) {
  const response = await apiClient.get<PaymentMethodData[]>(
    '/receipts/payment-methods',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get top repeat offenders by demerit points
 */
export async function getTopOffenders(filters?: DashboardFilterParams) {
  const response = await apiClient.get<DriverDemeritData[]>(
    '/drivers/top-offenders',
    { params: { ...buildParams(filters), limit: '10' } }
  );
  return response.data;
}

/**
 * Get station performance comparison
 */
export async function getStationPerformance(filters?: DashboardFilterParams) {
  const response = await apiClient.get<StationPerformanceData[]>(
    '/stations/performance',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get yard processing time trends
 */
export async function getYardProcessingTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TimeSeriesDataPoint[]>(
    '/yard-entries/processing-trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get hearing outcome breakdown
 */
export async function getHearingOutcomes(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CaseDispositionData[]>(
    '/hearings/outcomes',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get axle type violation distribution (Steering, SingleDrive, Tandem, Tridem).
 * Uses axle-type-violations endpoint; respects dateFrom, dateTo, stationId.
 */
export async function getAxleViolations(filters?: DashboardFilterParams) {
  const response = await apiClient.get<OverloadDistributionData[]>(
    '/weighing-transactions/axle-type-violations',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get vehicle type distribution
 */
export async function getVehicleTypeDistribution(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CaseDispositionData[]>(
    '/weighing-transactions/vehicle-distribution',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get daily weighing volume
 */
export async function getDailyWeighingVolume(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TimeSeriesDataPoint[]>(
    '/weighing-transactions/daily-volume',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get invoice aging breakdown
 */
export async function getInvoiceAging(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CaseDispositionData[]>(
    '/invoices/aging',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get user statistics (active users count)
 */
export async function getUserStatistics(): Promise<UserStatistics> {
  const [totalResponse, inactiveResponse] = await Promise.all([
    apiClient.get<{ totalCount: number }>('/user-management/users', { params: { pageSize: 1 } }),
    apiClient.get<{ totalCount: number }>('/user-management/users', { params: { pageSize: 1, isActive: false } }),
  ]);
  const totalUsers = totalResponse.data.totalCount;
  const inactiveUsers = inactiveResponse.data.totalCount;
  return {
    totalUsers,
    activeUsers: totalUsers - inactiveUsers,
    inactiveUsers,
  };
}

/**
 * Get users grouped by station
 */
export async function getUsersByStation(): Promise<UsersByStationData[]> {
  const response = await apiClient.get<UsersByStationData[]>(
    '/user-management/users/by-station'
  );
  return response.data;
}

/**
 * Get tag trend over time
 */
export async function getTagTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TagTrendData[]>(
    '/vehicle-tags/trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get tags by category for pie chart
 */
export async function getTagsByCategory(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TagsByCategoryData[]>(
    '/vehicle-tags/by-category',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get prosecution trend over time
 */
export async function getProsecutionTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ProsecutionTrendData[]>(
    '/prosecutions/trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get prosecution cases by status
 */
export async function getProsecutionByStatus(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ProsecutionByStatusData[]>(
    '/prosecutions/by-status',
    { params: buildParams(filters) }
  );
  return response.data;
}

// ============================================================================
// Commercial Dashboard API Functions
// ============================================================================

export interface CommercialThroughputData {
  name: string;
  vehiclesPerHour: number;
  totalVehicles: number;
}

export interface TopTransporterData {
  name: string;
  trips: number;
  totalNetWeightKg: number;
}

export interface CargoVolumeData {
  name: string;
  volumeKg: number;
  trips: number;
}

/**
 * Get throughput (vehicles/hour) for commercial weighbridges
 */
export async function getCommercialThroughput(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CommercialThroughputData[]>(
    '/weighing-transactions/throughput',
    { params: buildParams(filters) }
  );
  return response.data;
}

/**
 * Get top transporters by trip count
 */
export async function getTopTransporters(filters?: DashboardFilterParams) {
  const response = await apiClient.get<TopTransporterData[]>(
    '/weighing-transactions/top-transporters',
    { params: { ...buildParams(filters), limit: '10' } }
  );
  return response.data;
}

/**
 * Get cargo volume breakdown by cargo type
 */
export async function getCargoVolumeByType(filters?: DashboardFilterParams) {
  const response = await apiClient.get<CargoVolumeData[]>(
    '/weighing-transactions/cargo-volume',
    { params: buildParams(filters) }
  );
  return response.data;
}

export type TonnageTrendGranularity = 'Hour' | 'Day' | 'Week' | 'Month';

export interface TonnageTrendData {
  name: string;
  periodStart: string;
  totalNetWeightKg: number;
  transactionCount: number;
}

/**
 * Get tonnage weighed over time, bucketed by hour/day/week/month (EAT-local) - for tenants who
 * bill their own downstream client off periodic tonnage rollups (e.g. quarry/waste-treatment).
 */
export async function getTonnageTrend(
  filters?: DashboardFilterParams,
  granularity: TonnageTrendGranularity = 'Day'
) {
  const response = await apiClient.get<TonnageTrendData[]>(
    '/weighing-transactions/tonnage-trend',
    { params: { ...buildParams(filters), granularity } }
  );
  return response.data;
}

export interface ToleranceTrendData {
  name: string;
  totalWeighings: number;
  toleranceExceededCount: number;
  toleranceExceptionRate: number;
}

/**
 * Get the daily tolerance-exception-rate trend (commercial weighing's declared-vs-measured-weight
 * discrepancy flag) — the commercial counterpart to getComplianceTrend's enforcement breakdown.
 */
export async function getToleranceTrend(filters?: DashboardFilterParams) {
  const response = await apiClient.get<ToleranceTrendData[]>(
    '/weighing-transactions/tolerance-trend',
    { params: buildParams(filters) }
  );
  return response.data;
}

// ============================================================================
// Exported API Object
// ============================================================================

export const dashboardApi = {
  // Core statistics
  getCaseStatistics,
  getHearingStatistics,
  getProsecutionStatistics,
  getInvoiceStatistics,
  getReceiptStatistics,
  getYardStatistics,
  getVehicleTagStatistics,
  getWeighingStatistics,
  getUserStatistics,
  // Chart data
  getComplianceTrend,
  getOverloadDistribution,
  getRevenueByStation,
  getMonthlyRevenue,
  getCaseDisposition,
  getCaseTrend,
  getPaymentMethods,
  getTopOffenders,
  getStationPerformance,
  getYardProcessingTrend,
  getHearingOutcomes,
  getAxleViolations,
  getVehicleTypeDistribution,
  getDailyWeighingVolume,
  getInvoiceAging,
  getUsersByStation,
  getTagTrend,
  getTagsByCategory,
  getProsecutionTrend,
  getProsecutionByStatus,
  // Commercial
  getCommercialThroughput,
  getTopTransporters,
  getCargoVolumeByType,
  getTonnageTrend,
  getToleranceTrend,
};
