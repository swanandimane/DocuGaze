import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ActivityPanel } from './ActivityPanel';
import { AppRoutes } from '@/routes';
import { SmartActionMenu } from '@/features/files/SmartActionMenu';
import { FilePreviewModal } from '@/features/files/FilePreviewModal';
import { useUploadSimulator } from '@/hooks/useUploadSimulator';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUploadStore } from '@/store/useUploadStore';
import { useUIStore } from '@/store/useUIStore';

/**
 * The persistent application shell. Sidebar + main column (TopBar over the
 * routed page) + right Activity Panel. The global search shortcut lives here so
 * Ctrl/⌘+F focuses the TopBar input from anywhere; per-page shortcuts (select
 * all / delete) are registered inside each page.
 */
export function AppLayout() {
  const searchInputRef = useRef(null);
  const addUploads = useUploadStore((s) => s.addUploads);
  const toggleActivityPanel = useUIStore((s) => s.toggleActivityPanel);
  const activityOpen = useUIStore((s) => s.activityPanelOpen);

  const [{ isOverNative }, dropNativeRef] = useDrop(
    () => ({
      accept: [NativeTypes.FILE],
      drop: (item) => {
        if (item.files && item.files.length) {
          const mapped = item.files.map((f) => ({
            name: f.name,
            size: f.size,
            fileType: f.type && f.type.startsWith('image/') ? 'image' : (f.type ? f.type.split('/')[0] : 'file'),
          }));
          addUploads(mapped);
          if (!activityOpen) toggleActivityPanel();
        }
      },
      collect: (monitor) => ({
        isOverNative: monitor.isOver(),
      }),
    }),
    [addUploads, activityOpen, toggleActivityPanel]
  );

  // Drives mock uploads and commits finished ones into the file store.
  useUploadSimulator();

  // App-wide: focus the search box. Pages add their own select-all / delete.
  useKeyboardShortcuts({ onFocusSearch: () => searchInputRef.current?.focus() });

  return (
    <div className="app-bg flex h-screen w-full overflow-hidden text-slate-900 dark:text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar searchRef={searchInputRef} />
        <main
          ref={dropNativeRef}
          className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
        >
          <AppRoutes />

          {isOverNative && (
            <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
              <div className="rounded-2xl border-2 border-dashed border-white/20 bg-white/5 px-6 py-4 text-center text-sm font-semibold text-white backdrop-blur">
                Drop files to upload to DocuGaze
              </div>
            </div>
          )}
        </main>
      </div>

      <ActivityPanel />

      {/* Global overlays */}
      <SmartActionMenu />
      <FilePreviewModal />
    </div>
  );
}
