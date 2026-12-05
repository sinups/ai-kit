import { describeShortcut, detectShortcutPlatform, formatShortcut } from './format-shortcut';

describe('primitives/format-shortcut', () => {
  it('resolves mod per platform', () => {
    expect(formatShortcut('mod+K', 'mac')).toEqual(['⌘', 'K']);
    expect(formatShortcut('mod+K', 'other')).toEqual(['Ctrl', 'K']);
  });

  it('formats modifiers, named keys and letters', () => {
    expect(formatShortcut('shift+alt+enter', 'mac')).toEqual(['⇧', '⌥', '↵']);
    expect(formatShortcut('shift+alt+enter', 'other')).toEqual(['Shift', 'Alt', 'Enter']);
    expect(formatShortcut('esc', 'mac')).toEqual(['Esc']);
    expect(formatShortcut('ctrl+arrowUp', 'other')).toEqual(['Ctrl', '↑']);
    expect(formatShortcut('F5', 'other')).toEqual(['F5']);
    expect(formatShortcut('pageDown', 'other')).toEqual(['PageDown']);
  });

  it('keeps a plus key and accepts arrays', () => {
    expect(formatShortcut('mod++', 'other')).toEqual(['Ctrl', '+']);
    expect(formatShortcut(['mod', 'shift', 'p'], 'mac')).toEqual(['⌘', '⇧', 'P']);
    expect(formatShortcut(['', 'k'], 'mac')).toEqual(['K']);
  });

  it('trims the keys of an array so they resolve like a string', () => {
    expect(formatShortcut(['shift ', ' enter'], 'mac')).toEqual(['⇧', '↵']);
    expect(formatShortcut([' ', 'k'], 'other')).toEqual(['K']);
    expect(describeShortcut([' mod', 'k '], 'other')).toBe('Control K');
  });

  it('names navigation and function keys in any letter case', () => {
    expect(formatShortcut('pageup', 'other')).toEqual(['PageUp']);
    expect(formatShortcut('pagedown', 'mac')).toEqual(['PageDown']);
    expect(formatShortcut('home', 'other')).toEqual(['Home']);
    expect(formatShortcut('end', 'other')).toEqual(['End']);
    expect(formatShortcut('f5', 'other')).toEqual(['F5']);
    expect(formatShortcut('mod+f12', 'mac')).toEqual(['⌘', 'F12']);
  });

  it('describes a shortcut in words per platform', () => {
    expect(describeShortcut('mod+shift+P', 'mac')).toBe('Command Shift P');
    expect(describeShortcut('mod+shift+P', 'other')).toBe('Control Shift P');
    expect(describeShortcut(['alt', 'up'], 'mac')).toBe('Option Up Arrow');
    expect(describeShortcut(['alt', 'up'], 'other')).toBe('Alt Up Arrow');
    expect(describeShortcut('mod++', 'other')).toBe('Control Plus');
    expect(describeShortcut('mod+enter', 'mac')).toBe('Command Return');
    expect(describeShortcut('esc', 'other')).toBe('Escape');
    expect(describeShortcut('mod+.', 'mac')).toBe('Command Period');
    expect(describeShortcut('', 'mac')).toBe('');
  });

  it('detects the platform from navigator', () => {
    const platform = jest.spyOn(window.navigator, 'platform', 'get');
    platform.mockReturnValue('MacIntel');
    expect(detectShortcutPlatform()).toBe('mac');
    platform.mockReturnValue('Win32');
    expect(detectShortcutPlatform()).toBe('other');
    platform.mockRestore();
  });
});
