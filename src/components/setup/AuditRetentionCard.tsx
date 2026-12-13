'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Archive, Download, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useHasPermission } from '@/hooks/useAuth';
import {
  downloadAuditLogExport,
  getAuditLogExports,
  getAuditRetention,
  updateAuditRetention,
  type AuditLogExport,
} from '@/lib/api/auditLog';

const KEYS = { retention: ['audit-logs', 'retention'], exports: ['audit-logs', 'exports'] } as const;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * How long audit entries stay in the system, and the archives of older entries. Each night the
 * entries past the retention period are saved as a compressed CSV, tenant admins get an email with
 * a link here, and only then are the entries removed.
 */
export function AuditRetentionCard() {
  const queryClient = useQueryClient();
  const canEdit = useHasPermission('system.security_policy');
  const { data: retention } = useQuery({ queryKey: KEYS.retention, queryFn: getAuditRetention });
  const { data: exports = [], isLoading } = useQuery({ queryKey: KEYS.exports, queryFn: getAuditLogExports });
  const [days, setDays] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    if (retention) setDays(String(retention.retentionDays));
  }, [retention]);

  const save = useMutation({
    mutationFn: (value: number) => updateAuditRetention(value),
    onSuccess: (data) => {
      queryClient.setQueryData(KEYS.retention, data);
      toast.success(data.retentionDays === 0 ? 'Audit entries are now kept forever' : `Audit entries are kept for ${data.retentionDays} days`);
    },
    onError: (err: unknown) => {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message ?? 'Could not save the retention period');
    },
  });

  const parsed = Number(days);
  const valid = retention != null && Number.isInteger(parsed)
    && (parsed === 0 || (parsed >= retention.minDays && parsed <= retention.maxDays));

  const download = async (exp: AuditLogExport) => {
    setDownloading(exp.id);
    try {
      await downloadAuditLogExport(exp);
    } catch {
      toast.error('Could not download the archive');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Archive className="h-4 w-4" />
          Retention and archives
        </CardTitle>
        <CardDescription>
          Entries older than the retention period are saved nightly as a compressed CSV, admins are
          emailed a link, and the entries are then removed from the system. Set 0 to keep entries forever.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="audit-retention-days">Retention (days)</Label>
            <Input
              id="audit-retention-days"
              type="number"
              min={0}
              max={retention?.maxDays}
              value={days}
              onChange={(e) => setDays(e.target.value)}
              disabled={!canEdit}
              className="w-36"
            />
          </div>
          {canEdit && (
            <Button onClick={() => save.mutate(parsed)} disabled={!valid || save.isPending || parsed === retention?.retentionDays}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save
            </Button>
          )}
          {retention && (
            <p className="text-xs text-gray-500">
              0, or {retention.minDays} to {retention.maxDays} days. Platform default: {retention.platformDefaultDays} days.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Archives</p>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          ) : exports.length === 0 ? (
            <p className="text-sm text-gray-500">No archives yet.</p>
          ) : (
            <ul className="divide-y rounded-md border">
              {exports.map((exp) => (
                <li key={exp.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {exp.fromUtc.slice(0, 10)} to {exp.toUtc.slice(0, 10)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {exp.rowCount.toLocaleString()} entries, {formatSize(exp.sizeBytes)}, archived {exp.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => download(exp)} disabled={downloading === exp.id}>
                    {downloading === exp.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Download
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
