import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Markdown } from './Markdown';

const WIDE_TABLE = '| a | b | c | d |\n| - | - | - | - |\n| 1 | 2 | 3 | 4 |';

describe('Markdown/Markdown', () => {
  it('renders tables as plain scrollable tables by default', () => {
    const { container } = render(<Markdown content={WIDE_TABLE} />);
    expect(container.querySelector('table')).toBeInTheDocument();
    expect(container.querySelector('[data-measuring], [data-stacked]')).toBeNull();
  });

  it('hides a responsive table until its width is measured', () => {
    const { container } = render(<Markdown content={WIDE_TABLE} responsiveTables />);
    expect(container.querySelector('[data-measuring] table')).toBeInTheDocument();
  });

  it('puts every block straight under the root, so the first and last lose their outer margin', () => {
    const { container } = render(<Markdown content={'Intro\n\n- one\n- two\n\nOutro'} />);
    const root = container.querySelector('.root') as HTMLElement;
    expect(Array.from(root.children).map((child) => child.tagName)).toEqual(['P', 'UL', 'P']);
  });

  it('renders lists', () => {
    render(<Markdown content={'- first\n- second'} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('first');
  });

  it('renders external links with rel and target', () => {
    render(<Markdown content="See [docs](https://mantine.dev) and [local](/page)" />);
    const external = screen.getByRole('link', { name: 'docs' });
    expect(external).toHaveAttribute('href', 'https://mantine.dev');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer');
    const local = screen.getByRole('link', { name: 'local' });
    expect(local).not.toHaveAttribute('target');
  });

  it('opens links in a new tab by their scheme, not by how the address starts', () => {
    render(
      <Markdown content="[upper](HTTPS://example.com) [mail](mailto:a@b.c) [page](httpdocs/intro)" />
    );
    expect(screen.getByRole('link', { name: 'upper' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'mail' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'page' })).not.toHaveAttribute('target');
  });

  it('passes className and style to the root, also while streaming', () => {
    const { container, rerender } = render(
      <Markdown content="Hi" className="answer" style={{ maxWidth: 'var(--answer-width)' }} />
    );
    const root = () => container.querySelector('.answer') as HTMLElement;
    expect(root().style.maxWidth).toBe('var(--answer-width)');
    rerender(
      <Markdown
        content="Hi there"
        streaming
        className="answer"
        style={{ maxWidth: 'var(--answer-width)' }}
      />
    );
    expect(root().style.maxWidth).toBe('var(--answer-width)');
  });

  it('renders code blocks with a language label and copy button', () => {
    render(<Markdown content={'```ts\nconst a = 1;\n```'} />);
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
    expect(screen.getByText('const a = 1;')).toBeInTheDocument();
  });

  it('does not render raw html', () => {
    render(<Markdown content="<script>alert(1)<\/script> text" />);
    expect(document.querySelector('script')).toBeNull();
  });

  it('passes fenced code without the trailing newline to the copy button', async () => {
    const writeText = jest.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    render(<Markdown content={'```bash\nyarn test\n```'} />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith('yarn test');
    expect(document.querySelector('pre code')?.textContent).toBe('yarn test');
  });

  it('wraps long code lines only with wrapLines', () => {
    const content =
      '```bash\ncurl -X POST https://api.example.com/v1/items -d \'{"name":"item"}\'\n```';
    const { container, rerender } = render(<Markdown content={content} />);
    expect(container.querySelector('pre')).not.toHaveAttribute('data-wrap');

    rerender(
      <>
        <Markdown content={content} wrapLines />
      </>
    );
    expect(container.querySelector('pre')).toHaveAttribute('data-wrap', 'true');
  });

  it('renders headings of six levels, a quote, a rule and inline code', () => {
    const { container } = render(
      <Markdown
        content={
          '# One\n\n## Two\n\n##### Five\n\n###### Six\n\n> Quoted\n\n---\n\nRun `yarn test` now'
        }
      />
    );
    expect(screen.getByRole('heading', { level: 1, name: 'One' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Two' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 5, name: 'Five' }).className).not.toBe('');
    expect(screen.getByRole('heading', { level: 6, name: 'Six' }).className).not.toBe('');
    expect(container.querySelector('blockquote')).toHaveTextContent('Quoted');
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('yarn test').tagName).toBe('CODE');
  });

  it('keeps nested lists inside their item', () => {
    render(<Markdown content={'- parent\n  - child one\n  - child two\n- sibling'} />);
    const lists = screen.getAllByRole('list');
    expect(lists).toHaveLength(2);
    expect(lists[1].closest('li')).toHaveTextContent('parent');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  it('gives an image a class that keeps it inside the answer', () => {
    render(<Markdown content="![Chart](https://example.com/chart.png)" />);
    const image = screen.getByRole('img', { name: 'Chart' });
    expect(image).toHaveAttribute('src', 'https://example.com/chart.png');
    expect(image.className).not.toBe('');
  });

  it('renders task list marks that cannot be toggled from the keyboard', () => {
    render(<Markdown content={'- [x] done\n- [ ] todo'} />);
    const marks = screen.getAllByRole('checkbox');
    expect(marks).toHaveLength(2);
    expect(marks[0]).toBeChecked();
    expect(marks[1]).not.toBeChecked();
    expect(marks[0]).toHaveAttribute('tabindex', '-1');
    expect(marks[0]).toHaveAttribute('readonly');
  });

  it('hides the copy button with controls.code set to false', () => {
    render(<Markdown content={'```ts\nconst a = 1;\n```'} controls={{ code: false }} />);
    expect(screen.getByText('const a = 1;')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy code' })).toBeNull();
  });

  it('reports a click on an ordinary link and lets the handler cancel it', async () => {
    const onLinkClick = jest.fn((_href: string, event: React.MouseEvent) => event.preventDefault());
    render(<Markdown content="Read the [guide](/guide)" onLinkClick={onLinkClick} />);
    await userEvent.click(screen.getByRole('link', { name: 'guide' }));
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(onLinkClick.mock.calls[0][0]).toBe('/guide');
    expect(onLinkClick.mock.calls[0][1].defaultPrevented).toBe(true);
  });

  it('marks the root for high text contrast only when asked', () => {
    const { container, rerender } = render(<Markdown content="Text" />);
    expect(container.querySelector('[data-contrast]')).toBeNull();
    rerender(
      <>
        <Markdown content="Text" textContrast="high" />
      </>
    );
    expect(container.querySelector('[data-contrast="high"]')).toHaveTextContent('Text');
  });

  it('sets neither aria-busy nor a caret on a finished answer', () => {
    const { container } = render(<Markdown content="Text" streamingCaret />);
    expect(container.querySelector('[aria-busy], [data-caret], [data-streaming]')).toBeNull();
  });

  describe('a table wider than the answer', () => {
    const scrollWidth = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollWidth');
    const clientWidth = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth');

    beforeEach(() => {
      Object.defineProperty(Element.prototype, 'scrollWidth', {
        configurable: true,
        get: () => 640,
      });
      Object.defineProperty(Element.prototype, 'clientWidth', {
        configurable: true,
        get: () => 320,
      });
    });

    afterEach(() => {
      Object.defineProperty(Element.prototype, 'scrollWidth', scrollWidth!);
      Object.defineProperty(Element.prototype, 'clientWidth', clientWidth!);
    });

    it('becomes a named region that takes focus', () => {
      render(<Markdown content={WIDE_TABLE} />);
      const region = screen.getByRole('region', { name: 'Table' });
      expect(region).toHaveAttribute('tabindex', '0');
      expect(region.querySelector('table')).toBeInTheDocument();
    });

    it('takes its name from labels.table', () => {
      render(<Markdown content={WIDE_TABLE} labels={{ table: 'Таблица' }} />);
      expect(screen.getByRole('region', { name: 'Таблица' })).toBeInTheDocument();
    });
  });

  it('leaves a table that fits out of the tab order', () => {
    const { container } = render(<Markdown content={WIDE_TABLE} />);
    expect(container.querySelector('[tabindex]')).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  });
});
