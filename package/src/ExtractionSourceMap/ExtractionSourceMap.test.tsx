import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, createEvent, fireEvent } from '@testing-library/react';
import type { ExtractionField, ExtractionSourceDocument } from './extraction-source-map';
import { ExtractionSourceMap } from './ExtractionSourceMap';

const DOC: ExtractionSourceDocument = {
  title: 'Invoice INV-20418 – November retainer',
  meta: 'billing@northwind.example · Nov 30',
  text: 'Please find invoice INV-20418. The total due is $4,280.00, payable by December 15, 2026.\n\nMara Lindqvist – Northwind Studio',
};

const FIELDS: ExtractionField[] = [
  {
    id: 'vendor',
    key: 'vendor',
    type: 'string',
    value: 'Northwind Studio',
    quote: 'Northwind Studio',
  },
  {
    id: 'invoice',
    key: 'invoice_no',
    type: 'string',
    value: 'INV-20418',
    quote: 'invoice INV-20418',
  },
  { id: 'amount', key: 'amount', type: 'number', value: 4280, quote: '$4,280.00' },
  {
    id: 'vendor_id',
    key: 'vendor_id',
    type: 'string',
    value: 'V-1182',
    from: { name: 'Books', detail: 'books.find_vendor' },
  },
  { id: 'po', key: 'po_number', type: 'string' },
];

function renderMap(props: Partial<React.ComponentProps<typeof ExtractionSourceMap>> = {}) {
  return render(
    <ExtractionSourceMap
      input={DOC}
      fields={FIELDS}
      source={{ name: 'Gmail', description: 'Input' }}
      extractor={{ name: 'Field extractor', description: 'Typed output' }}
      {...props}
    />
  );
}

