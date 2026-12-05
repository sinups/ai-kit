export type ShortcutPlatform = 'mac' | 'other';

const MAC_KEYS: Record<string, string> = {
  mod: '⌘',
  cmd: '⌘',
  command: '⌘',
  meta: '⌘',
  ctrl: '⌃',
  control: '⌃',
  alt: '⌥',
  option: '⌥',
  shift: '⇧',
  enter: '↵',
  return: '↵',
  backspace: '⌫',
  delete: '⌦',
  tab: '⇥',
};

const OTHER_KEYS: Record<string, string> = {
  mod: 'Ctrl',
  cmd: 'Ctrl',
  command: 'Ctrl',
  meta: 'Win',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  enter: 'Enter',
  return: 'Enter',
  backspace: 'Backspace',
  delete: 'Delete',
  tab: 'Tab',
};

const COMMON_KEYS: Record<string, string> = {
  esc: 'Esc',
  escape: 'Esc',
  space: 'Space',
  up: '↑',
  arrowup: '↑',
  down: '↓',
  arrowdown: '↓',
  left: '←',
  arrowleft: '←',
  right: '→',
  arrowright: '→',
  plus: '+',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  home: 'Home',
  end: 'End',
  insert: 'Insert',
  capslock: 'CapsLock',
};

const MAC_NAMES: Record<string, string> = {
  mod: 'Command',
  cmd: 'Command',
  command: 'Command',
  meta: 'Command',
  ctrl: 'Control',
  control: 'Control',
  alt: 'Option',
  option: 'Option',
  enter: 'Return',
  return: 'Return',
};

const OTHER_NAMES: Record<string, string> = {
  mod: 'Control',
  cmd: 'Control',
  command: 'Control',
  meta: 'Windows',
  ctrl: 'Control',
  control: 'Control',
  alt: 'Alt',
  option: 'Alt',
  enter: 'Enter',
  return: 'Enter',
};

const COMMON_NAMES: Record<string, string> = {
  shift: 'Shift',
  backspace: 'Backspace',
  delete: 'Delete',
  tab: 'Tab',
  esc: 'Escape',
  escape: 'Escape',
  space: 'Space',
  up: 'Up Arrow',
  arrowup: 'Up Arrow',
  down: 'Down Arrow',
  arrowdown: 'Down Arrow',
  left: 'Left Arrow',
  arrowleft: 'Left Arrow',
  right: 'Right Arrow',
  arrowright: 'Right Arrow',
  plus: 'Plus',
  pageup: 'Page Up',
  pagedown: 'Page Down',
  capslock: 'Caps Lock',
  '+': 'Plus',
  '-': 'Minus',
  '=': 'Equals',
  '.': 'Period',
  ',': 'Comma',
  '/': 'Slash',
  '\\': 'Backslash',
  '?': 'Question Mark',
  ';': 'Semicolon',
  "'": 'Quote',
  '[': 'Left Bracket',
  ']': 'Right Bracket',
  '`': 'Backtick',
};

const FUNCTION_KEY = /^f\d{1,2}$/;

function splitCombo(combo: string): string[] {
  const parts = combo.split('+');
  const keys: string[] = [];
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index].trim();
    if (part) {
      keys.push(part);
    } else if (index > 0 && index === parts.length - 1) {
      keys.push('+');
    }
  }
  return keys;
}

function formatKey(key: string, platform: ShortcutPlatform): string {
  const normalized = key.toLowerCase();
  const platformKeys = platform === 'mac' ? MAC_KEYS : OTHER_KEYS;
  const known = platformKeys[normalized] ?? COMMON_KEYS[normalized];
  if (known) {
    return known;
  }
  if (FUNCTION_KEY.test(normalized)) {
    return key.toUpperCase();
  }
  return key.length === 1 ? key.toUpperCase() : key.charAt(0).toUpperCase() + key.slice(1);
}

/** Display keys of a shortcut: a string is split on `+` (`mod+K`), an array lists keys of one combination */
export function formatShortcut(
  keys: string | readonly string[],
  platform: ShortcutPlatform
): string[] {
  return listKeys(keys).map((key) => formatKey(key, platform));
}

function nameKey(key: string, platform: ShortcutPlatform): string {
  const normalized = key.toLowerCase();
  const platformNames = platform === 'mac' ? MAC_NAMES : OTHER_NAMES;
  return platformNames[normalized] ?? COMMON_NAMES[normalized] ?? formatKey(key, platform);
}

function listKeys(keys: string | readonly string[]): string[] {
  return typeof keys === 'string'
    ? splitCombo(keys)
    : keys.map((key) => key.trim()).filter(Boolean);
}

/** Shortcut in words for assistive technology: `mod+shift+P` is `Command Shift P` on macOS and `Control Shift P` elsewhere */
export function describeShortcut(
  keys: string | readonly string[],
  platform: ShortcutPlatform
): string {
  return listKeys(keys)
    .map((key) => nameKey(key, platform))
    .join(' ');
}

export function detectShortcutPlatform(): ShortcutPlatform {
  if (typeof navigator === 'undefined') {
    return 'other';
  }
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(platform) ? 'mac' : 'other';
}
