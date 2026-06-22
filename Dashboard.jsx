import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Files, HardDrive, UploadCloud, Share2, ArrowUpRight,
  Star, Trash2, Pencil, Move, FilePlus2, RotateCcw, Activity,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { StorageHub } from '@/features/storage/StorageHub';
import { useFileStore } from '@/store/useFileStore';
import { useStorageStore } from '@/store/useStorageStore';
import { formatBytes, timeAgo } from '@/utils/format';

const ACTIVITY_ICON = {
  upload: { icon: FilePlus2, color: 'text-brand-primary' },
  share: { icon: Share2, color: 'text-brand-accent' },
  favorite: { icon: Star, color: 'text-brand-warning' },
  delete: { icon: Trash2, color: 'text-brand-danger' },
  purge: { icon: Trash2, color: 'text-brand-danger' },
  rename: { icon: Pencil, color: 'text-brand-secondary' },
  move: { icon: Move, color: 'text-brand-secondary' },
  restore: { icon: RotateCcw, color: 'text-brand-success' },
};

const DAY = 1000 * 60 * 60 * 24;

export default function Dashboard() {
  const items = useFileStore((s) => s.items);
  const activities = useFileStore((s) => s.activities);
  const used = useStorageStore((s) => s.storageUsed);
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const live = items.filter((it) => !it.trashed);
    const files = live.filter((it) => it.type === 'file');
    const now = Date.now();
    return {
      total: files.length,
      shared: live.filter((it) => it.shared).length,
      today: files.filter((it) => now - it.modified < DAY).length,
    };
  }, [items]);

  const cards = [
    { label: 'Total Files', value: stats.total.toLocaleString(), icon: Files, tint: 'from-brand-primary/25 to-brand-primary/5', fg: 'text-brand-primary', to: '/drive' },
    { label: 'Storage Used', value: formatBytes(used), icon: HardDrive, tint: 'from-brand-secondary/25 to-brand-secondary/5', fg: 'text-brand-secondary', to: '/settings' },
    { label: 'Uploads Today', value: stats.today.toLocaleString(), icon: UploadCloud, tint: 'from-brand-accent/25 to-brand-accent/5', fg: 'text-brand-accent', to: '/recent' },
    { label: 'Shared Files', value: stats.shared.toLocaleString(), icon: Share2, tint: 'from-brand-success/25 to-brand-success/5', fg: 'text-brand-success', to: '/shared' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back, swanandi 👋</h1>
        <p className="text-sm text-muted">Here's what's happening across your workspace.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <motion.button
            key={c.label}
            onClick={() => navigate(c.to)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -4 }}
            className="group text-left focus-ring rounded-2xl"
          >
            <Card className={`relative overflow-hidden bg-gradient-to-br ${c.tint} p-5`}>
              <div className="flex items-start justify-between">
                <div className={`rounded-xl bg-white/10 p-2.5 ${c.fg}`}>
                  <c.icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight">{c.value}</p>
              <p className="text-sm text-muted">{c.label}</p>
            </Card>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent activity timeline */}
        <Card className="lg:col-span-2 p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Activity className="h-4 w-4 text-brand-primary" /> Recent Activity
          </h2>
          <ol className="mt-4 space-y-1">
            {activities.slice(0, 8).map((a, i) => {
              const meta = ACTIVITY_ICON[a.type] || ACTIVITY_ICON.upload;
              return (
                <motion.li
                  key={a.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/5"
                >
                  <span className={`rounded-lg bg-white/10 p-2 ${meta.color}`}>
                    <meta.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex-1 text-sm">
                    <span className="font-medium">You</span>{' '}
                    <span className="text-muted">{a.text}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">{timeAgo(a.time)}</span>
                </motion.li>
              );
            })}
          </ol>
        </Card>

        {/* Storage */}
        <div className="flex flex-col gap-6">
          <StorageHub />
        </div>
      </div>
    </motion.div>
  );
}
