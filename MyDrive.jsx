import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Breadcrumbs } from '@/features/files/Breadcrumbs';
import { FileExplorer } from '@/features/files/FileExplorer';
import { useFileStore } from '@/store/useFileStore';
import { useUIStore } from '@/store/useUIStore';
import { useStorageStore } from '@/store/useStorageStore';
import { useDebounce } from '@/hooks/useDebounce';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { getChildren, filterByQuery } from '@/utils/fileSelectors';

/**
 * The primary browsing surface: breadcrumb trail on top, a virtualized grid/list
 * of the current folder's children below. Search filters the *current folder*
 * live (debounced) and the matched text is highlighted inside the cells.
 */
export default function MyDrive() {
  const items = useFileStore((s) => s.items);
  const currentFolderId = useFileStore((s) => s.currentFolderId);
  const selectMany = useFileStore((s) => s.selectMany);
  const clearSelection = useFileStore((s) => s.clearSelection);
  const selectedIds = useFileStore((s) => s.selectedIds);
  const trashItems = useFileStore((s) => s.trashItems);
  const undoDelete = useFileStore((s) => s.undoDelete);
  const can = useStorageStore((s) => s.can);

  const searchQuery = useUIStore((s) => s.searchQuery);
  const query = useDebounce(searchQuery, 220);

  const children = useMemo(() => getChildren(items, currentFolderId), [items, currentFolderId]);
  const visible = useMemo(() => filterByQuery(children, query), [children, query]);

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
          <button
            onClick={() => { undoDelete(); toast.dismiss(t.id); }}
            className="font-semibold text-brand-accent"
          >
            Undo
          </button>
        </span>
      ), { duration: 5000 });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">My Drive</h1>
          <Breadcrumbs />
        </div>
        <p className="text-sm text-muted">
          {visible.length.toLocaleString()} item{visible.length === 1 ? '' : 's'}
          {query && <span> · filtered</span>}
        </p>
      </div>

      <div className="min-h-0 flex-1">
        <FileExplorer
          items={visible}
          query={query}
          emptyTitle={query ? 'No matches here' : 'This folder is empty'}
          emptyHint={query ? 'Try a different search term.' : 'Upload files or drag items in to get started.'}
        />
      </div>
    </motion.div>
  );
}
