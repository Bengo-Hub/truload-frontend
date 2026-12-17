'use client';

/**
 * Lets a user who works at more than one station pick the station they are working at.
 * The choice is sent as X-Station-ID, so weighing and tickets follow the selected station,
 * without a new sign-in and without changing the user's primary station.
 *
 * The trigger is a compact button for the top bar. It opens a searchable picker: a centred dialog
 * on larger screens and a bottom sheet on phones. Stations are grouped (current, primary, others),
 * filtered by name, code, type or location, and navigable with the arrow keys, so the picker stays
 * usable when an organisation has hundreds of stations.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Check, ChevronsUpDown, Layers, MapPin, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMyStations } from '@/hooks/queries/useWeighingQueries';
import { useSelectedStationId, useSetWorkingStation } from '@/hooks/useWorkingStation';
import type { MyStation } from '@/lib/api/weighing';
import { getIsPlatformOwner } from '@/lib/auth/token';
import { weighableStations } from '@/lib/weighing/weighableStations';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';

const ALL_STATIONS = '__all__';

interface WorkingStationSwitcherProps {
  /** Show even when the user has only one station (used by the pick-a-station prompt). */
  alwaysShow?: boolean;
  /** Offer "All stations" and headquarters. Off where a weighing station is needed. */
  allowAllStations?: boolean;
  className?: string;
}

type Row =
  | { kind: 'all'; key: string }
  | { kind: 'station'; key: string; station: MyStation };

interface Section {
  title: string;
  rows: Row[];
}

function matches(station: MyStation, term: string): boolean {
  if (!term) return true;
  const haystack = [station.name, station.code, station.stationType, station.location]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return term
    .toLowerCase()
    .split(/\s+/)
    .every((part) => haystack.includes(part));
}

