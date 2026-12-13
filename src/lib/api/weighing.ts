import { apiClient } from '@/lib/api/client';
import { AxleWeightReferenceDto } from '@/types/weighing';
import type { PortalStatement } from '@/types/portal';
import type { OverloadType, OverloadTypeFilter } from '@/lib/api/dashboard';

// ============================================================================
// Types
// ============================================================================

export interface Vehicle {
  id: string;
  regNo: string;
  vehicleType?: string;
  axleConfigurationId?: string;
  transporterId?: string;
  makeModel?: string;
  make?: string;
  model?: string;
  chassisNo?: string;
  tareWeight?: number;
  isActive?: boolean;
  // Commercial tare management fields
  lastTareWeightKg?: number;
  defaultTareWeightKg?: number;
  lastTareWeighedAt?: string;
  tareExpiryDays?: number;
  /** Manufacturer/registered rated capacity in kg; used to compute payload efficiency in the Vehicle Utilization report. */
  ratedCapacityKg?: number;
}

export interface Driver {
  id: string;
  ntsaId?: string;
  idNumber: string;
  drivingLicenseNo: string;
  fullNames: string;
  surname: string;
  gender?: string;
  nationality?: string;
  dateOfBirth?: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
  licenseClass?: string;
  licenseIssueDate?: string;
  licenseExpiryDate?: string;
  licenseStatus?: string;
  isProfessionalDriver?: boolean;
  currentDemeritPoints?: number;
  transporterId?: string;
  isActive?: boolean;
}

export interface Transporter {
  id: string;
  name: string;
  code?: string;
  address?: string;
  contactPerson?: string;
  phoneNumber?: string;
  email?: string;
  isActive?: boolean;
  creditLimitKes?: number;
  onAccountBilling?: boolean;
}

export interface WeighingAxle {
  id?: string;
  axleNumber: number;
  measuredWeightKg: number;
  permissibleWeightKg?: number;
  overloadKg?: number;
  axleConfigurationId?: string;
  axleWeightReferenceId?: string;
  capturedAt?: string;
}

export interface WeighingTransaction {
  id: string;
  ticketNumber: string;
  vehicleId: string;
  vehicleRegNumber: string;
  driverId?: string;
  transporterId?: string;
  stationId: string;
  weighedByUserId: string;
  weighingType?: string;
  actId?: string;
  bound?: string;
  gvwMeasuredKg: number;
  gvwPermissibleKg: number;
  overloadKg: number;
  excessKg?: number;
  controlStatus: string;
  /** Which limit was broken: GVW (gross), an axle group (axle), both, or none. Null on older tickets. */
  overloadType?: OverloadType | null;
  /** Largest axle group overload beyond tolerance, in kg. */
  axleOverloadKg?: number;
  axleGroupsOverloadedCount?: number;
  totalFeeUsd: number;
  totalFeeKes?: number;
  chargingCurrency?: string;
  weighedAt: string;
  isSync: boolean;
  isCompliant: boolean;
  isSentToYard: boolean;
  violationReason?: string;
  captureStatus?: string;
  captureSource?: string;
  reweighCycleNo: number;
  originalWeighingId?: string;
  hasPermit: boolean;
  originId?: string;
  destinationId?: string;
  cargoId?: string;
  toleranceApplied?: boolean;
  reweighLimit?: number;
  weighingAxles: WeighingAxle[];

  // Vehicle details
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleType?: string;
  axleConfiguration?: string;
  isMultiDeck?: boolean;
  deckType?: string;

  // People
  driverName?: string;
  transporterName?: string;

  // Station
  stationName?: string;
  stationCode?: string;
  weighedByUserName?: string;

  // Deck weights
  deckAWeightKg?: number;
  deckBWeightKg?: number;
  deckCWeightKg?: number;
  deckDWeightKg?: number;

  // ANPR
  anprRegistration?: string;
  anprCheckCount?: number;
  anprMatch?: boolean;

  // Location coordinates
  locationLat?: number;
  locationLng?: number;

  // Route & Cargo (IDs for form prefill)
  roadId?: string;
  subcountyId?: string;
  sourceLocation?: string;
  destinationLocation?: string;
  cargoType?: string;
  cargoDescription?: string;

  // Timing
  timeTakenSeconds?: number;

  // Permit
  permitNumber?: string;

  // Commercial weighing fields
  weighingMode?: string;
  tareWeightKg?: number;
  grossWeightKg?: number;
  netWeightKg?: number;
  firstWeightKg?: number;
  firstWeightType?: string;
  firstWeightAt?: string;
  secondWeightKg?: number;
  secondWeightType?: string;
  secondWeightAt?: string;
  tareSource?: string;
  consignmentNumber?: string;
  orderReference?: string;
  expectedNetWeightKg?: number;
  weightDiscrepancyKg?: number;
  sealNumbers?: string;
  trailerRegNo?: string;
  remarks?: string;
  qualityDeductionKg?: number;
  adjustedNetWeightKg?: number;
  toleranceExceeded?: boolean;
  toleranceDisplay?: string;
  toleranceExceptionApproved?: boolean;

  // Scale test
  scaleTestId?: string;
  scaleTestResult?: string;
  scaleTestCarriedAt?: string;

  // Images
  vehicleThumbnailUrl?: string;
  vehicleImageUrls?: string[];
}

/** Backend group-level compliance result (from AxleGroupAggregationService) */
export interface BackendGroupResult {
  groupLabel: string;
  axleType: string;
  axleCount: number;
  groupWeightKg: number;
  groupPermissibleKg: number;
  toleranceKg: number;
  effectiveLimitKg: number;
  overloadKg: number;
  pavementDamageFactor: number;
  status: string;
  operationalToleranceKg: number;
  feeUsd: number;
  feeKes: number;
  demeritPoints: number;
  axles: {
    axleNumber: number;
    measuredWeightKg: number;
    permissibleWeightKg: number;
    overloadKg: number;
    tyreType?: string;
    spacingMeters?: number;
  }[];
}

