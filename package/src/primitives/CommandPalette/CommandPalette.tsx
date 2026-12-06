import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  CloseButton,
  Divider,
  Kbd,
  Mark,
  Modal,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  VisuallyHidden,
  type ModalProps,
} from '@mantine/core';
import { useHotkeys, useMediaQuery } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { findEdgeEnabledIndex, findNextEnabledIndex } from '../EntityList/entity-list';
import { ShortcutHint } from '../ShortcutHint/ShortcutHint';
import {
  buildPaletteSections,
  scrollOptionIntoViewport,
  type PaletteCommand,
} from './command-palette';
import { splitByIndices } from './fuzzy';
import classes from './CommandPalette.module.css';
import { OVERLAY_INNER_CLASS } from '../../styles/overlay';

export interface CommandPaletteLabels {
  /** Header of the recent commands section */
  recent: string;
  /** Accessible label of the search input */
  search: string;
  /** Accessible label of the results list */
  results: string;
  /** Text shown when nothing matches, `No commands found` by default */
  empty: string;
  /** Accessible name of the dialog, `Command palette` by default */
  title: string;
  /** Accessible label of the close button shown in full screen, `Close` by default */
  close: string;
}

export type CommandPaletteModalProps = Omit<
  ModalProps,
  'opened' | 'onClose' | 'children' | 'title' | 'classNames' | 'withCloseButton' | 'padding'
>;

export interface CommandPaletteProps {
  /** Whether the palette is open */
  opened: boolean;
  /** Called when the palette should close: Escape, outside click, the close button in full screen or after running a command */
  onClose: () => void;
  /** Commands to search and run */
  commands: PaletteCommand[];
  /** Called with the command that runs, after its own `onSelect` */
  onSelect?: (command: PaletteCommand) => void;
  /** Search input placeholder, `Search commands...` by default */
  placeholder?: string;
  /** Ids of recently used commands, listed first while the query is empty */
  recentIds?: string[];
  /** Hotkey that toggles the palette, for example `mod+K`; registered whenever set: it calls `onOpen` while closed and `onClose` while open, so without `onOpen` it can only close the palette */
  hotkey?: string;
  /** Called when the hotkey is pressed while the palette is closed; set `opened` to `true` here */
  onOpen?: () => void;
  /** Maximum height of the results list, `400` by default */
  maxHeight?: number | string;
  /** Overrides of the default English labels */
  labels?: Partial<CommandPaletteLabels>;
  /** Props passed to the Mantine `Modal`, for example `fullScreen`, `withinPortal` or `transitionProps`; `fullScreen` is on below 36em by default */
  modalProps?: CommandPaletteModalProps;
  /** Line under the results, separated by a rule, for example key hints such as `↑↓ to move · ↵ to run` */
  footer?: React.ReactNode;
}

export const DEFAULT_COMMAND_PALETTE_LABELS: CommandPaletteLabels = {
  recent: 'Recent',
  search: 'Search commands',
  results: 'Commands',
  empty: 'No commands found',
  title: 'Command palette',
  close: 'Close',
};

function HighlightedLabel({ text, indices }: { text: string; indices: number[] }) {
  return (
    <>
      {splitByIndices(text, indices).map((part, index) =>
        part.highlighted ? (
          <Mark key={index} className={classes.mark}>
            {part.text}
          </Mark>
        ) : (
          <React.Fragment key={index}>{part.text}</React.Fragment>
        )
      )}
    </>
  );
}