export function WorkingStationSwitcher({
  alwaysShow = false,
  allowAllStations = true,
  className,
}: WorkingStationSwitcherProps) {
  const user = useAuthStore((s) => s.user);
  const isPlatformOwner = typeof window !== 'undefined' && getIsPlatformOwner();
  const { data: myStations = [], isSuccess } = useMyStations(!!user && !isPlatformOwner);
  const stations = useMemo(
    () => (allowAllStations ? myStations : weighableStations(myStations)),
    [allowAllStations, myStations]
  );
  const selectedId = useSelectedStationId();
  const setWorkingStation = useSetWorkingStation();
  const isHqUser = !!user?.isHqUser;

  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Drop a saved station the user can no longer work at.
  useEffect(() => {
    if (!isSuccess || !selectedId) return;
    if (!myStations.some((s) => s.id === selectedId)) {
      setWorkingStation(null);
    }
  }, [isSuccess, selectedId, myStations, setWorkingStation]);

  const primary = stations.find((s) => s.isPrimary) ?? stations.find((s) => s.id === user?.stationId);
  const showAll = isHqUser && allowAllStations;
  // Without a selection: HQ users are on "all stations", everyone else works at their primary.
  const currentId = selectedId ?? (isHqUser ? (showAll ? ALL_STATIONS : null) : primary?.id ?? null);
  const current = stations.find((s) => s.id === currentId);

  const sections = useMemo<Section[]>(() => {
    const filtered = stations.filter((s) => matches(s, term));
    const others = filtered
      .filter((s) => s.id !== primary?.id)
      .sort((a, b) => a.name.localeCompare(b.name));
    const result: Section[] = [];
    if (showAll && (!term || 'all stations'.includes(term.toLowerCase()))) {
      result.push({ title: 'Reports', rows: [{ kind: 'all', key: ALL_STATIONS }] });
    }
    if (primary && filtered.some((s) => s.id === primary.id)) {
      result.push({ title: 'Primary station', rows: [{ kind: 'station', key: primary.id, station: primary }] });
    }
    if (others.length) {
      result.push({
        title: isHqUser ? `All stations (${others.length})` : `Your other stations (${others.length})`,
        rows: others.map((s) => ({ kind: 'station', key: s.id, station: s })),
      });
    }
    return result;
  }, [stations, term, primary, showAll, isHqUser]);

  const flatRows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);

  // Reset the highlighted row as the list changes.
  useEffect(() => {
    setActiveIndex(0);
  }, [term, open]);

  // Keep the highlighted row in view.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-row-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (!user || isPlatformOwner) return null;
  if (stations.length === 0) return null;
  if (!alwaysShow && stations.length <= 1) return null;

  const choose = (row: Row) => {
    const stationId = row.kind === 'all' ? null : row.station.id;
    setOpen(false);
    setTerm('');
    if (stationId === (selectedId ?? null) && row.kind !== 'all') return;
    setWorkingStation(stationId);
    toast.success(row.kind === 'all' ? 'Showing all stations' : `Working at ${row.station.name}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!flatRows.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flatRows.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const row = flatRows[activeIndex];
      if (row) choose(row);
    }
  };

  const triggerLabel = currentId === ALL_STATIONS ? 'All stations' : current?.name ?? 'Select station';

  let rowIndex = -1;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'group inline-flex h-9 min-w-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 text-left text-sm shadow-sm transition-colors',
          'hover:border-blue-300 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40',
          className
        )}
        aria-label={`Working station: ${triggerLabel}. Change station`}
        aria-haspopup="dialog"
      >
        {currentId === ALL_STATIONS ? (
          <Layers className="h-4 w-4 shrink-0 text-blue-600" />
        ) : current?.isHq ? (
          <Building2 className="h-4 w-4 shrink-0 text-blue-600" />
        ) : (
          <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
        )}
        <span className="min-w-0 flex-1 truncate font-medium text-gray-900">{triggerLabel}</span>
        {current && (
          <span className="hidden shrink-0 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-600 sm:inline">
            {current.code}
          </span>
        )}
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-gray-400 group-hover:text-gray-600" />
      </button>

      <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setTerm(''); }}>
        <DialogContent
          className={cn(
            'gap-0 overflow-hidden p-0 sm:max-w-lg',
            // Phones: a bottom sheet that uses the full width.
            'max-sm:bottom-0 max-sm:top-auto max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-2xl'
          )}
          onKeyDown={onKeyDown}
        >
          <DialogHeader className="space-y-1 border-b px-4 pb-3 pt-4 text-left">
            <DialogTitle className="text-base">Switch station</DialogTitle>
            <DialogDescription className="text-xs">
              {currentId === ALL_STATIONS
                ? 'Showing all stations. Pick a station to weigh.'
                : current
                  ? `Working at ${current.name}. Your primary station does not change.`
                  : 'Pick the station you are working at.'}
            </DialogDescription>
          </DialogHeader>

          <div className="border-b px-4 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={`Search ${stations.length} station${stations.length === 1 ? '' : 's'} by name, code or location`}
                className="h-10 pl-9"
                aria-label="Search stations"
              />
            </div>
          </div>

          <ScrollArea className="max-h-[60vh] sm:max-h-[420px]">
            <div ref={listRef} className="p-2" role="listbox" aria-label="Stations">
              {flatRows.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-gray-500">{`No station matches "${term}".`}</p>
              )}
              {sections.map((section) => (
                <div key={section.title} className="mb-1 last:mb-0">
                  <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    {section.title}
                  </p>
                  {section.rows.map((row) => {
                    rowIndex += 1;
                    const index = rowIndex;
                    const isActive = index === activeIndex;
                    const isCurrent = row.key === currentId;
                    return (
                      <button
                        key={row.key}
                        type="button"
                        role="option"
                        aria-selected={isCurrent}
                        data-row-index={index}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => choose(row)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                          isActive ? 'bg-blue-50' : 'hover:bg-gray-50',
                          isCurrent && 'ring-1 ring-inset ring-blue-200'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                            isCurrent ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                          )}
                        >
                          {row.kind === 'all' ? (
                            <Layers className="h-4 w-4" />
                          ) : row.station.isHq ? (
                            <Building2 className="h-4 w-4" />
                          ) : (
                            <MapPin className="h-4 w-4" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          {row.kind === 'all' ? (
                            <>
                              <span className="block truncate text-sm font-medium text-gray-900">All stations</span>
                              <span className="block truncate text-xs text-gray-500">Reports and dashboards only</span>
                            </>
                          ) : (
                            <>
                              <span className="flex items-center gap-2">
                                <span className="truncate text-sm font-medium text-gray-900">{row.station.name}</span>
                                {row.station.isPrimary && (
                                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                    Primary
                                  </span>
                                )}
                                {row.station.isHq && (
                                  <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                    HQ
                                  </span>
                                )}
                              </span>
                              <span className="block truncate text-xs text-gray-500">
                                <span className="font-mono">{row.station.code}</span>
                                {row.station.stationType && <> · {row.station.stationType}</>}
                                {row.station.location && <> · {row.station.location}</>}
                              </span>
                            </>
                          )}
                        </span>
                        {isCurrent && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="hidden items-center justify-between border-t bg-gray-50 px-4 py-2 text-[11px] text-gray-500 sm:flex">
            <span>↑ ↓ to move, Enter to choose</span>
            <span>Esc to close</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
