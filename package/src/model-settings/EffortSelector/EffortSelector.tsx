import React, { memo, useId, useRef, useState } from 'react';
import {
  Box,
  Button,
  Input,
  Menu,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
} from '@mantine/core';
import { useElementSize, useIsomorphicEffect } from '@mantine/hooks';
import { IconBrain, IconCheck, IconChevronDown } from '@tabler/icons-react';
import { DEFAULT_EFFORT_LEVELS, findEffortLevel } from '../effort';
import type { EffortLevel, EffortLevelValue } from '../types';
import { useInputToolbarDisabled } from '../../input/input-toolbar-disabled';
import { cx } from '../../utils/cx';
import classes from './EffortSelector.module.css';

export interface EffortSelectorLabels {
  /** Label of the levels, the inline menu header and the start of the inline button name, `Reasoning effort` by default */
  label: string;
  /** Label of the extended thinking switch, `Extended thinking` by default */
  thinking: string;
  /** Line under the switch in the default variant, `Show the reasoning before the answer` by default */
  thinkingDescription: string;
}

export const DEFAULT_EFFORT_SELECTOR_LABELS: EffortSelectorLabels = {
  label: 'Reasoning effort',
  thinking: 'Extended thinking',
  thinkingDescription: 'Show the reasoning before the answer',
};

export interface EffortSelectorProps {
  /** Selected level value, controlled; one of `levels[].value` */
  value: EffortLevelValue;
  /** Called with the picked level value */
  onChange: (value: EffortLevelValue) => void;
  /** Levels in order from the least to the most effort, `low`, `medium`, `high`, `max` by default */
  levels?: EffortLevel[];
  /** State of the extended thinking switch; the switch is rendered only together with `onThinkingChange` */
  thinking?: boolean;
  /** Called when extended thinking is toggled */
  onThinkingChange?: (thinking: boolean) => void;
  /** `default` renders a labeled control, `inline` renders a compact menu button for a composer toolbar, `default` by default */
  variant?: 'default' | 'inline';
  /** Component width in px from which the levels are a segmented control instead of a select, `380` by default. Levels whose labels do not fit the width stay a select */
  breakpoint?: number;
  /** Disables the levels, the switch and the inline button. Inside a disabled `InputBar` it is on by default; pass `false` to keep the selector working there */
  disabled?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<EffortSelectorLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const MENU_ITEM_CLASS_NAMES = { itemIndicator: classes.menuIndicator };
const MENU_CLASS_NAMES = { dropdown: classes.menuDropdown };
const SEGMENTS_CLASS_NAMES = { control: classes.segment };
const INLINE_TRIGGER_CLASS_NAMES = { label: classes.inlineLabel };

function overflowOf(element: HTMLElement) {
  return Math.max(0, element.scrollWidth - element.clientWidth - 1);
}

function measureOverflow(root: HTMLElement) {
  let extra = overflowOf(root);
  root.querySelectorAll<HTMLElement>('label').forEach((label) => {
    extra += overflowOf(label);
  });
  return extra;
}

/** Reasoning effort picker: segmented control when wide, select when narrow, or a menu button in a toolbar */
export const EffortSelector = memo(function EffortSelector({
  value,
  onChange,
  levels = DEFAULT_EFFORT_LEVELS,
  thinking = false,
  onThinkingChange,
  variant = 'default',
  breakpoint = 380,
  disabled: disabledProp,
  labels: labelsProp,
  className,
  style,
}: EffortSelectorProps) {
  const disabled = useInputToolbarDisabled(disabledProp);
  const labels = { ...DEFAULT_EFFORT_SELECTOR_LABELS, ...labelsProp };
  const { ref, width } = useElementSize();
  const labelId = useId();
  const selectId = useId();
  const descriptionId = useId();
  const active = findEffortLevel(levels, value);
  const controlRef = useRef<HTMLDivElement>(null);
  const segmentsRef = useRef<HTMLDivElement>(null);
  const focusInside = useRef(false);
  const previousWide = useRef<boolean | null>(null);
  const labelsKey = levels.map((level) => level.label).join('\n');
  const [needed, setNeeded] = useState<{ key: string; width: number } | null>(null);
  const neededWidth = needed?.key === labelsKey ? needed.width : 0;

  const measuring = width === 0;
  const isWide = width >= breakpoint && width >= neededWidth;

  useIsomorphicEffect(() => {
    if (variant === 'inline' || !isWide || measuring || !segmentsRef.current) {
      return;
    }
    const extra = measureOverflow(segmentsRef.current);
    if (extra > 0) {
      setNeeded({ key: labelsKey, width: Math.ceil(width + extra) });
    }
  }, [variant, isWide, measuring, width, labelsKey]);

  useIsomorphicEffect(() => {
    if (variant === 'inline' || measuring) {
      return;
    }
    const switched = previousWide.current !== null && previousWide.current !== isWide;
    previousWide.current = isWide;
    const box = controlRef.current;
    if (!switched || !focusInside.current || !box || box.contains(document.activeElement)) {
      return;
    }
    const target = isWide
      ? (box.querySelector<HTMLInputElement>('input[type="radio"]:checked') ??
        box.querySelector<HTMLInputElement>('input[type="radio"]'))
      : box.querySelector<HTMLInputElement>('input');
    target?.focus();
  }, [variant, isWide, measuring]);

  if (variant === 'inline') {
    return (
      <Menu
        position="top-start"
        width="var(--_menu-width)"
        classNames={MENU_CLASS_NAMES}
        shadow="md"
        disabled={disabled}
        alignItemsLabels="none"
      >
        <Menu.Target>
          <Button
            size="compact-xs"
            variant="subtle"
            color="gray"
            leftSection={<IconBrain size={14} />}
            rightSection={<IconChevronDown size={12} className={classes.inlineChevron} />}
            aria-label={`${labels.label}: ${active?.label ?? value}`}
            disabled={disabled}
            className={cx(classes.inlineTrigger, className)}
            classNames={INLINE_TRIGGER_CLASS_NAMES}
            style={style}
          >
            {active?.label ?? value}
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{labels.label}</Menu.Label>
          {levels.map((level) => (
            <Menu.RadioItem
              key={level.value}
              value={level.value}
              checked={level.value === value}
              onChange={() => onChange(level.value)}
              closeMenuOnClick
              classNames={MENU_ITEM_CLASS_NAMES}
              rightSection={level.value === value ? <IconCheck size={14} /> : undefined}
            >
              <Text size="sm">{level.label}</Text>
              {level.description && (
                <Text size="xs" c="dimmed">
                  {level.description}
                </Text>
              )}
            </Menu.RadioItem>
          ))}
          {onThinkingChange && (
            <>
              <Menu.Divider />
              <Menu.CheckboxItem
                checked={thinking}
                onChange={onThinkingChange}
                classNames={MENU_ITEM_CLASS_NAMES}
                rightSection={
                  <Box component="span" inert aria-hidden>
                    <Switch size="xs" checked={thinking} readOnly tabIndex={-1} />
                  </Box>
                }
              >
                <Text size="sm">{labels.thinking}</Text>
              </Menu.CheckboxItem>
            </>
          )}
        </Menu.Dropdown>
      </Menu>
    );
  }

  const data = levels.map((level) => ({ value: level.value, label: level.label }));
  const describedBy = active?.description ? descriptionId : undefined;
  const levelValues = levels.map((level) => level.value);

  const handleSegmentsKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || (event.key !== 'Home' && event.key !== 'End') || levelValues.length === 0) {
      return;
    }
    const next = event.key === 'Home' ? levelValues[0] : levelValues[levelValues.length - 1];
    event.preventDefault();
    if (next !== value) {
      onChange(next);
    }
    const radios = segmentsRef.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    radios?.[event.key === 'Home' ? 0 : radios.length - 1]?.focus();
  };

