import React from 'react';
import { motion } from 'framer-motion';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders `text`, wrapping any case-insensitive matches of `query` in an
 * animated highlight. Used in file names and descriptions during search.
 */
export function SearchHighlight({ text = '', query = '' }) {
  if (!query) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <motion.mark
            key={i}
            initial={{ backgroundColor: 'rgba(99,102,241,0)' }}
            animate={{ backgroundColor: 'rgba(99,102,241,0.35)' }}
            transition={{ duration: 0.25 }}
            className="rounded-[4px] px-0.5 text-inherit text-white"
          >
            {part}
          </motion.mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
