# DOCUGAZE DECK

A premium, enterprise-grade **file manager** built as a single-page React app — think *Google Drive × Dropbox × Notion × Linear*. Glassmorphism UI, dark mode by default, buttery-smooth Framer Motion animations, and a **virtualized list that handles 10,000+ files at 60 FPS**.

No backend, no TypeScript, no Next.js — just a fast, self-contained front end you can run locally.

---

## Quick start

```bash
npm install
npm run dev
```

Then open the printed local URL (default **http://localhost:5173**).

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build
```

> Requires Node 18+.

---

## Tech stack

| Concern            | Library                          |
| ------------------ | -------------------------------- |
| Framework / build  | React 18 + Vite                  |
| Styling            | Tailwind CSS (glassmorphism)     |
| Animation          | Framer Motion                    |
| State              | Zustand (4 focused stores)       |
| Routing            | React Router DOM (lazy routes)   |
| Virtualization     | React Window                     |
| Drag & drop        | React DnD (HTML5 backend)        |
| Icons              | Lucide React                     |
| Toasts             | React Hot Toast                  |
| UI primitives      | shadcn-style (CVA + tailwind-merge) |

---

## Feature checklist

- **Folder path navigator** — clickable, animated breadcrumbs with instant navigation.
- **Smart action menu** — floating toolbar on selection: Favorite, Share, Copy link, Download, Move, Rename, Delete. Supports multi-select and bulk operations, gated by role.
- **Upload status tracker** — queue with progress bars, live speed + ETA, pause / resume / cancel, parallel transfers (mock-simulated, then committed into the file tree).
- **Lag-free file list** — the headline feature. 10,000+ items rendered through React Window in both **Grid** and **List** views with zero jank.
- **Search highlighter** — debounced, real-time filtering of names + descriptions with animated match highlighting.
- **Storage access hub** — Zustand-backed roles (Admin / Editor / Viewer), a permission matrix, usage gauge, and analytics cards.
- **Broken-file safety** — React Error Boundaries catch corrupted-file previews and show a graceful “⚠ Unable to preview this file” card with metadata instead of crashing.
- **Drag-and-drop folder mover** — drag files/folders into folders with cycle protection (can't drop a folder into itself or a descendant), drop indicators, and success/error toasts.

Plus: dashboard stat cards, recent-activity timeline, file preview modal, **keyboard shortcuts** (`Ctrl/⌘+A` select all, `Delete` to trash, `Ctrl/⌘+F` search, `Esc` clear), empty states, loading skeletons, **undo delete**, toasts, and a settings page.

**Accessibility:** ARIA labels, keyboard navigation, visible focus rings, `role="switch"` controls, and `prefers-reduced-motion` support.

---

## Project structure

```
src/
  components/        # shared UI + shadcn-style primitives (ui/)
  features/          # feature modules
    files/           # explorer, cards/rows, breadcrumbs, action menu, dialogs, preview
    upload/          # upload tracker
    storage/         # storage hub
    dnd/             # drag-and-drop item types
  hooks/             # useDebounce, useKeyboardShortcuts, useContainerSize, useUploadSimulator
  layouts/           # Sidebar, TopBar, ActivityPanel, AppLayout
  pages/             # Dashboard, MyDrive, Shared, Favorites, Recent, Trash, Settings
  store/             # Zustand: useFileStore, useUIStore, useUploadStore, useStorageStore
  utils/             # formatters, file-type registry, selectors, 10k dataset generator
  data/              # mock user / activity / notifications
  routes/            # lazy route table with page transitions
  App.jsx            # theme sync
  main.jsx           # providers (Router, DnD, Toaster)
```

---

## Performance optimizations

The whole app is engineered around one hard requirement: **stay smooth with 10k+ files.**

1. **Windowed rendering.** `FixedSizeGrid` / `FixedSizeList` from React Window mount only the cells visible in the viewport (plus a small overscan). A 10,000-item folder keeps ~40 DOM nodes alive instead of 10,000, so scrolling stays at 60 FPS and memory stays flat.
2. **Debounced search off the keystroke path.** Typing updates a lightweight UI-store string immediately, but the expensive 10k-item filter only runs 220 ms after you stop typing (`useDebounce`), so keystrokes never block.
3. **Memoized cells + derived data.** `FileCard` / `FileRow` are wrapped in `React.memo`, and folder children / filtered lists are computed with `useMemo`, so unrelated state changes don't re-render the grid.
4. **Split stores, narrow selectors.** Four separate Zustand stores (files, UI, upload, storage) mean toggling the theme never recomputes the file list, and components subscribe only to the exact slices they need.
5. **Immutable updates.** All store mutations return new references, letting React/Zustand bail out of renders cheaply.
6. **Code-split routes.** Each page is `lazy()`-loaded, so the initial bundle stays small and pages stream in on demand.
7. **Reduced motion.** Animations respect `prefers-reduced-motion` for users who opt out.

---

## Notes on the build

- **shadcn/UI:** the official shadcn CLI is TypeScript/Next-oriented, so the primitives here (`button`, `card`, `badge`, `input`, `dialog`, etc.) are hand-written in the same shadcn style — Class Variance Authority + `tailwind-merge` + `clsx` — to keep the project pure JavaScript + Vite.
- **The 10,000-file dataset** is generated programmatically at runtime (`src/utils/generateFiles.js`) rather than shipped as a giant static file. It builds a realistic nested folder tree with mixed file types, owners, sizes, share/favorite flags, and a small fraction of intentionally “corrupted” files to demonstrate the Error Boundary.
- **localStorage** is used only to remember your theme and view-mode preferences.

---

Built with care for the DOCUGAZE DECK brief.
