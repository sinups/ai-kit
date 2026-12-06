import React, { useId, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Divider,
  getSpacing,
  Group,
  type MantineSpacing,
  PasswordInput,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconAlertCircle, IconCheck, IconKey } from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import {
  DEFAULT_MCP_URL_PREFIX,
  getChangedMcpSettings,
  getMcpSettingValue,
  getMcpUrlScheme,
  isValidMcpUrl,
  normalizeMcpSettings,
  stripMcpUrlPrefix,
  validateMcpSettings,
  type McpServerSettingError,
} from './mcp-settings';
import classes from './McpServerDetail.module.css';
import type {
  McpServerSettingField,
  McpServerSettings,
  McpServerSettingValue,
  McpServerSettingValues,
} from './types';

export interface McpServerSettingsFormLabels {
  save: string;
  discard: string;
  saved: string;
  required: string;
  invalidUrl: string;
  saveFailed: string;
  showSecret: string;
  hideSecret: string;
  secretStored: string;
}

function SecretInput({
  field,
  value,
  error,
  labels,
  onChange,
}: {
  field: Extract<McpServerSettingField, { type: 'secret' }>;
  value: string;
  error: string | undefined;
  labels: McpServerSettingsFormLabels;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <PasswordInput
      label={field.label}
      description={field.description}
      placeholder={field.stored ? labels.secretStored : field.placeholder}
      required={field.required}
      disabled={field.disabled}
      error={error}
      value={value}
      autoComplete="off"
      leftSection={<IconKey size={16} />}
      visible={visible}
      onVisibilityChange={setVisible}
      visibilityToggleButtonProps={{
        'aria-label': `${visible ? labels.hideSecret : labels.showSecret}: ${field.label}`,
        tabIndex: 0,
      }}
      classNames={{ description: classes.settingDescription }}
      inputWrapperOrder={['label', 'input', 'description', 'error']}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}

function UrlInput({
  prefix,
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof TextInput>, 'value' | 'onChange' | 'prefix'> & {
  prefix: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { ref, width } = useElementSize<HTMLSpanElement>();
  const valid = value.trim() !== '' && isValidMcpUrl(value, prefix);
  const ownScheme = getMcpUrlScheme(value) !== null;
  return (
    <TextInput
      {...props}
      type="text"
      inputMode="url"
      autoComplete="url"
      spellCheck={false}
      value={value}
      leftSection={
        ownScheme ? undefined : (
          <Text ref={ref} span size="sm" className={classes.urlPrefix} aria-hidden>
            {prefix}
          </Text>
        )
      }
      leftSectionWidth={
        ownScheme
          ? undefined
          : `calc(${width > 0 ? `${width}px` : `${prefix.length}ch`} + var(--input-padding))`
      }
      leftSectionProps={{ className: classes.urlPrefixSection }}
      rightSection={
        valid ? <IconCheck size={16} className={classes.urlValid} aria-hidden /> : undefined
      }
      onChange={(event) => onChange(stripMcpUrlPrefix(event.currentTarget.value, prefix))}
    />
  );
}

export function McpServerSettingsForm({
  settings,
  labels,
  dividerInset,
}: {
  settings: McpServerSettings;
  labels: McpServerSettingsFormLabels;
  dividerInset?: MantineSpacing;
}) {
  const { sections, values, onSave } = settings;
  const [edits, setEdits] = useState<McpServerSettingValues>({});
  const [errors, setErrors] = useState<Record<string, McpServerSettingError>>({});
  const [saved, setSaved] = useState(false);
  const action = usePendingActions(labels.saveFailed);
  const baseId = useId();
  const draft = { ...values, ...edits };
  const changed = getChangedMcpSettings(sections, values, draft);
  const dirty = changed.length > 0;
  const saving = action.isPending('save');

  const update = (id: string, value: McpServerSettingValue) => {
    setEdits((current) => ({ ...current, [id]: value }));
    setSaved(false);
    action.clearError();
    setErrors((current) => {
      if (!(id in current)) {
        return current;
      }
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const discard = () => {
    setEdits({});
    setErrors({});
    action.clearError();
  };

  const save = async () => {
    const found = validateMcpSettings(sections, draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    const ok = await action.tryRun('save', () => onSave(normalizeMcpSettings(sections, draft)));
    if (ok) {
      setEdits({});
      setSaved(true);
    }
  };

  const errorText = (id: string) => {
    const error = errors[id];
    return error === 'required'
      ? labels.required
      : error === 'invalidUrl'
        ? labels.invalidUrl
        : undefined;
  };

  const renderField = (field: McpServerSettingField) => {
    const value = getMcpSettingValue(field, draft);
    const common = {
      label: field.label,
      description: field.description,
      required: field.required,
      disabled: field.disabled || saving,
      error: errorText(field.id),
      classNames: { description: classes.settingDescription },
      inputWrapperOrder: ['label', 'input', 'description', 'error'] as (
        | 'label'
        | 'input'
        | 'description'
        | 'error'
      )[],
    };
    switch (field.type) {
      case 'secret':
        return (
          <SecretInput
            key={field.id}
            field={{ ...field, disabled: field.disabled || saving }}
            value={String(value)}
            error={errorText(field.id)}
            labels={labels}
            onChange={(next) => update(field.id, next)}
          />
        );
      case 'url':
        return (
          <UrlInput
            key={field.id}
            {...common}
            prefix={field.prefix ?? DEFAULT_MCP_URL_PREFIX}
            placeholder={field.placeholder}
            value={String(value)}
            onChange={(next) => update(field.id, next)}
          />
        );
      case 'select':
        return (
          <Select
            key={field.id}
            {...common}
            data={field.options}
            placeholder={field.placeholder}
            searchable={field.searchable}
            allowDeselect={false}
            value={String(value) || null}
            onChange={(next) => update(field.id, next ?? '')}
          />
        );
      case 'switch':
        return (
          <Switch
            key={field.id}
            label={field.label}
            description={field.description}
            disabled={field.disabled || saving}
            labelPosition="left"
            checked={value === true}
            classNames={{ body: classes.switchBody, description: classes.settingDescription }}
            onChange={(event) => update(field.id, event.currentTarget.checked)}
          />
        );
      default:
        return (
          <TextInput
            key={field.id}
            {...common}
            placeholder={field.placeholder}
            value={String(value)}
            onChange={(event) => update(field.id, event.currentTarget.value)}
          />
        );
    }
  };

  return (
    <Box
      component="form"
      noValidate
      className={classes.settings}
      style={
        dividerInset === undefined
          ? undefined
          : ({
              '--ae-mcp-server-detail-settings-divider-inset': `calc(${getSpacing(dividerInset)} * -1)`,
            } as React.CSSProperties)
      }
      onSubmit={(event: React.FormEvent) => {
        event.preventDefault();
        void save();
      }}
    >
      {sections.map((section) => {
        const headingId = `${baseId}-${section.id}`;
        return (
          <React.Fragment key={section.id}>
            <Divider className={classes.settingsDivider} />
            <Stack
              component="section"
              gap="sm"
              className={classes.settingsSection}
              aria-labelledby={section.title ? headingId : undefined}
            >
              {section.title && (
                <Stack gap={2}>
                  <Text id={headingId} component="h3" size="sm" fw={500} m={0}>
                    {section.title}
                  </Text>
                  {section.description && (
                    <Text size="xs" c="dimmed">
                      {section.description}
                    </Text>
                  )}
                </Stack>
              )}
              {section.fields.map(renderField)}
            </Stack>
          </React.Fragment>
        );
      })}
      {action.error && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={16} />}
          className={classes.settingsSection}
        >
          {action.error}
        </Alert>
      )}
      <Divider className={classes.settingsDivider} />
      <Group gap="xs" justify="flex-end" className={classes.settingsFooter}>
        <Text size="xs" c="dimmed" aria-live="polite" className={classes.settingsStatus}>
          {saved && !dirty ? labels.saved : ''}
        </Text>
        {dirty && (
          <Button size="xs" variant="subtle" color="gray" disabled={saving} onClick={discard}>
            {labels.discard}
          </Button>
        )}
        <Button size="xs" type="submit" disabled={!dirty} loading={saving}>
          {labels.save}
        </Button>
      </Group>
    </Box>
  );
}
