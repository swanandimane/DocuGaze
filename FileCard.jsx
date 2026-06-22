import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import toast from 'react-hot-toast';
import { Star, MoreVertical, Users } from 'lucide-react';
import { DND_TYPES } from '@/features/dnd/itemTypes';
import { getFileMeta } from '@/utils/fileTypes';
import { formatBytes, timeAgo } from '@/utils/format';
import { SearchHighlight } from '@/components/SearchHighlight';
import { useFileStore } from '@/store/useFileStore';
import { cn } from '@/lib/utils';

/**
 * A single grid tile. Rendered inside a react-window cell, so it must apply the
 * `style` prop (absolute positioning) to its outer element. DnD: every item is
 * a drag source; folders are also drop targets with cycle-safe validation.
 */
function FileCardBase({ item, isSelected, query, style, onClick, onDoubleClick, onToggleFavorite, onMenu }) {
  const meta = getFileMeta(item.fileType);
  const Icon = meta.icon;
  const isFolder = item.type === 'folder';

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: DND_TYPES.FILE,
      item: () => {
        // Drag the whole selection if this item is part of it.
        const selected = useFileStore.getState().selectedIds;
        const ids = selected.includes(item.id) ? selected : [item.id];
        return { ids, label: ids.length > 1 ? `${ids.length} items` : item.name };
      },
      collect: (m) => ({ isDragging: m.isDragging() }),
    }),
    [item.id]
  );

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: DND_TYPES.FILE,
      canDrop: () => isFolder,
      drop: (dragged) => {
        const res = useFileStore.getState().moveItems(dragged.ids, item.id);
        if (res.ok) toast.success(`Moved to ${item.name}`);
        else toast.error(res.reason);
      },
      collect: (m) => ({ isOver: m.isOver({ shallow: true }), canDrop: m.canDrop() }),
    }),
    [item.id, isFolder]
  );

  const attach = (node) => {
    drag(node);
    if (isFolder) drop(node);
  };

  return (
    <div style={style} className="p-2">
      <div
        ref={attach}
        role="button"
        tabIndex={0}
        aria-label={`${meta.label} ${item.name}`}
        aria-selected={isSelected}
        onMouseDown={(e) => {
          if (e.button === 0) onClick(e);
        }}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onDoubleClick?.(e);
          if (e.key === ' ') {
            e.preventDefault();
            onClick?.(e);
          }
        }}
        className={cn(
          'group relative flex h-full cursor-pointer flex-col gap-3 rounded-2xl glass p-4 transition-all duration-200',
          'hover:shadow-glass-lg hover:border-white/20 dark:hover:bg-slate-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
          isSelected && 'ring-2 ring-brand-primary',
          isDragging && 'opacity-40',
          isOver && canDrop && 'ring-2 ring-brand-accent scale-[1.02]'
        )}
      >
        <div className="flex items-start justify-between">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ background: `${meta.color}22`, color: meta.color }}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-1">
            <button
              aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.();
              }}
              className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-white/10 hover:text-brand-warning group-hover:opacity-100 focus-visible:opacity-100"
            >
              <Star className={cn('h-4 w-4', item.favorite && 'fill-brand-warning text-brand-warning')} />
            </button>
            <button
              aria-label="More actions"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMenu?.(e);
              }}
              className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold" title={item.name}>
            <SearchHighlight text={item.name} query={query} />
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {isFolder ? 'Folder' : formatBytes(item.size)} · {timeAgo(item.modified)}
          </p>
        </div>

        <div className="mt-auto flex items-center gap-2">
          {item.shared && (
            <span className="inline-flex items-center gap-1 text-xs text-brand-accent">
              <Users className="h-3 w-3" /> Shared
            </span>
          )}
          {item.corrupted && (
            <span className="text-xs text-brand-warning">⚠ corrupted</span>
          )}
        </div>
      </div>
    </div>
  );
}

export const FileCard = React.memo(FileCardBase);
