import React from 'react';
import { NavLink } from 'react-router-dom';
import { tokenizeWikiText } from '../../utils/wikiLinks';

interface WikiTextProps {
  text: string;
  className?: string;
}

export const WikiText: React.FC<WikiTextProps> = ({ text, className }) => {
  const segments = tokenizeWikiText(text);

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.link ? (
          <NavLink
            key={i}
            to={seg.link.url}
            title={seg.link.title}
            onClick={(e) => e.stopPropagation()}
            className={
              seg.link.kind === 'location'
                ? 'text-emerald-300 hover:text-emerald-200 underline decoration-emerald-500/45 underline-offset-2 font-medium transition-colors'
                : 'text-amber-300 hover:text-amber-200 underline decoration-amber-500/45 underline-offset-2 font-medium transition-colors'
            }
          >
            {seg.text}
          </NavLink>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
};
