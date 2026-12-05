import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Box, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import classes from './NoticeBar.module.css';

export interface NoticeBarAction {
  label: string;
  onClick: () => void | Promise<unknown>;
  kind?: 'primary' | 'secondary' | 'muted';
}

export interface NoticeBarLabels {
  close: string;
}

export const DEFAULT_NOTICE_BAR_LABELS: NoticeBarLabels = {
  close: 'Close',
};

export interface NoticeBarProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: NoticeBarAction[];
  onClose?: () => void;
  tone?: 'neutral' | 'danger';
  labels?: Partial<NoticeBarLabels>;
  className?: string;
  style?: React.CSSProperties;
}

function showTitleWhenCut(event: React.SyntheticEvent<HTMLButtonElement>, label: string) {
  const button = event.currentTarget;
  const text = button.lastElementChild;
  if (text && text.scrollWidth > text.clientWidth) {
    button.title = label;
  } else {
    button.removeAttribute('title');
  }
}

function isPromise(value: unknown): value is Promise<unknown> {
  return typeof (value as Promise<unknown> | undefined)?.then === 'function';
}

export const NoticeBar = memo(function NoticeBar({
  title,
  description,
  actions = [],
  onClose,
  tone = 'neutral',
  labels: labelsProp,
  className,
  style,
}: NoticeBarProps) {
  const labels = { ...DEFAULT_NOTICE_BAR_LABELS, ...labelsProp };
  const [pending, setPending] = useState<number | null>(null);
  const mounted = useRef(true);
  const textRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setAnnouncement(textRef.current?.textContent ?? '');
  }, [title, description]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const pendingRef = useRef(false);
  const run = useCallback((action: NoticeBarAction, index: number) => {
    if (pendingRef.current) {
      return;
    }
    const result = action.onClick();
    if (!isPromise(result)) {
      return;
    }
    pendingRef.current = true;
    setPending(index);
    const settle = () => {
      pendingRef.current = false;
      if (mounted.current) {
        setPending(null);
      }
    };
    result.then(settle, settle);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && onClose && !event.defaultPrevented) {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-busy={pending !== null || undefined}
      data-tone={tone === 'neutral' ? undefined : tone}
      onKeyDown={onClose ? handleKeyDown : undefined}
    >
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      <div ref={textRef} className={classes.text}>
        <span className={classes.title}>{title}</span>
        {description && <span className={classes.description}> {description}</span>}
      </div>
      {(actions.length > 0 || onClose) && (
        <div className={classes.actions}>
          {actions.map((action, index) => {
            const isPending = pending === index;
            return (
              <UnstyledButton
                key={`${index}-${action.label}`}
                className={classes.action}
                data-primary={action.kind === 'primary' || undefined}
                data-muted={action.kind === 'muted' || undefined}
                data-pending={isPending || undefined}
                aria-disabled={pending !== null || undefined}
                aria-busy={isPending || undefined}
                onPointerEnter={(event) => showTitleWhenCut(event, action.label)}
                onFocus={(event) => showTitleWhenCut(event, action.label)}
                onClick={() => run(action, index)}
              >
                {isPending && <Spinner size={12} className={classes.spinner} />}
                <span className={classes.label}>{action.label}</span>
              </UnstyledButton>
            );
          })}
          {onClose && (
            <UnstyledButton className={classes.close} aria-label={labels.close} onClick={onClose}>
              <IconX size={14} />
            </UnstyledButton>
          )}
        </div>
      )}
    </Box>
  );
});

NoticeBar.displayName = 'NoticeBar';
