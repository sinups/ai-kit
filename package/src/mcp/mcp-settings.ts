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

const SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;

export function getMcpUrlScheme(value: string): string | null {
  return SCHEME.exec(value.trim())?.[0].toLowerCase() ?? null;
}

export function stripMcpUrlPrefix(value: string, prefix = DEFAULT_MCP_URL_PREFIX): string {
  const trimmed = value.trim();
  return trimmed.toLowerCase().startsWith(prefix.toLowerCase())
    ? trimmed.slice(prefix.length)
    : trimmed;
}

export function isValidMcpUrl(value: string, prefix = DEFAULT_MCP_URL_PREFIX): boolean {
  const address = stripMcpUrlPrefix(value, prefix);
  if (!address || /\s/.test(address)) {
    return false;
  }
  const scheme = getMcpUrlScheme(address);
  if (scheme && scheme !== 'http://' && scheme !== 'https://') {
    return false;
  }
  try {
    const { hostname } = new URL(scheme ? address : `${prefix}${address}`);
    return (
      hostname === 'localhost' ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) ||
      /^[^.]+(\.[^.]+)+$/.test(hostname)
    );
  } catch {
    return false;
  }
}

export function isKeptMcpSecret(
  field: McpServerSettingField,
  value: McpServerSettingValue
): boolean {
  return field.type === 'secret' && field.stored === true && value === '';
}

export function validateMcpSetting(
  field: McpServerSettingField,
  value: McpServerSettingValue
): McpServerSettingError | null {
  if (field.type === 'switch' || typeof value !== 'string') {
    return null;
  }
  if (!value.trim()) {
    return field.required && !isKeptMcpSecret(field, value) ? 'required' : null;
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
          ? stripMcpUrlPrefix(value, field.prefix ?? DEFAULT_MCP_URL_PREFIX)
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