export interface WeighingResult {
  weighingId: string;
  ticketNumber: string;
  vehicleRegNumber: string;
  gvwMeasuredKg: number;
  gvwPermissibleKg: number;
  gvwOverloadKg: number;
  /** GVW tolerance applied in kg (from DB tolerance settings) */
  gvwToleranceKg?: number;
  /** GVW effective limit including tolerance */
  gvwEffectiveLimitKg?: number;
  /** Display string for GVW tolerance (e.g. "5%", "2,000 kg", "0% (strict)") */
  gvwToleranceDisplay?: string;
  isCompliant: boolean;
  controlStatus: string;
  overloadType?: OverloadType | null;
  axleOverloadKg?: number;
  axleGroupsOverloadedCount?: number;
  /** Overall compliance status: LEGAL, WARNING, or OVERLOAD */
  overallStatus?: string;
  violationReason?: string;
  totalFeeUsd: number;
  totalFeeKes?: number;
  chargingCurrency?: string;
  hasPermit: boolean;
  reweighCycleNo: number;
  weighedAt: string;
  /** Whether vehicle has been sent to yard (auto-created on overload or manual). */
  isSentToYard?: boolean;
  operationalToleranceKg?: number;
  /** Display string for axle tolerance (e.g. "0% (strict)", "5%") */
  axleToleranceDisplay?: string;
  /** Group-level compliance results from backend with DB-driven tolerance */
  groupResults?: BackendGroupResult[];
  axleCompliance: {
    axleNumber: number;
    measuredWeightKg: number;
    permissibleWeightKg: number;
    overloadKg: number;
    isCompliant: boolean;
  }[];
}

export interface SearchWeighingParams {
  stationId?: string;
  vehicleRegNo?: string;
  fromDate?: string;
  toDate?: string;
  fromTime?: string;
  toTime?: string;
  controlStatus?: string;
  isCompliant?: boolean;
  operatorId?: string;
  weighingType?: string;
  stationCode?: string;
  axleConfiguration?: string;
  transporterId?: string;
  state?: string;
  searchTicketNo?: string;
  searchVehicleReg?: string;
  cargoType?: string;
  sourceLocation?: string;
  destinationLocation?: string;
  hasPermit?: boolean;
  isSentToYard?: boolean;
  minOverloadKg?: number;
  maxOverloadKg?: number;
  overloadType?: OverloadTypeFilter;
  viewMode?: 'list' | 'images' | 'line';
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PagedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateWeighingRequest {
  ticketNumber?: string;
  stationId: string;
  vehicleId?: string;
  vehicleRegNo?: string;  // Backend will lookup/create vehicle by reg number
  driverId?: string;
  transporterId?: string;
  weighingType?: string;
  bound?: string;
  originId?: string;
  destinationId?: string;
  cargoId?: string;
  /** Applicable Act (Traffic Act, EAC). When null, backend uses default act. */
  actId?: string;
  roadId?: string;
  subcountyId?: string;
  locationTown?: string;
  locationSubcounty?: string;
  locationCounty?: string;
  locationLat?: number;
  locationLng?: number;
  /**
   * Client-generated stable UUID for offline/idempotent create. Sent so a replayed or
   * double-submitted weighing returns the existing transaction instead of duplicating it
   * (backend get-or-create on ClientLocalId).
   */
  clientLocalId?: string;
}

export interface UpdateWeighingRequest {
  vehicleRegNumber?: string;
  driverId?: string;
  transporterId?: string;
  originId?: string;
  destinationId?: string;
  cargoId?: string;
  /** Applicable Act (Traffic Act, EAC). When null, backend uses default act. */
  actId?: string;
  roadId?: string;
  subcountyId?: string;
  locationTown?: string;
  locationSubcounty?: string;
  locationCounty?: string;
  locationLat?: number;
  locationLng?: number;
  reliefVehicleReg?: string;
  comment?: string;
}

export interface CaptureWeightsRequest {
  axles: {
    axleNumber: number;
    measuredWeightKg: number;
    axleConfigurationId?: string;
  }[];
}

export interface InitiateReweighRequest {
  originalWeighingId: string;
  reweighTicketNumber?: string;
}

// ============================================================================
// Vehicle API
// ============================================================================

export async function getVehicleById(id: string): Promise<Vehicle> {
  const { data } = await apiClient.get<Vehicle>(`/Vehicle/${id}`);
  return data;
}

export async function getVehicleByRegNo(regNo: string): Promise<Vehicle | null> {
  try {
    const { data } = await apiClient.get<Vehicle>(`/Vehicle/reg/${encodeURIComponent(regNo)}`);
    return data;
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 404) return null;
    }
    throw error;
  }
}

export async function searchVehicles(query: string): Promise<Vehicle[]> {
  const { data } = await apiClient.get<Vehicle[]>('/Vehicle/search', {
    params: { query },
  });
  return data;
}

export async function createVehicle(vehicle: Partial<Vehicle>): Promise<Vehicle> {
  const { data } = await apiClient.post<Vehicle>('/Vehicle', vehicle);
  return data;
}

export async function updateVehicle(id: string, vehicle: Partial<Vehicle>): Promise<void> {
  await apiClient.put(`/Vehicle/${id}`, { ...vehicle, id });
}

export async function deleteVehicle(id: string): Promise<void> {
  await apiClient.delete(`/vehicles/${id}`);
}

// ============================================================================
// Driver API
// ============================================================================

export async function getDriverById(id: string): Promise<Driver> {
  const { data } = await apiClient.get<Driver>(`/drivers/${id}`);
  return data;
}

export async function searchDrivers(query: string): Promise<Driver[]> {
  const { data } = await apiClient.get<Driver[]>('/drivers/search', {
    params: { query },
  });
  return data;
}

/** Look up a driver by National ID number. Returns null when none exists (404). */
export async function getDriverByIdNumber(idNumber: string): Promise<Driver | null> {
  try {
    const { data } = await apiClient.get<Driver>(`/drivers/id_number/${encodeURIComponent(idNumber)}`);
    return data;
  } catch (e: unknown) {
    if ((e as { response?: { status?: number } })?.response?.status === 404) return null;
    throw e;
  }
}

/** Look up a driver by driving-license number. Returns null when none exists (404). */
export async function getDriverByLicense(licenseNo: string): Promise<Driver | null> {
  try {
    const { data } = await apiClient.get<Driver>(`/drivers/license/${encodeURIComponent(licenseNo)}`);
    return data;
  } catch (e: unknown) {
    if ((e as { response?: { status?: number } })?.response?.status === 404) return null;
    throw e;
  }
}

export interface DriverDeduplicateResult {
  groupsMerged: number;
  driversRemoved: number;
  referencesRepointed: number;
}

/** Merge duplicate (same-name) driver records, repointing references. Superuser/admin tool. */
export async function deduplicateDrivers(): Promise<DriverDeduplicateResult> {
  const { data } = await apiClient.post<DriverDeduplicateResult>('/drivers/deduplicate');
  return data;
}

export async function createDriver(driver: Partial<Driver>): Promise<Driver> {
  const { data } = await apiClient.post<Driver>('/drivers', driver);
  return data;
}

export async function updateDriver(id: string, driver: Partial<Driver>): Promise<void> {
  await apiClient.put(`/drivers/${id}`, { ...driver, id });
}

