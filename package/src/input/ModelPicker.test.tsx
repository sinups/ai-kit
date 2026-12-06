import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor, within } from '@testing-library/react';
import { ModelBadge, ModelPicker } from './ModelPicker';

const models = [
  { id: 'deepseek-v3', name: 'DeepSeek', version: 'V3' },
  { id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder', version: '32B' },
];

const rated = [
  {
    id: 'large',
    name: 'Large',
    description: 'Hardest problems',
    speed: 2,
    quality: 5,
    cost: 5,
  },
  { id: 'small', name: 'Small', description: 'Quick and light', speed: 5, quality: 3, cost: 1 },
  { id: 'auto', name: 'Auto', description: 'Picks per message' },
];

describe('input/ModelPicker', () => {
  it('puts popup ARIA attributes on the trigger button and selects a model', async () => {
    const onChange = jest.fn();
    render(<ModelPicker models={models} defaultValue="deepseek-v3" onChange={onChange} />);

    const trigger = screen.getByRole('button', { name: 'Select model: DeepSeek V3' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(await screen.findByRole('option', { name: /Qwen/ }));
    expect(onChange).toHaveBeenCalledWith('qwen-2.5-coder-32b');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAccessibleName('Select model: Qwen 2.5 Coder 32B');
  });

  it('takes the trigger name from labels', () => {
    render(<ModelPicker models={models} labels={{ trigger: 'Modell wählen' }} />);
    expect(screen.getByRole('button', { name: 'Modell wählen: DeepSeek V3' })).toBeInTheDocument();
  });

  it('exposes the models as a list of options with the selected one marked', async () => {
    render(<ModelPicker models={models} defaultValue="qwen-2.5-coder-32b" defaultOpen />);

    const list = await screen.findByRole('listbox', { name: 'Models' });
    const options = within(list).getAllByRole('option');
    expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);
    expect(options[1].querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('opens from the keyboard, lands on the selected model and picks with the arrow keys', async () => {
    const onChange = jest.fn();
    render(<ModelPicker models={models} defaultValue="deepseek-v3" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /^Select model/ });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const first = await screen.findByRole('option', { name: /DeepSeek/ });
    await waitFor(() => expect(first).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: /Qwen/ })).toHaveFocus();
    await userEvent.keyboard('{End}{Home}');
    expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{Enter}');

    expect(onChange).toHaveBeenCalledWith('qwen-2.5-coder-32b');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('closes on Escape pressed inside the list and gives the focus back', async () => {
    render(<ModelPicker models={models} defaultValue="deepseek-v3" />);
    const trigger = screen.getByRole('button', { name: /^Select model/ });

    trigger.focus();
    await userEvent.keyboard(' ');
    const first = await screen.findByRole('option', { name: /DeepSeek/ });
    await waitFor(() => expect(first).toHaveFocus());

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('keeps Tab inside a menu of models after the arrow keys and still closes on Escape', async () => {
    render(<ModelPicker models={models} defaultValue="deepseek-v3" />);
    const trigger = screen.getByRole('button', { name: /^Select model/ });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const first = await screen.findByRole('option', { name: /DeepSeek/ });
    await waitFor(() => expect(first).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    const second = screen.getByRole('option', { name: /Qwen/ });
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');

    await userEvent.tab();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('follows a controlled value and leaves the choice to the host', async () => {
    const onChange = jest.fn();
    render(<ModelPicker models={models} value="deepseek-v3" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: 'Select model: DeepSeek V3' });

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: /Qwen/ }));

    expect(onChange).toHaveBeenCalledWith('qwen-2.5-coder-32b');
    expect(trigger).toHaveAccessibleName('Select model: DeepSeek V3');
  });

  it('reports and obeys a controlled opened state', async () => {
    const onOpenChange = jest.fn();
    function Host() {
      const [open, setOpen] = useState(true);
      return (
        <ModelPicker
          models={models}
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        />
      );
    }
    render(<Host />);

    await userEvent.click(await screen.findByRole('option', { name: /Qwen/ }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('opened by the page with trapFocus off leaves the focus where it was', async () => {
    render(
      <>
        <input aria-label="Search the docs" autoFocus />
        <ModelPicker models={models} defaultValue="qwen-2.5-coder-32b" open trapFocus={false} />
      </>
    );
    await screen.findByRole('listbox');
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.getByRole('textbox', { name: 'Search the docs' })).toHaveFocus();
  });

  it('Enter on the trigger of a menu the page holds open moves the focus into it instead of closing it', async () => {
    const onOpenChange = jest.fn();
    render(
      <ModelPicker
        models={models}
        defaultValue="qwen-2.5-coder-32b"
        open
        onOpenChange={onOpenChange}
        trapFocus={false}
      />
    );
    await screen.findByRole('listbox');
    const trigger = screen.getByRole('button', { name: /Select model/ });
    trigger.focus();

    await userEvent.keyboard('{Enter}');

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByRole('option', { name: /Qwen/ })).toHaveFocus());
  });

  it.each([
    ['Escape', '{Escape}'],
    ['picking a model', '{Enter}'],
  ])(
    'returns the focus to the trigger after %s in a page-held menu entered from the keyboard',
    async (_case, key) => {
      render(
        <ModelPicker
          models={models}
          defaultValue="qwen-2.5-coder-32b"
          defaultOpen
          trapFocus={false}
        />
      );
      await screen.findByRole('listbox');
      const trigger = screen.getByRole('button', { name: /Select model/ });
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(screen.getByRole('option', { name: /Qwen/ })).toHaveFocus());

      await userEvent.keyboard(key);

      await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(screen.getByRole('button', { name: /Select model/ })).toHaveFocus();
    }
  );

  it('Escape on the trigger closes a menu the page holds open', async () => {
    const onOpenChange = jest.fn();
    render(<ModelPicker models={models} open onOpenChange={onOpenChange} trapFocus={false} />);
    await screen.findByRole('listbox');
    screen.getByRole('button', { name: /Select model/ }).focus();

    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('a click on the trigger of an open menu still closes it', async () => {
    const onOpenChange = jest.fn();
    render(<ModelPicker models={models} open onOpenChange={onOpenChange} trapFocus={false} />);
    await screen.findByRole('listbox');

    await userEvent.click(screen.getByRole('button', { name: /Select model/ }));

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('opened by the page with the default trapFocus moves the focus to the selected model', async () => {
    render(<ModelPicker models={models} defaultValue="qwen-2.5-coder-32b" open />);

    await waitFor(() => expect(screen.getByRole('option', { name: /Qwen/ })).toHaveFocus());
  });

  it('falls back to the first model for an unknown value', () => {
    render(<ModelPicker models={models} value="gone" />);
    expect(screen.getByRole('button', { name: 'Select model: DeepSeek V3' })).toBeInTheDocument();
  });

  it('shows the placeholder and an empty message without models', async () => {
    const { rerender } = render(<ModelPicker models={[]} defaultOpen />);
    expect(screen.getByRole('button', { name: 'Select model: Auto' })).toHaveTextContent('Auto');
    expect(await screen.findByText('No models available')).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).toBeNull();

    rerender(
      <ModelPicker
        models={[]}
        defaultOpen
        placeholder="None"
        labels={{ placeholder: 'Keine', empty: 'Keine Modelle' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Select model: None' })).toBeInTheDocument();
    expect(screen.getByText('Keine Modelle')).toBeInTheDocument();
  });

  it('keeps the plain row when a model has no description or ratings', async () => {
    render(<ModelPicker models={models} defaultOpen />);
    const option = await screen.findByRole('option', { name: 'DeepSeek V3' });

    expect(option).not.toHaveAttribute('data-rich');
    expect(screen.queryByText('Speed')).toBeNull();
    expect(screen.queryByText('Varies')).toBeNull();
  });

  it('adds descriptions, column names and ratings from the model data', async () => {
    render(<ModelPicker models={rated} defaultValue="small" defaultOpen />);

    const small = await screen.findByRole('option', { name: /Small/ });
    expect(small).toHaveAccessibleName('Small Quick and light Speed 5/5, Quality 3/5, Cost 1/5');
    expect(small).toHaveAttribute('data-rich');
    expect(small.querySelectorAll('[data-on]')).toHaveLength(9);

    expect(screen.getByText('Quality')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Auto/ })).toHaveTextContent('Varies');
  });

  it('letters the models without an icon once another model has one', async () => {
    const mixed = [
      { id: 'auto', name: 'Auto', icon: <svg data-testid="mark" /> },
      { id: 'small', name: 'small' },
    ];
    const { rerender } = render(<ModelPicker models={mixed} defaultValue="small" defaultOpen />);
    const small = await screen.findByRole('option', { name: 'small' });
    const tile = small.querySelector('[data-variant="tile"]');
    expect(tile).toHaveTextContent('S');
    expect(tile).not.toHaveAttribute('data-glyph');
    expect(tile).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('mark')).toBeInTheDocument();

    rerender(<ModelPicker models={[mixed[1]]} defaultValue="small" defaultOpen />);
    expect(
      screen.getByRole('option', { name: 'small' }).querySelector('[data-variant="tile"]')
    ).toHaveAttribute('data-glyph');
  });

  it('gives the full name to a truncated row and trigger', async () => {
    const long = [{ id: 'long', name: 'A very long model name that will not fit', version: 'X' }];
    render(<ModelPicker models={long} defaultOpen />);

    expect(screen.getAllByTitle('A very long model name that will not fit X')).toHaveLength(2);
    expect(await screen.findByRole('option')).toBeInTheDocument();
  });

  it('shows the footer of the model under the pointer and of the active one otherwise', async () => {
    render(
      <ModelPicker
        models={rated}
        defaultValue="small"
        defaultOpen
        footer={(model) => `${model.name} price`}
        settings={<button type="button">Extended thinking</button>}
      />
    );
    const large = await screen.findByRole('option', { name: /Large/ });
    expect(screen.getByText('Small price')).toBeInTheDocument();

    await userEvent.hover(large);
    const footer = screen.getByText('Large price');
    expect(large).toHaveAttribute('aria-describedby', footer.id);

    await userEvent.unhover(large);
    expect(screen.getByText('Small price')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extended thinking' })).toBeInTheDocument();
  });

  it('points the row with the keyboard focus the same way as the row under the pointer', async () => {
    render(<ModelPicker models={rated} defaultValue="small" />);
    const trigger = screen.getByRole('button', { name: /^Select model/ });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const small = await screen.findByRole('option', { name: /Small/ });
    await waitFor(() => expect(small).toHaveFocus());
    const list = screen.getByRole('listbox');
    expect(small).toHaveAttribute('data-pointed');
    expect(list).toHaveAttribute('data-pointing');

    const large = screen.getByRole('option', { name: /Large/ });
    await userEvent.hover(large);
    expect(large).toHaveAttribute('data-pointed');
    expect(small).not.toHaveAttribute('data-pointed');

    await userEvent.keyboard('{ArrowDown}');
    const auto = screen.getByRole('option', { name: /Auto/ });
    expect(auto).toHaveFocus();
    expect(auto).toHaveAttribute('data-pointed');
    expect(large).not.toHaveAttribute('data-pointed');
  });

  it('passes the side and the alignment of the menu down', async () => {
    render(<ModelPicker models={models} defaultOpen side="bottom" align="end" />);
    const list = await screen.findByRole('listbox');
    expect(list.closest('[role="dialog"]')).toHaveAttribute('data-position', 'bottom-end');
  });
});

describe('input/ModelBadge', () => {
  it('names the active model and falls back to the first one', () => {
    const { rerender } = render(<ModelBadge models={models} value="qwen-2.5-coder-32b" />);
    expect(screen.getByText('Qwen 2.5 Coder')).toBeInTheDocument();
    expect(screen.getByText('32B')).toBeInTheDocument();

    rerender(<ModelBadge models={models} value="gone" />);
    expect(screen.getByText('DeepSeek')).toBeInTheDocument();
  });

  it('draws the mark of a model with an icon and passes props to the root', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <ModelBadge
        ref={ref}
        data-testid="badge"
        models={[{ id: 'a', name: 'Alpha', icon: <svg data-testid="mark" /> }]}
        value="a"
      />
    );
    expect(screen.getByTestId('mark')).toBeInTheDocument();
    expect(ref.current).toBe(screen.getByTestId('badge'));
    expect(container.querySelector('[aria-hidden="true"]')).toContainElement(
      screen.getByTestId('mark')
    );
  });

  it('shows the placeholder without models', () => {
    const { rerender } = render(<ModelBadge models={[]} />);
    expect(screen.getByText('Auto')).toBeInTheDocument();

    rerender(<ModelBadge models={[]} labels={{ placeholder: 'Keine' }} />);
    expect(screen.getByText('Keine')).toBeInTheDocument();
  });
});
