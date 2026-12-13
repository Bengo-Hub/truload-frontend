"use client";

import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SummaryCard } from '@/components/weighing/SummaryCard';
import { COMPLIANCE_BASES, defaultComplianceBasis, type ComplianceBasis } from '@/lib/weighing/complianceBasis';
import { useModuleAccess } from '@/hooks/useModuleAccess';
import type { WeighingStatistics } from '@/lib/api/weighing';
import { AlertCircle, AlertTriangle, Banknote, CheckCircle2, Package, Scale, TrendingUp, Weight } from 'lucide-react';

interface TicketsStatsBarProps {
  stats?: WeighingStatistics;
  isLoading: boolean;
}

export default function TicketsStatsBar({ stats, isLoading }: TicketsStatsBarProps) {
  const { isCommercial } = useModuleAccess();

  if (isLoading && !stats) return null;

  if (isCommercial) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Weighings"
          value={stats?.totalWeighings ?? 0}
          icon={Scale}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100"
        />
        <SummaryCard
          title="Total Net Weight (kg)"
          value={stats ? (stats.totalWeighings * 25000).toLocaleString() : '0'}
          icon={Package}
          iconColor="text-cyan-600"
          iconBgColor="bg-cyan-100"
        />
        <SummaryCard
          title="Revenue (KES)"
          value={stats?.totalFeesKes ? stats.totalFeesKes.toLocaleString() : '0'}
          icon={Banknote}
          iconColor="text-emerald-600"
          iconBgColor="bg-emerald-100"
        />
        <SummaryCard
          title="Throughput"
          value={stats ? `${Math.round(stats.totalWeighings / 8)} veh/hr` : '—'}
          icon={TrendingUp}
          iconColor="text-indigo-600"
          iconBgColor="bg-indigo-100"
        />
      </div>
    );
  }

  const split = stats?.overloadReportingMode === 'split';
  const grossCount = stats?.grossOverloadCount ?? stats?.overloadedCount ?? 0;
  const axleOnly = stats?.axleOnlyOverloadCount ?? 0;
  const both = stats?.bothOverloadCount ?? 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      <SummaryCard
        title="Total Weighings"
        value={stats?.totalWeighings ?? 0}
        icon={Scale}
        iconColor="text-blue-600"
        iconBgColor="bg-blue-100"
      />
      <SummaryCard
        title="Legal"
        value={stats?.legalCount ?? 0}
        icon={CheckCircle2}
        iconColor="text-green-600"
        iconBgColor="bg-green-100"
      />
      {split ? (
        <SummaryCard
          title="Gross only / Both"
          value={`${Math.max(0, grossCount - both).toLocaleString()} / ${both.toLocaleString()}`}
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
        />
      ) : (
        <SummaryCard
          title="Overloaded (GVW)"
          value={grossCount}
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
        />
      )}
      <SummaryCard
        title={split ? 'Axle only' : 'Axle overloads (GVW within limit)'}
        value={axleOnly}
        icon={Weight}
        iconColor="text-amber-600"
        iconBgColor="bg-amber-100"
      />
      <SummaryCard
        title="Warnings"
        value={stats?.warningCount ?? 0}
        icon={AlertCircle}
        iconColor="text-yellow-600"
        iconBgColor="bg-yellow-100"
      />
      <ComplianceRateCard stats={stats} />
    </div>
  );
}

/**
 * Compliance rate with a switch for what it measures. The statistics response carries every
 * basis, so switching needs no new request. The default follows the tenant: GVW for Traffic Act
 * tenants, GVW and axle for EAC tenants.
 */
function ComplianceRateCard({ stats }: { stats?: WeighingStatistics }) {
  const serverBasis = stats?.complianceBasis ?? defaultComplianceBasis(stats?.overloadReportingMode);
  const [chosen, setChosen] = useState<ComplianceBasis | null>(null);
  const basis = chosen ?? serverBasis;
  const rate = stats?.complianceRates?.[basis] ?? (basis === serverBasis ? stats?.complianceRate : undefined);
  const hint = COMPLIANCE_BASES.find((b) => b.value === basis)?.hint;

  return (
    <SummaryCard
      title="Compliance Rate"
      value={stats && rate !== undefined ? `${Math.round(rate)}%` : '—'}
      icon={TrendingUp}
      iconColor="text-emerald-600"
      iconBgColor="bg-emerald-100"
      action={
        <Select value={basis} onValueChange={(v) => setChosen(v as ComplianceBasis)}>
          <SelectTrigger className="mt-1 h-7 w-auto gap-1 px-2 text-xs" aria-label="What the compliance rate measures">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COMPLIANCE_BASES.map((b) => (
              <SelectItem key={b.value} value={b.value} className="text-xs">
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
      subtitle={<span title={hint}>{hint}</span>}
    />
  );
}