export async function deleteDriver(id: string): Promise<void> {
  await apiClient.delete(`/drivers/${id}`);
}

// ============================================================================
// Transporter API
// ============================================================================

export async function getTransporterById(id: string): Promise<Transporter> {
  const { data } = await apiClient.get<Transporter>(`/transporters/${id}`);
  return data;
}

export async function searchTransporters(query: string): Promise<Transporter[]> {
  const { data } = await apiClient.get<Transporter[]>('/transporters/search', {
    params: { query },
  });
  return data;
}

export async function createTransporter(transporter: Partial<Transporter>): Promise<Transporter> {
  const { data } = await apiClient.post<Transporter>('/transporters', transporter);
  return data;
}

export async function fetchTransporters(): Promise<Transporter[]> {
  const { data } = await apiClient.get<Transporter[]>('/transporters');
  return data;
}

export async function updateTransporter(id: string, transporter: Partial<Transporter>): Promise<Transporter> {
  const { data } = await apiClient.put<Transporter>(`/transporters/${id}`, { ...transporter, id });
  return data;
}

export async function deleteTransporter(id: string): Promise<void> {
  await apiClient.delete(`/transporters/${id}`);
}

/**
 * Invite a transporter to the self-service portal using their on-file email address.
 */
export async function inviteTransporterToPortal(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.post<{ message: string }>(`/transporters/${id}/invite-portal`);
  return data;
}

/**
 * Commercial-ops view of a transporter's AR statement (live from treasury-api) — same
 * PortalStatementDto shape as the transporter's own self-service statement, but resolved from
 * OUR org's perspective (what this transporter owes THIS org), gated by billing.statements.view.
 * fromDate/toDate are plain YYYY-MM-DD date-only strings; omit for treasury's "all time" default.
 */
export async function getTransporterStatement(
  id: string,
  fromDate?: string,
  toDate?: string
): Promise<PortalStatement> {
  const { data } = await apiClient.get<PortalStatement>(`/transporters/${id}/statement`, {
    params: { fromDate, toDate },
  });
  return data;
}

// ============================================================================
// Weighing Transaction API
// ============================================================================

export async function searchWeighingTransactions(
  params: SearchWeighingParams
): Promise<PagedResponse<WeighingTransaction>> {
  const { data } = await apiClient.get<PagedResponse<WeighingTransaction>>(
    '/weighing-transactions',
    { params }
  );
  return data;
}

export async function getWeighingTransaction(id: string): Promise<WeighingTransaction> {
  const { data } = await apiClient.get<WeighingTransaction>(`/weighing-transactions/${id}`);
  return data;
}

export async function createWeighingTransaction(
  request: CreateWeighingRequest
): Promise<WeighingTransaction> {
  const { data } = await apiClient.post<WeighingTransaction>(
    '/weighing-transactions',
    request
  );
  return data;
}

export async function updateWeighingTransaction(
  id: string,
  request: UpdateWeighingRequest
): Promise<WeighingTransaction> {
  const { data } = await apiClient.put<WeighingTransaction>(
    `/weighing-transactions/${id}`,
    request
  );
  return data;
}

export async function deleteWeighingTransaction(id: string): Promise<void> {
  await apiClient.delete(`/weighing-transactions/${id}`);
}

export async function captureWeights(
  transactionId: string,
  request: CaptureWeightsRequest
): Promise<WeighingResult> {
  const { data } = await apiClient.post<WeighingResult>(
    `/weighing-transactions/${transactionId}/capture-weights`,
    request
  );
  return data;
}

export async function initiateReweigh(request: InitiateReweighRequest): Promise<WeighingTransaction> {
  const { data } = await apiClient.post<WeighingTransaction>(
    '/weighing-transactions/reweigh',
    request
  );
  return data;
}

// ============================================================================
// Weighing Statistics API
// ============================================================================

export interface WeighingStatistics {
  totalWeighings: number;
  legalCount: number;
  overloadedCount: number;
  warningCount: number;
  complianceRate: number;
  totalFeesKes: number;
  avgOverloadKg: number;
  /** Same split fields as the dashboard WeighingStatistics. overloadedCount stays the gross (GVW) count. */
  grossOverloadCount?: number;
  axleOverloadCount?: number;
  axleOnlyOverloadCount?: number;
  bothOverloadCount?: number;
  avgAxleOverloadKg?: number;
  overloadReportingMode?: 'gross' | 'split';
  /** What complianceRate measures (lib/weighing/complianceBasis). */
  complianceBasis?: import('@/lib/weighing/complianceBasis').ComplianceBasis;
  compliantCount?: number;
  /** Every basis side by side: gvw, axle, combined, strict. */
  complianceRates?: Partial<Record<import('@/lib/weighing/complianceBasis').ComplianceBasis, number>>;
}

export async function getWeighingStatistics(params: {
  dateFrom?: string;
  dateTo?: string;
  stationId?: string;
}): Promise<WeighingStatistics> {
  const { data } = await apiClient.get<WeighingStatistics>(
    '/weighing-transactions/statistics',
    { params }
  );
  return data;
}

// ============================================================================
// Autoweigh API (TruConnect middleware integration)
// ============================================================================

export interface AutoweighCaptureRequest {
  stationId: string;
  bound?: string;
  vehicleRegNumber: string;
  vehicleId?: string;
  axles: { axleNumber: number; measuredWeightKg: number; axleConfigurationId?: string }[];
  weighingMode?: string;
  capturedAt?: string;
  source?: string;
  sourceDeviceId?: string;
  clientLocalId?: string;
  captureSource?: string;
  isFinalCapture?: boolean;
  weighingTransactionId?: string;
}

export interface AutoweighResult {
  weighingId: string;
  ticketNumber: string;
  vehicleRegNumber: string;
  vehicleId?: string;
  vehicleFound: boolean;
  gvwMeasuredKg: number;
  gvwPermissibleKg: number;
  gvwOverloadKg: number;
  isCompliant: boolean;
  controlStatus: string;
  violationReason: string;
  captureStatus: string;
  captureSource: string;
  totalFeeUsd: number;
  hasPermit: boolean;
  axleCompliance: {
    axleNumber: number;
    measuredWeightKg: number;
    permissibleWeightKg: number;
    overloadKg: number;
    isCompliant: boolean;
  }[];
  capturedAt: string;
  processedAt: string;
  source?: string;
}

export async function autoweighCapture(
  request: AutoweighCaptureRequest
): Promise<AutoweighResult> {
  const { data } = await apiClient.post<AutoweighResult>(
    '/weighing-transactions/autoweigh',
    request
  );
  return data;
}

