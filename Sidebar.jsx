import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, HardDrive, Users, Star, Clock, Trash2, Settings, Layers, PanelLeftClose, PanelLeft,
} from 'lucide-react';
import { StorageHub } from '@/features/storage/StorageHub';
import { useUIStore } from '@/store/useUIStore';
import { useFileStore } from '@/store/useFileStore';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/drive', label: 'My Drive', icon: HardDrive },
  { to: '/shared', label: 'Shared', icon: Users },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/recent', label: 'Recent', icon: Clock },
  { to: '/trash', label: 'Trash', icon: Trash2 },
];

export function Sidebar() {
  const open = useUIStore((s) => s.sidebarOpen);
  const toggle = useUIStore((s) => s.toggleSidebar);
  const navigateTo = useFileStore((s) => s.navigateTo);

  return (
    <motion.aside
      animate={{ width: open ? 264 : 78 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="relative z-20 hidden shrink-0 flex-col gap-2 p-3 md:flex"
    >
      <div className="glass-strong flex h-full flex-col gap-2 rounded-3xl p-3 shadow-glass">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient shadow-glow">
            <Layers className="h-5 w-5 text-white" />
          </div>
          {open && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight">DOCUGAZE</p>
              <p className="truncate text-[11px] text-muted">Deck</p>
            </motion.div>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => n.to === '/drive' && navigateTo('root')}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
                  isActive ? 'bg-brand-primary/15 text-brand-primary' : 'text-muted hover:bg-white/10 hover:text-slate-100'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon className={cn('h-5 w-5 shrink-0 transition-transform group-hover:scale-110', isActive && 'text-brand-primary')} />
                  {open && <span className="truncate">{n.label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {open && (
          <div className="px-1 pb-1">
            <StorageHub compact />
          </div>
        )}

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
              isActive ? 'bg-brand-primary/15 text-brand-primary' : 'text-muted hover:bg-white/10 hover:text-slate-100'
            )
          }
        >
          <Settings className="h-5 w-5 shrink-0" />
          {open && <span>Settings</span>}
        </NavLink>

        <button
          onClick={toggle}
          aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-white/10 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          {open ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeft className="h-5 w-5" />}
          {open && <span>Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
