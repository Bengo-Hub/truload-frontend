"use client";

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  className?: string;
  /** Small line under the value, e.g. what a rate measures. */
  subtitle?: ReactNode;
  /** Control shown under the title, e.g. a basis switch. */
  action?: ReactNode;
}

/**
 * Reusable summary card component for displaying metrics.
 * Used in Yard List and Tags tabs.
 */
export function SummaryCard({
  title,
  value,
  icon: Icon,
  iconColor = 'text-gray-600',
  iconBgColor = 'bg-gray-100',
  className,
  subtitle,
  action,
}: SummaryCardProps) {
  return (
    <Card className={cn('border border-gray-200 rounded-xl', className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm text-gray-500">{title}</p>
            {action}
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 truncate">{subtitle}</p>}
          </div>
          <div className={cn('h-10 w-10 rounded-full flex items-center justify-center', iconBgColor)}>
            <Icon className={cn('h-5 w-5', iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