// ============================================================================
// Lookup APIs (Cargo, Origins/Destinations)
// ============================================================================

export interface CargoType {
  id: string;
  name: string;
  code?: string;
  description?: string;
  isActive?: boolean;
  /** Owning organization id. Null/absent = shared across all tenants (legacy default); set = scoped to that org only. */
  organizationId?: string;
  /** Target moisture percentage for this cargo type; actual readings above this trigger a quality deduction. */
  moistureTargetPercent?: number;
  /** Foreign matter limit percentage for this cargo type; actual readings above this trigger a quality deduction. */
  foreignMatterLimitPercent?: number;
}

export interface OriginDestination {
  id: string;
  name: string;
  code?: string;
  country?: string;
  region?: string;
  isActive?: boolean;
  /** Owning organization id. Null/absent = shared across all tenants (legacy default); set = scoped to that org only. */
  organizationId?: string;
}

export async function fetchCargoTypes(): Promise<CargoType[]> {
  const { data } = await apiClient.get<CargoType[]>('/cargo-types');
  return data;
}

export interface CreateCargoTypeRequest {
  code: string;
  name: string;
  category?: 'General' | 'Hazardous' | 'Perishable';
  description?: string;
  isHazardous?: boolean;
  requiresPermit?: boolean;
  /** Target moisture percentage; used with UpdateQualityDeductionRequest.actualMoisturePercent to compute quality deductions. */
  moistureTargetPercent?: number;
  /** Foreign matter limit percentage; used with UpdateQualityDeductionRequest.actualForeignMatterPercent to compute quality deductions. */
  foreignMatterLimitPercent?: number;
  /** Set to the current org's id to scope this entry to that org only; omit/null to keep it shared across all tenants (default). */
  organizationId?: string | null;
}

export async function createCargoType(payload: CreateCargoTypeRequest): Promise<CargoType> {
  const { data } = await apiClient.post<CargoType>('/cargo-types', payload);
  return data;
}

export async function updateCargoType(id: string, payload: CreateCargoTypeRequest): Promise<CargoType> {
  const { data } = await apiClient.put<CargoType>(`/cargo-types/${id}`, payload);
  return data;
}

export async function deleteCargoType(id: string): Promise<void> {
  await apiClient.delete(`/cargo-types/${id}`);
}

export async function fetchOriginsDestinations(): Promise<OriginDestination[]> {
  const { data } = await apiClient.get<OriginDestination[]>('/origins-destinations');
  return data;
}

export interface CreateOriginDestinationRequest {
  name: string;
  code?: string;
  locationType?: 'city' | 'town' | 'port' | 'border' | 'warehouse';
  country?: string;
  /** Set to the current org's id to scope this entry to that org only; omit/null to keep it shared across all tenants (default). */
  organizationId?: string | null;
}

export async function createOriginDestination(payload: CreateOriginDestinationRequest): Promise<OriginDestination> {
  const { data } = await apiClient.post<OriginDestination>('/origins-destinations', payload);
  return data;
}

export async function updateOriginDestination(id: string, payload: CreateOriginDestinationRequest): Promise<OriginDestination> {
  const { data } = await apiClient.put<OriginDestination>(`/origins-destinations/${id}`, payload);
  return data;
}

export async function deleteOriginDestination(id: string): Promise<void> {
  await apiClient.delete(`/origins-destinations/${id}`);
}

// ============================================================================
// Roads API (location / weighing setup)
// ============================================================================