  return (
    <Stack ref={ref} className={cx(classes.root, className)} style={style}>
      <Box>
        <Input.Label
          id={labelId}
          labelElement={isWide ? 'div' : 'label'}
          htmlFor={isWide ? undefined : selectId}
        >
          {labels.label}
        </Input.Label>
        <Box
          ref={controlRef}
          className={classes.measured}
          data-measuring={measuring || undefined}
          data-segments={isWide || undefined}
          onFocus={() => {
            focusInside.current = true;
          }}
          onBlur={(event) => {
            if (event.target.isConnected) {
              focusInside.current = false;
            }
          }}
        >
          {isWide ? (
            <SegmentedControl
              ref={segmentsRef}
              fullWidth
              classNames={SEGMENTS_CLASS_NAMES}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              value={value}
              onChange={onChange}
              disabled={disabled}
              data={data}
              onKeyDown={handleSegmentsKeyDown}
            />
          ) : (
            <Select
              id={selectId}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              value={value}
              allowDeselect={false}
              disabled={disabled}
              onChange={(next) => next !== null && onChange(next)}
              data={data}
            />
          )}
        </Box>
        <Text
          id={descriptionId}
          size="xs"
          c="dimmed"
          aria-live="polite"
          className={classes.description}
        >
          {active?.description}
        </Text>
      </Box>
      {onThinkingChange && (
        <Switch
          label={labels.thinking}
          description={labels.thinkingDescription}
          checked={thinking}
          disabled={disabled}
          onChange={(event) => onThinkingChange(event.currentTarget.checked)}
        />
      )}
    </Stack>
  );
});

EffortSelector.displayName = 'EffortSelector';
