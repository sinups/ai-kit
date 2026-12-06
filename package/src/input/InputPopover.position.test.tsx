import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { InputPopover } from './InputPopover';

const VIEWPORT = { width: 360, height: 800 };
const DROPDOWN = { width: 320, height: 200 };
const EDGE_TRIGGER = { left: 330, top: 100, width: 40, height: 28 };
const TOP_TRIGGER = { left: 20, top: 2, width: 40, height: 28 };

let trigger = EDGE_TRIGGER;

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

function isDropdown(element: Element): boolean {
  return element.closest('[role="dialog"]') === element;
}

describe('input/InputPopover position', () => {
  const restore: Array<() => void> = [];

  function stub<T extends object>(target: T, key: string, descriptor: PropertyDescriptor) {
    const original = Object.getOwnPropertyDescriptor(target, key);
    Object.defineProperty(target, key, { configurable: true, ...descriptor });
    restore.push(() => {
      if (original) {
        Object.defineProperty(target, key, original);
      } else {
        delete (target as Record<string, unknown>)[key];
      }
    });
  }

  beforeEach(() => {
    trigger = EDGE_TRIGGER;
    stub(document.documentElement, 'clientWidth', { get: () => VIEWPORT.width });
    stub(document.documentElement, 'clientHeight', { get: () => VIEWPORT.height });
    stub(HTMLElement.prototype, 'offsetWidth', {
      get(this: HTMLElement) {
        return isDropdown(this) ? DROPDOWN.width : 0;
      },
    });
    stub(HTMLElement.prototype, 'offsetHeight', {
      get(this: HTMLElement) {
        return isDropdown(this) ? DROPDOWN.height : 0;
      },
    });
    stub(Element.prototype, 'getBoundingClientRect', {
      value(this: Element) {
        if (this.matches('[aria-haspopup]')) {
          return rect(trigger.left, trigger.top, trigger.width, trigger.height);
        }
        if (isDropdown(this)) {
          return rect(0, 0, DROPDOWN.width, DROPDOWN.height);
        }
        return rect(0, 0, VIEWPORT.width, VIEWPORT.height);
      },
    });
  });

  afterEach(() => {
    restore
      .splice(0)
      .reverse()
      .forEach((undo) => undo());
  });

  it('keeps the open panel 16px away from the edge of a narrow viewport, the gutter its max width leaves', async () => {
    render(
      <InputPopover side="bottom" trigger={<button type="button">Model</button>}>
        <button type="button">Llama</button>
      </InputPopover>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Model' }));
    const dropdown = await screen.findByRole('dialog');

    await waitFor(() => expect(parseFloat(dropdown.style.left)).toBeGreaterThan(0));
    const left = parseFloat(dropdown.style.left);
    expect(left).toBeGreaterThanOrEqual(16);
    expect(left + DROPDOWN.width).toBeLessThanOrEqual(VIEWPORT.width - 16);
  });

  it('beside the trigger keeps the side distance and only the 5px Mantine gutter above, so the 16px gutter stays horizontal', async () => {
    trigger = TOP_TRIGGER;
    render(
      <InputPopover side="right" trigger={<button type="button">Model</button>}>
        <button type="button">Llama</button>
      </InputPopover>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Model' }));
    const dropdown = await screen.findByRole('dialog');

    await waitFor(() => expect(parseFloat(dropdown.style.left)).toBeGreaterThan(0));
    expect(parseFloat(dropdown.style.left)).toBe(TOP_TRIGGER.left + TOP_TRIGGER.width + 8);
    expect(parseFloat(dropdown.style.top)).toBe(5);
  });
});
