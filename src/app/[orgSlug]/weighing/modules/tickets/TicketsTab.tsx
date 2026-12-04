'use client';

import { Pagination, usePagination } from '@/components/ui/pagination';
import { useHasPermission } from '@/hooks/useAuth';
import {
  useWeighingTransactions,
  useMyStation,
  useStations,
  useAxleConfigurations,
  useWeighingStatistics,
  useDownloadWeightTicket,
} from '@/hooks/queries/useWeighingQueries';
import {
  downloadAndSavePdf,
  getCommercialThermalTicket,
  getCommercialTicketPdf,
  approveToleranceException,
  rejectToleranceException,
} from '@/lib/api/weighing';
import { buildEatDateRange } from '@/lib/utils/dateRange';
import { exportToCSV } from '@/lib/utils/export';
import { formatFee } from '@/lib/weighing-utils';
import type { SearchWeighingParams, WeighingTransaction } from '@/lib/api/weighing';
import type { OverloadTypeFilter } from '@/lib/api/dashboard';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query/config';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { toast } from 'sonner';

import { useModuleAccess } from '@/hooks/useModuleAccess';
import TicketsStatsBar from './TicketsStatsBar';
import TicketsFilterBar, { type ViewMode } from './TicketsFilterBar';
import TicketsListView from './TicketsListView';
import TicketsImageView from './TicketsImageView';
import TicketsLineView from './TicketsLineView';
import TicketDetailSheet from './TicketDetailSheet';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';

/**
 * Weight Tickets Tab — Orchestrator
 *
 * Manages all filter state, data fetching, and delegates rendering
 * to TicketsListView, TicketsLineView, or TicketsImageView.
 */
