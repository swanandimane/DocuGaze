import React from 'react';
import { motion } from 'framer-motion';
import { FolderOpen } from 'lucide-react';

export function EmptyState({ title = 'Nothing here yet', hint = 'Files you add will show up in this space.', icon: Icon = FolderOpen }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full flex-col items-center justify-center gap-4 py-20 text-center"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-gradient/10 glass">
        <Icon className="h-9 w-9 text-brand-primary" />
      </div>
      <div>
        <p className="text-lg font-semibold">{title}</p>
        <p className="mt-1 max-w-xs text-sm text-muted">{hint}</p>
      </div>
    </motion.div>
  );
}
