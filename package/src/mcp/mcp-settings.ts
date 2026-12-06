import type {
  McpServerSettingField,
  McpServerSettingsSection,
  McpServerSettingValue,
  McpServerSettingValues,
} from './types';

export const DEFAULT_MCP_URL_PREFIX = 'https://';

export type McpServerSettingError = 'required' | 'invalidUrl';

export function getMcpSettingFields(sections: McpServerSettingsSection[]): McpServerSettingField[] {
  return sections.flatMap((section) => section.fields);
}

export function getMcpSettingDefault(field: McpServerSettingField): McpServerSettingValue {
  return field.type === 'switch' ? false : '';
}

export function getMcpSettingValue(
  field: McpServerSettingField,
  values: McpServerSettingValues
): McpServerSettingValue {
  const value = values[field.id];
  if (field.type === 'switch') {
    return typeof value === 'boolean' ? value : getMcpSettingDefault(field);
  }
  return typeof value === 'string' ? value : getMcpSettingDefault(field);
}

export function stripMcpUrlPrefix(value: string): string {
  return value.trim().replace(/^[a-z][a-z\d+.-]*:\/\//i, '');
}

export function isValidMcpUrl(value: string, prefix = DEFAULT_MCP_URL_PREFIX): boolean {
  const address = stripMcpUrlPrefix(value);
  if (!address || /\s/.test(address)) {
    return false;
  }
  try {
    const { hostname } = new URL(`${prefix}${address}`);
    return hostname === 'localhost' || /^[^.]+(\.[^.]+)+$/.test(hostname);
  } catch {
    return false;
  }
}

export function validateMcpSetting(
  field: McpServerSettingField,
  value: McpServerSettingValue
): McpServerSettingError | null {
  if (field.type === 'switch' || typeof value !== 'string') {
    return null;
  }
  if (!value.trim()) {
    return field.required ? 'required' : null;
  }
  if (field.type === 'url' && !isValidMcpUrl(value, field.prefix ?? DEFAULT_MCP_URL_PREFIX)) {
    return 'invalidUrl';
  }
  return null;
}

export function validateMcpSettings(
  sections: McpServerSettingsSection[],
  values: McpServerSettingValues
): Record<string, McpServerSettingError> {
  const errors: Record<string, McpServerSettingError> = {};
  for (const field of getMcpSettingFields(sections)) {
    const error = validateMcpSetting(field, getMcpSettingValue(field, values));
    if (error) {
      errors[field.id] = error;
    }
  }
  return errors;
}

export function normalizeMcpSettings(
  sections: McpServerSettingsSection[],
  values: McpServerSettingValues
): McpServerSettingValues {
  const result: McpServerSettingValues = {};
  for (const field of getMcpSettingFields(sections)) {
    const value = getMcpSettingValue(field, values);
    result[field.id] =
      typeof value === 'string'
        ? field.type === 'url'
          ? stripMcpUrlPrefix(value)
          : field.type === 'secret'
            ? value
            : value.trim()
        : value;
  }
  return result;
}

export function getChangedMcpSettings(
  sections: McpServerSettingsSection[],
  saved: McpServerSettingValues,
  draft: McpServerSettingValues
): string[] {
  const before = normalizeMcpSettings(sections, saved);
  const after = normalizeMcpSettings(sections, draft);
  return getMcpSettingFields(sections)
    .filter((field) => before[field.id] !== after[field.id])
    .map((field) => field.id);
}
