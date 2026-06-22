import React from 'react';
import { Clock } from 'lucide-react';
import { CollectionView } from '@/features/files/CollectionView';
import { collections } from '@/utils/fileSelectors';

export default function Recent() {
  return (
    <CollectionView
      icon={Clock}
      title="Recent"
      subtitle="The 200 most recently modified files."
      select={collections.recent}
      emptyTitle="Nothing recent"
      emptyHint="Files you touch will appear here, newest first."
    />
  );
}
