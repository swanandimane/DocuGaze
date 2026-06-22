import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FileExplorer } from './FileExplorer';
import { useFileStore } from '@/store/useFileStore';
import { useUIStore } from '@/store/useUIStore';
import { useStorageStore } from '@/store/useStorageStore';
import { useDebounce } from '@/hooks/useDebounce';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { filterByQuery } from '@/utils/fileSelectors';

/**
 * Generic header + virtualized explorer used by the Shared, Favorites and
 * Recent routes. Each passes a `select` function that derives its list from the
 * global item array; search + select-all + delete shortcuts come for free.
 */
export function CollectionView({ icon: Icon, title, subtitle, select, emptyTitle, emptyHint, openOnClick = false }) {
  const items = useFileStore((s) => s.items);
  const selectMany = useFileStore((s) => s.selectMany);
  const clearSelection = useFileStore((s) => s.clearSelection);
  const selectedIds = useFileStore((s) => s.selectedIds);
  const trashItems = useFileStore((s) => s.trashItems);
  const undoDelete = useFileStore((s) => s.undoDelete);
  const can = useStorageStore((s) => s.can);

  const searchQuery = useUIStore((s) => s.searchQuery);
  const query = useDebounce(searchQuery, 220);

  const list = useMemo(() => select(items), [items, select]);
  const visible = useMemo(() => filterByQuery(list, query), [list, query]);

  useKeyboardShortcuts({
    onSelectAll: () => selectMany(visible.map((it) => it.id)),
    onEscape: clearSelection,
    onDelete: () => {
      if (!selectedIds.length) return;
      if (!can('delete')) return toast.error('Your role cannot delete files.');
      const count = selectedIds.length;
      trashItems(selectedIds);
      toast((t) => (
        <span className="flex items-center gap-3">
          Moved {count} item{count > 1 ? 's' : ''} to Trash
          <button onClick={() => { undoDelete(); toast.dismiss(t.id); }} className="font-semibold text-brand-accent">
            Undo
          </button>
        </span>
      ), { duration: 5000 });
    },
  });

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-white/10 p-2.5 text-brand-primary"><Icon className="h-5 w-5" /></span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted">{subtitle}</p>
          </div>
        </div>
        <p className="text-sm text-muted">
          {visible.length.toLocaleString()} item{visible.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="min-h-0 flex-1">
        <FileExplorer
          items={visible}
          query={query}
          emptyTitle={query ? 'No matches' : emptyTitle}
          emptyHint={query ? 'Try a different search term.' : emptyHint}
          openOnClick={openOnClick}
        />
      </div>
    </motion.div>
  );
}