export const CommandPalette = memo(function CommandPalette({
  opened,
  onClose,
  commands,
  onSelect,
  placeholder = 'Search commands...',
  recentIds,
  hotkey,
  onOpen,
  maxHeight = 400,
  labels,
  modalProps,
  footer,
}: CommandPaletteProps) {
  const text = { ...DEFAULT_COMMAND_PALETTE_LABELS, ...labels };
  const baseId = useId();
  const listId = `${baseId}-list`;
  const narrow = useMediaQuery('(max-width: 36em)') ?? false;
  const fullScreen = modalProps?.fullScreen ?? narrow;
  const [query, setQuery] = useState('');
  const [wasOpened, setWasOpened] = useState(opened);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [lastResultsKey, setLastResultsKey] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  if (opened !== wasOpened) {
    setWasOpened(opened);
    if (opened) {
      setQuery('');
      setLastResultsKey(null);
    }
  }

  const toggleRef = useRef({ opened, onOpen, onClose });
  toggleRef.current = { opened, onOpen, onClose };
  useHotkeys(
    hotkey
      ? [
          [
            hotkey,
            () => {
              const current = toggleRef.current;
              if (current.opened) {
                current.onClose();
              } else {
                current.onOpen?.();
              }
            },
            { preventDefault: true },
          ],
        ]
      : [],
    []
  );

  const sections = useMemo(
    () => buildPaletteSections(commands, query, recentIds, text.recent),
    [commands, query, recentIds, text.recent]
  );
  const entries = useMemo(() => sections.flatMap((section) => section.entries), [sections]);
  const disabled = useMemo(() => entries.map((entry) => !!entry.command.disabled), [entries]);
  const resultsKey = entries
    .map((entry, index) => `${entry.key}${disabled[index] ? '!' : ''}`)
    .join('\n');
  const empty = entries.length === 0;

  if (resultsKey !== lastResultsKey) {
    setLastResultsKey(resultsKey);
    setActiveIndex(findEdgeEnabledIndex(disabled, 'first'));
  }

  const optionId = (index: number) => `${baseId}-option-${index}`;

  useEffect(() => {
    if (activeIndex === -1) {
      return;
    }
    const viewport = viewportRef.current;
    const option = viewport?.querySelector<HTMLElement>(`[id="${optionId(activeIndex)}"]`);
    if (viewport && option) {
      scrollOptionIntoViewport(viewport, option);
    }
  }, [activeIndex]);

  const run = (command: PaletteCommand) => {
    if (command.disabled) {
      return;
    }
    command.onSelect?.();
    onSelect?.(command);
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) =>
          index === -1
            ? findEdgeEnabledIndex(disabled, 'first')
            : findNextEnabledIndex(disabled, index, 1)
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) =>
          index === -1
            ? findEdgeEnabledIndex(disabled, 'last')
            : findNextEnabledIndex(disabled, index, -1)
        );
        break;
      case 'Enter':
        if (!event.nativeEvent.isComposing) {
          event.preventDefault();
          if (activeIndex !== -1 && entries[activeIndex]) {
            run(entries[activeIndex].command);
          }
        }
        break;
    }
  };

  let flatIndex = 0;

  return (
    <Modal
      size="lg"
      {...modalProps}
      opened={opened}
      onClose={onClose}
      title={text.title}
      withCloseButton={false}
      fullScreen={fullScreen}
      padding={0}
      classNames={{
        inner: OVERLAY_INNER_CLASS,
        header: classes.header,
        body: classes.body,
        content: classes.content,
      }}
    >
      <TextInput
        data-autofocus
        size="sm"
        variant="unstyled"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        leftSection={<IconSearch size={16} />}
        rightSection={
          fullScreen ? (
            <CloseButton
              className={classes.close}
              aria-label={text.close}
              onClick={onClose}
              onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
            />
          ) : empty ? null : (
            <Kbd className={classes.enter} aria-hidden>
              ↵
            </Kbd>
          )
        }
        rightSectionPointerEvents={fullScreen ? 'all' : 'none'}
        mod={{ 'full-screen': fullScreen }}
        role="combobox"
        tabIndex={0}
        aria-label={text.search}
        aria-expanded={!empty}
        aria-controls={empty ? undefined : listId}
        aria-autocomplete="list"
        aria-activedescendant={activeIndex === -1 ? undefined : optionId(activeIndex)}
        classNames={{
          root: classes.search,
          wrapper: classes.searchWrapper,
          input: classes.searchInput,
          section: classes.searchSection,
        }}
      />
      <Divider className={classes.rule} />
      <ScrollArea.Autosize
        mah={fullScreen ? undefined : maxHeight}
        viewportRef={viewportRef}
        className={classes.scroll}
        classNames={{ content: classes.scrollContent }}
        scrollbars="y"
        type="auto"
      >
        {empty ? (
          <Text size="sm" c="dimmed" ta="center" py="xl" px="md" aria-hidden>
            {text.empty}
          </Text>
        ) : (
          <Stack id={listId} role="listbox" aria-label={text.results} className={classes.list}>
            {sections.map((section, sectionIndex) => {
              const labelId = `${baseId}-section-${sectionIndex}`;
              return (
                <Stack
                  key={section.key}
                  role="group"
                  aria-labelledby={section.label ? labelId : undefined}
                  className={classes.group}
                >
                  {section.label && (
                    <Text id={labelId} className={classes.groupLabel}>
                      {section.label}
                    </Text>
                  )}
                  {section.entries.map((entry) => {
                    const index = flatIndex++;
                    const { command } = entry;
                    const active = index === activeIndex;
                    return (
                      <NavLink
                        key={entry.key}
                        component="div"
                        id={optionId(index)}
                        role="option"
                        aria-selected={active}
                        aria-disabled={command.disabled || undefined}
                        active={active}
                        disabled={command.disabled}
                        variant="light"
                        classNames={{
                          root: classes.option,
                          body: classes.optionBody,
                          label: classes.optionLabel,
                          description: classes.optionDescription,
                          section: classes.optionSection,
                        }}
                        leftSection={command.icon}
                        rightSection={
                          command.shortcut ? (
                            <Box component="span" aria-hidden className={classes.shortcut}>
                              <ShortcutHint keys={command.shortcut} />
                            </Box>
                          ) : undefined
                        }
                        disableRightSectionRotation
                        label={
                          <HighlightedLabel text={command.label} indices={entry.labelIndices} />
                        }
                        description={
                          command.description ? (
                            <Text component="span" className={classes.description} truncate="end">
                              {command.description}
                            </Text>
                          ) : undefined
                        }
                        onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
                        onMouseMove={() => {
                          if (!active && !command.disabled) {
                            setActiveIndex(index);
                          }
                        }}
                        onClick={() => run(command)}
                      />
                    );
                  })}
                </Stack>
              );
            })}
          </Stack>
        )}
      </ScrollArea.Autosize>
      {footer && (
        <>
          <Divider className={classes.rule} />
          <Box className={classes.footer}>{footer}</Box>
        </>
      )}
      <VisuallyHidden role="status" aria-live="polite">
        {opened && empty ? text.empty : ''}
      </VisuallyHidden>
    </Modal>
  );
});

CommandPalette.displayName = 'CommandPalette';
