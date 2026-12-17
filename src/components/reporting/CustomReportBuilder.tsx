'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Eye, FileSpreadsheet, Loader2, Save, Star, Trash2 } from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { useReportCatalog, useDownloadReport } from '@/hooks/queries/useReportQueries';
import { triggerBlobDownload } from '@/lib/api/reports';
import { OVERLOAD_TYPE_FILTER_OPTIONS } from '@/lib/api/dashboard';
import {
  useReportConfigs, useSaveReportConfig, useUpdateReportConfig, useDeleteReportConfig,
} from '@/hooks/queries/useReportConfigQueries';
import { StationSelectFilter } from '@/components/filters/StationSelectFilter';
import { CountySelectFilter } from '@/components/filters/CountySelectFilter';
import { SubcountySelectFilter } from '@/components/filters/SubcountySelectFilter';
import { RoadSelectFilter } from '@/components/filters/RoadSelectFilter';
import { DateRangePicker } from '@/components/shared/DateRangePicker';
import { cn } from '@/lib/utils';
import { ReportColumnPicker } from './ReportColumnPicker';
import { ReportPreviewDialog } from './ReportPreviewDialog';
import type { ReportFilterDefinition } from '@/lib/api/reports';
import type { SavedReportConfig } from '@/lib/api/reportConfigs';

const REPORT_FORMATS = [
  { format: 'pdf', label: 'Preview PDF', icon: Eye },
  { format: 'csv', label: 'CSV', icon: FileSpreadsheet },
  { format: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
] as const;

type FilterValues = Record<string, string | undefined>;

/** Filters saved with a layout. Dates are left out: a layout is reused for different periods. */
function parseSavedFilters(json?: string | null): FilterValues {
  if (!json) return {};
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === 'string'));
  } catch {
    return {};
  }
}