export interface Road {
  id: string;
  code: string;
  name: string;
  roadClass: string;
  districtId?: string;
  totalLengthKm?: number;
  isActive: boolean;
  roadCounties?: { countyId: string }[];
  roadDistricts?: { districtId: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface PagedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface RoadsPagedParams {
  pageNumber?: number;
  pageSize?: number;
  includeInactive?: boolean;
  search?: string;
}

export async function fetchRoadsPaged(params: RoadsPagedParams = {}): Promise<PagedResponse<Road>> {
  const { pageNumber = 1, pageSize = 50, includeInactive = false, search } = params;
  const { data } = await apiClient.get<PagedResponse<Road>>('/roads/paged', {
    params: { pageNumber, pageSize, includeInactive, search: search || undefined },
  });
  return data;
}

/** @deprecated Use fetchRoadsBySubcounty; backend replaced district with subcounty. */
export async function fetchRoadsByDistrict(districtId: string): Promise<Road[]> {
  return fetchRoadsBySubcounty(districtId);
}

export async function fetchRoadsBySubcounty(subcountyId: string): Promise<Road[]> {
  const { data } = await apiClient.get<Road[]>(`/roads/subcounty/${subcountyId}`);
  return data ?? [];
}

export async function fetchRoadsByCounty(countyId: string): Promise<Road[]> {
  const { data } = await apiClient.get<Road[]>(`/roads/county/${countyId}`);
  return data ?? [];
}

export interface CreateRoadRequest {
  code: string;
  name: string;
  roadClass: string;
  districtId?: string;
  totalLengthKm?: number;
  roadCounties?: { countyId: string }[];
  roadDistricts?: { districtId: string }[];
}

export async function createRoad(payload: CreateRoadRequest): Promise<Road> {
  const { data } = await apiClient.post<Road>('/roads', payload);
  return data;
}

export async function updateRoad(id: string, payload: CreateRoadRequest): Promise<Road> {
  const { data } = await apiClient.put<Road>(`/roads/${id}`, payload);
  return data;
}

export async function deleteRoad(id: string): Promise<void> {
  await apiClient.delete(`/roads/${id}`);
}

// ============================================================================
// Vehicle Makes API
// ============================================================================

export interface VehicleMake {
  id: string;
  code: string;
  name: string;
  country?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleMakeRequest {
  code: string;
  name: string;
  country?: string;
  description?: string;
}

export async function fetchVehicleMakes(): Promise<VehicleMake[]> {
  const { data } = await apiClient.get<VehicleMake[]>('/vehicle-makes/active');
  return data;
}

export async function createVehicleMake(payload: CreateVehicleMakeRequest): Promise<VehicleMake> {
  const { data } = await apiClient.post<VehicleMake>('/vehicle-makes', payload);
  return data;
}

export async function updateVehicleMake(id: string, payload: CreateVehicleMakeRequest): Promise<VehicleMake> {
  const { data } = await apiClient.put<VehicleMake>(`/vehicle-makes/${id}`, payload);
  return data;
}

export async function deleteVehicleMake(id: string): Promise<void> {
  await apiClient.delete(`/vehicle-makes/${id}`);
}

// ============================================================================
// Station API
// ============================================================================

export interface Station {
  id: string;
  code: string;
  name: string;
  stationType: string;
  organizationId: string;
  organizationName?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  supportsBidirectional: boolean;
  boundACode?: string;
  boundBCode?: string;
  isActive: boolean;
  isHq?: boolean;
  countyId?: string;
  subcountyId?: string;
  roadId?: string;
  /** Operating hours start, e.g. "06:00". Informational only for now. */
  operatingHoursStart?: string;
  /** Operating hours end, e.g. "22:00". Informational only for now. */
  operatingHoursEnd?: string;
  /** Free-form printer configuration metadata (no print pipeline wired up to this yet). */
  printerConfig?: string;
  /** Ticket template identifier/name used when printing weight tickets at this station. */
  ticketTemplate?: string;
  /**
   * Informational/reporting default only — the backend does not yet use this to change
   * routing behavior between Enforcement and Commercial weighing.
   */
  defaultWeighingMode?: 'Enforcement' | 'Commercial';
  createdAt: string;
  updatedAt: string;
}

export async function fetchStations(): Promise<Station[]> {
  const { data } = await apiClient.get<Station[]>('/Stations');
  return data;
}

/**
 * Fetch the station linked to the current authenticated user.
 * Uses the station_id from the user's JWT claims.
 */
export async function fetchMyStation(): Promise<Station | null> {
  try {
    const { data } = await apiClient.get<Station>('/Stations/my-station');
    return data;
  } catch {
    // Return null if user has no linked station (404)
    console.warn('No station linked to current user');
    return null;
  }
}

/** A station the signed-in user can work at. */
export interface MyStation extends Station {
  /** The user's primary (home) station. */
  isPrimary: boolean;
}

/**
 * Stations the signed-in user can work at. HQ users, Superuser and System Admin get every
 * active station of their organisation; others get their primary station plus assigned ones.
 */
export async function fetchMyStations(): Promise<MyStation[]> {
  const { data } = await apiClient.get<MyStation[]>('/Stations/my-stations');
  return data;
}

export async function getStationById(id: string): Promise<Station> {
  const { data } = await apiClient.get<Station>(`/Stations/${id}`);
  return data;
}

export async function getStationsByType(stationType: string): Promise<Station[]> {
  const { data } = await apiClient.get<Station[]>(`/Stations/type/${stationType}`);
  return data;
}

export async function getStationsByOrganization(organizationId: string): Promise<Station[]> {
  const { data } = await apiClient.get<Station[]>(`/Stations/organization/${organizationId}`);
  return data;
}

// ============================================================================
// Axle Configuration API
// ============================================================================

export interface AxleConfiguration {
  id: string;
  axleCode: string;
  axleName: string;
  description?: string;
  axleNumber: number;
  gvwPermissibleKg: number;
  /** Per-configuration GVW tolerance override in kg; the server applies it when 1000 kg or more. */
  toleranceKg?: number;
  tolerancePercentage?: number;
  isStandard: boolean;
  legalFramework: string;
  visualDiagramUrl?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUserId?: string;
  weightReferenceCount: number;
  weightReferences?: AxleWeightReferenceDto[];
}

export async function fetchAxleConfigurations(params?: {
  hasWeightReferences?: boolean;
}): Promise<AxleConfiguration[]> {
  const { data } = await apiClient.get<AxleConfiguration[]>('/AxleConfiguration', { params });
  return data;
}

export async function getAxleConfigurationById(id: string, includeWeightReferences = true): Promise<AxleConfiguration> {
  const { data } = await apiClient.get<AxleConfiguration>(`/AxleConfiguration/${id}`, {
    params: { includeWeightReferences },
  });
  return data;
}

export async function getAxleConfigurationByCode(code: string): Promise<AxleConfiguration | null> {
  try {
    const { data } = await apiClient.get<AxleConfiguration>(`/AxleConfiguration/by-code/${encodeURIComponent(code)}`);
    return data;
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 404) return null;
    }
    throw error;
  }
}

// ============================================================================
// Compliance API
// ============================================================================

export interface AxleDetailResult {
  axleNumber: number;
  measuredWeightKg: number;
  permissibleWeightKg: number;
  overloadKg: number;
  tyreType?: string;
  spacingMeters?: number;
}

export interface AxleGroupResult {
  groupLabel: string;
  axleType: string;
  axleCount: number;
  groupWeightKg: number;
  groupPermissibleKg: number;
  toleranceKg: number;
  effectiveLimitKg: number;
  overloadKg: number;
  pavementDamageFactor: number;
  status: string;
  feeUsd: number;
  demeritPoints: number;
  axles: AxleDetailResult[];
}

export interface DemeritPointBreakdown {
  violationType: string;
  overloadKg: number;
  points: number;
}

export interface PenaltyInfo {
  description: string;
  suspensionDays?: number;
  requiresCourt: boolean;
  additionalFineUsd: number;
  additionalFineKes: number;
}

export interface DemeritPointsResult {
  totalPoints: number;
  breakdown: DemeritPointBreakdown[];
  applicablePenalty?: PenaltyInfo;
  requiresCourt: boolean;
  suspensionDays?: number;
}

export interface ComplianceResult {
  weighingId: string;
  ticketNumber: string;
  vehicleRegNumber?: string;
  groupResults: AxleGroupResult[];
  gvwMeasuredKg: number;
  gvwPermissibleKg: number;
  gvwOverloadKg: number;
  totalAxleFeeUsd: number;
  gvwFeeUsd: number;
  totalFeeUsd: number;
  demeritPoints: DemeritPointsResult;
  overallStatus: string;
  isCompliant: boolean;
  shouldSendToYard: boolean;
  violationReasons: string[];
}

export async function getComplianceResult(weighingId: string): Promise<ComplianceResult> {
  const { data } = await apiClient.get<ComplianceResult>(
    `/weighing-transactions/${weighingId}/compliance`
  );
  return data;
}

export async function calculateCompliance(weighingId: string): Promise<ComplianceResult> {
  const { data } = await apiClient.post<ComplianceResult>(
    `/weighing-transactions/${weighingId}/calculate-compliance`
  );
  return data;
}

// ============================================================================
// Annual Calibration Record API
// ============================================================================

export interface AnnualCalibrationRecord {
  id: string;
  stationId?: string;
  certificateNo: string;
  issueDate: string;
  expiryDate: string;
  targetWeightKg: number;
  maxDeviationKg: number;
  certificateFileUrl?: string;
  status: 'Active' | 'Expired' | 'Revoked';
  organizationId: string;
  createdAt: string;
}

export async function getActiveAnnualCalibration(): Promise<AnnualCalibrationRecord> {
  const { data } = await apiClient.get<AnnualCalibrationRecord>('/AnnualCalibration/active');
  return data;
}

export async function createAnnualCalibration(payload: Partial<AnnualCalibrationRecord>): Promise<AnnualCalibrationRecord> {
  const { data } = await apiClient.post<AnnualCalibrationRecord>('/AnnualCalibration', payload);
  return data;
}

// ============================================================================
// Scale Test API
// ============================================================================

export type ScaleTestType = 'calibration_weight' | 'vehicle';
export type WeighingModeType = 'mobile' | 'multideck';

export interface ScaleTest {
  id: string;
  stationId: string;
  stationName?: string;
  stationCode?: string;
  bound?: string;
  /** Type of test: calibration_weight or vehicle */
  testType: ScaleTestType;
  /** Vehicle plate for vehicle-based tests */
  vehiclePlate?: string;
  /** Weighing mode: mobile or multideck */
  weighingMode?: WeighingModeType;
  /** Expected test weight in kg */
  testWeightKg?: number;
  /** Actual measured weight in kg */
  actualWeightKg?: number;
  result: string; // 'pass' | 'fail'
  deviationKg?: number;
  details?: string;
  carriedAt: string;
  carriedById: string;
  carriedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScaleTestStatus {
  hasValidTest: boolean;
  latestTest?: ScaleTest;
  weighingAllowed: boolean;
  message: string;
  stationId: string;
  bound?: string;
}

export interface CreateScaleTestRequest {
  stationId: string;
  bound?: string;
  /** Type of test: calibration_weight or vehicle */
  testType?: ScaleTestType;
  /** Vehicle plate for vehicle-based tests */
  vehiclePlate?: string;
  /** Weighing mode: mobile or multideck */
  weighingMode?: WeighingModeType;
  /** Expected test weight in kg */
  testWeightKg?: number;
  /** Actual measured weight in kg */
  actualWeightKg?: number;
  result: string; // 'pass' | 'fail'
  deviationKg?: number;
  details?: string;
}

/**
 * Create a new scale test record
 */
export async function createScaleTest(request: CreateScaleTestRequest): Promise<ScaleTest> {
  const { data } = await apiClient.post<ScaleTest>('/scale-tests', request);
  return data;
}

/**
 * Get scale test status for current user's station
 */
export async function getMyStationScaleTestStatus(bound?: string): Promise<ScaleTestStatus> {
  const { data } = await apiClient.get<ScaleTestStatus>('/scale-tests/my-station/status', {
    params: bound ? { bound } : undefined,
  });
  return data;
}

/**
 * Get latest scale test for current user's station
 */
export async function getMyLatestScaleTest(bound?: string): Promise<ScaleTest | null> {
  try {
    const { data } = await apiClient.get<ScaleTest>('/scale-tests/my-station/latest', {
      params: bound ? { bound } : undefined,
    });
    return data;
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 404) return null;
    }
    throw error;
  }
}

