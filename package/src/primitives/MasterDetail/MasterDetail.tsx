import React, { memo, useRef } from 'react';
import { Box, Button, Divider, EmptyState, Group, rem, ScrollArea, Splitter } from '@mantine/core';
import { useElementSize, useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { IconArrowLeft, IconLayoutSidebarRight } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import classes from './MasterDetail.module.css';

const DEFAULT_BREAKPOINT = 720;

const ESCAPE_OWNERS =
  'input, textarea, select, [contenteditable="true"], [aria-expanded="true"], [aria-modal="true"]';

function isNowhere(element: Element | null) {
  return !element || element === document.body;
}

export interface MasterDetailLabels {
  /** Back button shown above the detail when narrow, `Back` by default */
  back: string;
  /** Title of the default empty detail, `Select an item` by default */
  emptyTitle: string;
  /** Description of the default empty detail, `Its details will appear here` by default */
  emptyDescription: string;
}

export const DEFAULT_MASTER_DETAIL_LABELS: MasterDetailLabels = {
  back: 'Back',
  emptyTitle: 'Select an item',
  emptyDescription: 'Its details will appear here',
};

export interface MasterDetailProps {
  /** List pane content */
  list: React.ReactNode;
  /** Detail of the selected item, `null` when nothing is selected */
  detail: React.ReactNode | null;
  /** When narrow, shows the detail instead of the list, `true` whenever `detail` is set by default */
  detailOpened?: boolean;
  /** Called by the back button shown above the detail when narrow, the button is rendered only when set */
  onBack?: () => void;
  /** List pane width in px when wide, `320` by default */
  listWidth?: number;
  /** Component width in px from which list and detail sit side by side, `720` by default */
  breakpoint?: number;
  /** Lets the user drag the border between the panes when wide */
  resizable?: boolean;
  /** Shown in the detail pane when wide and `detail` is `null`, an empty state with `labels.emptyTitle` and `labels.emptyDescription` by default */
  emptyDetail?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<MasterDetailLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** List and detail: two panes when wide, one pane with a back action when narrow; fills the parent height */
export const MasterDetail = memo(function MasterDetail({
  list,
  detail,
  detailOpened,
  onBack,
  listWidth = 320,
  breakpoint = DEFAULT_BREAKPOINT,
  resizable = false,
  emptyDetail,
  labels: labelsProp,
  className,
  style,
}: MasterDetailProps) {
  const labels = { ...DEFAULT_MASTER_DETAIL_LABELS, ...labelsProp };
  const { ref: sizeRef, width } = useElementSize();
  const rootRef = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(sizeRef, rootRef);
  const listRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const focusLostRef = useRef(false);
  const measured = width > 0;
  const isWide = width >= breakpoint;
  const hasDetail = detail !== null && detail !== undefined;
  const showDetail = hasDetail && (detailOpened ?? true);
  const narrowDetail = !isWide && showDetail;
  const previousRef = useRef({ narrowDetail, isWide });

  useIsomorphicEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { narrowDetail, isWide };
    if (previous.narrowDetail === narrowDetail || previous.isWide !== isWide) {
      return;
    }
    const active = document.activeElement as HTMLElement | null;
    const lost = focusLostRef.current && isNowhere(active);
    focusLostRef.current = false;
    if (narrowDetail) {
      const fromList = !!active && !!listRef.current?.contains(active);
      if (fromList) {
        returnFocusRef.current = active;
      }
      if (fromList || lost) {
        (backRef.current ?? detailRef.current)?.focus();
      }
      return;
    }
    const origin = returnFocusRef.current;
    returnFocusRef.current = null;
    if ((active && detailRef.current?.contains(active)) || lost) {
      const target = origin?.isConnected
        ? origin
        : (listRef.current?.querySelector<HTMLElement>('[role="option"][tabindex="0"]') ??
          listRef.current);
      target?.focus();
    }
  });

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.relatedTarget) {
      focusLostRef.current = !event.target.isConnected || event.target.closest('[hidden]') !== null;
    }
  };

  const handleFocus = () => {
    focusLostRef.current = false;
  };

  const goBack = () => {
    focusLostRef.current = true;
    onBack?.();
  };

  const handleDetailKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !narrowDetail || !onBack) {
      return;
    }
    const target = event.target as HTMLElement;
    if (!event.currentTarget.contains(target) || target.closest(ESCAPE_OWNERS)) {
      return;
    }
    event.preventDefault();
    goBack();
  };

  const listPane = (
    <ScrollArea className={classes.pane} type="auto" data-pane="list">
      {list}
    </ScrollArea>
  );

  const detailPane = (
    <ScrollArea className={classes.pane} type="auto" data-pane="detail">
      {hasDetail
        ? detail
        : (emptyDetail ?? (
            <EmptyState
              className={classes.empty}
              icon={<IconLayoutSidebarRight />}
              title={labels.emptyTitle}
              description={labels.emptyDescription}
            />
          ))}
    </ScrollArea>
  );

  const listColumn = (
    <Box
      ref={listRef}
      tabIndex={-1}
      className={classes.list}
      hidden={!isWide && showDetail}
      data-column="list"
    >
      {listPane}
    </Box>
  );

  const detailColumn = (
    <Box
      ref={detailRef}
      tabIndex={-1}
      className={classes.detail}
      hidden={!isWide && !showDetail}
      data-column="detail"
      onKeyDown={handleDetailKeyDown}
    >
      {onBack && (
        <Box className={classes.back} hidden={isWide || !showDetail}>
          <Group px="xs" py={4}>
            <Button
              ref={backRef}
              variant="subtle"
              color="gray"
              size="compact-sm"
              data-part="back"
              className={classes.backButton}
              leftSection={<IconArrowLeft size={16} />}
              onClick={goBack}
            >
              {labels.back}
            </Button>
          </Group>
        </Box>
      )}
      {detailPane}
    </Box>
  );

  const narrowPaneStyle = isWide ? undefined : { flexGrow: 1, flexBasis: 0 };

  let content: React.ReactNode = null;
  if (!resizable) {
    content = (
      <Box className={classes.panes}>
        {listColumn}
        <Divider orientation="vertical" className={classes.divider} hidden={!isWide} />
        {detailColumn}
      </Box>
    );
  } else if (measured) {
    content = (
      <Splitter className={classes.fill} classNames={{ handle: classes.handle }}>
        <Splitter.Pane
          defaultSize={`${listWidth}px`}
          min={`${Math.round(listWidth * 0.6)}px`}
          max={`${listWidth * 2}px`}
          className={classes.splitterPane}
          hidden={!isWide && showDetail}
          style={narrowPaneStyle}
        >
          {listColumn}
        </Splitter.Pane>
        <Splitter.Pane
          defaultSize={100}
          className={classes.splitterPane}
          hidden={!isWide && !showDetail}
          style={narrowPaneStyle}
        >
          {detailColumn}
        </Splitter.Pane>
      </Splitter>
    );
  }

  return (
    <Box
      ref={ref}
      className={cx(classes.root, className)}
      style={{ '--ae-master-detail-list-width': rem(listWidth), ...style } as React.CSSProperties}
      data-layout={measured ? (isWide ? 'wide' : 'narrow') : undefined}
      data-measuring={(!measured && breakpoint !== DEFAULT_BREAKPOINT) || undefined}
      onBlurCapture={handleBlur}
      onFocusCapture={handleFocus}
    >
      {content}
    </Box>
  );
});

MasterDetail.displayName = 'MasterDetail';
