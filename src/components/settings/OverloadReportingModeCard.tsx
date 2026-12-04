'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, Loader2, Save } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useOverloadReportingSetting,
  useUpdateOverloadReportingSetting,
} from '@/hooks/queries/useSettingsQueries';

/** Admin control for how overloads are counted in dashboards, ticket stats and reports. */
export function OverloadReportingModeCard() {
  const { data, isLoading, error } = useOverloadReportingSetting();
  const update = useUpdateOverloadReportingSetting();
  const [mode, setMode] = useState<'gross' | 'split'>('gross');

  useEffect(() => {
    if (data) setMode(data.mode);
  }, [data]);

  const handleSave = async () => {
    try {
      await update.mutateAsync(mode);
      toast.success('Overload reporting mode saved');
    } catch {
      toast.error('Failed to save the overload reporting mode');
    }
  };

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm font-medium">Overload reporting</p>
        {data?.isDefault && <Badge variant="outline" className="text-xs">Default</Badge>}
      </div>
      <p className="text-xs text-muted-foreground">
        Gross mode counts a vehicle as overloaded when its GVW is over the limit (Traffic Act) and shows axle
        overloads with the GVW inside the limit as a separate figure. Split mode shows gross only, axle only and
        both side by side.
      </p>
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      ) : error ? (
        <p className="text-xs text-red-600">Could not load the overload reporting setting.</p>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[260px] flex-1 space-y-2">
            <Label htmlFor="overload-reporting-mode">Mode</Label>
            <Select value={mode} onValueChange={(v) => setMode(v as 'gross' | 'split')}>
              <SelectTrigger id="overload-reporting-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gross">Gross (GVW) overloads first</SelectItem>
                <SelectItem value="split">Split: gross, axle only and both</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSave} disabled={update.isPending || mode === data?.mode}>
            {update.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save
          </Button>
        </div>
      )}
    </Card>
  );
}
