'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { ReportColumnDefinition } from '@/lib/api/reports';

/** Past this many columns an A4 landscape page gets hard to read. */
const PDF_COMFORTABLE_COLUMNS = 14;

interface ReportColumnPickerProps {
  columns: ReportColumnDefinition[];
  /** Chosen column keys, in the order they appear in the report. */
  selected: string[];
  onChange: (selected: string[]) => void;
}

function moveColumn(keys: string[], from: number, to: number): string[] {
  if (from === to || to < 0 || to >= keys.length) return keys;
  const next = [...keys];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/**
 * Chooses report columns and their order. Rows can be dragged with a mouse; the arrow buttons do
 * the same for touch screens and the keyboard, where native dragging does not work.
 */
export function ReportColumnPicker({ columns, selected, onChange }: ReportColumnPickerProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const labelOf = (key: string) => columns.find((c) => c.key === key)?.label ?? key;
  const available = columns.filter((c) => !selected.includes(c.key));
  const defaults = columns.filter((c) => c.defaultSelected).map((c) => c.key);

  const endDrag = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>
          Columns ({selected.length} of {columns.length})
        </Label>
        <div className="flex flex-wrap gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={available.length === 0}
            onClick={() => onChange([...selected, ...available.map((c) => c.key)])}
          >
            Add all
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={selected.length === 0}
            onClick={() => onChange([])}
          >
            Clear
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(defaults)}>
            Reset to standard
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">
            In the report, left to right. Drag or use the arrows to reorder.
          </p>
          {selected.length === 0 ? (
            <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
              Add at least one column.
            </p>
          ) : (
            <ol className="max-h-96 space-y-1 overflow-y-auto" aria-label="Report columns in order">
              {selected.map((key, index) => {
                const label = labelOf(key);
                return (
                  <li
                    key={key}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      // Firefox only starts a drag that carries data.
                      e.dataTransfer.setData('text/plain', key);
                      setDragIndex(index);
                    }}
                    onDragOver={(e) => {
                      if (dragIndex === null) return;
                      e.preventDefault();
                      setOverIndex(index);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragIndex !== null) onChange(moveColumn(selected, dragIndex, index));
                      endDrag();
                    }}
                    onDragEnd={endDrag}
                    className={cn(
                      'flex items-center gap-2 rounded-md border bg-background px-2 py-1 text-sm',
                      dragIndex === index && 'opacity-50',
                      overIndex === index && dragIndex !== index && 'border-primary bg-primary/5'
                    )}
                  >
                    <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground" aria-hidden />
                    <span className="w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate" data-testid="column-label">{label}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Move ${label} up`}
                      disabled={index === 0}
                      onClick={() => onChange(moveColumn(selected, index, index - 1))}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Move ${label} down`}
                      disabled={index === selected.length - 1}
                      onClick={() => onChange(moveColumn(selected, index, index + 1))}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Remove ${label}`}
                      onClick={() => onChange(selected.filter((k) => k !== key))}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                );
              })}
            </ol>
          )}
          {selected.length > PDF_COMFORTABLE_COLUMNS && (
            <p className="text-xs text-amber-700">
              {selected.length} columns will be narrow in a PDF. Excel suits wide reports better.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">Not in the report. Select a column to add it.</p>
          {available.length === 0 ? (
            <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
              Every column is in the report.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {available.map((c) => (
                <Button
                  key={c.key}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 font-normal"
                  aria-label={`Add ${c.label}`}
                  onClick={() => onChange([...selected, c.key])}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  {c.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
