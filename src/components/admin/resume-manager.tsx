'use client';

import { CheckCircle2, Download, Eye, EyeOff, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, GlassCard } from '@/components/ui/primitives';
import { formatDateTime } from '@/lib/utils';
import type { ResumeItem } from '@/modules/resume/resume.repository';
import { activateResume, deleteResume, setResumeVisibility } from '@/modules/resume/resume.actions';
import { toast, toastResult } from './toast';

const MAX = 10 * 1024 * 1024;
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function ResumeManager({ items }: { items: ResumeItem[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [pending, start] = useTransition();

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.type !== 'application/pdf') return toast('error', 'Only PDF files are accepted');
    if (file.size > MAX) return toast('error', 'The PDF must be 10 MB or smaller');
    setUploading(true);
    try {
      const body = new FormData();
      body.set('kind', 'resume');
      body.set('visibility', hidden ? 'hidden' : 'public');
      body.set('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body, credentials: 'same-origin' });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? 'Upload failed');
      toast('success', 'Resume uploaded and set as active');
      router.refresh();
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  }

  const run = (fn: () => Promise<Parameters<typeof toastResult>[0]>) =>
    start(async () => {
      const res = await fn();
      toastResult(res);
      if (res.ok) router.refresh();
    });

  return (
    <div className="space-y-6">
      <GlassCard border={false} className="p-6">
        <h2 className="font-display font-semibold">Upload a new version</h2>
        <p className="mt-1 text-sm text-muted">PDF only, up to 10 MB. The file is checked for its PDF signature and rejected if it contains scripts or auto-run actions. The new upload becomes the active resume.</p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <input ref={input} type="file" accept="application/pdf" className="sr-only" id="resume-file" onChange={(e) => upload(e.target.files?.[0])} />
          <Button onClick={() => input.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Choose PDF
          </Button>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
            Upload as hidden (not downloadable by visitors)
          </label>
        </div>
      </GlassCard>

      {items.length === 0 ? (
        <EmptyState title="No resume uploaded yet" description="Upload your resume PDF to enable the download buttons on the site." icon={<FileText size={22} />} />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r._id}>
              <GlassCard border={false} className="flex flex-wrap items-center gap-4 p-4">
                <FileText size={22} className="text-cyan" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{r.filename}</p>
                  <p className="text-xs text-muted">
                    {kb(r.size)} · uploaded {formatDateTime(r.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {r.isActive && <Badge tone="success">Active</Badge>}
                  <Badge tone={r.visibility === 'public' ? 'accent' : 'muted'}>{r.visibility === 'public' ? 'Public' : 'Hidden'}</Badge>
                  <a href={`/api/resume?id=${r._id}`} target="_blank" rel="noopener" className="rounded-lg p-2 text-muted hover:bg-surface hover:text-fg" aria-label={`Preview ${r.filename}`}>
                    <Eye size={16} />
                  </a>
                  <a href={`/api/resume?id=${r._id}&download=1`} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-fg" aria-label={`Download ${r.filename}`}>
                    <Download size={16} />
                  </a>
                  {!r.isActive && (
                    <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => activateResume(r._id))}>
                      <CheckCircle2 size={14} /> Make active
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => run(() => setResumeVisibility(r._id, r.visibility === 'public' ? 'hidden' : 'public'))}
                  >
                    {r.visibility === 'public' ? <EyeOff size={14} /> : <Eye size={14} />} {r.visibility === 'public' ? 'Hide' : 'Publish'}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={pending}
                    onClick={() => {
                      if (confirm(`Delete “${r.filename}” permanently?`)) run(() => deleteResume(r._id));
                    }}
                    aria-label={`Delete ${r.filename}`}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </GlassCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
