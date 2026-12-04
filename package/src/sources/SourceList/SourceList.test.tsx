import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setElementWidth } from '../../primitives/_testing/element-width';
import type { Source } from '../types';
import { SourceList } from './SourceList';

const SOURCES: Source[] = [
  {
    id: 'a',
    title: 'Offsite plan – shortlist and budget',
    site: 'Notion',
    url: 'https://notion.so/a',
  },
  { id: 'b', title: '#team-offsite – who can make which dates', site: 'Slack' },
  { id: 'c', title: 'Alfama – the oldest district of Lisbon', url: 'https://en.wikipedia.org/a' },
  { id: 'd', title: 'Two linked houses in Alfama', site: 'Airbnb', url: 'https://airbnb.com/1' },
  { id: 'e', title: 'Direct flights from Berlin', site: 'Google Flights' },
];

describe('sources/SourceList', () => {
  let restore: () => void;
  afterEach(() => restore?.());

  it('shows three numbered cards and a +N tile on a wide row', () => {
    restore = setElementWidth(640);
    render(<SourceList sources={SOURCES} />);
    const list = screen.getByRole('list', { name: 'Sources' });
    expect(list).toBeInTheDocument();
    expect(screen.getByText('Offsite plan – shortlist and budget')).toBeInTheDocument();
    expect(screen.getByText('en.wikipedia.org')).toBeInTheDocument();
    expect(screen.queryByText('Two linked houses in Alfama')).toBeNull();
    expect(screen.getByRole('button', { name: '+2 more sources' })).toHaveTextContent('+2more');
    expect(screen.getByRole('link', { name: /Offsite plan/ })).toHaveAttribute(
      'href',
      'https://notion.so/a'
    );
  });

  it('fits two cards under 480px and one under 240px', async () => {
    restore = setElementWidth(360);
    const { unmount } = render(<SourceList sources={SOURCES} />);
    expect(await screen.findByRole('button', { name: '+3 more sources' })).toBeInTheDocument();
    unmount();
    restore();
    restore = setElementWidth(230);
    render(<SourceList sources={SOURCES} />);
    expect(await screen.findByRole('button', { name: '+4 more sources' })).toBeInTheDocument();
  });

  it('opens the hidden sources from the +N tile', async () => {
    restore = setElementWidth(640);
    const onSourceClick = jest.fn();
    render(<SourceList sources={SOURCES} onSourceClick={onSourceClick} />);
    await userEvent.click(screen.getByRole('button', { name: '+2 more sources' }));
    await userEvent.click(await screen.findByText('Direct flights from Berlin'));
    expect(onSourceClick).toHaveBeenCalledWith(SOURCES[4]);
  });

  it('lights the active ids and reports the pointed card', () => {
    restore = setElementWidth(640);
    const onActiveChange = jest.fn();
    render(<SourceList sources={SOURCES} activeIds={['b', 'e']} onActiveChange={onActiveChange} />);
    const slack = screen
      .getByText('#team-offsite – who can make which dates')
      .closest('[data-layout]') as HTMLElement;
    expect(slack).toHaveAttribute('data-active');
    expect(screen.getByRole('link', { name: /Offsite plan/ })).toHaveAttribute('data-dimmed');
    expect(screen.getByRole('button', { name: '+2 more sources' })).toHaveAttribute('data-active');
    fireEvent.mouseEnter(slack);
    expect(onActiveChange).toHaveBeenLastCalledWith('b');
    fireEvent.mouseLeave(slack);
    expect(onActiveChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps the loading row as wide as the loaded one', async () => {
    restore = setElementWidth(360);
    const { container } = render(<SourceList sources={[]} loading loadingCount={3} />);
    await waitFor(() => expect(container.querySelector('[data-with-more]')).not.toBeNull());
    expect(container.querySelectorAll('[data-placeholder]')).toHaveLength(3);
  });

  it('shows compact chips with the site, number and title for screen readers', async () => {
    restore = setElementWidth(360);
    render(<SourceList sources={SOURCES} layout="chips" />);
    const chip = screen.getByRole('link', { name: /Notion.*1.*Offsite plan/ });
    expect(chip).toHaveAttribute('data-layout', 'chips');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(await screen.findByRole('button', { name: '+2 more sources' })).toBeInTheDocument();
  });

  it('folds the chips that do not fit the width into +N', async () => {
    restore = setElementWidth(360);
    const offsetWidth = jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockReturnValue(100);
    render(<SourceList sources={SOURCES} layout="chips" />);
    expect(await screen.findByRole('button', { name: '+3 more sources' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    offsetWidth.mockRestore();
  });

  it('tells that a source link opens in a new tab', () => {
    restore = setElementWidth(640);
    render(<SourceList sources={SOURCES} />);
    expect(
      screen.getByRole('link', { name: /Offsite plan.*opens in a new tab/ })
    ).toBeInTheDocument();
  });

  it('lists every source as a row in the list layout', () => {
    restore = setElementWidth(360);
    const { container } = render(<SourceList sources={SOURCES} layout="list" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(container.firstElementChild).not.toHaveAttribute('data-narrow');
    expect(screen.queryByRole('button', { name: /more sources/ })).toBeNull();
  });

  it('shows the summary, empty, loading and error states', () => {
    restore = setElementWidth(640);
    const { rerender, container } = render(
      <SourceList sources={SOURCES.slice(0, 3)} withSummary pagesRead={12} />
    );
    expect(screen.getByText('3 sources · 12 pages read')).toBeInTheDocument();
    rerender(<SourceList sources={[]} />);
    expect(screen.getByText('No sources')).toBeInTheDocument();
    rerender(<SourceList sources={[]} loading loadingCount={2} />);
    expect(container.querySelectorAll('[data-placeholder]')).toHaveLength(2);
    expect(container.querySelector('[data-with-more]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Loading sources');
    rerender(<SourceList sources={SOURCES} error="Search failed" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Search failed');
    expect(screen.queryByRole('list')).toBeNull();
  });
});
