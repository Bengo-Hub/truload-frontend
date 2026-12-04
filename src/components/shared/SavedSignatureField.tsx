'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Loader2, PenLine, Save, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { SignaturePad, type SignaturePadHandle } from '@/components/shared/SignaturePad';
import { getSignatureImage, type SignatureOwner } from '@/lib/api/settlements';
import { useDeleteSignature, useSaveSignature, useSignatureMeta } from '@/hooks/queries/useSettlementQueries';
import { useHasPermission } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export interface SignatureValue {
  useSavedSignature: boolean;
  signatureDataUrl?: string;
  saveToProfile: boolean;
}

export function isSignatureValueReady(value: SignatureValue | null | undefined): boolean {
  return !!value && (value.useSavedSignature || !!value.signatureDataUrl);
}

interface SavedSignatureFieldProps {
  /** Whose signature this is. Null when the person has no profile record, so nothing can be saved. */
  owner: SignatureOwner | null;
  label?: string;
  disabled?: boolean;
  /**
   * capture (default): emits the chosen signature through onChange for a signing step.
   * manage: a profile card that saves a new signature straight to the profile.
   */
  mode?: 'capture' | 'manage';
  onChange?: (value: SignatureValue | null) => void;
  className?: string;
}

/**
 * Shows a person's saved signature with Use saved, Replace and Delete permanently, or a signing pad
 * when none is saved. Used by the settlement signing steps and by the profile page.
 */
export function SavedSignatureField({
  owner,
  label = 'Signature',
  disabled = false,
  mode = 'capture',
  onChange,
  className,
}: SavedSignatureFieldProps) {
  const { data: meta, isLoading: metaLoading } = useSignatureMeta(owner);
  const saveMutation = useSaveSignature();
  const deleteMutation = useDeleteSignature();
  // Officers manage their own signature; other people's saved signatures need signature.manage.
  const canManageOthers = useHasPermission('signature.manage');
  const canManage = owner === 'me' || canManageOthers;

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [drawnUrl, setDrawnUrl] = useState<string | null>(null);
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const padRef = useRef<SignaturePadHandle>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const hasSaved = !!owner && !!meta?.exists;
  const ownerKey = owner === 'me' ? 'me' : owner ? `${owner.ownerType}:${owner.ownerId}` : '';

  // Fetch the saved image as a blob and expose it through an object URL, revoked on change/unmount.
  useEffect(() => {
    if (!owner || !meta?.exists) {
      setImageUrl(null);
      return;
    }
    let cancelled = false;
    let url: string | null = null;
    setImageLoading(true);
    getSignatureImage(owner)
      .then((blob) => {
        if (cancelled || !blob) return;
        url = URL.createObjectURL(blob);
        setImageUrl(url);
      })
      .catch(() => {
        if (!cancelled) setImageUrl(null);
      })
      .finally(() => {
        if (!cancelled) setImageLoading(false);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
    // ownerKey stands in for owner so a new object with the same identity does not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerKey, meta?.exists, meta?.updatedAt]);

  // Show the pad straight away when there is nothing saved.
  useEffect(() => {
    if (!metaLoading && !hasSaved) setDrawing(true);
    if (!metaLoading && hasSaved) setDrawing(false);
  }, [metaLoading, hasSaved]);

  // Emit the current choice for the capture mode.
  useEffect(() => {
    if (mode !== 'capture') return;
    if (hasSaved && !drawing) {
      onChangeRef.current?.({ useSavedSignature: true, saveToProfile: false });
    } else if (drawnUrl) {
      onChangeRef.current?.({
        useSavedSignature: false,
        signatureDataUrl: drawnUrl,
        saveToProfile: !!owner && saveToProfile,
      });
    } else {
      onChangeRef.current?.(null);
    }
  }, [mode, hasSaved, drawing, drawnUrl, saveToProfile, owner]);

  const handleSaveToProfile = useCallback(async () => {
    if (!owner) return;
    const dataUrl = padRef.current?.toDataUrl();
    if (!dataUrl) {
      toast.error('Draw a signature first');
      return;
    }
    try {
      await saveMutation.mutateAsync({ owner, signatureDataUrl: dataUrl });
      toast.success('Signature saved');
      setDrawnUrl(null);
      setDrawing(false);
    } catch {
      toast.error('Could not save the signature');
    }
  }, [owner, saveMutation]);

  const handleDelete = useCallback(async () => {
    if (!owner) return;
    try {
      await deleteMutation.mutateAsync(owner);
      toast.success('Saved signature deleted');
      setConfirmDelete(false);
      setDrawnUrl(null);
      setDrawing(true);
    } catch {
      toast.error('Could not delete the signature');
    }
  }, [owner, deleteMutation]);

  if (owner && metaLoading) {
    return (
      <div className={cn('flex items-center gap-2 text-sm text-gray-500', className)}>
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading saved signature...
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        {hasSaved && meta?.updatedAt && (
          <span className="text-xs text-gray-500">
            Saved {new Date(meta.updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      {hasSaved && !drawing && (
        <div className="space-y-2">
          <div className="flex h-32 items-center justify-center rounded-md border bg-white p-2">
            {imageLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            ) : imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt={`${label} on file`} className="max-h-28 max-w-full object-contain" />
            ) : (
              <span className="text-xs text-gray-400">Signature image unavailable</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'capture' && (
              <span className="mr-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Using saved signature
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawing(true)}
              disabled={disabled}
            >
              <PenLine className="mr-1 h-3.5 w-3.5" />
              Replace
            </Button>
            {canManage && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setConfirmDelete(true)}
                disabled={disabled || deleteMutation.isPending}
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Delete permanently
              </Button>
            )}
          </div>
        </div>
      )}

      {drawing && (
        <div className="space-y-2">
          <SignaturePad ref={padRef} label={label} disabled={disabled} onChange={setDrawnUrl} />
          <div className="flex flex-wrap items-center gap-3">
            {mode === 'capture' && owner && (
              <label className="mr-auto flex items-center gap-2 text-sm">
                <Checkbox
                  checked={saveToProfile}
                  onCheckedChange={(v) => setSaveToProfile(v === true)}
                  disabled={disabled}
                />
                {hasSaved ? 'Replace the saved signature for next time' : 'Save to profile for next time'}
              </label>
            )}
            {hasSaved && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDrawnUrl(null);
                  setDrawing(false);
                }}
                disabled={disabled}
              >
                <X className="mr-1 h-3.5 w-3.5" />
                Use saved
              </Button>
            )}
            {mode === 'manage' && owner && (
              <Button
                type="button"
                size="sm"
                onClick={handleSaveToProfile}
                disabled={disabled || !drawnUrl || saveMutation.isPending}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="mr-1 h-3.5 w-3.5" />
                )}
                Save signature
              </Button>
            )}
          </div>
        </div>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete saved signature?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the saved signature permanently. Documents already signed keep their own
              copy. A new signature will be needed next time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleDelete();
              }}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