export default function TicketsTab() {
  // View mode
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  // Filter state
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [stationFilter, setStationFilter] = useState('all');
  const [axleTypeFilter, setAxleTypeFilter] = useState('all');
  const [overloadTypeFilter, setOverloadTypeFilter] = useState('all');
  const [searchReg, setSearchReg] = useState('');
  const [searchTicketNo, setSearchTicketNo] = useState('');

  // Debounced search values (applied on Search click)
  const [appliedSearchReg, setAppliedSearchReg] = useState('');
  const [appliedSearchTicketNo, setAppliedSearchTicketNo] = useState('');

  // Pagination
  const {
    page,
    pageNumber,
    pageSize,
    setPage,
    setPageSize,
    reset: resetPagination,
  } = usePagination();
  const queryClient = useQueryClient();

  // Permissions
  const canExport = useHasPermission('weighing.export');
  const canRead = useHasPermission('weighing.read');
  const canOverride = useHasPermission('weighing.override');
  const { isCommercial } = useModuleAccess();

  // Lookups
  const { data: myStation } = useMyStation();
  const { data: stations = [] } = useStations();
  const { data: axleConfigurations = [] } = useAxleConfigurations();

  // Reset pagination when filters change
  useEffect(() => {
    resetPagination();
  }, [
    appliedSearchReg,
    appliedSearchTicketNo,
    statusFilter,
    stateFilter,
    stationFilter,
    axleTypeFilter,
    overloadTypeFilter,
    dateFrom,
    dateTo,
    timeFrom,
    timeTo,
    resetPagination,
  ]);

  // Build search params
  const searchParams = useMemo(() => {
    const params: SearchWeighingParams = {
      pageNumber,
      pageSize,
      sortBy: 'weighedAt',
      sortOrder: 'desc',
    };

    // Station filter: explicit selection > user's own station
    if (stationFilter !== 'all') {
      params.stationId = stationFilter;
    } else if (myStation?.id) {
      params.stationId = myStation.id;
    }

    // Status filter
    if (statusFilter !== 'all') {
      params.controlStatus = statusFilter;
    }

    // State filter
    if (stateFilter !== 'all') {
      params.state = stateFilter;
    }

    // Axle type filter
    if (axleTypeFilter !== 'all') {
      params.axleConfiguration = axleTypeFilter;
    }

    // Overload type filter (gross, axle only, both, ...)
    if (overloadTypeFilter !== 'all') {
      params.overloadType = overloadTypeFilter as OverloadTypeFilter;
    }

    // Vehicle reg search
    if (appliedSearchReg) {
      params.vehicleRegNo = appliedSearchReg;
    }

    // Ticket no search
    if (appliedSearchTicketNo) {
      params.searchTicketNo = appliedSearchTicketNo;
    }

    // Date filters - EAT-aware and symmetric (see buildEatDateRange), not the browser's own
    // timezone. Reused below for the stats query too, so both use the identical window.
    const { fromDate, toDate } = buildEatDateRange(dateFrom, dateTo, timeFrom, timeTo);
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;

    return params;
  }, [
    pageNumber,
    pageSize,
    myStation?.id,
    stationFilter,
    statusFilter,
    stateFilter,
    axleTypeFilter,
    overloadTypeFilter,
    appliedSearchReg,
    appliedSearchTicketNo,
    dateFrom,
    dateTo,
    timeFrom,
    timeTo,
  ]);

  // Fetch transactions
  const { data: result, isLoading, isFetching, error } = useWeighingTransactions(searchParams);

  // Fetch statistics - reuses the SAME date-range computation as the ticket list above (previously
  // this rebuilt its own, subtly different logic that also silently ignored timeFrom/timeTo).
  const { data: stats, isLoading: statsLoading } = useWeighingStatistics({
    dateFrom: searchParams.fromDate,
    dateTo: searchParams.toDate,
    stationId: stationFilter !== 'all' ? stationFilter : myStation?.id,
  });

  const tickets = result?.items ?? [];
  const totalItems = result?.totalCount ?? 0;

  const hasActiveFilters = !!(
    dateFrom ||
    dateTo ||
    timeFrom ||
    timeTo ||
    statusFilter !== 'all' ||
    stateFilter !== 'all' ||
    stationFilter !== 'all' ||
    axleTypeFilter !== 'all' ||
    overloadTypeFilter !== 'all' ||
    searchReg ||
    searchTicketNo
  );

  const handleSearch = useCallback(() => {
    setAppliedSearchReg(searchReg);
    setAppliedSearchTicketNo(searchTicketNo);
  }, [searchReg, searchTicketNo]);

  const handleClear = useCallback(() => {
    setDateFrom('');
    setDateTo('');
    setTimeFrom('');
    setTimeTo('');
    setStatusFilter('all');
    setStateFilter('all');
    setStationFilter('all');
    setAxleTypeFilter('all');
    setOverloadTypeFilter('all');
    setSearchReg('');
    setSearchTicketNo('');
    setAppliedSearchReg('');
    setAppliedSearchTicketNo('');
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WEIGHING_TRANSACTIONS });
  }, [queryClient]);

  const handleExport = useCallback(() => {
    if (!tickets.length) return;
    // Shared exportToCSV (src/lib/utils/export.ts) properly escapes fields containing commas/
    // quotes - the previous hand-rolled `r.join(',')` had no such escaping (a real CSV-corruption
    // bug if e.g. a station name ever contained a comma), on top of duplicating this logic.
    //
    // Commercial and enforcement tickets carry different fields (GVW/Overload are enforcement-only
    // axle-compliance concepts; commercial uses tare/gross/net weighing) - export the column set
    // that actually matches the ticket type instead of always emitting enforcement columns.
    if (isCommercial) {
      // exportToCSV's generic constrains T to Record<string, unknown>, which a plain interface like
      // WeighingTransaction doesn't structurally satisfy - intersect it so the accessor callbacks
      // below get properly typed `t` params (numeric fee fields, etc.) instead of `unknown`.
      exportToCSV(
        tickets as (WeighingTransaction & Record<string, unknown>)[],
        [
          { header: 'Ticket No', accessor: 'ticketNumber' },
          { header: 'Date/Time', accessor: 'weighedAt' },
          { header: 'Station', accessor: (t) => t.stationName ?? '' },
          { header: 'Vehicle Reg', accessor: 'vehicleRegNumber' },
          { header: 'Transporter', accessor: (t) => t.transporterName ?? '' },
          { header: 'Driver', accessor: (t) => t.driverName ?? '' },
          { header: 'Cargo Type', accessor: (t) => t.cargoType ?? t.cargoDescription ?? '' },
          { header: 'Tare Weight (kg)', accessor: (t) => t.tareWeightKg ?? '' },
          {
            header: 'Gross Weight (kg)',
            accessor: (t) => t.grossWeightKg ?? t.gvwMeasuredKg ?? '',
          },
          { header: 'Net Weight (kg)', accessor: (t) => t.netWeightKg ?? '' },
          { header: 'Adjusted Net Weight (kg)', accessor: (t) => t.adjustedNetWeightKg ?? '' },
          { header: 'Tare Source', accessor: (t) => t.tareSource ?? '' },
          { header: 'Status', accessor: 'controlStatus' },
          {
            header: 'Fee',
            accessor: (t) =>
              t.totalFeeUsd > 0 || (t.totalFeeKes ?? 0) > 0
                ? formatFee(t.totalFeeUsd, t.totalFeeKes, t.chargingCurrency)
                : '',
          },
        ],
        'weight-tickets'
      );
    } else {
      exportToCSV(
        tickets as (WeighingTransaction & Record<string, unknown>)[],
        [
          { header: 'Ticket No', accessor: 'ticketNumber' },
          { header: 'Vehicle Reg', accessor: 'vehicleRegNumber' },
          { header: 'GVW Measured (kg)', accessor: 'gvwMeasuredKg' },
          { header: 'GVW Permissible (kg)', accessor: 'gvwPermissibleKg' },
          { header: 'Overload (kg)', accessor: 'overloadKg' },
          { header: 'Status', accessor: 'controlStatus' },
          { header: 'Station', accessor: (t) => t.stationName ?? '' },
          { header: 'Weighed At', accessor: 'weighedAt' },
        ],
        'weight-tickets'
      );
    }
    toast.success('Tickets exported to CSV');
  }, [tickets, isCommercial]);

  // View / Print / Preview handlers
  const [selectedTicket, setSelectedTicket] = useState<WeighingTransaction | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewFileName, setPreviewFileName] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const downloadTicketMutation = useDownloadWeightTicket();

  const handleView = useCallback((ticket: WeighingTransaction) => {
    setSelectedTicket(ticket);
  }, []);

  const approveToleranceMutation = useMutation({
    mutationFn: (ticketId: string) => approveToleranceException(ticketId),
    onSuccess: (updated) => {
      toast.success('Tolerance exception approved');
      // Update the selected ticket in place
      setSelectedTicket((prev) =>
        prev
          ? { ...prev, toleranceExceptionApproved: updated.toleranceExceptionApproved ?? true }
          : prev
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WEIGHING_TRANSACTIONS });
    },
    onError: () => {
      toast.error('Failed to approve tolerance exception');
    },
  });

  const handleApproveToleranceException = useCallback(
    async (ticket: WeighingTransaction) => {
      await approveToleranceMutation.mutateAsync(ticket.id);
    },
    [approveToleranceMutation]
  );

  const rejectToleranceMutation = useMutation({
    mutationFn: ({ ticketId, reason }: { ticketId: string; reason: string }) =>
      rejectToleranceException(ticketId, reason),
    onSuccess: (updated) => {
      toast.success(
        'Tolerance exception rejected. Transaction voided — a fresh weighing is required.'
      );
      // Update the selected ticket in place
      setSelectedTicket((prev) =>
        prev ? { ...prev, controlStatus: updated.controlStatus } : prev
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WEIGHING_TRANSACTIONS });
    },
    onError: () => {
      toast.error('Failed to reject tolerance exception');
    },
  });

  const handleRejectToleranceException = useCallback(
    async (ticket: WeighingTransaction, reason: string) => {
      await rejectToleranceMutation.mutateAsync({ ticketId: ticket.id, reason });
    },
    [rejectToleranceMutation]
  );

  const handlePrint = useCallback(
    async (ticket: WeighingTransaction) => {
      try {
        setPreviewFileName(`WeightTicket_${ticket.ticketNumber ?? ticket.id}.pdf`);
        setPreviewOpen(true);
        if (isCommercial) {
          // Commercial mode: use the commercial ticket endpoint
          const blob = await getCommercialTicketPdf(ticket.id);
          setPreviewBlob(blob);
        } else {
          const result = await downloadTicketMutation.mutateAsync(ticket.id);
          setPreviewBlob(result.blob);
        }
      } catch {
        toast.error('Failed to generate weight ticket');
        setPreviewOpen(false);
      }
    },
    [downloadTicketMutation, isCommercial]
  );

  // Raw ESC/POS bytes aren't previewable like a PDF, so this downloads directly rather than
  // opening the PDF preview dialog handlePrint uses.
  const handlePrintThermal = useCallback(async (ticket: WeighingTransaction) => {
    try {
      toast.info('Generating thermal ticket...');
      await downloadAndSavePdf(
        () => getCommercialThermalTicket(ticket.id),
        `ThermalTicket_${ticket.ticketNumber ?? ticket.id}.bin`
      );
      toast.success(
        'Thermal ticket downloaded. Send it to a printer configured for raw/generic print jobs.'
      );
    } catch {
      toast.error('Failed to generate thermal ticket');
    }
  }, []);

  return (
    <div className="space-y-4">
      {/* Stats Bar */}
      <TicketsStatsBar stats={stats} isLoading={statsLoading} />

      {/* Filter Bar */}
      <TicketsFilterBar
        dateFrom={dateFrom}
        dateTo={dateTo}
        timeFrom={timeFrom}
        timeTo={timeTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onTimeFromChange={setTimeFrom}
        onTimeToChange={setTimeTo}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        stateFilter={stateFilter}
        onStateFilterChange={setStateFilter}
        stationFilter={stationFilter}
        onStationFilterChange={setStationFilter}
        axleTypeFilter={axleTypeFilter}
        onAxleTypeFilterChange={setAxleTypeFilter}
        overloadTypeFilter={overloadTypeFilter}
        onOverloadTypeFilterChange={setOverloadTypeFilter}
        searchReg={searchReg}
        onSearchRegChange={setSearchReg}
        searchTicketNo={searchTicketNo}
        onSearchTicketNoChange={setSearchTicketNo}
        onSearch={handleSearch}
        onClear={handleClear}
        onRefresh={handleRefresh}
        onExport={handleExport}
        stations={stations}
        axleConfigurations={axleConfigurations}
        isFetching={isFetching}
        canExport={canExport}
        hasActiveFilters={hasActiveFilters}
        isCommercial={isCommercial}
      />

      {/* View */}
      {viewMode === 'list' && (
        <TicketsListView
          tickets={tickets}
          isLoading={isLoading}
          error={error}
          canRead={canRead}
          canPrint={canExport}
          isCommercial={isCommercial}
          onView={handleView}
          onPrint={handlePrint}
        />
      )}

      {viewMode === 'line' && (
        <TicketsLineView
          tickets={tickets}
          isLoading={isLoading}
          error={error}
          canRead={canRead}
          canPrint={canExport}
          onView={handleView}
          onPrint={handlePrint}
        />
      )}

      {viewMode === 'images' && (
        <TicketsImageView
          tickets={tickets}
          isLoading={isLoading}
          error={error}
          canRead={canRead}
          canPrint={canExport}
          onView={handleView}
          onPrint={handlePrint}
        />
      )}

      {/* Pagination */}
      {!isLoading && tickets.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-3">
          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            isLoading={isFetching}
          />
        </div>
      )}

      {/* Ticket Detail Sheet */}
      <TicketDetailSheet
        ticket={selectedTicket}
        open={!!selectedTicket}
        onOpenChange={(open) => {
          if (!open) setSelectedTicket(null);
        }}
        onPrint={handlePrint}
        onPrintThermal={handlePrintThermal}
        canPrint={canExport}
        isCommercial={isCommercial}
        canApproveToleranceException={isCommercial && canOverride}
        onApproveToleranceException={handleApproveToleranceException}
        isApprovingTolerance={approveToleranceMutation.isPending}
        onRejectToleranceException={handleRejectToleranceException}
        isRejectingTolerance={rejectToleranceMutation.isPending}
      />

      {/* PDF Preview Dialog */}
      <PdfPreviewDialog
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setPreviewBlob(null);
        }}
        blob={previewBlob}
        fileName={previewFileName}
        title="Weight Ticket Preview"
        isLoading={downloadTicketMutation.isPending && !previewBlob}
        orientation="portrait"
      />
    </div>
  );
}