/**
 * Get latest scale test for a station
 */
export async function getLatestScaleTest(stationId: string, bound?: string): Promise<ScaleTest | null> {
  try {
    const { data } = await apiClient.get<ScaleTest>(`/scale-tests/station/${stationId}/latest`, {
      params: bound ? { bound } : undefined,
    });
    return data;
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 404) return null;
    }
    throw error;
  }
}

/**
 * Check scale test status for a station
 */
export async function getScaleTestStatus(stationId: string, bound?: string): Promise<ScaleTestStatus> {
  const { data } = await apiClient.get<ScaleTestStatus>(`/scale-tests/station/${stationId}/status`, {
    params: bound ? { bound } : undefined,
  });
  return data;
}

/**
 * Get scale tests for a station by date range
 */
export async function getScaleTestsByDateRange(
  stationId: string,
  fromDate: string,
  toDate: string,
  bound?: string
): Promise<ScaleTest[]> {
  const { data } = await apiClient.get<ScaleTest[]>(`/scale-tests/station/${stationId}/range`, {
    params: { fromDate, toDate, ...(bound ? { bound } : {}) },
  });
  return data;
}

// ============================================================================
// PDF Download API
// ============================================================================

/**
 * Download weight ticket PDF for a weighing transaction
 */
export async function downloadWeightTicketPdf(weighingId: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/weighing-transactions/${weighingId}/ticket/pdf`, {
    responseType: 'blob',
  });
  return data;
}

/**
 * Helper to trigger PDF download in browser
 */
export async function downloadAndSavePdf(
  fetchFn: () => Promise<Blob>,
  filename: string
): Promise<void> {
  const blob = await fetchFn();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// ============================================================================
// Commercial Weighing API
// ============================================================================

import type {
  CaptureFirstWeightRequest,
  CaptureSecondWeightRequest,
  CommercialWeighingResult,
  InitiateCommercialWeighingRequest,
  OverrideTareAnomalyRequest,
  TareAnomaly,
  UpdateQualityDeductionRequest,
  UseStoredTareRequest,
  VehicleTareHistory,
  VoidCommercialWeighingRequest,
} from '@/types/weighing';

/**
 * Initiate a new commercial weighing transaction.
 */
export async function initiateCommercialWeighing(
  request: InitiateCommercialWeighingRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    '/commercial-weighing',
    request
  );
  return data;
}

/**
 * Capture the first weight (first pass on the scale).
 */
export async function captureFirstWeight(
  id: string,
  request: CaptureFirstWeightRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/first-weight`,
    request
  );
  return data;
}

/**
 * Capture the next weight in sequence: the second weight (second pass on the scale), or a
 * subsequent reweigh when request.finalize is false.
 */
export async function captureSecondWeight(
  id: string,
  request: CaptureSecondWeightRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/second-weight`,
    request
  );
  return data;
}

/**
 * Voids a pending/open commercial weighing transaction (a genuine cancel, not a "save for later" -
 * see the stepper's "Save & Weigh Another Vehicle" action for the non-destructive alternative).
 */
export async function voidCommercialWeighing(
  id: string,
  request: VoidCommercialWeighingRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/void`,
    request
  );
  return data;
}

/**
 * Station-wide "Active Weighings" board: every open transaction (first weight captured, or
 * mid-reweigh) at a station, most-recently-active first. Lets staff resume any of them without
 * having to retype the vehicle's plate.
 */
export async function getPendingCommercialTransactions(
  stationId: string
): Promise<CommercialWeighingResult[]> {
  const { data } = await apiClient.get<CommercialWeighingResult[]>(
    '/commercial-weighing/pending',
    { params: { stationId } }
  );
  return data;
}

