import React, { createContext, use, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  FloatingIndicator,
  Paper,
  Radio,
  SimpleGrid,
  Stack,
  TagsInput,
  Text,
  TextInput,
  ThemeIcon,
  type TagsInputProps,
  type TextInputProps,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconCheck } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import type { WizardErrors } from './wizard-state';
import classes from './Wizard.module.css';

export interface WizardFormContextValue {
  values: Record<string, unknown>;
  setValue: (name: string, value: unknown) => void;
  errors: WizardErrors;
  goTo: (stepId: string) => void;
  optionalLabel: string;
  editLabel: string;
}

export const WizardFormContext = createContext<WizardFormContextValue | null>(null);

function useWizardForm(component: string): WizardFormContextValue {
  const context = use(WizardFormContext);
  if (!context) {
    throw new Error(`${component} must be rendered inside a Wizard step`);
  }
  return context;
}

const FIELD_ORDER: ('label' | 'input' | 'description' | 'error')[] = [
  'label',
  'input',
  'description',
  'error',
];

function FieldLabel({ label, optional }: { label: React.ReactNode; optional?: boolean }) {
  const { optionalLabel } = useWizardForm('Wizard field');
  if (!optional) {
    return label;
  }
  return (
    <span className={classes.fieldLabel}>
      <span>{label}</span>
      <Text component="span" size="xs" c="dimmed" fw={400}>
        {optionalLabel}
      </Text>
    </span>
  );
}

export interface WizardTextInputProps extends Omit<
  TextInputProps,
  'value' | 'onChange' | 'error' | 'prefix'
> {
  /** Key of the value in the wizard values and of its message in `validate` */
  name: string;
  /** Fixed text before the value, for example "acme.app/" */
  prefix?: React.ReactNode;
  /** Shows the optional label next to the field label */
  optional?: boolean;
}

export function WizardTextInput({
  name,
  prefix,
  optional,
  label,
  classNames,
  ...others
}: WizardTextInputProps) {
  const { values, setValue, errors } = useWizardForm('WizardTextInput');
  const { ref: prefixRef, width: prefixWidth } = useElementSize<HTMLSpanElement>();
  const value = values[name];
  return (
    <TextInput
      {...others}
      name={name}
      label={label === undefined ? undefined : <FieldLabel label={label} optional={optional} />}
      value={typeof value === 'string' ? value : ''}
      onChange={(event) => setValue(name, event.currentTarget.value)}
      error={errors[name]}
      description={errors[name] ? undefined : others.description}
      inputWrapperOrder={others.inputWrapperOrder ?? FIELD_ORDER}
      data-wizard-field
      leftSection={
        prefix === undefined ? (
          others.leftSection
        ) : (
          <span ref={prefixRef} className={classes.prefix}>
            {prefix}
          </span>
        )
      }
      leftSectionWidth={
        prefix === undefined
          ? others.leftSectionWidth
          : prefixWidth
            ? `calc(${prefixWidth}px + var(--mantine-spacing-sm))`
            : undefined
      }
      leftSectionPointerEvents={prefix === undefined ? others.leftSectionPointerEvents : 'none'}
      classNames={{
        ...(typeof classNames === 'object' ? classNames : {}),
        label: classes.label,
        section: prefix === undefined ? undefined : classes.prefixSection,
      }}
    />
  );
}

WizardTextInput.displayName = 'WizardTextInput';

export interface WizardTagsInputProps extends Omit<TagsInputProps, 'value' | 'onChange' | 'error'> {
  /** Key of the value (a string array) in the wizard values and of its message in `validate` */
  name: string;
  /** Shows the optional label next to the field label */
  optional?: boolean;
}

export function WizardTagsInput({
  name,
  optional,
  label,
  splitChars = [',', ' '],
  ...others
}: WizardTagsInputProps) {
  const { values, setValue, errors } = useWizardForm('WizardTagsInput');
  const value = values[name];
  return (
    <TagsInput
      {...others}
      name={name}
      splitChars={splitChars}
      label={label === undefined ? undefined : <FieldLabel label={label} optional={optional} />}
      value={Array.isArray(value) ? (value as string[]) : []}
      onChange={(next) => setValue(name, next)}
      error={errors[name]}
      description={errors[name] ? undefined : others.description}
      inputWrapperOrder={others.inputWrapperOrder ?? FIELD_ORDER}
      data-wizard-field
      classNames={{ label: classes.label }}
    />
  );
}

WizardTagsInput.displayName = 'WizardTagsInput';

export interface WizardChoiceOption {
  value: string;
  title: React.ReactNode;
  /** Text under the title, for example a price */
  aside?: React.ReactNode;
  description?: React.ReactNode;
  /** Small badge next to the title, for example "Popular" */
  badge?: React.ReactNode;
}

