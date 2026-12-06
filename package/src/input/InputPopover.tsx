import React, { cloneElement, isValidElement, useEffect, useRef } from 'react';
import { Box, FloatingPosition, Popover } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { cx } from '../utils/cx';
import classes from './InputPopover.module.css';

export type PopoverSide = 'top' | 'bottom' | 'left' | 'right';
export type PopoverAlign = 'start' | 'center' | 'end';

export interface InputPopoverProps {
  /** Element that toggles the popover */
  trigger: React.ReactNode;
  /** Dropdown content; rows marked with `data-popover-item` are walked with the arrow keys, Home and End */
  children: React.ReactNode;
  /** Controlled opened state */
  open?: boolean;
  /** Initial opened state in uncontrolled mode */
  defaultOpen?: boolean;
  /** Called with the next opened state; in controlled mode the host updates `open` here */
  onOpenChange?: (open: boolean) => void;
  /** Side of the trigger the dropdown is placed on: `'top'`, `'bottom'`, `'left'` or `'right'`; `'top'` by default */
  side?: PopoverSide;
  /** Alignment along the chosen side: `'start'`, `'center'` or `'end'`; `'start'` by default */
  align?: PopoverAlign;
  /** Distance between the trigger and the panel in px, `8` by default */
  sideOffset?: number;
  /** Keeps the panel closed: clicks and arrow keys on the trigger do nothing, `false` by default */
  disabled?: boolean;
  /** Moves focus into the open panel and keeps Tab inside it, `true` by default; pass `false` when the page opens the panel on its own, so the page keeps the focus */
  trapFocus?: boolean;
  /** Class name applied to the dropdown */
  className?: string;
  /** Inline styles applied to the dropdown */
  style?: React.CSSProperties;
}

type TriggerProps = {
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLElement>) => void;
  onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
};

const VIEWPORT_GUTTER = { left: 16, right: 16, top: 5, bottom: 5 };

const ITEM_SELECTOR = '[data-popover-item]:not(:disabled, [aria-disabled="true"])';

const TABBABLE_SELECTOR =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function hasModifier(event: React.KeyboardEvent<HTMLElement>): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing;
}

function nextItemIndex(key: string, current: number, count: number): number | undefined {
  switch (key) {
    case 'ArrowDown':
      return current === -1 ? 0 : (current + 1) % count;
    case 'ArrowUp':
      return current === -1 ? count - 1 : (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}

function moveBetweenItems(event: React.KeyboardEvent<HTMLElement>) {
  if (event.defaultPrevented || hasModifier(event)) {
    return;
  }
  const origin = event.target as HTMLElement;
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
  const current = items.indexOf(origin);
  if (items.length === 0 || (current === -1 && origin !== event.currentTarget)) {
    return;
  }
  const next = nextItemIndex(event.key, current, items.length);
  if (next !== undefined) {
    event.preventDefault();
    items[next].focus();
  }
}

function dropdownOf(trigger: HTMLElement): HTMLElement | null {
  const id = trigger.getAttribute('aria-controls');
  return id ? trigger.ownerDocument.getElementById(id) : null;
}

function focusInside(dropdown: HTMLElement) {
  const target =
    dropdown.querySelector<HTMLElement>('[data-autofocus]') ??
    dropdown.querySelector<HTMLElement>(ITEM_SELECTOR) ??
    dropdown.querySelector<HTMLElement>(TABBABLE_SELECTOR) ??
    dropdown;
  target.focus();
}

function toPosition(side: PopoverSide, align: PopoverAlign): FloatingPosition {
  return align === 'center' ? side : (`${side}-${align}` as FloatingPosition);
}

/** Thin wrapper over Mantine `Popover` with the toolbar dropdown look used by pickers in the composer */
export function InputPopover({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = 'top',
  align = 'start',
  sideOffset = 8,
  trapFocus = true,
  disabled = false,
  className,
  style,
}: InputPopoverProps) {
  const [opened, setOpened] = useUncontrolled({
    value: open,
    defaultValue: defaultOpen,
    finalValue: false,
    onChange: onOpenChange,
  });
  const pressedByKey = useRef(false);
  const returnTo = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (opened) {
      return;
    }
    const target = returnTo.current;
    returnTo.current = null;
    if (!target) {
      return;
    }
    const active = target.ownerDocument.activeElement;
    if (!active || active === target.ownerDocument.body) {
      target.focus();
    }
  }, [opened]);
  const toggle = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      return;
    }
    const dropdown = opened ? dropdownOf(event.currentTarget) : null;
    const fromKeyboard = pressedByKey.current;
    pressedByKey.current = false;
    if (dropdown && fromKeyboard && !dropdown.contains(document.activeElement)) {
      returnTo.current = event.currentTarget;
      focusInside(dropdown);
      return;
    }
    event.currentTarget.focus();
    setOpened(!opened);
  };
  const closeOnEscape = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      opened &&
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      setOpened(false);
    }
  };
  const openOnArrow = (event: React.KeyboardEvent<HTMLElement>) => {
    const arrow = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    if (arrow && !opened && !disabled && !event.defaultPrevented && !hasModifier(event)) {
      event.preventDefault();
      setOpened(true);
    }
  };
  const handleTargetKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    pressedByKey.current = !event.defaultPrevented && (event.key === 'Enter' || event.key === ' ');
    closeOnEscape(event);
    openOnArrow(event);
  };
  const forgetKey = () => {
    pressedByKey.current = false;
  };
  const targetProps = {
    onKeyDown: handleTargetKeyDown,
    onPointerDown: forgetKey,
    'data-mantine-stop-propagation': opened || undefined,
  };

  return (
    <Popover
      opened={opened && !disabled}
      onChange={setOpened}
      disabled={disabled}
      position={toPosition(side, align)}
      offset={sideOffset}
      middlewares={{ shift: { padding: VIEWPORT_GUTTER } }}
      withinPortal
      returnFocus
      trapFocus={trapFocus}
      shadow="lg"
      classNames={{ dropdown: cx(classes.dropdown, className) }}
      styles={{ dropdown: style }}
    >
      <Popover.Target>
        {isValidElement<TriggerProps>(trigger) ? (
          cloneElement(trigger, {
            ...targetProps,
            onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
              trigger.props.onKeyDown?.(event);
              handleTargetKeyDown(event);
            },
            onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
              trigger.props.onPointerDown?.(event);
              forgetKey();
            },
            onClick: (event: React.MouseEvent<HTMLElement>) => {
              trigger.props.onClick?.(event);
              toggle(event);
            },
          })
        ) : (
          <Box component="span" className={classes.target} {...targetProps} onClick={toggle}>
            {trigger}
          </Box>
        )}
      </Popover.Target>
      <Popover.Dropdown
        onKeyDown={moveBetweenItems}
        onFocusCapture={(event) =>
          (event.target as HTMLElement).setAttribute('data-mantine-stop-propagation', 'true')
        }
      >
        {children}
      </Popover.Dropdown>
    </Popover>
  );
}

InputPopover.displayName = 'InputPopover';
