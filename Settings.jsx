import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Shield, Sun, Moon, LayoutGrid, List, Bell, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { StorageHub } from '@/features/storage/StorageHub';
import { useStorageStore } from '@/store/useStorageStore';
import { useUIStore } from '@/store/useUIStore';
import { mockUser } from '@/data/mockData';

const ROLES = ['Admin', 'Editor', 'Viewer'];
const ROLE_DESC = {
  Admin: 'Full access — read, write, delete, share and manage members.',
  Editor: 'Can read, write, delete and share, but not manage members.',
  Viewer: 'Read-only access. Cannot modify, delete or share files.',
};

export default function Settings() {
  const role = useStorageStore((s) => s.role);
  const setRole = useStorageStore((s) => s.setRole);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const viewMode = useUIStore((s) => s.viewMode);
  const setViewMode = useUIStore((s) => s.setViewMode);
  const highContrast = useUIStore((s) => s.highContrast);
  const setHighContrast = useUIStore((s) => s.setHighContrast);

  const [notifs, setNotifs] = useState(true);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted">Manage your access level, appearance and workspace preferences.</p>
      </div>

      {/* Profile */}
      <Card>
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-lg font-bold text-white">
            {mockUser.avatar}
          </div>
          <div className="min-w-0">
            <p className="font-semibold">{mockUser.name}</p>
            <p className="text-sm text-muted">{mockUser.email}</p>
          </div>
          <Badge variant="success" className="ml-auto">{role}</Badge>
        </CardContent>
      </Card>

      {/* Access level / role */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-primary" /> Access Level</CardTitle>
          <CardDescription>Switch roles to see how permissions gate the action menu in real time.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => { setRole(r); toast.success(`Role set to ${r}`); }}
                className={`focus-ring rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  role === r ? 'border-brand-primary bg-brand-primary/15 text-brand-primary' : 'border-white/10 text-muted hover:bg-white/5'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">{ROLE_DESC[role]}</p>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Eye className="h-4 w-4 text-brand-secondary" /> Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Row
            label="Theme"
            hint={`Currently ${theme === 'dark' ? 'Dark' : 'Light'} mode`}
            control={
              <Button variant="secondary" size="sm" onClick={toggleTheme}>
                {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {theme === 'dark' ? 'Dark' : 'Light'}
              </Button>
            }
          />
          <Row
            label="Default view"
            hint="How files are laid out in browsing surfaces"
            control={
              <div className="flex rounded-lg border border-white/10 p-0.5">
                <button onClick={() => setViewMode('grid')} className={`rounded-md p-1.5 ${viewMode === 'grid' ? 'bg-brand-primary/20 text-brand-primary' : 'text-muted'}`} aria-label="Grid view">
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button onClick={() => setViewMode('list')} className={`rounded-md p-1.5 ${viewMode === 'list' ? 'bg-brand-primary/20 text-brand-primary' : 'text-muted'}`} aria-label="List view">
                  <List className="h-4 w-4" />
                </button>
              </div>
            }
          />
          <Row
            label="High contrast"
            hint="Boost contrast for readability"
            control={<Switch checked={highContrast} onCheckedChange={setHighContrast} label="Toggle high contrast" />}
          />
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4 text-brand-accent" /> Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <Row
            label="Activity notifications"
            hint="Get notified about shares, comments and uploads"
            control={<Switch checked={notifs} onCheckedChange={setNotifs} label="Toggle notifications" />}
          />
        </CardContent>
      </Card>

      <StorageHub />
    </motion.div>
  );
}

function Row({ label, hint, control }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {control}
    </div>
  );
}
