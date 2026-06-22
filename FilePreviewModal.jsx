import React from 'react';
import { Star, Share2, Download } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { getFileMeta } from '@/utils/fileTypes';
import { formatBytes, formatDate } from '@/utils/format';
import { useUIStore } from '@/store/useUIStore';
import { useFileStore } from '@/store/useFileStore';

/**
 * Preview content. For a corrupted file we deliberately throw — the wrapping
 * ErrorBoundary catches it and shows the "Unable to preview" fallback with
 * metadata, demonstrating the broken-file safety requirement without crashing.
 */
function PreviewContent({ item }) {
  if (item.corrupted) {
    throw new Error('Corrupted file stream');
  }
  const meta = getFileMeta(item.fileType);
  const Icon = meta.icon;
  return (
    <div
      className="flex h-56 items-center justify-center rounded-2xl"
      style={{ background: `linear-gradient(135deg, ${meta.color}33, ${meta.color}10)` }}
    >
      <Icon className="h-20 w-20" style={{ color: meta.color }} />
    </div>
  );
}

export function FilePreviewModal() {
  const item = useUIStore((s) => s.previewItem);
  const closePreview = useUIStore((s) => s.closePreview);
  const toggleFavorite = useFileStore((s) => s.toggleFavorite);
  if (!item) return null;
  const meta = getFileMeta(item.fileType);

  return (
    <Dialog open={!!item} onClose={closePreview} className="max-w-2xl" labelledBy="preview-title">
      <div className="flex items-start justify-between pr-8">
        <div className="min-w-0">
          <h2 id="preview-title" className="truncate text-lg font-semibold">{item.name}</h2>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="secondary">{meta.label}</Badge>
            {item.shared && <Badge variant="accent">Shared</Badge>}
            {item.favorite && <Badge variant="warning">Favorite</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <ErrorBoundary file={item} resetKey={item.id}>
          <PreviewContent item={item} />
        </ErrorBoundary>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Meta label="Owner" value={item.owner} />
        <Meta label="Size" value={item.type === 'folder' ? '—' : formatBytes(item.size)} />
        <Meta label="Modified" value={formatDate(item.modified)} />
        <Meta label="Type" value={meta.label} />
      </dl>

      {item.description && <p className="mt-4 text-sm text-muted">{item.description}</p>}

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={() => toggleFavorite(item.id)}>
          <Star className="h-4 w-4" /> {item.favorite ? 'Unstar' : 'Star'}
        </Button>
        <Button variant="secondary">
          <Share2 className="h-4 w-4" /> Share
        </Button>
        <Button>
          <Download className="h-4 w-4" /> Download
        </Button>
      </div>
    </Dialog>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded-xl bg-white/5 px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 truncate font-medium">{value}</dd>
    </div>
  );
}