export interface WizardChoiceCardsProps {
  /** Key of the chosen value in the wizard values and of its message in `validate` */
  name: string;
  /** Accessible name of the radio group */
  label: string;
  options: WizardChoiceOption[];
  /** Cards per row, as many as there are options up to three by default */
  columns?: number;
}

export function WizardChoiceCards({ name, label, options, columns }: WizardChoiceCardsProps) {
  const { values, setValue, errors } = useWizardForm('WizardChoiceCards');
  const value = typeof values[name] === 'string' ? (values[name] as string) : null;
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [cards, setCards] = useState<Record<string, HTMLButtonElement | null>>({});
  const refCallbacks = useRef(new Map<string, (node: HTMLButtonElement | null) => void>());
  const refFor = (key: string) => {
    let callback = refCallbacks.current.get(key);
    if (!callback) {
      callback = (node) =>
        setCards((prev) => (prev[key] === node ? prev : { ...prev, [key]: node }));
      refCallbacks.current.set(key, callback);
    }
    return callback;
  };
  const error = errors[name];
  return (
    <Stack gap={6}>
      <Radio.Group
        name={name}
        value={value}
        onChange={(next) => setValue(name, next)}
        aria-label={label}
        error={error}
      >
        <Box ref={setRoot} className={classes.choices}>
          <SimpleGrid
            type="container"
            cols={{ base: 1, '360px': columns ?? Math.min(options.length, 3) }}
            spacing="xs"
          >
            {options.map((option) => (
              <Radio.Card
                key={option.value}
                value={option.value}
                ref={refFor(option.value)}
                className={classes.choice}
                aria-invalid={error ? true : undefined}
                data-wizard-field
                data-floating-indicator
              >
                <Box className={classes.choiceBody}>
                  <Text size="sm" fw={500} className={classes.choiceTitle}>
                    {option.title}
                  </Text>
                  <Radio.Indicator size="xs" className={classes.choiceRadio} />
                  {option.badge && (
                    <Badge
                      size="xs"
                      variant="light"
                      radius="sm"
                      className={cx(classes.choiceDetail, classes.choiceBadge)}
                    >
                      {option.badge}
                    </Badge>
                  )}
                  {option.aside && (
                    <Text size="sm" className={classes.choiceDetail}>
                      {option.aside}
                    </Text>
                  )}
                  {option.description && (
                    <Text size="xs" c="dimmed" className={classes.choiceDetail}>
                      {option.description}
                    </Text>
                  )}
                </Box>
              </Radio.Card>
            ))}
          </SimpleGrid>
          <FloatingIndicator
            target={value ? cards[value] : null}
            parent={root}
            className={classes.choiceIndicator}
          />
        </Box>
      </Radio.Group>
    </Stack>
  );
}

WizardChoiceCards.displayName = 'WizardChoiceCards';

export interface WizardReviewRow {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Second line under the value */
  detail?: React.ReactNode;
  /** Id of the step that edits this row; shows an Edit link */
  step?: string;
}

export interface WizardReviewProps {
  rows: WizardReviewRow[];
}

export function WizardReview({ rows }: WizardReviewProps) {
  const { goTo, editLabel } = useWizardForm('WizardReview');
  return (
    <Paper radius="md" className={classes.review} data-wizard-review>
      {rows.map((row, index) => (
        <React.Fragment key={`${index}-${typeof row.label === 'string' ? row.label : ''}`}>
          {index > 0 && <Divider />}
          <Box className={classes.reviewRow}>
            <Text size="sm" c="dimmed" className={classes.reviewLabel}>
              {row.label}
            </Text>
            <Box className={classes.reviewValue}>
              <Text size="sm">{row.value}</Text>
              {row.detail && (
                <Text size="xs" c="dimmed" truncate>
                  {row.detail}
                </Text>
              )}
            </Box>
            {row.step && (
              <Button
                variant="subtle"
                color="gray"
                size="compact-xs"
                className={classes.reviewEdit}
                onClick={() => goTo(row.step as string)}
              >
                {editLabel}
              </Button>
            )}
          </Box>
        </React.Fragment>
      ))}
    </Paper>
  );
}

WizardReview.displayName = 'WizardReview';

export interface WizardSuccessProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Actions under the text, for example a button that calls `reset` */
  children?: React.ReactNode;
}

export function WizardSuccess({ title, description, children }: WizardSuccessProps) {
  return (
    <Stack align="center" gap={6} className={classes.success} role="status">
      <ThemeIcon
        size="xl"
        radius="xl"
        color="green"
        variant="light"
        className={classes.successIcon}
      >
        <IconCheck size={18} />
      </ThemeIcon>
      <Text fw={500} ta="center" className={classes.successTitle}>
        {title}
      </Text>
      {description && (
        <Text size="sm" c="dimmed" ta="center">
          {description}
        </Text>
      )}
      {children && <Box mt="xs">{children}</Box>}
    </Stack>
  );
}

WizardSuccess.displayName = 'WizardSuccess';
