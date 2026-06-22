import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Home } from 'lucide-react';
import { useFileStore } from '@/store/useFileStore';
import { getBreadcrumbs } from '@/utils/fileSelectors';
import { cn } from '@/lib/utils';

/** Home > Documents > Projects … — each crumb jumps to that folder. */
export function Breadcrumbs() {
  const items = useFileStore((s) => s.items);
  const currentFolderId = useFileStore((s) => s.currentFolderId);
  const navigateTo = useFileStore((s) => s.navigateTo);
  const trail = getBreadcrumbs(items, currentFolderId);

  return (
    <nav aria-label="Folder path" className="flex items-center gap-1 overflow-x-auto py-1">
      {trail.map((crumb, i) => {
        const isLast = i === trail.length - 1;
        return (
          <motion.span
            key={crumb.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-center gap-1"
          >
            {i > 0 && <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />}
            <button
              onClick={() => navigateTo(crumb.id)}
              aria-current={isLast ? 'page' : undefined}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
                isLast ? 'bg-brand-primary/15 text-brand-primary' : 'text-muted hover:bg-white/10 hover:text-slate-100'
              )}
            >
              {i === 0 && <Home className="h-3.5 w-3.5" />}
              <span className="max-w-[160px] truncate">{crumb.name}</span>
            </button>
          </motion.span>
        );
      })}
    </nav>
  );
}
