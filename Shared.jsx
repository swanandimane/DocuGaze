import React from 'react';
import { Share2 } from 'lucide-react';
import { CollectionView } from '@/features/files/CollectionView';
import { collections } from '@/utils/fileSelectors';

export default function Shared() {
  return (
    <CollectionView
      icon={Share2}
      title="Shared"
      subtitle="Files you've shared with others."
      select={collections.shared}
      openOnClick={true}
      emptyTitle="Nothing shared yet"
      emptyHint="Share a file from the action menu and it'll show up here."
    />
  );
}
