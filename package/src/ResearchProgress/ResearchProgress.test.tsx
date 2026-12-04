import React from 'react';
import { act, fireEvent, waitFor, within } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { RESEARCH_AGENT, RESEARCH_MODEL, RESEARCH_SECTIONS, RESEARCH_SOURCES } from './fixtures';
import { ResearchProgress } from './ResearchProgress';

const base = {
  question: 'How are SaaS companies pricing AI agents?',
  agent: RESEARCH_AGENT,
  model: RESEARCH_MODEL,
  sources: RESEARCH_SOURCES,
  sections: RESEARCH_SECTIONS,
};

describe('ResearchProgress', () => {
  it('names the card, lists sources and sections and counts them in the footer', () => {
    render(<ResearchProgress {...base} />);

    expect(
      screen.getByRole('region', {
        name: 'Deep research: How are SaaS companies pricing AI agents?',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Research agent')).toHaveAttribute('title', 'Research agent');
    expect(screen.getByText('Claude Opus')).toBeInTheDocument();

    const sources = within(screen.getByRole('list', { name: 'Sources' })).getAllByRole('button');
    expect(sources).toHaveLength(8);
    expect(sources[4]).toHaveAccessibleName('Agentforce pricing, salesforce.com, reading now');
    expect(sources[0]).toHaveAccessibleName('Billing for AI products, stripe.com, read');

    const sections = within(screen.getByRole('list', { name: 'Report' })).getAllByRole('listitem');
    expect(sections).toHaveLength(5);
    expect(sections[0]).toHaveTextContent('580 words');
    expect(sections[0]).toHaveTextContent('Seats give way to included credits plus usage');
    expect(sections[1]).toHaveTextContent('Writing…');
    expect(sections[2]).toHaveTextContent('Waiting for sources');
    expect(within(sections[0]).getByRole('img', { name: '4 citations' })).toHaveTextContent('+1');

    expect(screen.getByRole('img', { name: '1 of 5 sections written' })).toHaveTextContent('1/5');
    expect(screen.getByText('Citations').nextSibling).toHaveTextContent('6');
    expect(screen.getByText('Words').nextSibling).toHaveTextContent('580');
    expect(
      screen.getByText('Sources', { selector: 'span[class*="statLabel"]' }).nextSibling
    ).toHaveTextContent('4 / 7');
  });

  it('shows the reading badge and announces the section being written', () => {
    render(<ResearchProgress {...base} />);
    expect(screen.getByText('Reading')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Writing What the big platforms charge');
  });

  it('stops, digs deeper only into sections that are not written, and hides both once done', () => {
    const onStop = jest.fn();
    const onDeeper = jest.fn();
    const { rerender } = render(<ResearchProgress {...base} onStop={onStop} onDeeper={onDeeper} />);

    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(onStop).toHaveBeenCalledTimes(1);

    expect(
      screen.queryByRole('button', { name: 'Dig deeper into Pricing models in use' })
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Dig deeper into Paying per outcome' }));
    expect(onDeeper).toHaveBeenCalledWith('outcome');

    const onOpen = jest.fn();
    rerender(
      <ResearchProgress
        {...base}
        status="done"
        onStop={onStop}
        onDeeper={onDeeper}
        onOpen={onOpen}
      />
    );
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Dig deeper/ })).toBeNull();
    expect(screen.queryByText('Reading')).toBeNull();
    expect(screen.getByText('Ready', { selector: '[data-label]' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Open report' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('img', { name: /sections written/ })).toBeNull();
  });

  it('moves between sources with the arrow keys, Home and End, keeping one tab stop', () => {
    render(<ResearchProgress {...base} />);
    const list = screen.getByRole('list', { name: 'Sources' });
    const buttons = within(list).getAllByRole('button');
    expect(buttons.filter((button) => button.tabIndex === 0)).toEqual([buttons[4]]);

    act(() => buttons[4].focus());
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(buttons[5]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(buttons[0]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(buttons[0]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'End' });
    expect(buttons[7]).toHaveFocus();
    expect(buttons.filter((button) => button.tabIndex === 0)).toEqual([buttons[7]]);
  });

  it('opens the source card with the quote and the sections that cite it', async () => {
    const onOpenSourceChange = jest.fn();
    render(<ResearchProgress {...base} onOpenSourceChange={onOpenSourceChange} />);
    const source = screen.getByRole('button', { name: /^Billing for AI products/ });

    fireEvent.click(source);
    expect(onOpenSourceChange).toHaveBeenCalledWith('stripe');
    expect(source).toHaveAttribute('aria-expanded', 'true');
    const card = await screen.findByRole('dialog');
    expect(card).toHaveTextContent('a platform fee with usage');
    expect(within(card).getByText('Pricing models in use')).toBeInTheDocument();
    expect(within(card).getByText('Model costs and margins')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'Open source' })).toHaveAttribute(
      'href',
      'https://stripe.com/blog/ai-billing'
    );
  });

  it('moves focus into the source card from the keyboard and returns it on Escape', async () => {
    render(<ResearchProgress {...base} />);
    const source = screen.getByRole('button', { name: /^Billing for AI products/ });
    act(() => source.focus());
    fireEvent.keyDown(source, { key: 'Enter' });
    fireEvent.click(source);

    const card = await screen.findByRole('dialog');
    const link = within(card).getByRole('link', { name: 'Open source' });
    await waitFor(() => expect(link).toHaveFocus());

    fireEvent.keyDown(link, { key: 'Escape' });
    expect(source).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(source).toHaveFocus());
  });

  it('leaves focus in place when the card is opened from code', async () => {
    render(<ResearchProgress {...base} defaultOpenSource="stripe" />);
    const card = await screen.findByRole('dialog');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(card).not.toContainElement(document.activeElement as HTMLElement);
  });

  it('closes the open card on Escape from its row', () => {
    const onOpenSourceChange = jest.fn();
    render(
      <ResearchProgress
        {...base}
        defaultOpenSource="stripe"
        onOpenSourceChange={onOpenSourceChange}
      />
    );
    const source = screen.getByRole('button', { name: /^Billing for AI products/ });
    expect(source).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(source, { key: 'Escape' });
    expect(source).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenSourceChange).toHaveBeenCalledWith(null);
  });

  it('keeps the card closed while controlled without an open source', () => {
    const onOpenSourceChange = jest.fn();
    render(
      <ResearchProgress {...base} openSource={null} onOpenSourceChange={onOpenSourceChange} />
    );
    const source = screen.getByRole('button', { name: /^Billing for AI products/ });
    fireEvent.click(source);
    expect(onOpenSourceChange).toHaveBeenCalledWith('stripe');
    expect(source).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows skeletons while planning and empty rows once finished without data', () => {
    const { rerender } = render(<ResearchProgress {...base} sources={[]} sections={[]} />);
    expect(screen.getByText('Planning the research…')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Sources' })).toBeNull();

    rerender(<ResearchProgress {...base} sources={[]} sections={[]} status="stopped" />);
    expect(screen.getByText('No sources were read')).toBeInTheDocument();
    expect(screen.getByText('No sections yet')).toBeInTheDocument();
    expect(screen.getByText('Stopped', { selector: '[data-label]' })).toBeInTheDocument();
  });

  it('stops every spinner when the run is stopped mid-way', () => {
    const { container } = render(<ResearchProgress {...base} status="stopped" />);
    expect(container.querySelector('[data-status="running"]')).toBeNull();
    const sections = within(screen.getByRole('list', { name: 'Report' })).getAllByRole('listitem');
    expect(sections[1]).toHaveTextContent('Not finished');
    expect(screen.getByText('Skipped')).toBeInTheDocument();
  });

  it('shows the error with Retry when the run failed', () => {
    const onRetry = jest.fn();
    render(
      <ResearchProgress
        {...base}
        status="error"
        error="The search provider is down"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Failed', { selector: '[data-label]' })).toBeInTheDocument();
    expect(screen.getByText('The search provider is down')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('takes labels', () => {
    render(
      <ResearchProgress
        {...base}
        onStop={() => {}}
        labels={{ stop: 'Остановить', sources: 'Источники', sourceState: { read: 'прочитан' } }}
      />
    );
    expect(screen.getByRole('button', { name: 'Остановить' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Источники' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Billing for AI products/ })).toHaveAccessibleName(
      'Billing for AI products, stripe.com, прочитан'
    );
    expect(screen.getByRole('button', { name: /^Agentforce/ })).toHaveAccessibleName(
      'Agentforce pricing, salesforce.com, reading now'
    );
  });
});
