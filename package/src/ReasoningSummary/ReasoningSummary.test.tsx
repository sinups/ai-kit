import React from 'react';
import { act, fireEvent, within } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { ReasoningSummary } from './ReasoningSummary';
import type { ReasoningModel, ReasoningSource, ReasoningStep } from './reasoning-summary';

const STEPS: ReasoningStep[] = [
  {
    id: 's1',
    kind: 'search',
    label: 'Searched the docs for rate limits',
    durationMs: 1800,
    modelId: 'opus',
  },
  {
    id: 's2',
    kind: 'search',
    label: 'Searched GitHub issues for 429 errors',
    durationMs: 1500,
    modelId: 'opus',
  },
  {
    id: 's3',
    kind: 'analyze',
    label: 'Compared the limits across three plans',
    durationMs: 2200,
    modelId: 'grok',
  },
  { id: 's4', kind: 'code', label: 'Wrote a retry with backoff', durationMs: 1600, modelId: 'gpt' },
  { id: 's5', kind: 'test', label: 'Ran it against the sandbox', durationMs: 3700, modelId: 'gpt' },
];

const MODELS: ReasoningModel[] = [
  {
    id: 'opus',
    name: 'Claude Opus',
    effort: 'medium',
    role: 'Researching',
    provider: 'Anthropic',
    tokens: { input: 18_000, output: 2500 },
    cost: 0.06,
    note: 'Picked for long docs and issue threads',
  },
  { id: 'grok', name: 'Grok', effort: 'high', role: 'Analyzing' },
  { id: 'gpt', name: 'GPT', effort: 'max', role: 'Solving' },
];

const SOURCES: ReasoningSource[] = [
  { id: 'gh', name: 'GitHub', detail: '11 issues · 3 PRs', href: 'https://github.com' },
  { id: 'notion', name: 'Notion', detail: 'API limits' },
];

function renderCard(props: Partial<React.ComponentProps<typeof ReasoningSummary>> = {}) {
  return render(
    <ReasoningSummary steps={STEPS} models={MODELS} sources={SOURCES} sourceCount={24} {...props} />
  );
}

