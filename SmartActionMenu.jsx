import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Trash2, Pencil, Share2, Download, FolderInput, Star, Link2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RenameDialog, MoveDialog } from './Dialogs';
import { useFileStore } from '@/store/useFileStore';
import { useStorageStore } from '@/store/useStorageStore';
import { cn } from '@/lib/utils';

/**
 * Contextual toolbar that floats up from the bottom whenever ≥1 item is
 * selected. Bulk actions operate on the whole selection. Destructive actions
 * are gated by role permissions; deletes get a single-level Undo toast.
 */
export function SmartActionMenu() {
  const selectedIds = useFileStore((s) => s.selectedIds);
  const items = useFileStore((s) => s.items);
  const clearSelection = useFileStore((s) => s.clearSelection);
  const trashItems = useFileStore((s) => s.trashItems);
  const undoDelete = useFileStore((s) => s.undoDelete);
  const toggleFavorite = useFileStore((s) => s.toggleFavorite);
  const toggleShare = useFileStore((s) => s.toggleShare);
  const can = useStorageStore((s) => s.can);

  const [renameOpen, setRenameOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);

  const count = selectedIds.length;
  const single = count === 1 ? items.find((it) => it.id === selectedIds[0]) : null;

  const handleDelete = () => {
    if (!can('delete')) return toast.error('Your role cannot delete files');
    const ids = [...selectedIds];
    trashItems(ids);
    toast(
      (t) => (
        <span className="flex items-center gap-3">
          Moved {ids.length} to Trash
          <button
            onClick={() => {
              undoDelete();
              toast.dismiss(t.id);
            }}
            className="font-semibold text-brand-accent hover:underline"
          >
            Undo
          </button>
        </span>
      ),
      { duration: 5000 }
    );
  };

  const handleShare = () => {
    if (!can('share')) return toast.error('Your role cannot share files');
    selectedIds.forEach((id) => toggleShare(id));
    toast.success(`Updated sharing for ${count} item${count > 1 ? 's' : ''}`);
  };

  const handleDownload = () => {
    toast.success(`Preparing ${count} item${count > 1 ? 's' : ''} for download`);
  };

  const handleFavorite = () => {
    selectedIds.forEach((id) => toggleFavorite(id));
  };

  const handleCopyLink = () => {
    const link = `https://docugaze.io/s/${selectedIds[0]}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    toast.success('Link copied to clipboard');
  };

  const actions = [
    { icon: Star, label: 'Favorite', onClick: handleFavorite, show: true },
    { icon: Share2, label: 'Share', onClick: handleShare, show: true },
    { icon: Link2, label: 'Copy link', onClick: handleCopyLink, show: count === 1 },
    { icon: Download, label: 'Download', onClick: handleDownload, show: true },
    { icon: FolderInput, label: 'Move', onClick: () => setMoveOpen(true), show: can('write') },
    { icon: Pencil, label: 'Rename', onClick: () => setRenameOpen(true), show: count === 1 && can('write') },
    { icon: Trash2, label: 'Delete', onClick: handleDelete, show: can('delete'), danger: true },
  ];

  return (
    <>
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40, x: '-50%', scale: 0.95 }}
            animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
            exit={{ opacity: 0, y: 40, x: '-50%', scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="pointer-events-auto fixed bottom-6 left-1/2 z-40"
            role="toolbar"
            aria-label="Selection actions"
          >
            <div className="glass-strong flex items-center gap-1 rounded-2xl p-1.5 shadow-glass-lg">
              <div className="flex items-center gap-2 rounded-xl bg-brand-primary/15 px-3 py-2 text-sm font-semibold text-brand-primary">
                {count} selected
              </div>
              <div className="mx-1 h-6 w-px bg-white/10" />
              {actions
                .filter((a) => a.show)
                .map((a) => (
                  <button
                    key={a.label}
                    onClick={a.onClick}
                    aria-label={a.label}
                    title={a.label}
                    className={cn(
                      'flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
                      a.danger ? 'text-brand-danger hover:bg-brand-danger/15' : 'text-slate-200 hover:bg-white/10'
                    )}
                  >
                    <a.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{a.label}</span>
                  </button>
                ))}
              <div className="mx-1 h-6 w-px bg-white/10" />
              <Button variant="ghost" size="icon-sm" onClick={clearSelection} aria-label="Clear selection">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <RenameDialog open={renameOpen} item={single} onClose={() => setRenameOpen(false)} />
      <MoveDialog open={moveOpen} ids={selectedIds} onClose={() => setMoveOpen(false)} />
    </>
  );
}
