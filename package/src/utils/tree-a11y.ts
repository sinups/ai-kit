export interface TreeRow {
  /** Depth of the row, `1` for the top level */
  level: number;
  /** `true` or `false` for a row with children, `undefined` for a leaf */
  expanded?: boolean;
  /** A disabled row is skipped by the arrow keys */
  disabled?: boolean;
}

export interface TreeItemA11yProps {
  role: 'treeitem';
  'aria-level': number;
  'aria-posinset': number;
  'aria-setsize': number;
  'aria-expanded'?: boolean;
  'aria-selected'?: boolean;
  'aria-disabled'?: true;
  tabIndex: 0 | -1;
}

export type TreeKeyAction =
  | { type: 'focus'; index: number }
  | { type: 'expand'; index: number }
  | { type: 'collapse'; index: number }
  | { type: 'activate'; index: number };

function parentIndex(rows: TreeRow[], index: number): number {
  for (let i = index - 1; i >= 0; i -= 1) {
    if (rows[i].level < rows[index].level) {
      return i;
    }
  }
  return -1;
}

function siblings(rows: TreeRow[], index: number): number[] {
  const { level } = rows[index];
  const result: number[] = [];
  let start = index;
  while (start > 0 && rows[start - 1].level >= level) {
    start -= 1;
  }
  for (let i = start; i < rows.length && rows[i].level >= level; i += 1) {
    if (rows[i].level === level) {
      result.push(i);
    }
  }
  return result;
}

function step(rows: TreeRow[], from: number, direction: 1 | -1): number {
  for (let i = from + direction; i >= 0 && i < rows.length; i += direction) {
    if (!rows[i].disabled) {
      return i;
    }
  }
  return -1;
}

/** ARIA attributes of one row of a tree; `rows` are the visible rows in reading order */
export function getTreeItemProps(
  rows: TreeRow[],
  index: number,
  state: { current?: number; selected?: boolean } = {}
): TreeItemA11yProps {
  const row = rows[index];
  const set = siblings(rows, index);
  const props: TreeItemA11yProps = {
    role: 'treeitem',
    'aria-level': row.level,
    'aria-posinset': set.indexOf(index) + 1,
    'aria-setsize': set.length,
    tabIndex: (state.current ?? 0) === index ? 0 : -1,
  };
  if (row.expanded !== undefined) {
    props['aria-expanded'] = row.expanded;
  }
  if (state.selected !== undefined) {
    props['aria-selected'] = state.selected;
  }
  if (row.disabled) {
    props['aria-disabled'] = true;
  }
  return props;
}

/** What a key does in a tree by the WAI-ARIA pattern; `null` when the key is not handled */
export function getTreeKeyAction(
  key: string,
  rows: TreeRow[],
  current: number
): TreeKeyAction | null {
  const row = rows[current];
  if (!row) {
    return null;
  }
  const focus = (index: number): TreeKeyAction | null =>
    index >= 0 && index !== current ? { type: 'focus', index } : null;

  switch (key) {
    case 'ArrowDown':
      return focus(step(rows, current, 1));
    case 'ArrowUp':
      return focus(step(rows, current, -1));
    case 'Home':
      return focus(step(rows, -1, 1));
    case 'End':
      return focus(step(rows, rows.length, -1));
    case 'ArrowRight': {
      if (row.expanded === false) {
        return row.disabled ? null : { type: 'expand', index: current };
      }
      if (!row.expanded) {
        return null;
      }
      for (let i = current + 1; i < rows.length && rows[i].level > row.level; i += 1) {
        if (!rows[i].disabled) {
          return focus(i);
        }
      }
      return null;
    }
    case 'ArrowLeft':
      if (row.expanded && !row.disabled) {
        return { type: 'collapse', index: current };
      }
      return focus(parentIndex(rows, current));
    case 'Enter':
    case ' ':
      return row.disabled ? null : { type: 'activate', index: current };
    default:
      return null;
  }
}