describe('ReasoningSummary/ReasoningSummary', () => {
  it('names the card, the total, the bar and the time per kind', () => {
    renderCard();
    const card = screen.getByRole('region', { name: 'Reasoning summary' });
    expect(card).toHaveTextContent('Reasoned for');
    expect(card.querySelector('[data-total]')).toHaveTextContent('11s');
    expect(screen.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Search 3.3s, Analyze 2.2s, Code 1.6s, Test 3.7s'
    );
    const kinds = within(screen.getByRole('list', { name: 'Time per kind' })).getAllByRole(
      'button'
    );
    expect(kinds.map((kind) => kind.textContent)).toEqual([
      'Search3.3s',
      'Analyze2.2s',
      'Code1.6s',
      'Test3.7s',
    ]);
  });

  it('names each model with its role, time and effort and opens its details', () => {
    const onOpenModelChange = jest.fn();
    renderCard({ onOpenModelChange });
    const opus = screen.getByRole('button', {
      name: 'Claude Opus, Researching, 3.3s, medium effort',
    });
    expect(opus).toHaveAttribute('aria-expanded', 'false');
    const details = document.getElementById(opus.getAttribute('aria-controls') as string);
    expect(details).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(opus);
    expect(opus).toHaveAttribute('aria-expanded', 'true');
    expect(details).toHaveAttribute('data-open');
    expect(details).toHaveTextContent('Anthropic');
    expect(details).toHaveTextContent('2 steps');
    expect(details).toHaveTextContent('20.5k tokens');
    expect(details).toHaveTextContent('$0.06');
    expect(details).toHaveTextContent('Picked for long docs and issue threads');
    expect(onOpenModelChange).toHaveBeenLastCalledWith('opus');
  });

  it('opens one list at a time under the footer and closes it with Escape', () => {
    renderCard();
    const sources = screen.getByRole('button', { name: 'Searched 24 sources' });
    const steps = screen.getByRole('button', { name: 'Steps' });

    fireEvent.click(sources);
    expect(sources).toHaveAttribute('aria-expanded', 'true');
    const sourceList = screen.getByRole('list', { name: 'Sources' });
    expect(sourceList).toHaveTextContent('GitHub');
    expect(sourceList).toHaveTextContent('+22 more');
    expect(within(sourceList).getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com'
    );

    fireEvent.click(steps);
    expect(sources).toHaveAttribute('aria-expanded', 'false');
    expect(steps).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent(
      'Searched the docs for rate limits'
    );

    fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' });
    expect(steps).toHaveAttribute('aria-expanded', 'false');
    expect(steps).toHaveFocus();
  });

  it('follows a controlled panel', () => {
    const onPanelChange = jest.fn();
    renderCard({ panel: 'steps', onPanelChange });
    const toggle = screen.getByRole('button', { name: 'Steps' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(onPanelChange).toHaveBeenCalledWith(null);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('walks the kinds with the arrows and lights what belongs to the focused one', () => {
    const { container } = renderCard();
    const kinds = within(screen.getByRole('list', { name: 'Time per kind' })).getAllByRole(
      'button'
    );
    expect(kinds.map((kind) => kind.tabIndex)).toEqual([0, -1, -1, -1]);

    act(() => kinds[0].focus());
    fireEvent.keyDown(kinds[0], { key: 'ArrowDown' });
    expect(kinds[2]).toHaveFocus();
    expect(kinds[2].tabIndex).toBe(0);

    const dimmed = [...container.querySelectorAll('[data-kind][data-dim]')].map((node) =>
      node.getAttribute('data-kind')
    );
    expect(dimmed).not.toContain('code');
    expect(dimmed).toContain('search');

    fireEvent.keyDown(kinds[2], { key: 'End' });
    expect(kinds[3]).toHaveFocus();
    fireEvent.keyDown(kinds[3], { key: 'Home' });
    expect(kinds[0]).toHaveFocus();
  });

  it('pins a kind on click and lets Escape release it', () => {
    renderCard();
    const search = screen.getByRole('button', { name: /^Search\s?3/ });
    fireEvent.click(search);
    expect(search).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' });
    expect(search).toHaveAttribute('aria-pressed', 'false');
  });

  it('walks the models with the arrows', () => {
    renderCard();
    const models = within(screen.getByRole('list', { name: 'Models' })).getAllByRole('button');
    act(() => models[0].focus());
    fireEvent.keyDown(models[0], { key: 'ArrowDown' });
    expect(models[1]).toHaveFocus();
    fireEvent.keyDown(models[1], { key: 'End' });
    expect(models[2]).toHaveFocus();
  });

  it('says Reasoning and counts the running step on its own while it reasons', () => {
    jest.useFakeTimers();
    let unmount = () => {};
    try {
      const start = Date.now();
      ({ unmount } = renderCard({
        running: true,
        estimateMs: 20_000,
        steps: [
          ...STEPS.slice(0, 2),
          { id: 'live', kind: 'analyze', running: true, startedAt: start - 1000 },
        ],
      }));
      const card = screen.getByRole('region');
      expect(card).toHaveAttribute('data-running');
      expect(card).toHaveTextContent('Reasoning');
      expect(card).not.toHaveTextContent('Reasoned for');
      expect(card.querySelector('[data-total]')).toHaveTextContent('4.3s');
      expect(card.querySelector('[aria-live]')).toBeEmptyDOMElement();
    } finally {
      unmount();
      jest.useRealTimers();
    }
  });

  it('announces the total once it is done', () => {
    renderCard();
    expect(screen.getByRole('region').querySelector('[aria-live]')).toHaveTextContent(
      'Reasoned for 11s, 5 steps'
    );
  });

  it('grows a step that arrives after the first render and not the ones it started with', () => {
    function Growing() {
      const [steps, setSteps] = React.useState(STEPS);
      return (
        <>
          <button
            type="button"
            onClick={() => setSteps([...STEPS, { id: 's6', kind: 'test', durationMs: 1100 }])}
          >
            add
          </button>
          <ReasoningSummary steps={steps} />
        </>
      );
    }
    const { container } = render(<Growing />);
    expect(container.querySelectorAll('[data-new]')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'add' }));
    expect(container.querySelectorAll('[data-new]')).toHaveLength(1);
  });

  it('marks a failed step in its segment and its row', () => {
    const { container } = renderCard({
      steps: [
        ...STEPS,
        { id: 'bad', kind: 'test', label: 'Ran the load test', durationMs: 900, error: true },
      ],
      defaultPanel: 'steps',
    });
    expect(container.querySelectorAll('[data-error]').length).toBeGreaterThan(1);
    expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent(
      'Ran the load testFailed'
    );
  });

  it('holds broken data: unknown kind, missing label and logo, bad times', () => {
    render(
      <ReasoningSummary
        steps={[
          { id: 'x', kind: 'deploy', durationMs: Number.NaN },
          { id: 'y', kind: 'search', durationMs: -40 },
        ]}
        models={[{ id: 'm', name: 'mystery' }]}
        defaultPanel="steps"
        kinds={{ deploy: { label: 'Deploy', color: 'var(--ae-chart-4)' } }}
      />
    );
    const kinds = within(screen.getByRole('list', { name: 'Time per kind' })).getAllByRole(
      'button'
    );
    expect(kinds[0]).toHaveTextContent('Deploy0.0s');
    expect(kinds[0].style.getPropertyValue('--reasoning-summary-kind')).toBe('var(--ae-chart-4)');
    expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent('Deploy');
    expect(screen.getByRole('button', { name: 'mystery, 0.0s' })).toHaveTextContent('M');
    expect(screen.getByText('2 steps')).toBeInTheDocument();
  });

  it('shows the empty, loading and error states', () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ReasoningSummary steps={[]} />);
    expect(screen.getByRole('region')).toHaveTextContent('No steps were recorded');
    expect(screen.queryByRole('img')).toBeNull();

    rerender(<ReasoningSummary steps={[]} loading />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');

    rerender(<ReasoningSummary steps={STEPS} error="Trace was not saved" onRetry={onRetry} />);
    expect(screen.getByRole('region')).toHaveTextContent('Trace was not saved');
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes every text from labels', () => {
    renderCard({
      labels: {
        done: 'Обдумывал',
        sources: (count) => `Источников: ${count}`,
        kindNames: { search: 'Поиск' },
        time: (ms) => `${Math.round(ms / 1000)} с`,
      },
    });
    const card = screen.getByRole('region');
    expect(card).toHaveTextContent('Обдумывал');
    expect(screen.getByRole('button', { name: 'Источников: 24' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Поиск\s?3/ })).toHaveTextContent('Поиск3 с');
  });

  it('walks one row per arrow when the kinds fall to one column', () => {
    renderCard();
    const list = screen.getByRole('list', { name: 'Time per kind' });
    const kinds = within(list).getAllByRole('button');
    const computed = window.getComputedStyle;
    const spy = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((node, pseudo) =>
        node === list
          ? ({ ...computed(node, pseudo), gridTemplateColumns: '220px' } as CSSStyleDeclaration)
          : computed(node, pseudo)
      );
    act(() => kinds[0].focus());
    fireEvent.keyDown(kinds[0], { key: 'ArrowDown' });
    expect(kinds[1]).toHaveFocus();
    spy.mockRestore();
  });

  it('keeps the steps of an open model lit and fades the rest', () => {
    const { container } = renderCard({ defaultOpenModelId: 'grok' });
    const lit = [
      ...container.querySelectorAll(
        '[role="img"] [data-kind]:not([data-dim]), [aria-pressed]:not([data-dim])'
      ),
    ].map((node) => node.getAttribute('data-kind'));
    expect(new Set(lit)).toEqual(new Set(['analyze']));
    fireEvent.click(screen.getByRole('button', { name: /^Grok/ }));
    expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);
  });

  it('does not keep the fade after a tap unpins a kind or closes a model', () => {
    const matches = jest.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string
    ) {
      return selector === ':focus-visible'
        ? false
        : Element.prototype.closest.call(this, selector) === this;
    });
    try {
      const { container } = renderCard();
      const search = screen.getByRole('button', { name: /^Search\s?3/ });
      act(() => search.focus());
      expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);
      fireEvent.click(search);
      expect(container.querySelectorAll('[data-dim]').length).toBeGreaterThan(0);
      fireEvent.click(search);
      expect(search).toHaveAttribute('aria-pressed', 'false');
      expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);

      const grok = screen.getByRole('button', { name: /^Grok/ });
      act(() => grok.focus());
      fireEvent.click(grok);
      expect(grok).toHaveAttribute('aria-expanded', 'true');
      fireEvent.click(grok);
      expect(grok).toHaveAttribute('aria-expanded', 'false');
      expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);
    } finally {
      matches.mockRestore();
    }
  });

  it('turns one spinner only while it reasons, in the header', () => {
    renderCard({
      running: true,
      defaultPanel: 'steps',
      steps: [...STEPS.slice(0, 2), { id: 'live', kind: 'analyze', running: true }],
    });
    const card = screen.getByRole('region');
    expect(card.querySelectorAll('svg circle + circle')).toHaveLength(1);
    expect(
      within(screen.getByRole('list', { name: 'Steps' })).getAllByRole('listitem')
    ).toHaveLength(3);
  });

  it('lights what belongs to a model under the pointer', () => {
    const { container } = renderCard();
    const grok = screen.getByRole('button', { name: /^Grok/ });
    expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);
    act(() => {
      fireEvent.pointerEnter(grok);
    });
    const lit = [
      ...container.querySelectorAll(
        '[role="img"] [data-kind]:not([data-dim]), [aria-pressed]:not([data-dim])'
      ),
    ].map((node) => node.getAttribute('data-kind'));
    expect(new Set(lit)).toEqual(new Set(['analyze']));
    act(() => {
      fireEvent.pointerLeave(grok);
    });
    expect(container.querySelectorAll('[data-dim]')).toHaveLength(0);
  });
});
