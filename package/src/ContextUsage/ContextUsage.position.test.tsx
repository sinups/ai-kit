import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { ContextUsage } from './ContextUsage';

const VIEWPORT = { width: 360, height: 800 };
const DROPDOWN = { width: 320, height: 200 };
const TRIGGER = { left: 310, top: 400, width: 40, height: 28 };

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

describe('ContextUsage position', () => {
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
          return rect(TRIGGER.left, TRIGGER.top, TRIGGER.width, TRIGGER.height);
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

  it('keeps the open details 16px away from the edge of a narrow viewport, the gutter its max width leaves', async () => {
    render(<ContextUsage used={120_000} total={200_000} />);
    await userEvent.click(screen.getByRole('button', { name: /Context usage/ }));
    const dropdown = await screen.findByRole('dialog');

    await waitFor(() => expect(parseFloat(dropdown.style.left)).toBeGreaterThan(0));
    const left = parseFloat(dropdown.style.left);
    expect(left).toBeGreaterThanOrEqual(16);
    expect(left + DROPDOWN.width).toBeLessThanOrEqual(VIEWPORT.width - 16);
  });
});
