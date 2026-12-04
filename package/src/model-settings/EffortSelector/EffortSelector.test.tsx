import React from 'react';
import { act, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { setElementWidth } from '../../primitives/_testing/element-width';
import { EffortSelector } from './EffortSelector';

function controllableResizeObserver() {
  const original = window.ResizeObserver;
  const observed: Array<{ callback: ResizeObserverCallback; target: Element }> = [];
  class ManualObserver {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe(target: Element) {
      observed.push({ callback: this.callback, target });
    }
    unobserve() {}
    disconnect() {}
  }
  window.ResizeObserver = ManualObserver as unknown as typeof ResizeObserver;
  return {
    resize(width: number) {
      act(() => {
        for (const { callback, target } of observed) {
          const size = [{ inlineSize: width, blockSize: 600 }];
          callback(
            [
              {
                target,
                borderBoxSize: size,
                contentBoxSize: size,
                devicePixelContentBoxSize: size,
                contentRect: {
                  width,
                  height: 600,
                  x: 0,
                  y: 0,
                  top: 0,
                  left: 0,
                  right: width,
                  bottom: 600,
                },
              } as unknown as ResizeObserverEntry,
            ],
            {} as ResizeObserver
          );
        }
      });
    },
    restore() {
      window.ResizeObserver = original;
    },
  };
}

describe('model-settings/EffortSelector', () => {
  it('renders a segmented control when wide with the level description', async () => {
    const restore = setElementWidth(600);
    const onChange = jest.fn();
    const onThinkingChange = jest.fn();
    render(
      <EffortSelector
        value="medium"
        onChange={onChange}
        thinking={false}
        onThinkingChange={onThinkingChange}
      />
    );

    expect(screen.getByText('Balanced speed and depth')).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('radio', { name: 'High' }));
    expect(onChange).toHaveBeenCalledWith('high');
    await userEvent.click(screen.getByRole('switch', { name: /Extended thinking/ }));
    expect(onThinkingChange).toHaveBeenCalledWith(true);
    restore();
  });

  it('renders a select when narrow', async () => {
    const restore = setElementWidth(300);
    render(<EffortSelector value="low" onChange={() => {}} />);
    expect(await screen.findByRole('combobox', { name: 'Reasoning effort' })).toHaveValue('Low');
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    restore();
  });

  it('hides the control until the width is measured', async () => {
    const observer = controllableResizeObserver();
    render(<EffortSelector value="low" onChange={() => {}} />);
    const beforeMeasure = screen.getByRole('combobox', { name: 'Reasoning effort' });
    expect(beforeMeasure.closest('[data-measuring]')).not.toBeNull();

    observer.resize(300);
    await waitFor(() => expect(beforeMeasure.closest('[data-measuring]')).toBeNull());
    expect(screen.getByRole('combobox', { name: 'Reasoning effort' })).toBe(beforeMeasure);
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    observer.restore();
  });

  it('picks a level from the inline menu as a radio item', async () => {
    const onChange = jest.fn();
    render(
      <EffortSelector
        variant="inline"
        value="high"
        onChange={onChange}
        levels={[
          { value: 'high', label: 'High' },
          { value: 'turbo', label: 'Turbo', description: 'Custom level' },
        ]}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Reasoning effort: High' }));
    expect(await screen.findByRole('menuitemradio', { name: /High/ })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    const turbo = screen.getByRole('menuitemradio', { name: /Turbo/ });
    expect(turbo).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    await userEvent.click(turbo);
    expect(onChange).toHaveBeenCalledWith('turbo');
  });

  it('toggles thinking from the inline menu as a checkbox item without a nested switch', async () => {
    const onThinkingChange = jest.fn();
    render(
      <EffortSelector
        variant="inline"
        value="medium"
        onChange={() => {}}
        thinking={false}
        onThinkingChange={onThinkingChange}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Reasoning effort: Medium' }));
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Extended thinking' });
    expect(item).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    await userEvent.click(item);
    expect(onThinkingChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('menuitemcheckbox', { name: 'Extended thinking' })).toBeInTheDocument();
  });

  it('shows the raw value on the inline button when it is not one of the levels', () => {
    render(<EffortSelector variant="inline" value="ultra" onChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Reasoning effort: ultra' })).toHaveTextContent(
      'ultra'
    );
  });

  it('renders no thinking item or switch without onThinkingChange', async () => {
    const restore = setElementWidth(600);
    const { unmount } = render(<EffortSelector value="low" onChange={() => {}} thinking />);
    await screen.findByRole('radio', { name: 'Low' });
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    unmount();
    restore();

    render(<EffortSelector variant="inline" value="low" onChange={() => {}} thinking />);
    await userEvent.click(screen.getByRole('button', { name: 'Reasoning effort: Low' }));
    await screen.findByRole('menuitemradio', { name: /Low/ });
    expect(screen.queryByRole('menuitemcheckbox')).not.toBeInTheDocument();
  });

  it('jumps to the first and the last level with Home and End', async () => {
    const restore = setElementWidth(600);
    const onChange = jest.fn();
    render(<EffortSelector value="medium" onChange={onChange} />);

    const medium = await screen.findByRole('radio', { name: 'Medium' });
    medium.focus();
    await userEvent.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith('max');
    expect(screen.getByRole('radio', { name: 'Max' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith('low');
    expect(screen.getByRole('radio', { name: 'Low' })).toHaveFocus();
    restore();
  });

  it('keeps a live description region and links it to the control', async () => {
    const restore = setElementWidth(600);
    const { rerender } = render(
      <EffortSelector
        value="high"
        onChange={() => {}}
        levels={[
          { value: 'fast', label: 'Fast' },
          { value: 'high', label: 'High', description: 'Thinks longer' },
        ]}
      />
    );

    const group = await screen.findByRole('radiogroup', { name: 'Reasoning effort' });
    const region = screen.getByText('Thinks longer');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(group).toHaveAttribute('aria-describedby', region.id);

    rerender(
      <EffortSelector
        value="fast"
        onChange={() => {}}
        levels={[
          { value: 'fast', label: 'Fast' },
          { value: 'high', label: 'High', description: 'Thinks longer' },
        ]}
      />
    );
    const rerendered = await screen.findByRole('radiogroup', { name: 'Reasoning effort' });
    const regions = document.querySelectorAll('[aria-live="polite"]');
    expect(regions).toHaveLength(1);
    expect(regions[0]).toBeEmptyDOMElement();
    expect(rerendered).not.toHaveAttribute('aria-describedby');
    restore();
  });

  it('leaves every level unselected when the value is not one of the levels', async () => {
    const restore = setElementWidth(600);
    render(<EffortSelector value="ultra" onChange={() => {}} />);
    const radios = await screen.findAllByRole('radio');
    expect(radios).toHaveLength(4);
    radios.forEach((radio) => expect(radio).not.toBeChecked());
    restore();
  });

  it('disables the segmented control, the select, the switch and the inline button', async () => {
    let restore = setElementWidth(600);
    const { unmount } = render(
      <EffortSelector value="low" onChange={() => {}} onThinkingChange={() => {}} disabled />
    );
    (await screen.findAllByRole('radio')).forEach((radio) => expect(radio).toBeDisabled());
    expect(screen.getByRole('switch', { name: /Extended thinking/ })).toBeDisabled();
    unmount();
    restore();

    restore = setElementWidth(300);
    const narrow = render(<EffortSelector value="low" onChange={() => {}} disabled />);
    expect(await screen.findByRole('combobox', { name: 'Reasoning effort' })).toBeDisabled();
    narrow.unmount();
    restore();

    render(<EffortSelector variant="inline" value="low" onChange={() => {}} disabled />);
    expect(screen.getByRole('button', { name: 'Reasoning effort: Low' })).toBeDisabled();
  });

  it('applies custom labels', async () => {
    const restore = setElementWidth(600);
    render(
      <EffortSelector
        value="low"
        onChange={() => {}}
        onThinkingChange={() => {}}
        labels={{ label: 'Effort', thinking: 'Think first', thinkingDescription: 'Slower' }}
      />
    );
    expect(await screen.findByRole('radiogroup', { name: 'Effort' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /Think first/ })).toBeInTheDocument();
    expect(screen.getByText('Slower')).toBeInTheDocument();
    restore();
  });

  it('ties the visible label to the select input', async () => {
    const restore = setElementWidth(300);
    render(<EffortSelector value="low" onChange={() => {}} />);
    const combobox = await screen.findByRole('combobox', { name: 'Reasoning effort' });
    const label = screen.getByText('Reasoning effort');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', combobox.id);
    restore();
  });

  it('keeps the focus on the levels when the width crosses the breakpoint', async () => {
    const observer = controllableResizeObserver();
    render(<EffortSelector value="high" onChange={() => {}} />);
    observer.resize(600);
    const high = await screen.findByRole('radio', { name: 'High' });
    high.focus();

    observer.resize(300);
    const combobox = await screen.findByRole('combobox', { name: 'Reasoning effort' });
    expect(combobox).toHaveFocus();

    observer.resize(600);
    expect(await screen.findByRole('radio', { name: 'High' })).toHaveFocus();
    observer.restore();
  });

  it('falls back to a select when the labels do not fit the width', async () => {
    const observer = controllableResizeObserver();
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.getAttribute('role') === 'radiogroup' ? 520 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.getAttribute('role') === 'radiogroup' ? 400 : 0;
      },
    });

    render(<EffortSelector value="low" onChange={() => {}} />);
    observer.resize(400);
    expect(await screen.findByRole('combobox', { name: 'Reasoning effort' })).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    observer.resize(500);
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    Reflect.deleteProperty(HTMLElement.prototype, 'scrollWidth');
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth');
    observer.resize(560);
    expect(await screen.findByRole('radio', { name: 'Low' })).toBeInTheDocument();
    observer.restore();
  });
});
