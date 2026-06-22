import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, LayoutGrid, List, PanelRightOpen, UploadCloud, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useUploadStore } from '@/store/useUploadStore';
import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/store/useUIStore';
import { mockUser, notifications as seedNotifications } from '@/data/mockData';
import { timeAgo } from '@/utils/format';
import { cn } from '@/lib/utils';

export function TopBar({ searchRef }) {
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const viewMode = useUIStore((s) => s.viewMode);
  const setViewMode = useUIStore((s) => s.setViewMode);
  const toggleActivityPanel = useUIStore((s) => s.toggleActivityPanel);
  const activityOpen = useUIStore((s) => s.activityPanelOpen);
  const user = useUIStore((s) => s.user);
  const logout = useUIStore((s) => s.logout);

  const addUploads = useUploadStore((s) => s.addUploads);
  const fileInputRef = React.useRef(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const unread = seedNotifications.filter((n) => n.unread).length;

  const currentUser = user || mockUser;

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-3 py-3 md:px-4">
      <div className="glass-strong flex w-full items-center gap-3 rounded-2xl px-3 py-2 shadow-glass">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            ref={searchRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files and folders…  (Ctrl/⌘ + F)"
            aria-label="Search files"
            className="border-0 bg-transparent pl-9 backdrop-blur-0"
          />
        </div>

        <div className="hidden items-center gap-1 rounded-xl glass p-1 sm:flex">
          <button
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            className={cn('rounded-lg p-2 transition', viewMode === 'grid' ? 'bg-brand-primary/20 text-brand-primary' : 'text-muted hover:text-slate-100')}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            className={cn('rounded-lg p-2 transition', viewMode === 'list' ? 'bg-brand-primary/20 text-brand-primary' : 'text-muted hover:text-slate-100')}
          >
            <List className="h-4 w-4" />
          </button>
        </div>

        <ThemeToggle />

        {/* Upload button + hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files || []).map((f) => ({ name: f.name, size: f.size, fileType: 'image' }));
            if (files.length) {
              addUploads(files);
              // Ensure activity panel is open so user sees upload progress
              if (!activityOpen) toggleActivityPanel();
            }
            // reset input so same files can be chosen again
            e.target.value = null;
          }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          aria-label="Upload files"
          className="h-10 w-10 items-center justify-center rounded-xl glass transition hover:bg-white/10 flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <UploadCloud className="h-5 w-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl glass transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-danger text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                className="glass-strong absolute right-0 top-12 z-40 w-72 rounded-2xl p-2 shadow-glass-lg"
              >
                <p className="px-2 py-1.5 text-xs font-semibold text-muted">Notifications</p>
                {seedNotifications.map((n) => (
                  <div key={n.id} className="flex items-start gap-2 rounded-xl px-2 py-2 hover:bg-white/5">
                    {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-primary" />}
                    <div className={cn(!n.unread && 'pl-4')}>
                      <p className="text-xs">{n.text}</p>
                      <p className="text-[11px] text-muted">{timeAgo(n.time)}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={toggleActivityPanel}
          aria-label="Toggle activity panel"
          className="hidden h-10 w-10 items-center justify-center rounded-xl glass transition hover:bg-white/10 lg:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <PanelRightOpen className="h-5 w-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 rounded-xl glass px-2 py-1.5 hover:bg-white/10 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-xs font-bold text-white">
              {currentUser.avatar}
            </div>
            <div className="hidden leading-tight text-left sm:block">
              <p className="text-xs font-semibold">{currentUser.name}</p>
              <p className="text-[11px] text-muted">{currentUser.email}</p>
            </div>
          </button>

          <AnimatePresence>
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                className="glass-strong absolute right-0 top-12 z-40 w-48 rounded-2xl p-2 shadow-glass-lg"
              >
                <div className="px-2 py-1.5 text-[10px] border-b border-white/5 pb-2 mb-2 leading-tight">
                  <span className="font-semibold text-slate-400 dark:text-slate-500">Signed in as</span>
                  <p className="truncate font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{currentUser.email}</p>
                </div>
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-xs font-semibold text-brand-danger hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
