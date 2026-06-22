import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Trash2, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/EmptyState';
import { SearchHighlight } from '@/components/SearchHighlight';
import { useFileStore } from '@/store/useFileStore';
import { useUIStore } from '@/store/useUIStore';
import { useDebounce } from '@/hooks/useDebounce';
import { getFileMeta } from '@/utils/fileTypes';
import { filterByQuery, collections } from '@/utils/fileSelectors';
import { formatBytes, timeAgo } from '@/utils/format';

export default function Trash() {
  const items = useFileStore((s) => s.items);
  const restoreItems = useFileStore((s) => s.restoreItems);
  const purgeItems = useFileStore((s) => s.purgeItems);

  const searchQuery = useUIStore((s) => s.searchQuery);
  const query = useDebounce(searchQuery, 220);

  const trashed = useMemo(() => collections.trash(items), [items]);
  const visible = useMemo(() => filterByQuery(trashed, query), [trashed, query]);

  const handleRestore = (item) => { restoreItems([item.id]); toast.success(`Restored ${item.name}`); };
  const handlePurge = (item) => { purgeItems([item.id]); toast.success(`Permanently deleted ${item.name}`); };
  const emptyAll = () => {
    if (!trashed.length) return;
    purgeItems(trashed.map((it) => it.id));
    toast.success('Trash emptied');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-white/10 p-2.5 text-brand-danger"><Trash2 className="h-5 w-5" /></span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Trash</h1>
            <p className="text-sm text-muted">Items are kept here until you delete them permanently.</p>
          </div>
        </div>
        {trashed.length > 0 && (
          <Button variant="danger" size="sm" onClick={emptyAll}>
            <Trash2 className="h-4 w-4" /> Empty Trash
          </Button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {visible.length === 0 ? (
          <EmptyState icon={Trash2} title={query ? 'No matches' : 'Trash is empty'} hint={query ? 'Try another term.' : 'Deleted items will appear here with an option to restore.'} />
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {visible.map((item) => {
                const meta = getFileMeta(item.type === 'folder' ? 'folder' : item.fileType);
                const Icon = meta.icon;
                return (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="glass flex items-center gap-3 rounded-xl p-3"
                  >
                    <span className="rounded-lg p-2" style={{ backgroundColor: `${meta.color}22`, color: meta.color }}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        <SearchHighlight text={item.name} query={query} />
                      </p>
                      <p className="text-xs text-muted">
                        {item.type === 'folder' ? 'Folder' : formatBytes(item.size)} · modified {timeAgo(item.modified)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRestore(item)} aria-label={`Restore ${item.name}`}>
                      <RotateCcw className="h-4 w-4" /> Restore
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => handlePurge(item)} aria-label={`Permanently delete ${item.name}`}>
                      <X className="h-4 w-4 text-brand-danger" />
                    </Button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </motion.div>
  );
}
