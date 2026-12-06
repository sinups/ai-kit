import React, { useEffect, useRef, useState } from 'react';
import { Popover, UnstyledButton } from '@mantine/core';
import { useTimeout } from '@mantine/hooks';
import { cx } from '../../utils/cx';
import { resolveSourcesLabels } from '../labels';
import { getSourceSite, resolveCitations } from '../sources';
import type { Source, SourcesLabels } from '../types';
import { SourcePreviewList } from './SourcePreviewList';
import classes from './CitationChip.module.css';

const HOVER_CLOSE_DELAY = 150;

export interface CitationChipProps {
  /** All sources of the answer; a source's number is its position here, from 1 */
  sources: Source[];
  /** Ids of the sources this chip cites; unknown ids are skipped and a chip without known ids renders nothing */
  ids: string[];
  /** `name` shows the site of the first source and `+N`; `number` shows its number. Default `name` */
  display?: 'name' | 'number';
  /** Lights the chip, for example while its source card is pointed at */
  active?: boolean;
  /** Quiets the chip while another source is lit */
  dimmed?: boolean;
  /** Called when the chip is pointed at, focused or its preview opens, and when that ends */
  onActiveChange?: (active: boolean) => void;
  /** Called when a source in the preview is chosen; without it a source with an `http(s)` url opens in a new tab */
  onSourceClick?: (source: Source) => void;
  /** Shows the sources in a preview on hover, focus and click. Default `true` */
  withPreview?: boolean;
  /** Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key */
  labels?: Partial<SourcesLabels>;
  /** Class name added to the root element */
  className?: string;
}

export function CitationChip({
  sources,
  ids,
  display = 'name',
  active,
  dimmed,
  onActiveChange,
  onSourceClick,
  withPreview = true,
  labels: labelsProp,
  className,
}: CitationChipProps) {
  const labels = resolveSourcesLabels(labelsProp);
  const cited = resolveCitations(sources, ids);
  const [openedBy, setOpenedBy] = useState<'hover' | 'click' | null>(null);
  const [pointed, setPointed] = useState(false);
  const reportActive = useRef(onActiveChange);
  reportActive.current = onActiveChange;
  const hoverClose = useTimeout(() => {
    setOpenedBy((current) => (current === 'hover' ? null : current));
    setPointed(false);
  }, HOVER_CLOSE_DELAY);

  const engaged = pointed || openedBy !== null;
  const reported = useRef(false);
  const dismissed = useRef(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (reported.current !== engaged) {
      reported.current = engaged;
      reportActive.current?.(engaged);
    }
  }, [engaged]);
  useEffect(
    () => () => {
      if (reported.current) {
        reportActive.current?.(false);
      }
    },
    []
  );

  if (cited.length === 0) {
    return null;
  }

  const point = () => {
    hoverClose.clear();
    setPointed(true);
    if (withPreview && !dismissed.current) {
      setOpenedBy((current) => current ?? 'hover');
    }
  };
  const leave = () => hoverClose.start();
  const close = () => {
    hoverClose.clear();
    setOpenedBy(null);
    setPointed(false);
  };
  const dismiss = () => {
    const refocus = Boolean(dropdownRef.current?.contains(document.activeElement));
    close();
    dismissed.current = true;
    if (refocus) {
      chipRef.current?.focus();
    }
  };
  const navigate = () => {
    close();
    dismissed.current = true;
    chipRef.current?.focus();
  };

  const toggle = () => {
    hoverClose.clear();
    if (withPreview && openedBy === 'click') {
      close();
      dismissed.current = true;
      return;
    }
    dismissed.current = false;
    setPointed(true);
    if (withPreview) {
      setOpenedBy('click');
    }
  };

  const [first] = cited;
  const rest = cited.length - 1;
  const name = labels.citation(
    cited.map((item) => ({
      number: item.number,
      site: getSourceSite(item.source),
      title: item.source.title,
    }))
  );

  const chip = (
    <UnstyledButton
      ref={chipRef}
      className={cx(classes.chip, className)}
      data-display={display}
      data-active={active || engaged || undefined}
      data-dimmed={(dimmed && !active && !engaged) || undefined}
      aria-label={name}
      onClick={toggle}
      onMouseEnter={point}
      onMouseLeave={leave}
      onFocus={point}
      onBlur={() => {
        dismissed.current = false;
        if (openedBy !== 'click') {
          close();
        }
      }}
    >
      {display === 'number' ? (
        <span className={classes.number}>{first.number}</span>
      ) : (
        <span className={classes.name}>{getSourceSite(first.source)}</span>
      )}
      {rest > 0 && <span className={classes.more}>{labels.citationMore(rest)}</span>}
    </UnstyledButton>
  );

  if (!withPreview) {
    return chip;
  }

  return (
    <Popover
      opened={openedBy !== null}
      onDismiss={dismiss}
      trapFocus={openedBy === 'click'}
      position="bottom-start"
      offset={6}
      width={300}
      classNames={{ dropdown: classes.dropdown }}
    >
      <Popover.Target>{chip}</Popover.Target>
      <Popover.Dropdown ref={dropdownRef} onMouseEnter={point} onMouseLeave={leave}>
        <SourcePreviewList
          items={cited}
          newTabLabel={labels.newTab}
          onSourceClick={onSourceClick}
          onNavigate={navigate}
        />
      </Popover.Dropdown>
    </Popover>
  );
}

CitationChip.displayName = 'CitationChip';
