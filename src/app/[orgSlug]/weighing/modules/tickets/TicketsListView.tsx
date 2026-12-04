"use client";

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { WeighingTransaction } from '@/lib/api/weighing';
import { hardDeleteWeighingTransaction } from '@/lib/api/weighing';
import { cn } from '@/lib/utils';
import {
  mayFlagAxles,
  overloadTypeBadgeClass,
  overloadTypeLabel,
  ticketComplianceCode,
} from '@/lib/weighing/overloadType';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { Camera, Eye, Loader2, MapPin, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface TicketsListViewProps {
  tickets: WeighingTransaction[];
  isLoading: boolean;
  error: Error | null;
  canRead: boolean;
  canPrint: boolean;
  isCommercial?: boolean;
  onView?: (ticket: WeighingTransaction) => void;
  onPrint?: (ticket: WeighingTransaction) => void;
}

/** Status comes from the server's controlStatus and overloadType, never from a kg threshold. */
const getComplianceStatus = ticketComplianceCode;

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-KE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function DeckWeightCell({ measured, permissible }: { measured?: number; permissible?: number }) {
  if (!measured) return <TableCell className="text-xs text-center py-2 px-1">—</TableCell>;

  const isOverload = permissible != null && measured > permissible;
  const excess = permissible != null ? measured - permissible : 0;

  return (
    <TableCell className="text-xs text-center py-2 px-1 font-mono">
      <div className={cn(isOverload ? 'text-red-600 font-bold' : 'text-gray-900')}>
        {measured.toLocaleString()}
      </div>
      {permissible != null && (
        <div className="text-[10px] text-gray-400">({permissible.toLocaleString()})</div>
      )}
      {excess > 0 && (
        <div className="text-[10px] text-red-500 font-bold bg-red-50 rounded px-0.5">
          {excess.toLocaleString()}
        </div>
      )}
    </TableCell>
  );
}

function AxleWeightsCell({
  axles,
  flagAxles,
}: {
  axles?: WeighingTransaction['weighingAxles'];
  /** Only paint axles red when the server reports an axle group overload. */
  flagAxles: boolean;
}) {
  if (!axles || axles.length === 0) return <TableCell className="text-xs text-center py-2 px-1">—</TableCell>;

  return (
    <TableCell className="text-xs py-2 px-1 font-mono">
      <div className="space-y-0.5">
        {axles.map((axle) => {
          const overloaded = flagAxles && (axle.overloadKg ?? 0) > 0;
          return (
            <div key={axle.axleNumber} className="flex items-center gap-1">
              <span className="text-[10px] text-gray-400 w-5">A{axle.axleNumber}</span>
              <span className={cn(overloaded ? 'text-red-600 font-bold' : 'text-gray-900')}>
                {axle.measuredWeightKg.toLocaleString()}
              </span>
              <span className="text-[10px] text-gray-400">/{(axle.permissibleWeightKg ?? 0).toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </TableCell>
  );
}

function ComplianceIcon({ ticket }: { ticket: WeighingTransaction }) {
  const status = getComplianceStatus(ticket);
  const img = status === 'LEGAL'
    ? { src: '/images/weighing/greenbutton.png', alt: 'Compliant' }
    : status === 'OVERLOAD'
    ? { src: '/images/weighing/redbutton.jpg', alt: 'Overloaded' }
    : { src: '/images/weighing/tagged.png', alt: 'Warning' };

  return (
    <Image
      src={img.src}
      alt={img.alt}
      width={22}
      height={22}
      className="shrink-0"
    />
  );
}

export default function TicketsListView({
  tickets,
  isLoading,
  error,
  canRead,
  canPrint,
  isCommercial = false,
  onView,
  onPrint,
}: TicketsListViewProps) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isPlatformOwner = user?.isSuperUser === true;
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [hardDeleteTarget, setHardDeleteTarget] = useState<WeighingTransaction | null>(null);

  const hardDeleteMutation = useMutation({
    mutationFn: (id: string) => hardDeleteWeighingTransaction(id),
    onSuccess: () => {
      toast.success('Weight ticket permanently deleted');
      setHardDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['weighing-transactions'] });
    },
    onError: () => toast.error('Failed to permanently delete ticket'),
  });

  // Determine if we should show deck columns (static/multideck) or axle columns (mobile)
  const hasDeckTickets = useMemo(
    () => tickets.some(t => t.weighingType === 'static' || t.weighingType === 'multideck'),
    [tickets]
  );
  const hasMobileTickets = useMemo(
    () => tickets.some(t => t.weighingType === 'mobile'),
    [tickets]
  );
  // Show deck columns if any static/multideck tickets exist (or if no tickets loaded yet)
  const showDeckColumns = hasDeckTickets || (!hasMobileTickets && tickets.length === 0);
  // Show axle details column if any mobile tickets exist
  const showAxleDetails = hasMobileTickets;

  const commercialColCount = 11; // #, Ticket, Date, Vehicle, Transporter, Tare, Gross, Net, Cargo, Consignment, Actions
  const enforcementColCount = 18 + (showDeckColumns ? 4 : 0) + (showAxleDetails ? 1 : 0);
  const colCount = isCommercial ? commercialColCount : enforcementColCount;

  return (
    <Card className="border border-gray-200 rounded-xl">
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader>
            {isCommercial ? (
              <TableRow className="hover:bg-transparent border-b border-gray-200 bg-gray-50">
                <TableHead className="text-xs font-semibold text-gray-700 h-10 pl-3 w-8">#</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap">Ticket No.</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap">Date</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10">Vehicle</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden md:table-cell">Transporter</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 text-right">Tare (kg)</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 text-right">Gross (kg)</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 text-right">Net Weight (kg)</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden lg:table-cell">Cargo</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden lg:table-cell">Consignment</TableHead>
                <TableHead className="text-xs font-semibold text-gray-700 h-10 pr-3 text-right">Actions</TableHead>
              </TableRow>
            ) : (
            <TableRow className="hover:bg-transparent border-b border-gray-200 bg-gray-50">
              <TableHead className="text-xs font-semibold text-gray-700 h-10 pl-3 w-8">#</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 w-8" />
              <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap">Ticket No.</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden md:table-cell">Station</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap hidden lg:table-cell">Date Time</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10">Registration</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden xl:table-cell">Anprpic</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden xl:table-cell">ANPR</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap hidden xl:table-cell">Location</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap text-center hidden lg:table-cell">Time Taken (Secs)</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden xl:table-cell">Source/Dest.</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden lg:table-cell">User</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden xl:table-cell">Transporter</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden xl:table-cell">Cargo</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 hidden md:table-cell">Axle</TableHead>
              {showDeckColumns && (
                <>
                  <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center whitespace-nowrap">Deck A[KG]</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center whitespace-nowrap">Deck B[KG]</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center whitespace-nowrap">Deck C[KG]</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center whitespace-nowrap">Deck D[KG]</TableHead>
                </>
              )}
              {showAxleDetails && (
                <TableHead className="text-xs font-semibold text-gray-700 h-10 whitespace-nowrap">Axle Weights</TableHead>
              )}
              <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center">GVW [KG]</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 text-center whitespace-nowrap">Excess [KG]</TableHead>
              <TableHead className="text-xs font-semibold text-gray-700 h-10 pr-3 text-right">Actions</TableHead>
            </TableRow>
            )}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={colCount} className="text-center text-gray-500 py-8">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading transactions...
                  </div>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={colCount} className="text-center text-red-500 py-8">
                  Failed to load transactions. Please try again.
                </TableCell>
              </TableRow>
            ) : tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount} className="text-center text-gray-500 py-8">
                  No weighing transactions found.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket, idx) => {
                const compliance = getComplianceStatus(ticket);
                const excessKg = ticket.excessKg ?? Math.max(0, ticket.overloadKg);
                const isMobile = ticket.weighingType === 'mobile';

                // Commercial row layout: simplified weight-focused view
                if (isCommercial) {
                  const tareKg = ticket.tareWeightKg ?? 0;
                  const grossKg = ticket.gvwMeasuredKg;
                  const netKg = grossKg - tareKg;
                  return (
                    <TableRow key={ticket.id} className="hover:bg-gray-50/50 border-b border-gray-100">
                      <TableCell className="text-xs text-gray-500 py-2 pl-3">{idx + 1}</TableCell>
                      <TableCell className="py-2 px-2">
                        <a href="#" className="text-xs font-mono text-blue-600 hover:underline">{ticket.ticketNumber}</a>
                      </TableCell>
                      <TableCell className="text-xs text-gray-600 py-2 whitespace-nowrap">{formatDateTime(ticket.weighedAt)}</TableCell>
                      <TableCell className="text-xs font-mono font-semibold text-gray-900 py-2">{ticket.vehicleRegNumber}</TableCell>
                      <TableCell className="text-xs text-gray-600 py-2 hidden md:table-cell">
                        <div className="truncate max-w-[120px]">{ticket.transporterName ?? '--'}</div>
                      </TableCell>
                      <TableCell className="text-xs text-right py-2 font-mono">{tareKg.toLocaleString()}</TableCell>
                      <TableCell className="text-xs text-right py-2 font-mono">{grossKg.toLocaleString()}</TableCell>
                      <TableCell className="text-xs text-right py-2 font-mono font-bold text-blue-700">{netKg.toLocaleString()}</TableCell>
                      <TableCell className="text-xs text-gray-600 py-2 hidden lg:table-cell">
                        <div className="truncate max-w-[100px]">{ticket.cargoType ?? '--'}</div>
                      </TableCell>
                      <TableCell className="text-xs text-gray-600 py-2 hidden lg:table-cell">
                        <div className="truncate max-w-[100px]">{ticket.consignmentNumber ?? '--'}</div>
                      </TableCell>
                      <TableCell className="py-2 pr-3 text-right">
                        <div className="flex justify-end gap-0.5">
                          {canRead && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details" onClick={() => onView?.(ticket)}>
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {canPrint && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Print Ticket" onClick={() => onPrint?.(ticket)}>
                              <Printer className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                }

                return (
                  <TableRow key={ticket.id} className="hover:bg-gray-50/50 border-b border-gray-100">
                    {/* Row # */}
                    <TableCell className="text-xs text-gray-500 py-2 pl-3">{idx + 1}</TableCell>

                    {/* Compliance icon */}
                    <TableCell className="py-2 px-1">
                      <ComplianceIcon ticket={ticket} />
                    </TableCell>

                    {/* Ticket No */}
                    <TableCell className="py-2 px-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] text-gray-400">
                          {ticket.weighingType ? `${ticket.weighingType.charAt(0).toUpperCase() + ticket.weighingType.slice(1)}` : 'Static'}
                          {ticket.bound ? ` (${ticket.bound})` : ''}
                        </span>
                        <a href="#" className="text-xs font-mono text-blue-600 hover:underline">
                          {ticket.ticketNumber}
                        </a>
                        {ticket.reweighCycleNo > 1 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-purple-600">
                            <RotateCcw className="h-2.5 w-2.5" />R{ticket.reweighCycleNo}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Station */}
                    <TableCell className="text-xs text-gray-700 py-2 hidden md:table-cell">{ticket.stationCode ?? '—'}</TableCell>

                    {/* Date Time */}
                    <TableCell className="text-xs text-gray-600 py-2 whitespace-nowrap hidden lg:table-cell">
                      {formatDateTime(ticket.weighedAt)}
                    </TableCell>

                    {/* Registration */}
                    <TableCell className="text-xs font-mono font-semibold text-gray-900 py-2">
                      {ticket.vehicleRegNumber}
                    </TableCell>

                    {/* ANPR Pic */}
                    <TableCell className="py-2 px-1 hidden xl:table-cell">
                      {ticket.vehicleThumbnailUrl ? (
                        <img
                          src={ticket.vehicleThumbnailUrl}
                          alt="ANPR"
                          className="w-14 h-10 object-cover rounded border border-gray-200"
                        />
                      ) : (
                        <div className="w-14 h-10 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
                          <Camera className="h-3.5 w-3.5 text-gray-300" />
                        </div>
                      )}
                    </TableCell>

                    {/* ANPR Text */}
                    <TableCell className="text-xs font-mono text-gray-600 py-2 hidden xl:table-cell">
                      {ticket.anprRegistration ?? '—'}
                    </TableCell>

                    {/* Location */}
                    <TableCell className="text-xs py-2 hidden xl:table-cell">
                      {ticket.locationLat != null && ticket.locationLng != null ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline"
                          onClick={() => setMapCoords({ lat: ticket.locationLat!, lng: ticket.locationLng! })}
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="text-[11px]">{ticket.locationLat!.toFixed(4)}, {ticket.locationLng!.toFixed(4)}</span>
                        </button>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </TableCell>

                    {/* Time Taken */}
                    <TableCell className="text-xs text-gray-600 py-2 text-center font-mono hidden lg:table-cell">
                      {ticket.timeTakenSeconds != null
                        ? (() => { const m = Math.floor(ticket.timeTakenSeconds! / 60); const s = ticket.timeTakenSeconds! % 60; return m > 0 ? `${m}m ${s}s` : `${s}s`; })()
                        : '—'}
                    </TableCell>

                    {/* Source/Dest */}
                    <TableCell className="text-xs text-gray-600 py-2 hidden xl:table-cell">
                      {(ticket.sourceLocation || ticket.destinationLocation) ? (
                        <div className="space-y-0.5">
                          {ticket.sourceLocation && (
                            <div className="truncate max-w-[100px]">S: {ticket.sourceLocation}</div>
                          )}
                          {ticket.destinationLocation && (
                            <div className="truncate max-w-[100px]">D: {ticket.destinationLocation}</div>
                          )}
                        </div>
                      ) : '—'}
                    </TableCell>

                    {/* User */}
                    <TableCell className="text-xs text-gray-600 py-2 hidden lg:table-cell">
                      {ticket.weighedByUserName ?? '—'}
                    </TableCell>

                    {/* Transporter */}
                    <TableCell className="text-xs text-gray-600 py-2 hidden xl:table-cell">
                      <div className="truncate max-w-[100px]">{ticket.transporterName ?? '—'}</div>
                    </TableCell>

                    {/* Cargo */}
                    <TableCell className="text-xs text-gray-600 py-2 hidden xl:table-cell">
                      <div className="truncate max-w-[100px]">{ticket.cargoType ?? '—'}</div>
                    </TableCell>

                    {/* Axle Config */}
                    <TableCell className="text-xs text-gray-600 py-2 text-center hidden md:table-cell">
                      {ticket.axleConfiguration ?? '—'}
                    </TableCell>

                    {/* Deck A-D (only for static/multideck) */}
                    {showDeckColumns && (
                      <>
                        <DeckWeightCell measured={!isMobile ? ticket.deckAWeightKg : undefined} />
                        <DeckWeightCell measured={!isMobile ? ticket.deckBWeightKg : undefined} />
                        <DeckWeightCell measured={!isMobile ? ticket.deckCWeightKg : undefined} />
                        <DeckWeightCell measured={!isMobile ? ticket.deckDWeightKg : undefined} />
                      </>
                    )}

                    {/* Axle Weights (only for mobile) */}
                    {showAxleDetails && (
                      isMobile ? (
                        <AxleWeightsCell axles={ticket.weighingAxles} flagAxles={mayFlagAxles(ticket.overloadType)} />
                      ) : (
                        <TableCell className="text-xs text-center py-2 px-1">—</TableCell>
                      )
                    )}

                    {/* GVW */}
                    <TableCell className="text-xs text-center py-2 px-1 font-mono">
                      <div className={cn(
                        'font-bold',
                        compliance === 'LEGAL' ? 'text-green-600' : compliance === 'OVERLOAD' ? 'text-red-600' : 'text-yellow-600'
                      )}>
                        {ticket.gvwMeasuredKg.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        ({ticket.gvwPermissibleKg.toLocaleString()})
                      </div>
                    </TableCell>

                    {/* Excess */}
                    <TableCell className="text-xs text-center py-2 px-1 font-mono">
                      {excessKg > 0 ? (
                        <div className="text-red-600 font-bold">{excessKg.toLocaleString()}</div>
                      ) : ticket.overloadType === 'axle' && (ticket.axleOverloadKg ?? 0) > 0 ? (
                        <div className="text-amber-700 font-bold" title="Axle group overload">
                          {(ticket.axleOverloadKg ?? 0).toLocaleString()}
                        </div>
                      ) : (
                        <span className="text-green-600">0</span>
                      )}
                      {overloadTypeLabel(ticket.overloadType) && (
                        <span
                          className={cn(
                            'mt-0.5 inline-block rounded border px-1 text-[10px] font-semibold',
                            overloadTypeBadgeClass(ticket.overloadType)
                          )}
                        >
                          {overloadTypeLabel(ticket.overloadType)}
                        </span>
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="py-2 pr-3 text-right">
                      <div className="flex justify-end gap-0.5">
                        {canRead && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            title="View Details"
                            onClick={() => onView?.(ticket)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {canPrint && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            title="Print Ticket"
                            onClick={() => onPrint?.(ticket)}
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {isPlatformOwner && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            title="Permanently delete"
                            onClick={() => setHardDeleteTarget(ticket)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      {/* Hard Delete Dialog (superuser only) */}
      <Dialog open={!!hardDeleteTarget} onOpenChange={(open) => !open && setHardDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Permanently Delete Weight Ticket</DialogTitle>
            <DialogDescription>
              This will permanently remove ticket <strong>{hardDeleteTarget?.ticketNumber}</strong> and all its related data from the database. <strong>This action cannot be undone.</strong>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHardDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => hardDeleteTarget && hardDeleteMutation.mutate(hardDeleteTarget.id)}
              disabled={hardDeleteMutation.isPending}
            >
              {hardDeleteMutation.isPending ? 'Deleting...' : 'Delete Permanently'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Google Maps Modal */}
      <Dialog open={mapCoords !== null} onOpenChange={(open) => { if (!open) setMapCoords(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Weighing Location</DialogTitle>
          </DialogHeader>
          {mapCoords && (
            <div className="w-full aspect-video rounded overflow-hidden">
              <iframe
                title="Weighing Location Map"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${mapCoords.lat},${mapCoords.lng}&zoom=15`}
                allowFullScreen
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
