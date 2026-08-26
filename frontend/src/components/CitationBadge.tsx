import React, { useState } from 'react';
import { FileText, FileCode, ExternalLink, Bookmark } from 'lucide-react';

interface CitationBadgeProps {
  source: string;
  index?: number;
  onClick?: (source: string) => void;
}

export const CitationBadge: React.FC<CitationBadgeProps> = ({ source, index, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const isPdf = source.toLowerCase().endsWith('.pdf');

  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick && onClick(source)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: '8px',
        background: hovered ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.12)',
        border: hovered ? '1px solid rgba(99, 102, 241, 0.45)' : '1px solid rgba(99, 102, 241, 0.25)',
        color: '#a5b4fc',
        fontSize: '12px',
        fontWeight: 500,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.18s ease',
        textDecoration: 'none',
        outline: 'none',
        maxWidth: '280px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }}
      title={`Source Document: ${source}`}
    >
      <span style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '18px',
        height: '18px',
        borderRadius: '4px',
        background: 'rgba(99, 102, 241, 0.25)',
        color: '#c7d2fe',
        fontSize: '10px',
        fontWeight: 700
      }}>
        {index !== undefined ? index + 1 : <Bookmark size={10} />}
      </span>

      {isPdf ? (
        <FileCode size={13} style={{ color: '#f43f5e', flexShrink: 0 }} />
      ) : (
        <FileText size={13} style={{ color: '#06b6d4', flexShrink: 0 }} />
      )}

      <span style={{
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        color: '#e0e7ff'
      }}>
        {source}
      </span>

      {onClick && (
        <ExternalLink size={11} style={{ opacity: hovered ? 1 : 0.4, marginLeft: '2px' }} />
      )}
    </button>
  );
};
