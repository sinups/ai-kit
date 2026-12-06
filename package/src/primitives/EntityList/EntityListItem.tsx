import React, { createContext, memo, useContext } from 'react';
import {
  ActionIcon,
  Group,
  Menu,
  NavLink,
  Text,
  ThemeIcon,
  type MantineColor,
} from '@mantine/core';
import { IconDots } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import classes from './EntityList.module.css';

export interface EntityListItemAction {
  /** Menu item label */
  label: string;
  /** Stable name of the action, published as `data-action` for tests and analytics */
  id?: string;
  /** Icon rendered before the label */
  icon?: React.ReactNode;
  /** Called when the menu item is clicked */
  onClick: () => void;
  /** Menu item color, for example `red` for destructive actions */
  color?: MantineColor;
  /** Disables the menu item */
  disabled?: boolean;
}

export interface EntityListItemLabels {
  /** Accessible label of the actions menu button, `Actions` by default */
  actions: string;
}

export const DEFAULT_ENTITY_LIST_ITEM_LABELS: EntityListItemLabels = {
  actions: 'Actions',
};

/** Handles a host adds to a row: `data-*` and `aria-*` attributes, an id, a class name of its own */
export type EntityRowProps = {
  [key: `data-${string}`]: string | number | boolean | undefined;
} & {
  [key: `aria-${string}`]: string | number | boolean | undefined;
} & {
  id?: string;
  className?: string;
  style?: React.CSSProperties;
};

export interface EntityListItemProps {
  /** Main line of the row */
  title: React.ReactNode;
  /** Secondary text, clamped to `descriptionLines` lines; one line is cut by width with an ellipsis */
  description?: React.ReactNode;
  /** Icon or avatar rendered on the left */
  icon?: React.ReactNode;
  /** Puts `icon` on a tile: `true` – a 26px grey tile in Default and the 24px look tile in Modern; `'look'` – the kit tile of the look (`--ae-tile-*`), a bare glyph in Default and the same 24px tile in Modern, as settings lists draw it; `false` by default */
  iconTile?: boolean | 'look';
  /** Status slot rendered next to the title, for example a status badge */
  status?: React.ReactNode;
  /** Content aligned to the right before the actions menu: time, counters */
  meta?: React.ReactNode;
  /** Badges rendered after the title */
  badges?: React.ReactNode;
  /** Per-item actions shown in a menu, opening the menu does not select the row */
  actions?: EntityListItemAction[];
  /** Renders the row in the active state */
  selected?: boolean;
  /** Dims the row and blocks clicks */
  disabled?: boolean;
  /** Maximum number of description lines, `2` by default */
  descriptionLines?: number;
  /** Maximum number of title lines before the ellipsis, `1` by default; `2` suits long names */
  titleLines?: number;
  /** Called when a standalone row is clicked and makes it focusable; ignored inside `EntityList`, which selects through `onSelect` */
  onClick?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<EntityListItemLabels>;
  /** Attributes added to the row element, for example `data-cy` of the host */
  rowProps?: EntityRowProps;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const EntityListOptionContext = createContext(false);

export const EntityListCurrentRowContext = createContext(true);

const SOFT_ACTIVE_VARS = {
  root: {
    '--nl-bg': 'var(--ae-row-selected-bg, color-mix(in srgb, var(--ae-fg) 6%, transparent))',
    '--nl-hover': 'var(--ae-row-selected-bg, color-mix(in srgb, var(--ae-fg) 6%, transparent))',
    '--nl-color': 'var(--ae-fg)',
  },
  children: {},
};

function softActiveVars() {
  return SOFT_ACTIVE_VARS;
}

function stopPropagation(event: React.SyntheticEvent) {
  event.stopPropagation();
}

export const EntityListItem = memo(function EntityListItem({
  title,
  description,
  icon,
  iconTile = false,
  status,
  meta,
  badges,
  actions,
  labels: labelsProp,
  rowProps,
  selected = false,
  disabled = false,
  descriptionLines = 2,
  titleLines = 1,
  onClick,
  className,
  style,
}: EntityListItemProps) {
  const labels = { ...DEFAULT_ENTITY_LIST_ITEM_LABELS, ...labelsProp };
  const insideList = useContext(EntityListOptionContext);
  const currentRow = useContext(EntityListCurrentRowContext);
  const hasActions = !!actions && actions.length > 0;
  const interactive = !!onClick && !disabled && !insideList;

  const rightSection =
    meta || hasActions ? (
      <Group gap="xs" wrap="nowrap">
        {meta && (
          <Text component="div" size="xs" c="dimmed" className={classes.meta}>
            {meta}
          </Text>
        )}
        {hasActions && (
          <Menu position="bottom-end" withinPortal>
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                data-part="actions"
                aria-label={labels.actions}
                disabled={disabled}
                tabIndex={insideList && !currentRow ? -1 : undefined}
                onClick={stopPropagation}
              >
                <IconDots size={16} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown onClick={stopPropagation} onKeyDown={stopPropagation}>
              {actions.map((action) => (
                <Menu.Item
                  key={action.id ?? action.label}
                  data-part="action"
                  data-action={action.id}
                  leftSection={action.icon}
                  color={action.color}
                  disabled={action.disabled}
                  onClick={action.onClick}
                >
                  {action.label}
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      </Group>
    ) : undefined;

  return (
    <NavLink
      {...rowProps}
      component="div"
      data-part="row"
      active={selected}
      vars={softActiveVars}
      disabled={disabled}
      leftSection={
        iconTile && icon ? (
          <ThemeIcon
            variant="tile"
            data-part="icon-tile"
            data-tile={iconTile === 'look' ? 'look' : undefined}
            className={classes.iconTile}
          >
            {icon}
          </ThemeIcon>
        ) : (
          icon
        )
      }
      rightSection={rightSection}
      disableRightSectionRotation
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={
        interactive
          ? (event: React.KeyboardEvent<HTMLElement>) => {
              if (
                event.target === event.currentTarget &&
                (event.key === 'Enter' || event.key === ' ')
              ) {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cx(classes.item, className, rowProps?.className)}
      style={style ?? rowProps?.style}
      classNames={{
        body: classes.itemBody,
        label: classes.itemLabel,
        section: classes.itemSection,
      }}
      label={
        <Group gap={6} wrap="nowrap" className={classes.labelRow}>
          <Text
            component="span"
            size="sm"
            truncate={titleLines > 1 ? undefined : 'end'}
            lineClamp={titleLines > 1 ? titleLines : undefined}
            data-lines={titleLines > 1 ? titleLines : undefined}
            className={classes.title}
          >
            {title}
          </Text>
          {(status || badges) && (
            <Group gap={6} wrap="nowrap" className={classes.badges}>
              {status}
              {badges}
            </Group>
          )}
        </Group>
      }
      description={
        description ? (
          <Text
            component="span"
            size="xs"
            c="dimmed"
            truncate={descriptionLines === 1 ? 'end' : undefined}
            lineClamp={descriptionLines === 1 ? undefined : descriptionLines}
            className={classes.description}
          >
            {description}
          </Text>
        ) : undefined
      }
    />
  );
});

EntityListItem.displayName = 'EntityListItem';
