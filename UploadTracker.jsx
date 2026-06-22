import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pause, Play, X, CheckCircle2, Ban, UploadCloud } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { getFileMeta } from '@/utils/fileTypes';
import { formatBytes, formatSpeed, formatEta, pct } from '@/utils/format';
import { useUploadStore } from '@/store/useUploadStore';
import { useUIStore } from '@/store/useUIStore';
import { cn } from '@/lib/utils';

/** Live upload queue with per-item progress, speed and ETA. */
export function UploadTracker() {
  const queue = useUploadStore((s) => s.queue);
  const pause = useUploadStore((s) => s.pause);
  const resume = useUploadStore((s) => s.resume);
  const cancel = useUploadStore((s) => s.cancel);
  const remove = useUploadStore((s) => s.remove);
  const clearFinished = useUploadStore((s) => s.clearFinished);
  const addUploads = useUploadStore((s) => s.addUploads);
  const openPreview = useUIStore((s) => s.openPreview);

  const active = queue.filter((u) => u.status === 'uploading' || u.status === 'paused').length;

  const simulateUpload = () => {
    const n = 1 + Math.floor(Math.random() * 3);
    addUploads(Array.from({ length: n }, () => ({})));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <UploadCloud className="h-4 w-4 text-brand-primary" />
          Uploads {active > 0 && <span className="text-muted">· {active} active</span>}
        </h3>
        {queue.length > 0 && (
          <button onClick={clearFinished} className="text-xs text-muted hover:text-slate-100">
            Clear done
          </button>
        )}
      </div>

      <Button variant="secondary" size="sm" onClick={simulateUpload} className="w-full">
        <UploadCloud className="h-4 w-4" /> Simulate upload
      </Button>

      <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {queue.length === 0 && (
            <p className="py-4 text-center text-xs text-muted">No active uploads. Drop files or simulate one.</p>
          )}
          {queue.map((u) => {
            const meta = getFileMeta(u.fileType);
            const Icon = meta.icon;
            const percent = pct(u.uploaded, u.size);
            return (
              <motion.div
                key={u.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="glass rounded-xl p-2.5"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: `${meta.color}22`, color: meta.color }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  {u.status === 'done' ? (
                    <button
                      onClick={() => openPreview({
                        id: `file_up_${u.id}`,
                        name: u.name,
                        type: 'file',
                        fileType: u.fileType,
                        size: u.size,
                        modified: u.startedAt,
                        owner: 'You',
                        shared: false,
                        favorite: false,
                        trashed: false,
                        description: 'Uploaded just now.',
                      })}
                      className="min-w-0 flex-1 truncate text-left text-xs font-medium text-slate-200 hover:text-brand-primary hover:underline focus-visible:outline-none"
                      title="Click to view file"
                    >
                      {u.name}
                    </button>
                  ) : (
                    <p className="min-w-0 flex-1 truncate text-xs font-medium">{u.name}</p>
                  )}
                  <UploadControls u={u} pause={pause} resume={resume} cancel={cancel} remove={remove} />
                </div>

                <Progress
                  value={percent}
                  className="mt-2"
                  barClassName={cn(
                    u.status === 'done' && 'bg-brand-success',
                    u.status === 'canceled' && 'bg-brand-danger',
                    u.status === 'paused' && 'opacity-60'
                  )}
                />

                <div className="mt-1 flex items-center justify-between text-[11px] text-muted">
                  <span>
                    {formatBytes(u.uploaded)} / {formatBytes(u.size)}
                  </span>
                  <span>
                    {u.status === 'uploading' && (
                      <>
                        {formatSpeed(u.speed)} · ETA {formatEta((u.size - u.uploaded) / (u.speed || 1))}
                      </>
                    )}
                    {u.status === 'paused' && 'Paused'}
                    {u.status === 'done' && 'Completed'}
                    {u.status === 'canceled' && 'Canceled'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

function UploadControls({ u, pause, resume, cancel, remove }) {
  if (u.status === 'done') {
    return <CheckCircle2 className="h-4 w-4 text-brand-success" aria-label="Completed" />;
  }
  if (u.status === 'canceled') {
    return (
      <button onClick={() => remove(u.id)} aria-label="Remove" className="text-muted hover:text-slate-100">
        <X className="h-4 w-4" />
      </button>
    );
  }
  return (
    <div className="flex items-center gap-0.5">
      {u.status === 'uploading' ? (
        <button onClick={() => pause(u.id)} aria-label="Pause upload" className="rounded p-1 text-muted hover:bg-white/10 hover:text-slate-100">
          <Pause className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button onClick={() => resume(u.id)} aria-label="Resume upload" className="rounded p-1 text-muted hover:bg-white/10 hover:text-slate-100">
          <Play className="h-3.5 w-3.5" />
        </button>
      )}
      <button onClick={() => cancel(u.id)} aria-label="Cancel upload" className="rounded p-1 text-muted hover:bg-white/10 hover:text-brand-danger">
        <Ban className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
