import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import toast from 'react-hot-toast';
import { Star, MoreVertical, Users, Check } from 'lucide-react';
import { DND_TYPES } from '@/features/dnd/itemTypes';
import { getFileMeta } from '@/utils/fileTypes';
import { formatBytes, timeAgo } from '@/utils/format';
import { SearchHighlight } from '@/components/SearchHighlight';
import { useFileStore } from '@/store/useFileStore';
import { cn } from '@/lib/utils';

/**
 * A single list row, rendered inside a react-window FixedSizeList cell. Same
 * DnD contract as FileCard: draggable always, droppable when it's a folder.
 */
function FileRowBase({ item, isSelected, query, style, onClick, onDoubleClick, onToggleFavorite, onMenu }) {
  const meta = getFileMeta(item.fileType);
  const Icon = meta.icon;
  const isFolder = item.type === 'folder';

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: DND_TYPES.FILE,
      item: () => {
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
    <div style={style} className="px-2">
      <div
        ref={attach}
        role="row"
        tabIndex={0}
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
          'group flex h-full cursor-pointer items-center gap-3 rounded-xl px-3 transition-all duration-150',
          'hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
          isSelected && 'bg-brand-primary/15 ring-1 ring-brand-primary/40',
          isDragging && 'opacity-40',
          isOver && canDrop && 'ring-2 ring-brand-accent'
        )}
      >
        <div
          className={cn(
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition',
            isSelected ? 'border-brand-primary bg-brand-primary text-white' : 'border-white/20 text-transparent'
          )}
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5" />
        </div>
 
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ background: `${meta.color}22`, color: meta.color }}
        >
          <Icon className="h-4 w-4" />
        </div>
 
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={item.name}>
            <SearchHighlight text={item.name} query={query} />
            {item.corrupted && <span className="ml-2 text-xs text-brand-warning">⚠</span>}
          </p>
          {item.description && (
            <p className="truncate text-xs text-muted">
              <SearchHighlight text={item.description} query={query} />
            </p>
          )}
        </div>
 
        <div className="hidden w-24 shrink-0 text-xs text-muted sm:block">{item.owner}</div>
        <div className="hidden w-24 shrink-0 text-xs text-muted md:block">
          {isFolder ? '—' : formatBytes(item.size)}
        </div>
        <div className="hidden w-24 shrink-0 text-xs text-muted lg:block">{timeAgo(item.modified)}</div>
 
        <div className="flex shrink-0 items-center gap-1">
          {item.shared && <Users className="h-4 w-4 text-brand-accent" aria-label="Shared" />}
          <button
            aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.();
            }}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-brand-warning"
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
    </div>
  );
}

export const FileRow = React.memo(FileRowBase);
