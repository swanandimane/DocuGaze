import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, UploadCloud, Share2, Star, Trash2, Pencil, FolderInput, RotateCcw } from 'lucide-react';
import { UploadTracker } from '@/features/upload/UploadTracker';
import { useUIStore } from '@/store/useUIStore';
import { useFileStore } from '@/store/useFileStore';
import { timeAgo } from '@/utils/format';

const ICONS = {
  upload: UploadCloud,
  share: Share2,
  favorite: Star,
  delete: Trash2,
  rename: Pencil,
  move: FolderInput,
  restore: RotateCcw,
  purge: Trash2,
};
const COLORS = {
  upload: '#6366F1',
  share: '#06B6D4',
  favorite: '#F59E0B',
  delete: '#EF4444',
  rename: '#8B5CF6',
  move: '#22C55E',
  restore: '#22C55E',
  purge: '#EF4444',
};

export function ActivityPanel() {
  const open = useUIStore((s) => s.activityPanelOpen);
  const activities = useFileStore((s) => s.activities);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          className="hidden shrink-0 overflow-hidden p-3 pl-0 lg:block"
        >
          <div className="glass-strong flex h-full w-[296px] flex-col gap-5 overflow-y-auto rounded-3xl p-4 shadow-glass">
            <UploadTracker />

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Activity className="h-4 w-4 text-brand-accent" /> Recent activity
              </h3>
              <ol className="relative space-y-3 border-l border-white/10 pl-4">
                {activities.slice(0, 12).map((a) => {
                  const Icon = ICONS[a.type] || Activity;
                  const color = COLORS[a.type] || '#94A3B8';
                  return (
                    <motion.li
                      key={a.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="relative"
                    >
                      <span
                        className="absolute -left-[22px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full"
                        style={{ background: `${color}22`, color }}
                      >
                        <Icon className="h-2.5 w-2.5" />
                      </span>
                      <p className="text-xs leading-snug">
                        <span className="font-medium">You</span> <span className="text-muted">{a.text}</span>
                      </p>
                      <p className="text-[11px] text-muted">{timeAgo(a.time)}</p>
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
