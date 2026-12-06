import {
  getChangedMcpSettings,
  isValidMcpUrl,
  normalizeMcpSettings,
  stripMcpUrlPrefix,
  validateMcpSettings,
} from './mcp-settings';
import type { McpServerSettingsSection } from './types';

const SECTIONS: McpServerSettingsSection[] = [
  { id: 'key', fields: [{ id: 'apiKey', type: 'secret', label: 'API key', required: true }] },
  { id: 'site', fields: [{ id: 'site', type: 'url', label: 'Site address' }] },
  {
    id: 'options',
    title: 'Options',
    fields: [
      { id: 'name', type: 'text', label: 'Store name' },
      { id: 'sync', type: 'switch', label: 'Sync orders' },
      {
        id: 'zone',
        type: 'select',
        label: 'Time zone',
        options: [{ value: 'berlin', label: 'Berlin' }],
      },
    ],
  },
];

describe('mcp/mcp-settings', () => {
  it('strips any scheme from an address', () => {
    expect(stripMcpUrlPrefix(' https://lumen-studio.com/shop ')).toBe('lumen-studio.com/shop');
    expect(stripMcpUrlPrefix('lumen-studio.com')).toBe('lumen-studio.com');
    expect(stripMcpUrlPrefix('ftp://files.example.com')).toBe('files.example.com');
  });

  it('accepts host names with a dot or localhost and rejects the rest', () => {
    expect(isValidMcpUrl('lumen-studio.com')).toBe(true);
    expect(isValidMcpUrl('https://lumen-studio.com/path')).toBe(true);
    expect(isValidMcpUrl('localhost:3000')).toBe(true);
    expect(isValidMcpUrl('lumen')).toBe(false);
    expect(isValidMcpUrl('lumen studio.com')).toBe(false);
    expect(isValidMcpUrl('')).toBe(false);
    expect(isValidMcpUrl('.com')).toBe(false);
  });

  it('reports required and invalid fields only', () => {
    expect(validateMcpSettings(SECTIONS, {})).toEqual({ apiKey: 'required' });
    expect(validateMcpSettings(SECTIONS, { apiKey: '   ', site: 'nope' })).toEqual({
      apiKey: 'required',
      site: 'invalidUrl',
    });
    expect(validateMcpSettings(SECTIONS, { apiKey: 'sk', site: 'shop.dev' })).toEqual({});
  });

  it('fills defaults by field type and trims text but not secrets', () => {
    expect(
      normalizeMcpSettings(SECTIONS, {
        apiKey: ' sk ',
        site: 'https://shop.dev',
        name: ' Lumen ',
        sync: 'yes',
      })
    ).toEqual({ apiKey: ' sk ', site: 'shop.dev', name: 'Lumen', sync: false, zone: '' });
  });

  it('lists only the fields whose normalized value changed', () => {
    const saved = { apiKey: 'sk', site: 'shop.dev', sync: true };
    expect(getChangedMcpSettings(SECTIONS, saved, { ...saved, site: 'https://shop.dev' })).toEqual(
      []
    );
    expect(getChangedMcpSettings(SECTIONS, saved, { ...saved, sync: false, name: 'x' })).toEqual([
      'name',
      'sync',
    ]);
  });
});
