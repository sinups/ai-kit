import React, { memo, useCallback, useId, useState } from 'react';
import { Box, Text, ThemeIcon, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import { ShortcutHint } from '../primitives/ShortcutHint/ShortcutHint';
import type { ModelOption } from '../types';
import { cx } from '../utils/cx';
import { InputPopover, type PopoverAlign, type PopoverSide } from './InputPopover';
import { useInputToolbarDisabled } from './input-toolbar-disabled';
import classes from './ModelPicker.module.css';

export interface ModelPickerLabels {
  /** Start of the accessible name of the trigger, followed by the active model; `Select model` by default */
  trigger: string;
  /** Label shown on the trigger when `models` is empty, `Auto` by default */
  placeholder: string;
  /** Accessible name of the list of models, `Models` by default */
  list: string;
  /** Text shown in the menu when `models` is empty, `No models available` by default */
  empty: string;
  /** Heading of the column with model names, `Model` by default */
  model: string;
  /** Name of the speed rating, `Speed` by default */
  speed: string;
  /** Name of the quality rating, `Quality` by default */
  quality: string;
  /** Name of the cost rating, `Cost` by default */
  cost: string;
  /** Shown in place of the ratings for a model that has none, `Varies` by default */
  unrated: string;
}

export const DEFAULT_MODEL_PICKER_LABELS: ModelPickerLabels = {
  trigger: 'Select model',
  placeholder: 'Auto',
  list: 'Models',
  empty: 'No models available',
  model: 'Model',
  speed: 'Speed',
  quality: 'Quality',
  cost: 'Cost',
  unrated: 'Varies',
};

export interface ModelPickerProps {
  /** Models to choose from; `description`, `icon`, `speed`, `quality` and `cost` of a model add a second line, a tile and rating bars to its row */
  models: ModelOption[];
  /** Controlled selected model id */
  value?: string;
  /** Initial selected model id in uncontrolled mode */
  defaultValue?: string;
  /** Called with the id of the model the person picked */
  onChange?: (modelId: string) => void;
  /** Label shown on the trigger when `models` is empty, `labels.placeholder` by default */
  placeholder?: string;
  /** Overrides of the default English labels, `DEFAULT_MODEL_PICKER_LABELS`: `trigger`, `placeholder`, `list`, `empty`, `model`, `speed`, `quality`, `cost`, `unrated` */
  labels?: Partial<ModelPickerLabels>;
  /** Side of the button the menu opens on: `'top'`, `'bottom'`, `'left'` or `'right'`; `'top'` by default */
  side?: PopoverSide;
  /** Alignment of the menu along that side: `'start'`, `'center'` or `'end'`; `'start'` by default */
  align?: PopoverAlign;
  /** Distance between the button and the list in px, `8` by default */
  sideOffset?: number;
  /** Controlled opened state of the menu */
  open?: boolean;
  /** Initial opened state of the menu in uncontrolled mode, `false` by default */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** Moves focus to the selected model when the menu opens and keeps Tab inside the menu, `true` by default; pass `false` while the page, not the person, holds the menu open */
  trapFocus?: boolean;
  /** Controls that travel with the model, such as a thinking switch, shown under the list */
  settings?: React.ReactNode;
  /** Line under the menu for the model under the pointer or the keyboard focus, the active model otherwise; for latency and price */
  footer?: (model: ModelOption) => React.ReactNode;
  /**
   * Turns the trigger off: it is dimmed, skipped by Tab and the menu does not open. Inside a disabled
   * `InputBar` it is on by default; pass `false` to keep the picker working there.
   */
  disabled?: boolean;
  /** Class name added to the trigger button */
  className?: string;
  /** Inline styles added to the trigger button */
  style?: React.CSSProperties;
}

const RATING_STEPS = [1, 2, 3, 4, 5];

type RatingKey = 'speed' | 'quality' | 'cost';

const RATING_KEYS: RatingKey[] = ['speed', 'quality', 'cost'];

function clampRating(value: number): number {
  return Math.min(5, Math.max(0, Math.round(value)));
}

function ratingOf(model: ModelOption, key: RatingKey): number | undefined {
  const value = model[key];
  return typeof value === 'number' && Number.isFinite(value) ? clampRating(value) : undefined;
}

function isRated(model: ModelOption): boolean {
  return RATING_KEYS.some((key) => ratingOf(model, key) !== undefined);
}

function modelTitle(model: ModelOption): string {
  return model.version ? `${model.name} ${model.version}` : model.name;
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

function hasIcon(model: ModelOption): boolean {
  return model.icon !== undefined && model.icon !== null && model.icon !== false;
}

interface ModelTileProps {
  model: ModelOption;
  className: string;
  lettered: boolean;
}

function ModelTile({ model, className, lettered }: ModelTileProps) {
  return (
    <ThemeIcon
      variant="tile"
      className={cx(classes.tile, className)}
      data-glyph={(!hasIcon(model) && !lettered) || undefined}
      aria-hidden="true"
    >
      {hasIcon(model) ? model.icon : (Array.from(model.name.trim())[0]?.toUpperCase() ?? '')}
    </ThemeIcon>
  );
}

function ModelRatings({ model, labels }: { model: ModelOption; labels: ModelPickerLabels }) {
  if (!isRated(model)) {
    return <span className={classes.unrated}>{labels.unrated}</span>;
  }
  const spoken = RATING_KEYS.flatMap((key) => {
    const rating = ratingOf(model, key);
    return rating === undefined ? [] : [`${labels[key]} ${rating}/5`];
  }).join(', ');
  return (
    <span className={classes.ratings}>
      <VisuallyHidden>{spoken}</VisuallyHidden>
      {RATING_KEYS.map((key, column) => {
        const rating = ratingOf(model, key) ?? 0;
        return (
          <span key={key} className={classes.meter} aria-hidden="true">
            {RATING_STEPS.map((step, index) => (
              <span
                key={step}
                className={classes.segment}
                data-on={step <= rating || undefined}
                style={{ '--model-picker-step': column * 2 + index } as React.CSSProperties}
              />
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** Toolbar dropdown for choosing the active model */
export const ModelPicker = memo(function ModelPicker({
  models,
  value,
  defaultValue,
  onChange,
  placeholder,
  labels: labelsProp,
  side = 'top',
  align = 'start',
  sideOffset,
  open,
  defaultOpen,
  onOpenChange,
  trapFocus = true,
  settings,
  footer,
  disabled: disabledProp,
  className,
  style,
}: ModelPickerProps) {
  const disabled = useInputToolbarDisabled(disabledProp);
  const labels = { ...DEFAULT_MODEL_PICKER_LABELS, ...labelsProp };
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const activeId = isControlled ? value : internalValue;
  const activeModel = models.find((m) => m.id === activeId) ?? models[0];
  const [opened, setOpened] = useUncontrolled({
    value: open,
    defaultValue: defaultOpen,
    finalValue: false,
    onChange: onOpenChange,
  });
  const [pointedId, setPointedId] = useState<string>();
  const [focusedId, setFocusedId] = useState<string>();
  const [shownId, setShownId] = useState(activeModel?.id);
  const [swapped, setSwapped] = useState(false);
  if (shownId !== activeModel?.id) {
    setShownId(activeModel?.id);
    setSwapped(true);
  }
  const footerId = useId();

  const handleSelect = useCallback(
    (id: string) => {
      if (!isControlled) {
        setInternalValue(id);
      }
      onChange?.(id);
      setOpened(false);
    },
    [isControlled, onChange, setOpened]
  );

  const triggerText = activeModel ? modelTitle(activeModel) : (placeholder ?? labels.placeholder);
  const hasRatings = models.some(isRated);
  const lettered = models.some(hasIcon);
  const hasSettings = settings !== undefined && settings !== null && settings !== false;
  const rich = hasRatings || hasSettings || Boolean(footer) || models.some((m) => m.description);
  const footerModel = models.find((m) => m.id === pointedId) ?? activeModel;
  const tabStopId = models.some((m) => m.id === focusedId) ? focusedId : activeModel?.id;
  const footerContent = footer && footerModel ? footer(footerModel) : null;
  const hasFooter =
    footerContent !== undefined && footerContent !== null && footerContent !== false;

  return (
    <InputPopover
      open={opened}
      onOpenChange={setOpened}
      side={side}
      align={align}
      sideOffset={sideOffset}
      trapFocus={trapFocus}
      disabled={disabled}
      className={cx(classes.menu, rich && classes.menuRich)}
      trigger={
        <UnstyledButton
          className={cx(classes.trigger, className)}
          style={style}
          aria-label={`${labels.trigger}: ${triggerText}`}
          disabled={disabled}
          data-disabled={disabled || undefined}
        >
          {activeModel && (
            <ModelTile model={activeModel} className={classes.triggerTile} lettered={lettered} />
          )}
          <span
            key={activeModel?.id ?? 'placeholder'}
            className={classes.triggerText}
            data-swapped={swapped || undefined}
            title={triggerText}
          >
            <span className={classes.triggerName}>
              {activeModel?.name ?? placeholder ?? labels.placeholder}
            </span>
            {activeModel?.version && (
              <span className={classes.triggerVersion}>{activeModel.version}</span>
            )}
          </span>
          <IconChevronDown size={12} className={classes.chevron} aria-hidden="true" />
        </UnstyledButton>
      }
    >
      {hasRatings && (
        <div className={classes.columns} aria-hidden="true">
          <span>{labels.model}</span>
          <span className={classes.columnNames}>
            {RATING_KEYS.map((key) => (
              <span key={key}>{labels[key]}</span>
            ))}
          </span>
        </div>
      )}
      {models.length === 0 ? (
        <Text size="xs" ta="center" className={classes.empty}>
          {labels.empty}
        </Text>
      ) : (
        <div
          role="listbox"
          aria-label={labels.list}
          tabIndex={-1}
          className={classes.list}
          data-pointing={models.some((m) => m.id === pointedId) || undefined}
          onMouseLeave={() => setPointedId(undefined)}
          onBlur={() => {
            setPointedId(undefined);
            setFocusedId(undefined);
          }}
        >
          {models.map((model) => {
            const isActive = model.id === activeModel?.id;
            const isPointed = model.id === footerModel?.id;
            const isUnderPointer = model.id === pointedId;
            return (
              <UnstyledButton
                key={model.id}
                role="option"
                aria-selected={isActive}
                aria-describedby={hasFooter && isPointed ? footerId : undefined}
                tabIndex={model.id === tabStopId ? 0 : -1}
                data-popover-item
                data-autofocus={isActive || undefined}
                data-active={isActive || undefined}
                data-rich={Boolean(model.description) || undefined}
                data-pointed={isUnderPointer || undefined}
                onClick={() => handleSelect(model.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') {
                    setPointedId(model.id);
                  }
                }}
                onPointerMove={(event) => {
                  if (event.pointerType === 'mouse' && pointedId !== model.id) {
                    setPointedId(model.id);
                  }
                }}
                onFocus={(event) => {
                  if (isFocusVisible(event.currentTarget)) {
                    setPointedId(model.id);
                  }
                  setFocusedId(model.id);
                }}
                className={classes.option}
              >
                <ModelTile model={model} className={classes.optionTile} lettered={lettered} />
                <span className={classes.optionText}>
                  <span className={classes.optionTitle}>
                    <span className={classes.optionLabel} title={modelTitle(model)}>
                      {model.name}
                      {model.version && (
                        <span className={classes.optionVersion}>{model.version}</span>
                      )}
                    </span>
                    {isActive && (
                      <IconCheck size={14} className={classes.check} aria-hidden="true" />
                    )}
                  </span>
                  {model.description && (
                    <span className={classes.optionDescription} title={model.description}>
                      {model.description}
                    </span>
                  )}
                </span>
                {hasRatings && <ModelRatings model={model} labels={labels} />}
              </UnstyledButton>
            );
          })}
        </div>
      )}
      {hasSettings && <div className={classes.settings}>{settings}</div>}
      {hasFooter && (
        <div className={classes.footer}>
          <span id={footerId} className={classes.footerText}>
            {footerContent}
          </span>
          <span className={classes.footerKeys} aria-hidden="true">
            <ShortcutHint keys={['up', 'down']} />
            <ShortcutHint keys="enter" />
          </span>
        </div>
      )}
    </InputPopover>
  );
});

ModelPicker.displayName = 'ModelPicker';

export interface ModelBadgeProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'className' | 'style'
> {
  /** Models the active one is looked up in, the same array as for `ModelPicker` */
  models: ModelOption[];
  /** Id of the active model; the first model is shown when it matches none */
  value?: string;
  /** Label shown when `models` is empty, `labels.placeholder` by default */
  placeholder?: string;
  /** Overrides of the default English labels */
  labels?: Partial<ModelPickerLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
  /** Ref of the root element */
  ref?: React.Ref<HTMLDivElement>;
}

/** Read-only label of the active model, for toolbars without model switching; a model with `icon` shows it in front of the name, as `ModelPicker` does */
export const ModelBadge = memo(function ModelBadge({
  models,
  value,
  placeholder,
  labels: labelsProp,
  className,
  style,
  ref,
  ...others
}: ModelBadgeProps) {
  const labels = { ...DEFAULT_MODEL_PICKER_LABELS, ...labelsProp };
  const activeModel = models.find((m) => m.id === value) ?? models[0];
  const text = activeModel ? modelTitle(activeModel) : (placeholder ?? labels.placeholder);
  return (
    <Box {...others} ref={ref} className={cx(classes.badge, className)} style={style}>
      {activeModel && hasIcon(activeModel) && (
        <ModelTile model={activeModel} className={classes.triggerTile} lettered />
      )}
      <span className={classes.triggerText} title={text}>
        <span className={classes.triggerName}>
          {activeModel?.name ?? placeholder ?? labels.placeholder}
        </span>
        {activeModel?.version && (
          <span className={classes.badgeVersion}>{activeModel.version}</span>
        )}
      </span>
    </Box>
  );
});

ModelBadge.displayName = 'ModelBadge';
