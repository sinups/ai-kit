import { getTreeItemProps, getTreeKeyAction, type TreeRow } from './tree-a11y';

const ROWS: TreeRow[] = [
  { level: 1, expanded: true },
  { level: 2 },
  { level: 2, expanded: false },
  { level: 2, disabled: true },
  { level: 1, expanded: false },
  { level: 1 },
];

describe('utils/tree-a11y', () => {
  it('describes the level, the position and the open state of a row', () => {
    expect(getTreeItemProps(ROWS, 0)).toEqual({
      role: 'treeitem',
      'aria-level': 1,
      'aria-posinset': 1,
      'aria-setsize': 3,
      'aria-expanded': true,
      tabIndex: 0,
    });
    expect(getTreeItemProps(ROWS, 2, { current: 0, selected: true })).toEqual({
      role: 'treeitem',
      'aria-level': 2,
      'aria-posinset': 2,
      'aria-setsize': 3,
      'aria-expanded': false,
      'aria-selected': true,
      tabIndex: -1,
    });
    expect(getTreeItemProps(ROWS, 1)).not.toHaveProperty('aria-expanded');
    expect(getTreeItemProps(ROWS, 3)['aria-disabled']).toBe(true);
    expect(getTreeItemProps(ROWS, 5, { current: 5 })).toMatchObject({
      'aria-posinset': 3,
      tabIndex: 0,
    });
  });

  it('counts the siblings of a nested row inside its own parent only', () => {
    const rows: TreeRow[] = [
      { level: 1, expanded: true },
      { level: 2 },
      { level: 1, expanded: true },
      { level: 2 },
      { level: 2 },
    ];
    expect(getTreeItemProps(rows, 1)).toMatchObject({ 'aria-posinset': 1, 'aria-setsize': 1 });
    expect(getTreeItemProps(rows, 4)).toMatchObject({ 'aria-posinset': 2, 'aria-setsize': 2 });
  });

  it('moves with the arrows and skips a disabled row', () => {
    expect(getTreeKeyAction('ArrowDown', ROWS, 0)).toEqual({ type: 'focus', index: 1 });
    expect(getTreeKeyAction('ArrowDown', ROWS, 2)).toEqual({ type: 'focus', index: 4 });
    expect(getTreeKeyAction('ArrowUp', ROWS, 4)).toEqual({ type: 'focus', index: 2 });
    expect(getTreeKeyAction('ArrowUp', ROWS, 0)).toBeNull();
    expect(getTreeKeyAction('ArrowDown', ROWS, 5)).toBeNull();
  });

  it('jumps to the first and the last row with Home and End', () => {
    expect(getTreeKeyAction('Home', ROWS, 4)).toEqual({ type: 'focus', index: 0 });
    expect(getTreeKeyAction('End', ROWS, 0)).toEqual({ type: 'focus', index: 5 });
    expect(getTreeKeyAction('Home', ROWS, 0)).toBeNull();
    expect(getTreeKeyAction('End', [{ level: 1 }, { level: 1, disabled: true }], 0)).toBeNull();
  });

  it('opens a closed row, then enters it, and does nothing on a leaf', () => {
    expect(getTreeKeyAction('ArrowRight', ROWS, 2)).toEqual({ type: 'expand', index: 2 });
    expect(getTreeKeyAction('ArrowRight', ROWS, 0)).toEqual({ type: 'focus', index: 1 });
    expect(getTreeKeyAction('ArrowRight', ROWS, 1)).toBeNull();
    const rows: TreeRow[] = [
      { level: 1, expanded: true },
      { level: 2, disabled: true },
      { level: 1 },
    ];
    expect(getTreeKeyAction('ArrowRight', rows, 0)).toBeNull();
  });

  it('closes an open row, and goes to the parent from a closed row or a leaf', () => {
    expect(getTreeKeyAction('ArrowLeft', ROWS, 0)).toEqual({ type: 'collapse', index: 0 });
    expect(getTreeKeyAction('ArrowLeft', ROWS, 1)).toEqual({ type: 'focus', index: 0 });
    expect(getTreeKeyAction('ArrowLeft', ROWS, 2)).toEqual({ type: 'focus', index: 0 });
    expect(getTreeKeyAction('ArrowLeft', ROWS, 5)).toBeNull();
  });

  it('activates a row with Enter and Space and ignores other keys', () => {
    expect(getTreeKeyAction('Enter', ROWS, 1)).toEqual({ type: 'activate', index: 1 });
    expect(getTreeKeyAction(' ', ROWS, 1)).toEqual({ type: 'activate', index: 1 });
    expect(getTreeKeyAction('Enter', ROWS, 3)).toBeNull();
    expect(getTreeKeyAction('a', ROWS, 1)).toBeNull();
    expect(getTreeKeyAction('ArrowDown', ROWS, 9)).toBeNull();
  });
});