/**
 * Use a stored/preset tare weight instead of measuring on the scale.
 */
export async function useStoredTare(
  id: string,
  request: UseStoredTareRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/use-stored-tare`,
    request
  );
  return data;
}

/**
 * Get the full commercial weighing result.
 */
export async function getCommercialResult(
  id: string
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.get<CommercialWeighingResult>(
    `/commercial-weighing/${id}`
  );
  return data;
}

/**
 * Get the commercial weight ticket as PDF.
 */
export async function getCommercialTicketPdf(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/commercial-weighing/${id}/ticket/pdf`,
    { responseType: 'blob' }
  );
  return data;
}

/**
 * Get an interim weight ticket PDF after the first weight is captured.
 * Issued while vehicle unloads/loads between first and second weighing.
 */
export async function getInterimTicketPdf(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/commercial-weighing/${id}/interim-ticket/pdf`,
    { responseType: 'blob' }
  );
  return data;
}

/**
 * Get the raw ESC/POS byte stream for an 80mm thermal receipt printer. Covers both the
 * interim and final ticket from the same route (the backend picks based on how much of the
 * transaction is captured, same as the PDF endpoints). This is not a preview-able format -
 * callers should offer it as a download for the operator's own raw/generic printer driver,
 * not render it inline.
 */
export async function getCommercialThermalTicket(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/commercial-weighing/${id}/thermal-ticket`,
    { responseType: 'blob' }
  );
  return data;
}

/**
 * Approve a tolerance exception for a transaction where discrepancy exceeded tolerance.
 * Requires weighing.override permission.
 */
export async function approveToleranceException(id: string): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/approve-tolerance-exception`
  );
  return data;
}

/**
 * Reject a tolerance exception for a transaction where discrepancy exceeded tolerance.
 * Reuses the Void state transition (ControlStatus becomes "Voided") — the vehicle needs a fresh
 * weighing from the start. Requires weighing.override permission (same policy as approve).
 * `reason` is required by the backend (non-empty, max 500 chars).
 */
export async function rejectToleranceException(id: string, reason: string): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${id}/reject-tolerance-exception`,
    { reason }
  );
  return data;
}

/**
 * Find every open commercial transaction (first weight captured, or already mid-reweigh) for a
 * vehicle plate. Each result flags `isWithinAutoWindow` (true = safe to auto-resume without an
 * override).
 *
 * `windowMinutes` should be the org's actual configured "Reweigh Auto-Match Window"
 * (Setup > Settings > Weighing; ApplicationSettings key `commercial.reweigh_match_window_minutes`)
 * — callers should read it via `useSettingsByCategory('Weighing')` rather than hardcoding a value.
 * When omitted, the param is left off the request entirely and the backend applies its own
 * configured default (30 minutes).
 */
export async function getPendingCommercialByPlate(
  regNo: string,
  windowMinutes?: number
): Promise<CommercialWeighingResult[]> {
  const { data } = await apiClient.get<CommercialWeighingResult[]>(
    `/commercial-weighing/pending-by-plate/${encodeURIComponent(regNo)}`,
    { params: windowMinutes != null ? { windowMinutes } : undefined }
  );
  return data;
}

/**
 * Update quality deduction and recalculate adjusted net weight.
 */
export async function updateQualityDeduction(
  id: string,
  request: UpdateQualityDeductionRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.put<CommercialWeighingResult>(
    `/commercial-weighing/${id}/quality-deduction`,
    request
  );
  return data;
}

/**
 * Get tare weight history for a vehicle.
 */
export async function getVehicleTareHistory(
  vehicleId: string
): Promise<VehicleTareHistory[]> {
  const { data } = await apiClient.get<VehicleTareHistory[]>(
    `/commercial-weighing/vehicles/${vehicleId}/tare-history`
  );
  return data;
}

export interface RecordTareWeightRequest {
  vehicleId: string;
  tareWeightKg: number;
  source: 'measured' | 'manual';
  notes?: string;
  setAsDefault?: boolean;
}

/**
 * Record a new tare weight for a vehicle and update vehicle's stored tare.
 * May come back with tareAnomalyFlaggedAt/tareAnomalyReason set when the new tare drifted too
 * far from the vehicle's previously stored tare (informational — the record still saves).
 */
export async function recordTareWeight(
  request: RecordTareWeightRequest
): Promise<VehicleTareHistory> {
  const { data } = await apiClient.post<VehicleTareHistory>(
    `/commercial-weighing/tare-history`,
    request
  );
  return data;
}

// ============================================================================
// Tare Anomaly Detection API (MVP)
// ============================================================================
// Two anchor types exist server-side (see TareAnomaly.anchorType): "WeighingTransaction" for the
// two-pass capture / stored-tare-override paths, resolved via the plain `{id}/...-tare-anomaly`
// endpoints below the transaction resource, and "VehicleTareHistory" for the standalone Tare
// Register "Record Tare" dialog, resolved via the `tare-history/{id}/...-tare-anomaly` endpoints.
// Callers must route each row to the matching family based on its anchorType.

/**
 * List currently-flagged, unresolved tare anomalies awaiting supervisor review — combines both
 * anchor types (WeighingTransaction and VehicleTareHistory), newest-flagged first.
 */
export async function getFlaggedTareAnomalies(): Promise<TareAnomaly[]> {
  const { data } = await apiClient.get<PagedResponse<TareAnomaly>>(
    '/commercial-weighing/tare-anomalies',
    { params: { pageSize: 100 } }
  );
  return data.items;
}

/**
 * Approve a flagged tare anomaly on a WeighingTransaction — accepts the newly-measured tare as-is.
 * Requires weighing.override permission.
 */
export async function approveTareAnomaly(transactionId: string): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${transactionId}/approve-tare-anomaly`
  );
  return data;
}

/**
 * Reject a flagged tare anomaly on a WeighingTransaction — the operator must re-capture the
 * vehicle's tare. Requires weighing.override permission.
 */
export async function rejectTareAnomaly(transactionId: string, reason?: string): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${transactionId}/reject-tare-anomaly`,
    { reason }
  );
  return data;
}

/**
 * Override a flagged tare anomaly on a WeighingTransaction with a corrected tare weight.
 * Justification is required. Requires weighing.override permission.
 */
export async function overrideTareAnomaly(
  transactionId: string,
  request: OverrideTareAnomalyRequest
): Promise<CommercialWeighingResult> {
  const { data } = await apiClient.post<CommercialWeighingResult>(
    `/commercial-weighing/${transactionId}/override-tare-anomaly`,
    request
  );
  return data;
}

