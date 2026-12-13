export interface PagedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// User management
export interface UserSummary {
  id: string;
  email: string;
  fullName?: string;
  phoneNumber?: string;
  stationId?: string;
  stationName?: string;
  /** Stations the user can also work at, besides the primary station. */
  additionalStationIds?: string[];
  additionalStationNames?: string[];
  organizationId?: string;
  organizationName?: string;
  departmentId?: string;
  departmentName?: string;
  roles: string[];
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateUserRequest {
  fullName?: string;
  phoneNumber?: string;
  organizationId?: string;
  stationId?: string;
  departmentId?: string;
  /** Omit to leave unchanged; an empty array clears them. */
  additionalStationIds?: string[];
}

export interface CreateUserRequest {
  email: string;
  fullName?: string;
  phoneNumber?: string;
  password?: string;
  organizationId?: string;
  stationId?: string;
  departmentId?: string;
  roleNames?: string[];
  additionalStationIds?: string[];
}

export interface AssignRolesRequest {
  roleNames: string[];
}

export interface RoleDto {
  id: string;
  name: string;
  code?: string;
  description?: string;
  isActive: boolean;
}

export interface PermissionDto {
  id: string;
  code: string;
  name: string;
  category?: string;
}

export interface OrganizationDto {
  id: string;
  code: string;
  name: string;
  orgType?: string;
  tenantType?: string;
  enabledModules?: string[];
  /** Commercial vertical/sub-use-case (e.g. "waste_management", "quarry"). Null for unclassified or non-commercial orgs. */
  vertical?: string | null;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  /** Per-tenant TruLoad app base URL (e.g. https://kuraweigh.kura.go.ke). Used for email deep links. */
  appUrl?: string | null;
  streetAddress?: string;
  poBox?: string;
  city?: string;
  country?: string;
  address?: string;
  logoUrl?: string | null;
  platformLogoUrl?: string | null;
  loginPageImageUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  // Commercial weighing settings (only populated for CommercialWeighing tenants)
  commercialWeighingFeeKes?: number | null;
  defaultTareExpiryDays?: number | null;
  paymentGateway?: string | null;
  weighingBusinessModel?: string | null;
  ssoTenantSlug?: string | null;
  /** Optional Act ("TRAFFIC_ACT"/"EAC") a commercial tenant has opted into for axle-load pre-compliance checks. Null = none configured — tickets record weight only. */
  selectedLegalFramework?: string | null;
}

export interface UpdateCommercialSettingsRequest {
  commercialWeighingFeeKes?: number | null;
  defaultTareExpiryDays?: number | null;
  weighingBusinessModel?: string | null;
  /** "TRAFFIC_ACT", "EAC", or "" to explicitly clear back to none. Omit to leave unchanged. */
  selectedLegalFramework?: string | null;
}

export interface UpdateOrganizationModulesRequest {
  tenantType?: string;
  enabledModules?: string[];
}

export interface CreateOrganizationRequest {
  code: string;
  name: string;
  orgType?: string;
  tenantType?: string;
  /** Commercial vertical/sub-use-case (e.g. "waste_management", "quarry") - applied server-side at creation. Only meaningful when tenantType is "CommercialWeighing". */
  vertical?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  appUrl?: string;
  streetAddress?: string;
  poBox?: string;
  city?: string;
  country?: string;
  address?: string;
}

export interface UpdateOrganizationRequest {
  code?: string;
  name?: string;
  orgType?: string;
  tenantType?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  appUrl?: string | null;
  streetAddress?: string;
  poBox?: string;
  city?: string;
  country?: string;
  address?: string;
  logoUrl?: string | null;
  platformLogoUrl?: string | null;
  loginPageImageUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  isActive?: boolean;
}

export interface UpdateOrganizationBrandingRequest {
  logoUrl?: string | null;
  platformLogoUrl?: string | null;
  loginPageImageUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
}

export interface StationDto {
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
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateStationRequest {
  code: string;
  name: string;
  organizationId: string;
  stationType?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  supportsBidirectional?: boolean;
  boundACode?: string;
  boundBCode?: string;
  operatingHoursStart?: string;
  operatingHoursEnd?: string;
  printerConfig?: string;
  ticketTemplate?: string;
  defaultWeighingMode?: 'Enforcement' | 'Commercial';
}

export interface UpdateStationRequest {
  code?: string;
  name?: string;
  stationType?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  supportsBidirectional?: boolean;
  boundACode?: string;
  boundBCode?: string;
  operatingHoursStart?: string;
  operatingHoursEnd?: string;
  printerConfig?: string;
  ticketTemplate?: string;
  defaultWeighingMode?: 'Enforcement' | 'Commercial';
  isActive?: boolean;
}

export interface DepartmentDto {
  id: string;
  organizationId: string;
  organizationName?: string;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDepartmentRequest {
  organizationId: string;
  code: string;
  name: string;
  description?: string;
}

export interface UpdateDepartmentRequest {
  code?: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}

// Work shifts
export interface WorkShiftScheduleDto {
  id?: string;
  day: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  breakHours: number;
  isWorkingDay?: boolean;
}

export interface WorkShiftDto {
  id: string;
  name: string;
  description?: string;
  totalHoursPerWeek: number;
  graceMinutes: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  schedules: WorkShiftScheduleDto[];
}

export interface CreateWorkShiftRequest {
  name: string;
  description?: string;
  totalHoursPerWeek: number;
  graceMinutes: number;
  schedules: WorkShiftScheduleDto[];
}

export interface UpdateWorkShiftRequest {
  name?: string;
  description?: string;
  totalHoursPerWeek?: number;
  graceMinutes?: number;
  isActive?: boolean;
  // When provided, replaces the shift's weekly schedule rows (edit-schedule support).
  schedules?: WorkShiftScheduleDto[];
}

// Role management
export interface CreateRoleRequest {
  name: string;
  code?: string;
  description?: string;
}

export interface UpdateRoleRequest {
  name?: string;
  code?: string;
  description?: string;
  isActive?: boolean;
}

export interface RolePermissionsDto {
  roleId: string;
  roleName: string;
  permissions: PermissionDto[];
}

export interface AssignPermissionsRequest {
  permissionIds: string[];
}

// User shift assignments
export interface UserShiftDto {
  id: string;
  userId: string;
  userFullName?: string;
  userEmail?: string;
  workShiftId?: string;
  workShiftName?: string;
  shiftRotationId?: string;
  shiftRotationTitle?: string;
  startsOn: string;
  endsOn?: string;
  createdAt?: string;
}

export interface CreateUserShiftRequest {
  userId: string;
  workShiftId?: string;
  shiftRotationId?: string;
  startsOn: string;
  endsOn?: string;
}

export interface UpdateUserShiftRequest {
  workShiftId?: string;
  shiftRotationId?: string;
  startsOn?: string;
  endsOn?: string;
}

// Shift rotations
export interface RotationShiftDto {
  rotationId: string;
  workShiftId: string;
  workShiftName?: string;
  sequenceOrder: number;
}

export interface ShiftRotationDto {
  id: string;
  title: string;
  runDuration: number;
  runUnit: string;
  breakDuration: number;
  breakUnit: string;
  currentActiveShiftId?: string;
  currentActiveShiftName?: string;
  nextChangeDate?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  rotationShifts: RotationShiftDto[];
}

export interface CreateShiftRotationRequest {
  title: string;
  runDuration: number;
  runUnit: string;
  breakDuration: number;
  breakUnit: string;
  rotationShifts: { workShiftId: string; sequenceOrder: number }[];
}

export interface UpdateShiftRotationRequest {
  title?: string;
  currentActiveShiftId?: string;
  runDuration?: number;
  runUnit?: string;
  breakDuration?: number;
  breakUnit?: string;
  nextChangeDate?: string;
  isActive?: boolean;
}

// Axle configurations
export interface AxleConfigurationResponse {
  id: string;
  axleCode: string;
  axleName: string;
  description?: string;
  axleNumber: number;
  gvwPermissibleKg: number;
  isStandard: boolean;
  legalFramework: string;
  visualDiagramUrl?: string;
  notes?: string;
  /** Per-config GVW tolerance override in kg. 0/null = use global Act tolerance. >=1000 overrides. */
  toleranceKg?: number;
  tolerancePercentage?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdByUserId?: string;
  weightReferenceCount: number;
  /** Weight references included when fetched with includeWeightReferences=true */
  weightReferences?: AxleWeightReferenceResponse[];
}

export interface WeightReferenceInline {
  axlePosition: number;
  axleLegalWeightKg: number;
  axleGrouping: 'A' | 'B' | 'C' | 'D';
  axleGroupId: string;
  tyreTypeId?: string;
}

export interface CreateAxleConfigurationRequest {
  axleCode: string;
  axleName: string;
  description?: string;
  axleNumber: number;
  legalFramework?: string;
  visualDiagramUrl?: string;
  notes?: string;
  weightReferences?: WeightReferenceInline[];
}

export interface UpdateAxleWeightReferenceInline {
  id?: string;
  axlePosition: number;
  axleLegalWeightKg: number;
  axleGrouping: 'A' | 'B' | 'C' | 'D';
  axleGroupId: string;
  tyreTypeId?: string;
}

export interface UpdateAxleConfigurationRequest {
  axleName: string;
  description?: string;
  legalFramework?: string;
  visualDiagramUrl?: string;
  notes?: string;
  isActive: boolean;
  /** Per-config GVW tolerance override in kg. 0 = use global Act tolerance. >=1000 overrides. */
  toleranceKg?: number;
  weightReferences?: UpdateAxleWeightReferenceInline[];
}

// Axle weight references
export interface AxleWeightReferenceResponse {
  id: string;
  axleConfigurationId: string;
  axlePosition: number;
  axleLegalWeightKg: number;
  axleGrouping: string;
  axleGroupId: string;
  axleGroupCode?: string;
  axleGroupName?: string;
  tyreTypeId?: string;
  tyreTypeCode?: string;
  tyreTypeName?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateAxleWeightReferenceRequest {
  axleConfigurationId: string;
  axlePosition: number;
  axleLegalWeightKg: number;
  axleGrouping: 'A' | 'B' | 'C' | 'D';
  axleGroupId: string;
  tyreTypeId?: string;
}

export interface UpdateAxleWeightReferenceRequest {
  axlePosition: number;
  axleLegalWeightKg: number;
  axleGrouping: 'A' | 'B' | 'C' | 'D';
  axleGroupId: string;
  tyreTypeId?: string;
  isActive: boolean;
}

// Lookup data types
export interface TyreTypeLookup {
  id: string;
  code: string;
  name: string;
  description?: string;
  typicalMaxWeightKg: number;
}

export interface AxleGroupLookup {
  id: string;
  code: string;
  name: string;
  description?: string;
  typicalWeightKg: number;
  minSpacingFeet?: number;
  maxSpacingFeet?: number;
  axleCountInGroup: number;
}

export interface AxleConfigurationLookupData {
  configuration: {
    id: string;
    axleCode: string;
    axleName: string;
    axleNumber: number;
    gvwPermissibleKg: number;
    legalFramework: string;
  };
  tyreTypes: TyreTypeLookup[];
  axleGroups: AxleGroupLookup[];
  axleGroupings: string[];
  axlePositions: number[];
}
