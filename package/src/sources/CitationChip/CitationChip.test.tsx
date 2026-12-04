import { readFileSync } from 'fs';
import { join } from 'path';
import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { act, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Source } from '../types';
import { CitationChip } from './CitationChip';

const SOURCES: Source[] = [
  {
    id: 'a',
    title: 'Offsite plan',
    site: 'Notion',
    url: 'https://www.notion.so/plan',
    snippet: 'Budget is €3,000',
  },
  { id: 'b', title: 'Team channel', site: 'Slack' },
  { id: 'c', title: 'Alfama', url: 'https://en.wikipedia.org/wiki/Alfama' },
];

describe('sources/CitationChip', () => {
  it('shows the first site and the count of the rest, named after every source', () => {
    render(<CitationChip sources={SOURCES} ids={['a', 'c']} />);
    const chip = screen.getByRole('button', {
      name: 'Source 1: Notion – Offsite plan, Source 3: en.wikipedia.org – Alfama',
    });
    expect(chip).toHaveTextContent('Notion+1');
    expect(chip).toHaveAttribute('data-display', 'name');
  });

  it('shows the number in the number display and nothing for unknown ids', () => {
    const { container } = render(
      <>
        <CitationChip sources={SOURCES} ids={['b']} display="number" />
        <CitationChip sources={SOURCES} ids={['missing']} />
      </>
    );
    expect(screen.getByRole('button', { name: /Source 2/ })).toHaveTextContent('2');
    expect(container.querySelectorAll('button')).toHaveLength(1);
  });

  it('previews its sources on hover and reports that it is active', async () => {
    jest.useFakeTimers();
    const onActiveChange = jest.fn();
    render(<CitationChip sources={SOURCES} ids={['a']} onActiveChange={onActiveChange} />);
    const chip = screen.getByRole('button', { name: /Source 1/ });
    fireEvent.mouseEnter(chip);
    expect(await screen.findByText('Budget is €3,000')).toBeInTheDocument();
    expect(screen.getByText('notion.so')).toBeInTheDocument();
    expect(chip).toHaveAttribute('data-active');
    expect(onActiveChange).toHaveBeenLastCalledWith(true);
    fireEvent.mouseLeave(chip);
    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(onActiveChange).toHaveBeenLastCalledWith(false);
    jest.useRealTimers();
  });

  it('opens on click, links the source and closes on Escape back to the chip', async () => {
    render(<CitationChip sources={SOURCES} ids={['a']} />);
    const chip = screen.getByRole('button', { name: /Source 1/ });
    await userEvent.click(chip);
    const link = await screen.findByRole('link', { name: /Offsite plan/ });
    expect(link).toHaveAttribute('href', 'https://www.notion.so/plan');
    expect(link).toHaveAttribute('target', '_blank');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('link')).toBeNull());
    await waitFor(() => expect(chip).toHaveFocus());
    expect(chip).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes its preview on a second tap', async () => {
    render(<CitationChip sources={SOURCES} ids={['a']} />);
    const chip = screen.getByRole('button', { name: /Source 1/ });
    await userEvent.click(chip);
    expect(await screen.findByRole('link', { name: /Offsite plan/ })).toBeInTheDocument();
    await userEvent.click(chip);
    await waitFor(() => expect(screen.queryByRole('link')).toBeNull());
  });

  it('keeps the touch zone inside its line so chips on two lines do not overlap', () => {
    const css = readFileSync(join(__dirname, 'CitationChip.module.css'), 'utf8');
    const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
    expect(coarse).toMatch(/inset-block: 0;/);
    expect(coarse).toMatch(/inset-inline: min\(0px, calc\(\(100% - rem\(40px\)\) \/ 2\)\);/);
  });

  it('calls onSourceClick instead of linking', async () => {
    const onSourceClick = jest.fn();
    render(<CitationChip sources={SOURCES} ids={['b']} onSourceClick={onSourceClick} />);
    await userEvent.click(screen.getByRole('button', { name: /Source 2/ }));
    await userEvent.click(await screen.findByText('Team channel'));
    expect(onSourceClick).toHaveBeenCalledWith(SOURCES[1]);
  });

  it('lights without a preview when withPreview is off', () => {
    render(<CitationChip sources={SOURCES} ids={['a']} withPreview={false} active />);
    expect(screen.getByRole('button', { name: /Source 1/ })).toHaveAttribute('data-active');
  });
});
