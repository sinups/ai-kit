import React from 'react';
import { Box, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { SourceFavicon } from '../SourceFavicon';
import { getSourceHost, getSourceHref, type NumberedSource } from '../sources';
import type { Source } from '../types';
import classes from './CitationChip.module.css';

export interface SourcePreviewListProps {
  items: NumberedSource[];
  newTabLabel: string;
  onSourceClick?: (source: Source) => void;
  onNavigate?: () => void;
}

function PreviewBody({ source, number }: NumberedSource) {
  const host = getSourceHost(source);
  return (
    <>
      <span className={classes.previewSite}>
        <SourceFavicon source={source} />
        <span className={classes.previewHost}>
          {source.date ? `${host} · ${source.date}` : host}
        </span>
        <span className={classes.previewNumber} aria-hidden="true">
          {number}
        </span>
      </span>
      <span className={classes.previewTitle}>{source.title}</span>
      {source.snippet && <span className={classes.previewSnippet}>{source.snippet}</span>}
    </>
  );
}

export function SourcePreviewList({
  items,
  newTabLabel,
  onSourceClick,
  onNavigate,
}: SourcePreviewListProps) {
  return (
    <ul className={classes.previewList}>
      {items.map((item) => {
        const href = getSourceHref(item.source);
        return (
          <li key={item.source.id} className={classes.previewEntry}>
            {onSourceClick ? (
              <UnstyledButton
                className={classes.previewItem}
                onClick={() => {
                  onSourceClick(item.source);
                  onNavigate?.();
                }}
              >
                <PreviewBody {...item} />
              </UnstyledButton>
            ) : href ? (
              <Box
                component="a"
                className={classes.previewItem}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onNavigate}
              >
                <PreviewBody {...item} />
                <VisuallyHidden>{` (${newTabLabel})`}</VisuallyHidden>
              </Box>
            ) : (
              <div className={classes.previewItem} data-static>
                <PreviewBody {...item} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
