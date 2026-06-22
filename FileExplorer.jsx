import React, { useCallback, useMemo, useRef } from 'react';
import { FixedSizeGrid, FixedSizeList } from 'react-window';
import { useNavigate } from 'react-router-dom';
import { FileCard } from './FileCard';
import { FileRow } from './FileRow';
import { EmptyState } from '@/components/EmptyState';
import { useContainerSize } from '@/hooks/useContainerSize';
import { useUIStore } from '@/store/useUIStore';
import { useFileStore } from '@/store/useFileStore';

const CARD_WIDTH = 220;
const CARD_HEIGHT = 168;
const ROW_HEIGHT = 56;

/**
 * Virtualized file browser. Only the cells visible in the viewport are mounted,
 * so a 10k-item folder renders ~40 DOM nodes and scrolls at 60fps. Grid uses
 * FixedSizeGrid; list uses FixedSizeList. Selection is range/toggle aware.
 */
export function FileExplorer({ items, query = '', emptyTitle, emptyHint, openOnClick = false }) {
  const viewMode = useUIStore((s) => s.viewMode);
  const openPreview = useUIStore((s) => s.openPreview);
  const selectedIds = useFileStore((s) => s.selectedIds);
  const selectOne = useFileStore((s) => s.selectOne);
  const toggleSelect = useFileStore((s) => s.toggleSelect);
  const selectMany = useFileStore((s) => s.selectMany);
  const toggleFavorite = useFileStore((s) => s.toggleFavorite);
  const navigateTo = useFileStore((s) => s.navigateTo);
  const navigate = useNavigate();

  const [ref, { width, height }] = useContainerSize();
  const anchorRef = useRef(null);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const handleOpen = useCallback(
    (item) => {
      if (item.type === 'folder') {
        navigateTo(item.id);
        navigate('/drive');
      } else {
        openPreview(item);
      }
    },
    [navigate, navigateTo, openPreview]
  );

  const handleClick = useCallback(
    (e, item, index) => {
      if (e.metaKey || e.ctrlKey) {
        toggleSelect(item.id);
        anchorRef.current = index;
      } else if (e.shiftKey && anchorRef.current != null) {
        const [a, b] = [anchorRef.current, index].sort((x, y) => x - y);
        selectMany(items.slice(a, b + 1).map((it) => it.id));
      } else {
        selectOne(item.id);
        anchorRef.current = index;
        // If requested, open file on single click (non-folder only)
        if (openOnClick && !item.type?.startsWith?.('folder')) {
          handleOpen(item);
        }
      }
    },
    [items, selectOne, toggleSelect, selectMany, openOnClick, handleOpen]
  );

  if (!items.length) {
    return <EmptyState title={emptyTitle} hint={emptyHint} />;
  }

  return (
    <div ref={ref} className="h-full w-full">
      {width > 0 && height > 0 && (
        viewMode === 'grid' ? (
          <GridView
            width={width}
            height={height}
            items={items}
            query={query}
            selectedSet={selectedSet}
            onClick={handleClick}
            onOpen={handleOpen}
            onFavorite={toggleFavorite}
          />
        ) : (
          <ListView
            width={width}
            height={height}
            items={items}
            query={query}
            selectedSet={selectedSet}
            onClick={handleClick}
            onOpen={handleOpen}
            onFavorite={toggleFavorite}
          />
        )
      )}
    </div>
  );
}

function GridView({ width, height, items, query, selectedSet, onClick, onOpen, onFavorite }) {
  const columnCount = Math.max(1, Math.floor(width / CARD_WIDTH));
  const columnWidth = Math.floor(width / columnCount);
  const rowCount = Math.ceil(items.length / columnCount);

  const Cell = ({ columnIndex, rowIndex, style }) => {
    const index = rowIndex * columnCount + columnIndex;
    if (index >= items.length) return null;
    const item = items[index];
    return (
      <FileCard
        style={style}
        item={item}
        query={query}
        isSelected={selectedSet.has(item.id)}
        onClick={(e) => onClick(e, item, index)}
        onDoubleClick={() => onOpen(item)}
        onToggleFavorite={() => onFavorite(item.id)}
        onMenu={() => onClick({}, item, index)}
      />
    );
  };

  return (
    <FixedSizeGrid
      columnCount={columnCount}
      columnWidth={columnWidth}
      rowCount={rowCount}
      rowHeight={CARD_HEIGHT}
      height={height}
      width={width}
      overscanRowCount={3}
    >
      {Cell}
    </FixedSizeGrid>
  );
}

function ListView({ width, height, items, query, selectedSet, onClick, onOpen, onFavorite }) {
  const Row = ({ index, style }) => {
    const item = items[index];
    return (
      <FileRow
        style={style}
        item={item}
        query={query}
        isSelected={selectedSet.has(item.id)}
        onClick={(e) => onClick(e, item, index)}
        onDoubleClick={() => onOpen(item)}
        onToggleFavorite={() => onFavorite(item.id)}
        onMenu={() => onClick({}, item, index)}
      />
    );
  };

  return (
    <FixedSizeList
      height={height}
      width={width}
      itemCount={items.length}
      itemSize={ROW_HEIGHT}
      overscanCount={6}
    >
      {Row}
    </FixedSizeList>
  );
}