/**
 * Approve a flagged tare anomaly on a standalone VehicleTareHistory entry (Tare Register "Record
 * Tare" dialog) — accepts the newly-measured tare as-is. Requires weighing.override permission.
 */
export async function approveTareHistoryAnomaly(historyId: string): Promise<VehicleTareHistory> {
  const { data } = await apiClient.post<VehicleTareHistory>(
    `/commercial-weighing/tare-history/${historyId}/approve-tare-anomaly`
  );
  return data;
}

/**
 * Reject a flagged tare anomaly on a standalone VehicleTareHistory entry — the operator must
 * re-capture the vehicle's tare. Requires weighing.override permission.
 */
export async function rejectTareHistoryAnomaly(historyId: string, reason?: string): Promise<VehicleTareHistory> {
  const { data } = await apiClient.post<VehicleTareHistory>(
    `/commercial-weighing/tare-history/${historyId}/reject-tare-anomaly`,
    { reason }
  );
  return data;
}

/**
 * Override a flagged tare anomaly on a standalone VehicleTareHistory entry with a corrected tare
 * weight. Justification is required. Requires weighing.override permission.
 */
export async function overrideTareHistoryAnomaly(
  historyId: string,
  request: OverrideTareAnomalyRequest
): Promise<VehicleTareHistory> {
  const { data } = await apiClient.post<VehicleTareHistory>(
    `/commercial-weighing/tare-history/${historyId}/override-tare-anomaly`,
    request
  );
  return data;
}

export interface VehicleListParams {
  search?: string;
  page?: number;
  pageSize?: number;
  transporterId?: string;
  scopeToOrg?: boolean;
}

export interface PagedVehicles {
  items: import('@/types/weighing').Vehicle[];
  totalCount: number;
  page: number;
  pageSize: number;
}

/**
 * Fetch paginated list of vehicles (used by Tare Register).
 */
export async function getVehiclesPaged(
  params: VehicleListParams = {}
): Promise<PagedVehicles> {
  const { data } = await apiClient.get<PagedVehicles>('/Vehicle', { params });
  return data;
}

// ============================================================================
// Commercial Tolerance Settings API
// ============================================================================

export interface CommercialToleranceSetting {
  id?: string;
  toleranceType: 'percentage' | 'absolute';
  toleranceValue: number;
  maxToleranceKg?: number;
  cargoTypeId?: string;
  cargoTypeName?: string;
  description?: string;
}

export async function getToleranceSettings(): Promise<CommercialToleranceSetting[]> {
  const { data } = await apiClient.get<CommercialToleranceSetting[]>(
    '/commercial-weighing/tolerance-settings'
  );
  return data;
}

export async function createToleranceSetting(
  payload: CommercialToleranceSetting
): Promise<CommercialToleranceSetting> {
  const { data } = await apiClient.post<CommercialToleranceSetting>(
    '/commercial-weighing/tolerance-settings',
    payload
  );
  return data;
}

export async function updateToleranceSetting(
  id: string,
  payload: CommercialToleranceSetting
): Promise<CommercialToleranceSetting> {
  const { data } = await apiClient.put<CommercialToleranceSetting>(
    `/commercial-weighing/tolerance-settings/${id}`,
    payload
  );
  return data;
}

// ============================================================================
// Commercial Tariff Rules API
// ============================================================================

export interface CommercialTariffRule {
  id?: string;
  transporterId?: string;
  transporterName?: string;
  /**
   * When set, invoices from this rule bill this transporter/customer instead of the vehicle's own
   * operator — e.g. a client a quarry hauls on behalf of. Undefined = bill the vehicle's own
   * transporter (the default, unchanged behaviour).
   */
  billedToTransporterId?: string;
  billedToTransporterName?: string;
  /**
   * Optional cargo/material type match (e.g. "Sand", "Ballast", "Hazardous Waste") — lets a tenant
   * price different materials differently, e.g. a quarry charging more per tonne for ballast than
   * sand, or a waste facility charging more for hazardous than general waste. Undefined = any
   * cargo type.
   */
  cargoTypeId?: string;
  cargoTypeName?: string;
  vehicleType?: string;
  axleCountMin?: number;
  axleCountMax?: number;
  weightBracketMinKg?: number;
  weightBracketMaxKg?: number;
  feeKes: number;
  /** "PerTonne" (default), "PerKg", or "Flat" — how feeKes is applied to a matching weighing. */
  rateBasis?: 'Flat' | 'PerTonne' | 'PerKg';
  /**
   * Optional minimum charge (KES), applied as a floor when rateBasis is PerTonne or PerKg — e.g. a
   * waste facility charging a flat minimum for any load under a small threshold, then a per-tonne
   * rate above it. Ignored for Flat. Undefined = no floor.
   */
  minimumChargeKes?: number;
  /**
   * "Immediate" (default — one invoice per weighing) or "Daily"/"Weekly"/"BiWeekly"/"Monthly"/
   * "Quarterly"/"Yearly" (fees accrue and are rolled into one invoice per org+billed-party+period
   * once that period has elapsed — e.g. a client paying a transporter monthly based on aggregated
   * tonnage).
   */
  billingPeriod?: 'Immediate' | 'Daily' | 'Weekly' | 'BiWeekly' | 'Monthly' | 'Quarterly' | 'Yearly';
  effectiveFrom?: string;
  effectiveTo?: string;
  label?: string;
  isActive?: boolean;
}

export async function getTariffRules(): Promise<CommercialTariffRule[]> {
  const { data } = await apiClient.get<CommercialTariffRule[]>('/commercial-weighing/tariffs');
  return data;
}

export async function createTariffRule(payload: CommercialTariffRule): Promise<CommercialTariffRule> {
  const { data } = await apiClient.post<CommercialTariffRule>('/commercial-weighing/tariffs', payload);
  return data;
}

export async function updateTariffRule(
  id: string,
  payload: Partial<CommercialTariffRule>
): Promise<CommercialTariffRule> {
  const { data } = await apiClient.put<CommercialTariffRule>(`/commercial-weighing/tariffs/${id}`, payload);
  return data;
}

export async function deleteTariffRule(id: string): Promise<void> {
  await apiClient.delete(`/commercial-weighing/tariffs/${id}`);
}

/**
 * Permanently delete a weighing transaction from the database (superuser only).
 */
export async function hardDeleteWeighingTransaction(id: string): Promise<void> {
  await apiClient.delete(`/weighing-transactions/${id}/hard`);
}

/**
 * Permanently delete a tare record from the database (superuser only).
 */
export async function hardDeleteTare(id: string): Promise<void> {
  await apiClient.delete(`/weighing-transactions/tares/${id}/hard`);
}