/** The server's own message. Reports are requested as blobs, so an error body is a blob too. */
async function reportErrorMessage(error: unknown): Promise<string> {
  const fallback = 'Failed to generate report. Please try again.';
  if (!isAxiosError(error)) return fallback;
  if (error.response?.status === 403) return 'You do not have access to this report.';
  try {
    const data: unknown = error.response?.data;
    const body = data instanceof Blob ? JSON.parse(await data.text()) : data;
    return (body as { message?: string } | undefined)?.message || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Structured custom-report builder - lets a user pick a report type, then (when that report has
 * opted into a column/chart catalog via the backend) choose and order its columns, pick chart
 * visuals and save the result as a named layout, or just flip "Use Recommended Defaults" to get the exact same output the plain
 * catalog-driven "Quick Reports" view produces. Deliberately NOT a free-form query builder -
 * Superset/the AI Natural-Language-Query tool already cover true ad-hoc BI; this stays scoped to
 * the curated columns/filters/charts each report type explicitly declares.
 */
export function CustomReportBuilder() {
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedReportType, setSelectedReportType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [stationId, setStationId] = useState<string | undefined>(undefined);
  /** Values for this report's declared drill-down filters (county/subcounty/weighing type/etc.),
   *  keyed by ReportFilterDefinition.key. Applies regardless of "Use Recommended Defaults" -
   *  filters narrow WHAT DATA is fetched, unlike columns/chart visuals which only affect layout. */
  const [filterValues, setFilterValues] = useState<FilterValues>({});
  const [useDefaults, setUseDefaults] = useState(true);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [chartType, setChartType] = useState<string | undefined>(undefined);
  const [configName, setConfigName] = useState('');
  /** The saved layout being used, so changes can be saved back to it. */
  const [activeConfigId, setActiveConfigId] = useState<string | null>(null);
  const [configToDelete, setConfigToDelete] = useState<SavedReportConfig | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewFileName, setPreviewFileName] = useState('');

  const { data: catalog, isLoading: catalogLoading } = useReportCatalog();
  const downloadMutation = useDownloadReport();
  const { data: savedConfigsData } = useReportConfigs(selectedModule, selectedReportType);
  const savedConfigs = savedConfigsData ?? [];
  const saveConfigMutation = useSaveReportConfig();
  const updateConfigMutation = useUpdateReportConfig();
  const deleteConfigMutation = useDeleteReportConfig();

  const allReports = useMemo(
    () => catalog?.modules?.flatMap((m) => m.reports.map((r) => ({ ...r, module: m.module }))) ?? [],
    [catalog]
  );
  const selectedReport = allReports.find((r) => r.id === selectedReportType && r.module === selectedModule);

  const handleSelectReport = (moduleAndType: string) => {
    const [module, reportType] = moduleAndType.split('::');
    setSelectedModule(module);
    setSelectedReportType(reportType);
    setUseDefaults(true);
    setChartType(undefined);
    setFilterValues({});
    setActiveConfigId(null);
    setConfigName('');
    const report = allReports.find((r) => r.id === reportType && r.module === module);
    setSelectedColumns(report?.columns?.filter((c) => c.defaultSelected).map((c) => c.key) ?? []);
  };

  const setFilterValue = (key: string, value: string | undefined) => {
    setFilterValues((prev) => {
      const next = { ...prev, [key]: value };
      // Sub-county and Road are both scoped to a county - clear them if the county changes/clears
      // so a stale selection from a different county can't linger.
      if (key === 'countyId') {
        next.subcountyId = undefined;
        next.roadId = undefined;
      }
      return next;
    });
  };

  // Station is already its own dedicated control above; the dynamic section only needs to render
  // this report's OTHER declared filters (county/subcounty/weighing type/compliance status/etc.).
  const dynamicFilters: ReportFilterDefinition[] =
    selectedReport?.filters?.filter((f) => f.key !== 'stationId') ?? [];
  // Wherever a report filters by control status it also takes an overload type. Add the control
  // here unless the catalog already declares it.
  const showOverloadTypeFilter =
    dynamicFilters.some((f) => f.key === 'controlStatus' || f.key === 'status') &&
    !dynamicFilters.some((f) => f.key === 'overloadType');

  const applyConfig = (config: SavedReportConfig) => {
    // Columns can be renamed or dropped from a report after a layout was saved.
    const known = new Set(selectedReport?.columns?.map((c) => c.key));
    const { stationId: savedStation, ...savedFilters } = parseSavedFilters(config.filtersJson);
    setSelectedColumns(config.columns.filter((key) => known.has(key)));
    setChartType(selectedReport?.chartOptions?.find((o) => o.key === config.chartType)?.key);
    setFilterValues(savedFilters);
    if (savedStation) setStationId(savedStation);
    setUseDefaults(false);
    setActiveConfigId(config.id);
  };

  // Open a report on its default layout, once, and never over changes the user has started.
  const defaultCheckedFor = useRef('');
  useEffect(() => {
    const report = `${selectedModule}::${selectedReportType}`;
    if (!savedConfigsData || !selectedReport || defaultCheckedFor.current === report) return;
    defaultCheckedFor.current = report;
    const preferred = savedConfigsData.find((c) => c.isDefault);
    if (preferred && useDefaults) {
      applyConfig(preferred);
      toast.info(`Using the default layout "${preferred.name}"`);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedConfigsData, selectedReport]);

  const activeConfig = savedConfigs.find((c) => c.id === activeConfigId);
  const noColumns = !useDefaults && !!selectedReport?.columns?.length && selectedColumns.length === 0;
  const datesReversed = !!dateFrom && !!dateTo && dateFrom > dateTo;

  const layoutRequest = (name: string, isDefault: boolean) => ({
    name,
    module: selectedModule,
    reportType: selectedReportType,
    columns: selectedColumns,
    chartType,
    filtersJson: JSON.stringify({ ...filterValues, stationId }),
    isDefault,
  });

  const handleSaveConfig = async () => {
    const name = configName.trim();
    if (!name || !selectedReport || noColumns) return;
    if (savedConfigs.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      toast.error(`"${name}" already exists. Open it and save your changes, or use another name.`);
      return;
    }
    try {
      const saved = await saveConfigMutation.mutateAsync(layoutRequest(name, false));
      setActiveConfigId(saved.id);
      setConfigName('');
      toast.success('Report layout saved');
    } catch {
      toast.error('Failed to save report layout');
    }
  };

  const handleUpdateConfig = async () => {
    if (!activeConfig || noColumns) return;
    try {
      await updateConfigMutation.mutateAsync({
        id: activeConfig.id,
        request: layoutRequest(activeConfig.name, activeConfig.isDefault),
      });
      toast.success(`"${activeConfig.name}" updated`);
    } catch {
      toast.error('Failed to update report layout');
    }
  };

  const handleToggleDefault = async (config: SavedReportConfig) => {
    const { name, module, reportType, columns, chartType: savedChart, filtersJson, isDefault } = config;
    try {
      await updateConfigMutation.mutateAsync({
        id: config.id,
        request: { name, module, reportType, columns, chartType: savedChart, filtersJson, isDefault: !isDefault },
      });
      toast.success(isDefault ? `"${name}" is no longer the default` : `"${name}" now opens by default`);
    } catch {
      toast.error('Failed to change the default layout');
    }
  };

  const handleDeleteConfig = async () => {
    if (!configToDelete) return;
    const { id, name } = configToDelete;
    setConfigToDelete(null);
    try {
      await deleteConfigMutation.mutateAsync(id);
      if (activeConfigId === id) setActiveConfigId(null);
      toast.success(`"${name}" deleted`);
    } catch {
      toast.error('Failed to delete report layout');
    }
  };

  const handleGenerate = async (format: 'pdf' | 'csv' | 'xlsx') => {
    if (!selectedReport || noColumns || datesReversed) return;
    try {
      const result = await downloadMutation.mutateAsync({
        module: selectedModule,
        reportType: selectedReportType,
        filters: {
          format,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          stationId,
          countyId: filterValues.countyId,
          subcountyId: filterValues.subcountyId,
          roadId: filterValues.roadId,
          weighingType: filterValues.weighingType,
          status: filterValues.status,
          controlStatus: filterValues.controlStatus,
          overloadType: filterValues.overloadType,
          useDefaults,
          columns: useDefaults ? undefined : selectedColumns,
          chartType: useDefaults ? undefined : chartType,
        },
      });

      if (format === 'pdf') {
        setPreviewBlob(result.blob);
        setPreviewFileName(result.fileName);
        setPreviewOpen(true);
      } else {
        triggerBlobDownload(result.blob, result.fileName);
        toast.success(`${format === 'xlsx' ? 'Excel' : 'CSV'} report downloaded`, {
          action: {
            label: 'Share',
            onClick: () => {
              setPreviewBlob(result.blob);
              setPreviewFileName(result.fileName);
              setPreviewOpen(true);
            },
          },
        });
      }
    } catch (error) {
      toast.error(await reportErrorMessage(error));
    }
  };

  const isGenerating = downloadMutation.isPending;
  const generatingFormat = isGenerating ? downloadMutation.variables?.filters.format : undefined;
  const formats = REPORT_FORMATS.filter(
    (f) => !selectedReport?.supportedFormats?.length || selectedReport.supportedFormats.includes(f.format)
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Custom Report Builder</CardTitle>
          <CardDescription>
            Pick a report, choose its columns and put them in the order you want. Save the layout to
            use it again.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2 sm:col-span-2 lg:col-span-2">
              <Label>Report</Label>
              <Select
                value={selectedModule && selectedReportType ? `${selectedModule}::${selectedReportType}` : ''}
                onValueChange={handleSelectReport}
                disabled={catalogLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a report..." />
                </SelectTrigger>
                <SelectContent>
                  {catalog?.modules?.filter((m) => m.reports.length > 0).map((m) => (
                    <SelectGroup key={m.module}>
                      <SelectLabel>{m.displayName}</SelectLabel>
                      {m.reports.map((r) => (
                        <SelectItem key={`${m.module}::${r.id}`} value={`${m.module}::${r.id}`}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              {selectedReport?.description && (
                <p className="text-xs text-muted-foreground">{selectedReport.description}</p>
              )}
            </div>
            <div className="space-y-2">
              <StationSelectFilter label="Station" value={stationId} onValueChange={setStationId} />
            </div>
          </div>

          <DateRangePicker
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            className="grid grid-cols-2 gap-3 sm:w-1/2"
          />
          {datesReversed && (
            <p className="text-sm text-destructive">The start date is after the end date.</p>
          )}

          {dynamicFilters.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Drill-down filters for this report</Label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {dynamicFilters.map((f) => {
                  if (f.kind === 'county') {
                    return (
                      <CountySelectFilter
                        key={f.key}
                        label={f.label}
                        value={filterValues[f.key]}
                        onValueChange={(v) => setFilterValue(f.key, v)}
                      />
                    );
                  }
                  if (f.kind === 'subcounty') {
                    return (
                      <SubcountySelectFilter
                        key={f.key}
                        label={f.label}
                        value={filterValues[f.key]}
                        countyId={filterValues.countyId}
                        onValueChange={(v) => setFilterValue(f.key, v)}
                      />
                    );
                  }
                  if (f.kind === 'road') {
                    return (
                      <RoadSelectFilter
                        key={f.key}
                        label={f.label}
                        value={filterValues[f.key]}
                        countyId={filterValues.countyId}
                        onValueChange={(v) => setFilterValue(f.key, v)}
                      />
                    );
                  }
                  if (f.kind === 'select' && f.options?.length) {
                    return (
                      <div key={f.key} className="space-y-2">
                        <Label className="text-xs text-gray-500">{f.label}</Label>
                        <Select
                          value={filterValues[f.key] ?? 'all'}
                          onValueChange={(v) => setFilterValue(f.key, v === 'all' ? undefined : v)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder={`All ${f.label.toLowerCase()}`} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All {f.label.toLowerCase()}</SelectItem>
                            {f.options.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  }
                  return null;
                })}
                {showOverloadTypeFilter && (
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">Overload type</Label>
                    <Select
                      value={filterValues.overloadType ?? 'all'}
                      onValueChange={(v) => setFilterValue('overloadType', v === 'all' ? undefined : v)}
                    >
                      <SelectTrigger className="h-10" aria-label="Overload type">
                        <SelectValue placeholder="All overload types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All overload types</SelectItem>
                        {OVERLOAD_TYPE_FILTER_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedReport && savedConfigs.length > 0 && (
            <div className="space-y-2">
              <Label>Saved layouts</Label>
              <div className="flex flex-wrap gap-2">
                {savedConfigs.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      'flex items-center gap-1.5 rounded-md border px-2 py-1',
                      c.id === activeConfigId ? 'border-primary bg-primary/5' : 'bg-muted/40'
                    )}
                  >
                    <button
                      type="button"
                      className="text-sm hover:underline"
                      aria-pressed={c.id === activeConfigId}
                      onClick={() => {
                        applyConfig(c);
                        toast.success(`Applied "${c.name}"`);
                      }}
                    >
                      {c.name}
                    </button>
                    <button
                      type="button"
                      aria-label={c.isDefault ? `Stop opening ${c.name} by default` : `Open ${c.name} by default`}
                      title={c.isDefault ? 'Opens by default' : 'Open by default'}
                      disabled={updateConfigMutation.isPending}
                      onClick={() => handleToggleDefault(c)}
                      className="text-muted-foreground hover:text-amber-500"
                    >
                      <Star className={cn('h-3.5 w-3.5', c.isDefault && 'fill-amber-400 text-amber-500')} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setConfigToDelete(c)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedReport && (
            <div className="flex items-center gap-3 rounded-md border p-3">
              <Switch checked={useDefaults} onCheckedChange={setUseDefaults} id="use-defaults" />
              <Label htmlFor="use-defaults" className="cursor-pointer">
                Use Recommended Defaults
              </Label>
              <span className="text-xs text-muted-foreground">
                {useDefaults
                  ? 'Generates the standard layout for this report.'
                  : 'Choose and order the columns below.'}
              </span>
            </div>
          )}

          {selectedReport && !useDefaults && (
            <div className="space-y-4 rounded-md border p-4">
              {selectedReport.columns && selectedReport.columns.length > 0 ? (
                <ReportColumnPicker
                  columns={selectedReport.columns}
                  selected={selectedColumns}
                  onChange={setSelectedColumns}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  This report doesn&apos;t offer a choice of columns. It uses its standard ones.
                </p>
              )}

              {selectedReport.chartOptions && selectedReport.chartOptions.length > 0 && (
                <div className="space-y-2">
                  <Label>Chart visuals</Label>
                  <Select value={chartType ?? ''} onValueChange={setChartType}>
                    <SelectTrigger className="sm:w-1/2">
                      <SelectValue placeholder="Select chart option..." />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedReport.chartOptions.map((opt) => (
                        <SelectItem key={opt.key} value={opt.key}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex flex-wrap items-end gap-2">
                {activeConfig && (
                  <Button
                    variant="outline"
                    onClick={handleUpdateConfig}
                    disabled={noColumns || updateConfigMutation.isPending}
                  >
                    <Save className="h-4 w-4 mr-1.5" />
                    Save changes to &quot;{activeConfig.name}&quot;
                  </Button>
                )}
                <div className="min-w-48 flex-1 space-y-2">
                  <Label htmlFor="layout-name">Save as a new layout</Label>
                  <Input
                    id="layout-name"
                    maxLength={150}
                    value={configName}
                    onChange={(e) => setConfigName(e.target.value)}
                    placeholder="e.g. Nairobi station monthly review"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={handleSaveConfig}
                  disabled={!configName.trim() || noColumns || saveConfigMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Save
                </Button>
              </div>
            </div>
          )}

          {selectedReport && (
            <div className="flex flex-wrap gap-2 pt-2">
              {formats.map(({ format, label, icon: Icon }) => (
                <Button
                  key={format}
                  variant="outline"
                  disabled={isGenerating || noColumns || datesReversed}
                  onClick={() => handleGenerate(format)}
                >
                  {generatingFormat === format ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <Icon className="h-4 w-4 mr-1.5" />
                  )}
                  {label}
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!configToDelete} onOpenChange={(open) => !open && setConfigToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{configToDelete?.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              This layout is shared with everyone in your organisation and will be removed for all of them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep layout</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfig}>Delete layout</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ReportPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        blob={previewBlob}
        fileName={previewFileName}
        isLoading={downloadMutation.isPending}
      />
    </div>
  );
}
