import React from 'react';
import { Star } from 'lucide-react';
import { CollectionView } from '@/features/files/CollectionView';
import { collections } from '@/utils/fileSelectors';

export default function Favorites() {
  return (
    <CollectionView
      icon={Star}
      title="Favorites"
      subtitle="Your starred files and folders."
      select={collections.favorites}
      emptyTitle="No favorites yet"
      emptyHint="Tap the star on any item to pin it here."
    />
  );
}
