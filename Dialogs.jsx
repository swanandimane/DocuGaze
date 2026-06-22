import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Folder, CornerDownRight } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFileStore } from '@/store/useFileStore';

export function RenameDialog({ open, item, onClose }) {
  const renameItem = useFileStore((s) => s.renameItem);
  const [name, setName] = useState('');

  useEffect(() => {
    if (open && item) setName(item.name);
  }, [open, item]);

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return toast.error('Name cannot be empty');
    renameItem(item.id, trimmed);
    toast.success('Renamed');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md" labelledBy="rename-title">
      <h2 id="rename-title" className="text-lg font-semibold">Rename</h2>
      <p className="mt-1 text-sm text-muted">Give this item a clearer name.</p>
      <Input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        className="mt-4"
        aria-label="New name"
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={submit}>Save changes</Button>
      </div>
    </Dialog>
  );
}

export function MoveDialog({ open, ids, onClose }) {
  const items = useFileStore((s) => s.items);
  const moveItems = useFileStore((s) => s.moveItems);

  const folders = useMemo(
    () => [{ id: 'root', name: 'Home' }, ...items.filter((it) => it.type === 'folder' && !it.trashed)],
    [items]
  );

  const move = (folderId) => {
    const res = moveItems(ids, folderId);
    if (res.ok) {
      toast.success('Moved');
      onClose();
    } else {
      toast.error(res.reason);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} className="max-w-md" labelledBy="move-title">
      <h2 id="move-title" className="text-lg font-semibold">Move {ids.length} item{ids.length > 1 ? 's' : ''}</h2>
      <p className="mt-1 text-sm text-muted">Choose a destination folder.</p>
      <div className="mt-4 max-h-72 space-y-1 overflow-y-auto pr-1">
        {folders.map((f) => (
          <button
            key={f.id}
            onClick={() => move(f.id)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            {f.id === 'root' ? <CornerDownRight className="h-4 w-4 text-brand-accent" /> : <Folder className="h-4 w-4 text-brand-secondary" />}
            <span className="truncate">{f.name}</span>
          </button>
        ))}
      </div>
    </Dialog>
  );
}
