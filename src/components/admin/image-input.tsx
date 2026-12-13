'use client';

/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary uploaded/remote URLs */
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ImageRef } from '@/lib/validation/common';
import { cn } from '@/lib/utils';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif';
const MAX = 5 * 1024 * 1024;

export async function uploadImage(file: File): Promise<ImageRef> {
  if (file.size > MAX) throw new Error('Images must be 5 MB or smaller');
  const body = new FormData();
  body.set('kind', 'image');
  body.set('file', file);
  const res = await fetch('/api/admin/upload', { method: 'POST', body, credentials: 'same-origin' });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; image?: ImageRef };
  if (!res.ok || !json.ok || !json.image) throw new Error(json.error ?? 'Upload failed');
  return json.image;
}

export function ImageInput({
  value,
  onChange,
  label,
  invalid,
}: {
  value: ImageRef | null | undefined;
  onChange: (v: ImageRef | null) => void;
  label: string;
  invalid?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-4 rounded-xl border border-dashed border-line-strong bg-bg/40 p-3',
          invalid && 'border-danger',
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void onFile(e.dataTransfer.files[0]);
        }}
      >
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-elevated">
          {value?.url ? <img src={value.url} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="text-subtle" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{value?.url ? value.url : 'Drop an image here or choose a file (max 5 MB)'}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-surface-strong px-3 py-1.5 text-xs ring-1 ring-line-strong hover:ring-accent disabled:opacity-60"
            >
              {busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              {busy ? 'Uploading…' : value?.url ? 'Replace' : 'Upload'}
            </button>
            {value?.url && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-danger hover:bg-danger/10"
              >
                <Trash2 size={13} /> Remove
              </button>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label={`Upload ${label}`}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function ImagesInput({ value, onChange, label }: { value: ImageRef[]; onChange: (v: ImageRef[]) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    const added: ImageRef[] = [];
    for (const f of Array.from(files).slice(0, 12 - value.length)) {
      try {
        added.push(await uploadImage(f));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Upload failed');
      }
    }
    onChange([...value, ...added]);
    setBusy(false);
    if (input.current) input.current.value = '';
  }

  return (
    <div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {value.map((img, i) => (
          <li key={`${img.url}-${i}`} className="group relative aspect-video overflow-hidden rounded-lg border border-line bg-elevated">
            <img src={img.url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              aria-label={`Remove screenshot ${i + 1}`}
              className="absolute top-1 right-1 rounded-md bg-bg/80 p-1 text-danger opacity-0 transition group-hover:opacity-100 focus:opacity-100"
            >
              <Trash2 size={13} />
            </button>
          </li>
        ))}
        {value.length < 12 && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="grid aspect-video w-full place-items-center rounded-lg border border-dashed border-line-strong text-xs text-muted hover:border-accent hover:text-fg"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <span className="flex items-center gap-1"><ImagePlus size={15} /> Add</span>}
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept={ACCEPT} multiple className="sr-only" aria-label={`Upload ${label}`} onChange={(e) => void onFiles(e.target.files)} />
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
