const FOCUSABLE_SELECTOR = [
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'button',
  'a[href]',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

const FIELD_SELECTOR = [
  'input:not([type="hidden"])',
  'select',
  'textarea',
  '[contenteditable="true"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="combobox"]',
  '[role="slider"]',
].join(',');

export function getFirstFocusable(root: HTMLElement | null): HTMLElement | null {
  if (!root) {
    return null;
  }
  const candidates = root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  for (const element of Array.from(candidates)) {
    if (!element.matches(':disabled') && element.getAttribute('aria-hidden') !== 'true') {
      return element;
    }
  }
  return null;
}

export function getFirstField(root: HTMLElement | null): HTMLElement | null {
  if (!root) {
    return null;
  }
  const candidates = root.querySelectorAll<HTMLElement>(FIELD_SELECTOR);
  for (const element of Array.from(candidates)) {
    if (
      !element.matches(':disabled') &&
      element.getAttribute('aria-hidden') !== 'true' &&
      element.getAttribute('tabindex') !== '-1'
    ) {
      return element;
    }
  }
  return null;
}

export const OPENS_LIST_ON_FOCUS_ATTRIBUTE = 'data-opens-list-on-focus';

export function opensListOnFocus(element: HTMLElement): boolean {
  return element.hasAttribute(OPENS_LIST_ON_FOCUS_ATTRIBUTE);
}
