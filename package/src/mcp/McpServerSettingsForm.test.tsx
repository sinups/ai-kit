import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { GIT_SERVER } from './fixtures';
import { McpServerDetail } from './McpServerDetail';
import type { McpServerSettings, McpServerSettingValues } from './types';

const SECTIONS: McpServerSettings['sections'] = [
  {
    id: 'key',
    fields: [{ id: 'apiKey', type: 'secret', label: 'API key', required: true }],
  },
  {
    id: 'site',
    fields: [
      {
        id: 'site',
        type: 'url',
        label: 'Site address',
        description: 'Your primary domain',
      },
    ],
  },
  {
    id: 'options',
    title: 'Options',
    fields: [{ id: 'sync', type: 'switch', label: 'Sync orders' }],
  },
];

function Host({
  onSave,
  sections = SECTIONS,
  initial = { apiKey: 'sk-live-1', site: 'lumen-studio.com', sync: false },
}: {
  onSave: (values: McpServerSettingValues) => void | Promise<void>;
  sections?: McpServerSettings['sections'];
  initial?: McpServerSettingValues;
}) {
  const [values, setValues] = useState<McpServerSettingValues>(initial);
  return (
    <McpServerDetail
      server={GIT_SERVER}
      settingsDividerInset="md"
      settings={{
        sections,
        values,
        onSave: async (next) => {
          await onSave(next);
          setValues(next);
        },
      }}
    />
  );
}

describe('mcp/McpServerDetail settings', () => {
  it('replaces the tabs with labelled fields and keeps Save off until something changes', () => {
    render(<Host onSave={jest.fn()} />);
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/API key/, { selector: 'input' })).toHaveValue('sk-live-1');
    expect(screen.getByLabelText(/API key/, { selector: 'input' })).toHaveAttribute(
      'type',
      'password'
    );
    expect(screen.getByRole('textbox', { name: 'Site address' })).toHaveValue('lumen-studio.com');
    expect(screen.getByText('Your primary domain')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Options' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('shows and hides the secret with a named button', async () => {
    render(<Host onSave={jest.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show: API key' }));
    expect(screen.getByLabelText(/API key/, { selector: 'input' })).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide: API key' })).toBeInTheDocument();
  });

  it('saves normalized values and drops the scheme pasted into the address', async () => {
    const onSave = jest.fn();
    render(<Host onSave={onSave} />);
    const site = screen.getByRole('textbox', { name: 'Site address' });
    await userEvent.clear(site);
    await userEvent.paste('https://shop.example.com');
    expect(site).toHaveValue('shop.example.com');
    await userEvent.click(screen.getByRole('switch', { name: 'Sync orders' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith({
      apiKey: 'sk-live-1',
      site: 'shop.example.com',
      sync: true,
    });
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('blocks saving an empty required field and an invalid address', async () => {
    const onSave = jest.fn();
    render(<Host onSave={onSave} />);
    await userEvent.clear(screen.getByLabelText(/API key/, { selector: 'input' }));
    const site = screen.getByRole('textbox', { name: 'Site address' });
    await userEvent.clear(site);
    await userEvent.type(site, 'lumen');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByText('Enter an address such as example.com')).toBeInTheDocument();
    expect(site).toHaveAttribute('aria-invalid', 'true');

    await userEvent.type(site, '.com');
    expect(screen.queryByText('Enter an address such as example.com')).not.toBeInTheDocument();
  });

  it('keeps the draft and shows the message when saving fails, and discards on request', async () => {
    const onSave = jest.fn().mockRejectedValue(new Error('Shop rejected the key'));
    render(<Host onSave={onSave} />);
    const site = screen.getByRole('textbox', { name: 'Site address' });
    await userEvent.type(site, '/shop');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Shop rejected the key')).toBeInTheDocument();
    expect(site).toHaveValue('lumen-studio.com/shop');

    await userEvent.click(screen.getByRole('button', { name: 'Discard changes' }));
    await waitFor(() => expect(site).toHaveValue('lumen-studio.com'));
    expect(screen.queryByText('Shop rejected the key')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('keeps a stored secret when its field stays empty', async () => {
    const onSave = jest.fn();
    const stored: McpServerSettings['sections'] = [
      {
        id: 'key',
        fields: [{ id: 'apiKey', type: 'secret', label: 'API key', required: true, stored: true }],
      },
      SECTIONS[2],
    ];
    render(<Host onSave={onSave} sections={stored} initial={{ apiKey: '', sync: false }} />);
    expect(screen.getByLabelText(/API key/, { selector: 'input' })).toHaveAttribute(
      'placeholder',
      'Saved. Paste a new one to replace it'
    );
    await userEvent.click(screen.getByRole('switch', { name: 'Sync orders' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith({ apiKey: '', sync: true });
    expect(screen.queryByText('Required')).not.toBeInTheDocument();
  });

  it('keeps http:// typed for a local server and shows it instead of the prefix', async () => {
    const onSave = jest.fn();
    render(<Host onSave={onSave} />);
    const site = screen.getByRole('textbox', { name: 'Site address' });
    expect(screen.getByText('https://')).toBeInTheDocument();
    await userEvent.clear(site);
    await userEvent.paste('http://localhost:3000/mcp');
    expect(site).toHaveValue('http://localhost:3000/mcp');
    expect(screen.queryByText('https://')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ site: 'http://localhost:3000/mcp' })
    );
  });

  it('lets the dividers reach past the card padding given in settingsDividerInset', () => {
    const { container } = render(<Host onSave={jest.fn()} />);
    expect(container.querySelector('form')).toHaveStyle({
      '--ae-mcp-server-detail-settings-divider-inset': 'calc(var(--mantine-spacing-md) * -1)',
    });
  });
});
