import React, { memo, useId } from 'react';
import {
  Alert,
  Box,
  Input,
  SegmentedControl,
  Select,
  Stack,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconAlertTriangle } from '@tabler/icons-react';
import { cx } from '../utils/cx';
import {
  PERMISSION_MODES,
  PERMISSION_MODE_ORDER,
  type PermissionMode,
  type PermissionModeMeta,
} from './types';
import classes from './PermissionModeSelector.module.css';

export interface PermissionModeSelectorLabels {
  /** Label, description and warning flag of each mode */
  modes: Partial<Record<PermissionMode, Partial<PermissionModeMeta>>>;
  /** Warning shown when a dangerous mode is selected */
  dangerWarning: string;
}

export const DEFAULT_PERMISSION_MODE_SELECTOR_LABELS: PermissionModeSelectorLabels = {
  modes: {},
  dangerWarning:
    'Tool calls run without approval, including commands that change files or reach the network. Use only in an isolated environment.',
};

export type PermissionModeSelectorVariant = 'auto' | 'segmented' | 'pills' | 'select';

export interface PermissionModeSelectorProps {
  /** Selected mode */
  value: PermissionMode;
  /** Called with the mode the user picked */
  onChange: (mode: PermissionMode) => void;
  /** Modes offered, all modes by default */
  modes?: PermissionMode[];
  /** Field label, `Permission mode` by default */
  label?: React.ReactNode;
  /** `segmented` shows all modes at once in a track, `pills` as separate pills with the selected one raised, `select` a dropdown, `auto` picks between segmented and select by component width; `auto` by default */
  variant?: PermissionModeSelectorVariant;
  /** Component width in px from which `variant="auto"` shows the segmented control instead of the select, `440` by default */
  breakpoint?: number;
  /** Shows `label` above the control; when `false` the label only names the control for screen readers, `true` by default */
  withLabel?: boolean;
  /** Shows the description of the selected mode under the control, `true` by default; the danger warning shows either way */
  withDescription?: boolean;
  /** Disables the control */
  disabled?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<PermissionModeSelectorLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Permission mode picker (segmented, pills or select) with a description of the selected mode and a warning for modes that skip approvals */
export const PermissionModeSelector = memo(function PermissionModeSelector({
  value,
  onChange,
  modes = PERMISSION_MODE_ORDER,
  label = 'Permission mode',
  variant = 'auto',
  breakpoint = 440,
  withLabel = true,
  withDescription = true,
  disabled = false,
  labels: labelsProp,
  className,
  style,
}: PermissionModeSelectorProps) {
  const labels = { ...DEFAULT_PERMISSION_MODE_SELECTOR_LABELS, ...labelsProp };
  const { ref, width } = useElementSize();
  const labelId = useId();
  const metaOf = (mode: PermissionMode): PermissionModeMeta => ({
    ...PERMISSION_MODES[mode],
    ...labels.modes[mode],
  });
  const selected = metaOf(value);
  const data = modes.map((mode) => ({ value: mode, label: metaOf(mode).label }));
  const pills = variant === 'pills';
  const segmented = pills || variant === 'segmented' || (variant === 'auto' && width >= breakpoint);
  const handleChange = (next: string | null) => {
    if (next) {
      onChange(next as PermissionMode);
    }
  };

  return (
    <Stack
      ref={ref}
      gap="xs"
      className={cx(classes.root, className)}
      style={style}
      data-measuring={(variant === 'auto' && width === 0) || undefined}
    >
      {!withLabel && <VisuallyHidden id={labelId}>{label}</VisuallyHidden>}
      {segmented ? (
        <Input.Wrapper
          label={withLabel ? label : undefined}
          labelProps={withLabel ? { id: labelId } : undefined}
        >
          <Box mt={withLabel ? 4 : 0}>
            <SegmentedControl
              variant={pills ? 'pills' : 'tray'}
              fullWidth
              aria-labelledby={labelId}
              data={data}
              value={value}
              onChange={handleChange}
              disabled={disabled}
              color={selected.dangerous && !pills ? 'red' : undefined}
              mod={{ danger: pills && selected.dangerous }}
              classNames={
                pills
                  ? {
                      root: classes.pills,
                      indicator: classes.pillIndicator,
                      control: classes.pillControl,
                      label: classes.pillLabel,
                    }
                  : undefined
              }
            />
          </Box>
        </Input.Wrapper>
      ) : (
        <Select
          label={withLabel ? label : undefined}
          aria-labelledby={withLabel ? undefined : labelId}
          data={data}
          value={value}
          onChange={handleChange}
          allowDeselect={false}
          disabled={disabled}
        />
      )}
      {withDescription ? (
        <Text size="xs" c="dimmed" aria-live="polite" className={classes.description}>
          {selected.description}
        </Text>
      ) : (
        <VisuallyHidden aria-live="polite">{selected.description}</VisuallyHidden>
      )}
      {selected.dangerous && (
        <Alert color="red" variant="light" icon={<IconAlertTriangle size={16} />} p="xs">
          <Text size="xs">{labels.dangerWarning}</Text>
        </Alert>
      )}
    </Stack>
  );
});

PermissionModeSelector.displayName = 'PermissionModeSelector';