describe('ExtractionSourceMap', () => {
  it('shows the document, the fields and where each value came from', () => {
    renderMap();
    expect(screen.getByRole('region', { name: 'Source map' })).toBeInTheDocument();
    expect(screen.getByText('Gmail')).toBeInTheDocument();
    expect(screen.getByText('Field extractor')).toBeInTheDocument();
    expect(screen.getByText(DOC.title!)).toBeInTheDocument();
    expect(screen.getByText('3/5 from input')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'vendor: Northwind Studio, from the input' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'vendor_id: V-1182, looked up in Books, books.find_vendor',
      })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'po_number: not in input' })).toBeInTheDocument();
    expect(screen.getByText('Not in input')).toBeInTheDocument();
  });

  it('marks the words each field came from in the text', () => {
    const { container } = renderMap();
    const marks = [...container.querySelectorAll('mark')].map((mark) => mark.textContent);
    expect(marks).toEqual(['invoice INV-20418', '$4,280.00', 'Northwind Studio']);
    expect(container.querySelector('mark')?.getAttribute('data-tone')).toBe('2');
  });

  it('lights the words of a field while it is pointed at or focused', async () => {
    const { container } = renderMap();
    const amount = screen.getByRole('button', { name: /^amount/ });
    fireEvent.mouseEnter(amount);
    expect(amount).toHaveAttribute('data-lit');
    expect(container.querySelector('mark[data-lit]')?.textContent).toBe('$4,280.00');
    fireEvent.mouseLeave(amount);
    expect(container.querySelector('mark[data-lit]')).toBeNull();

    const mark = [...container.querySelectorAll('mark')].find(
      (node) => node.textContent === 'Northwind Studio'
    )!;
    fireEvent.mouseOver(mark);
    expect(screen.getByRole('button', { name: /^vendor:/ })).toHaveAttribute('data-lit');
    fireEvent.mouseOver(mark.parentElement!);

    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^vendor:/ })).toHaveFocus();
    expect(container.querySelector('mark[data-lit]')?.textContent).toBe('Northwind Studio');
  });

  it('pins a field with a click and unpins it with Esc', async () => {
    const onSelectedFieldChange = jest.fn();
    renderMap({ onSelectedFieldChange });
    const invoice = screen.getByRole('button', { name: /^invoice_no/ });
    await userEvent.click(invoice);
    expect(invoice).toHaveAttribute('aria-pressed', 'true');
    expect(onSelectedFieldChange).toHaveBeenLastCalledWith('invoice', FIELDS[1]);
    await userEvent.keyboard('{Escape}');
    expect(invoice).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedFieldChange).toHaveBeenLastCalledWith(null, null);
  });

  it('follows a controlled selection', async () => {
    function Controlled() {
      const [id, setId] = useState<string | null>('amount');
      return (
        <>
          <ExtractionSourceMap
            input={DOC}
            fields={FIELDS}
            selectedFieldId={id}
            onSelectedFieldChange={setId}
          />
          <output data-testid="picked">{id ?? 'none'}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('button', { name: /^amount/ })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: /^vendor:/ }));
    expect(screen.getByTestId('picked')).toHaveTextContent('vendor');
  });

  it('moves between fields with the arrow keys, Home and End', async () => {
    renderMap();
    act(() => screen.getByRole('button', { name: /^vendor:/ }).focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /^invoice_no/ })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: /^po_number/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /^po_number/ })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: /^vendor:/ })).toHaveFocus();
  });

  it('keeps one Tab stop for the rows', async () => {
    renderMap({ defaultSelectedFieldId: 'amount' });
    const rows = screen.getAllByRole('button');
    expect(rows.filter((row) => row.tabIndex === 0)).toEqual([
      screen.getByRole('button', { name: /^amount/ }),
    ]);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^amount/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /^invoice_no/ })).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: /^invoice_no/ })).toHaveFocus();
  });

  it('keeps the pinned field lit while another one is pointed at', () => {
    const { container } = renderMap({ defaultSelectedFieldId: 'amount' });
    const amount = screen.getByRole('button', { name: /^amount/ });
    fireEvent.mouseEnter(screen.getByRole('button', { name: /^vendor:/ }));
    expect(amount).toHaveAttribute('data-selected');
    expect(amount).not.toHaveAttribute('data-lit');
    expect(container.querySelector('mark[data-pinned]')?.textContent).toBe('$4,280.00');
    expect(container.querySelector('mark[data-lit]')?.textContent).toBe('Northwind Studio');
  });

  it('puts the viewport class on the scrolling text area', () => {
    renderMap();
    expect(screen.getByRole('region', { name: 'Input text' })).toHaveClass('viewport');
  });

  it('pins the field of a marked word on a tap or click', () => {
    const onSelectedFieldChange = jest.fn();
    const { container } = renderMap({ onSelectedFieldChange });
    fireEvent.click(screen.getByText('$4,280.00'));
    expect(onSelectedFieldChange).toHaveBeenLastCalledWith('amount', FIELDS[2]);
    expect(screen.getByRole('button', { name: /^amount/ })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-hot]')).toBeNull();
    fireEvent.click(screen.getByText('$4,280.00'));
    expect(onSelectedFieldChange).toHaveBeenLastCalledWith(null, null);
  });

  it('ignores the mouse events a touch screen sends after a tap', () => {
    const { container } = renderMap();
    const root = screen.getByRole('region', { name: 'Source map' });
    const tap = createEvent.pointerDown(root);
    Object.defineProperty(tap, 'pointerType', { value: 'touch' });
    fireEvent(root, tap);
    fireEvent.mouseEnter(screen.getByRole('button', { name: /^amount/ }));
    expect(container.querySelector('[data-lit]')).toBeNull();
  });

  it('reports the field lit by the pointer or the keyboard', () => {
    const onHighlightedFieldChange = jest.fn();
    renderMap({ onHighlightedFieldChange });
    const amount = screen.getByRole('button', { name: /^amount/ });
    fireEvent.mouseEnter(amount);
    expect(onHighlightedFieldChange).toHaveBeenLastCalledWith('amount', FIELDS[2]);
    fireEvent.mouseLeave(amount);
    expect(onHighlightedFieldChange).toHaveBeenLastCalledWith(null, null);
    expect(onHighlightedFieldChange).toHaveBeenCalledTimes(2);
  });

  it('shows Reading while fields fill and announces the count when done', async () => {
    const pending: ExtractionField[] = [
      FIELDS[0],
      { id: 'due', key: 'due_date', type: 'date', pending: true },
    ];
    const filled: ExtractionField[] = [
      FIELDS[0],
      { id: 'due', key: 'due_date', type: 'date', value: '2026-12-15', quote: 'December 15, 2026' },
    ];
    function Run() {
      const [done, setDone] = useState(false);
      return (
        <>
          <ExtractionSourceMap
            input={DOC}
            fields={done ? filled : pending}
            status={done ? 'done' : 'reading'}
          />
          <button type="button" onClick={() => setDone(true)}>
            finish
          </button>
        </>
      );
    }
    render(<Run />);
    expect(screen.getByText('Reading…')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Source map' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'due_date: reading' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'finish' }));
    expect(screen.getByText('2/2 from input')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      `${DOC.title}: 2 of 2 fields found in the input`
    );
  });

  it('shows a value a person corrected beside the struck-through one', () => {
    renderMap({
      fields: [
        {
          id: 'due',
          key: 'due_date',
          value: '2026-12-05',
          correctedValue: '2026-12-15',
          quote: 'December 15, 2026',
        },
      ],
    });
    expect(screen.getByText('2026-12-05').tagName).toBe('S');
    expect(screen.getByText('2026-12-15')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'due_date: 2026-12-05, corrected to 2026-12-15, from the input',
      })
    ).toBeInTheDocument();
  });

  it('shows loading, error, empty fields and an empty text', async () => {
    const { rerender } = renderMap({ loading: true });
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('Reading the input');

    const onRetry = jest.fn();
    rerender(
      <ExtractionSourceMap
        input={DOC}
        fields={FIELDS}
        error="The extractor timed out"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('The extractor timed out')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<ExtractionSourceMap input={{ text: '' }} fields={[]} />);
    expect(screen.getByText('No fields')).toBeInTheDocument();
    expect(screen.getByText('The input is empty')).toBeInTheDocument();
  });

  it('takes labels for every word', () => {
    renderMap({
      labels: {
        title: 'Quellen',
        notInInput: 'Nicht im Text',
        summary: (found, total) => `${found} von ${total}`,
      },
    });
    expect(screen.getByRole('region', { name: 'Quellen' })).toBeInTheDocument();
    expect(screen.getByText('Nicht im Text')).toBeInTheDocument();
    expect(screen.getByText('3 von 5')).toBeInTheDocument();
  });
});
