import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  Menu,
  Paper,
  rem,
  Skeleton,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import {
  IconArrowBackUp,
  IconArrowsSort,
  IconCheck,
  IconChevronDown,
  IconSparkles,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Unfold } from '../primitives/Unfold/Unfold';
import { cx } from '../utils/cx';
import {
  clampSignal,
  DEFAULT_RECOMMENDATION_CARD_LABELS,
  findOption,
  getAcceptLabel,
  getRecommended,
  SIGNAL_LEVELS,
  type RecommendationCardLabels,
  type RecommendationOption,
  type RecommendationSignal,
} from './recommendation-card';
import classes from './RecommendationCard.module.css';

export interface RecommendationCardProps {
  /** Options to choose from; the first is the recommendation unless `recommendedId` names another, the rest are alternatives */
  options: RecommendationOption[];
  /** Id of the recommended option, the first option by default */
  recommendedId?: string;
  /** Id of the picked option when controlled; pair it with `onChange` */
  value?: string;
  /** Id of the picked option when uncontrolled, the recommended option by default */
  defaultValue?: string;
  /** Called when another option is picked from the alternatives */
  onChange?: (id: string, option: RecommendationOption) => void;
  /** Id of the accepted option when controlled, `null` while nothing is accepted; set it from `onAccept` and `onUndo` */
  acceptedId?: string | null;
  /** Id of the accepted option when uncontrolled, `null` by default */
  defaultAcceptedId?: string | null;
  /** Called when the picked option is accepted */
  onAccept?: (option: RecommendationOption) => void;
  /** Called when an accept is undone */
  onUndo?: (option: RecommendationOption) => void;
  /** Shows Undo next to the accepted status, `true` by default */
  withUndo?: boolean;
  /** Shows a loader on the accept button while the accept is saved */
  accepting?: boolean;
  /** Whether the reason is shown when controlled; pair it with `onOpenChange` */
  open?: boolean;
  /** Whether the reason is shown when uncontrolled, `true` by default */
  defaultOpen?: boolean;
  /** Called when the header folds or unfolds the reason */
  onOpenChange?: (open: boolean) => void;
  /** Title of the card, `labels.title` by default */
  title?: string;
  /** Icon before the title, a sparkle by default */
  icon?: React.ReactNode;
  /** Shows placeholders while the recommendation loads */
  loading?: boolean;
  /** Message shown instead of the reason when the recommendation could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Disables the alternatives, accept and undo */
  disabled?: boolean;
  /** Draws the card surface, `true` by default; turn it off inside a host card */
  withCard?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<RecommendationCardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const MENU_INSET = 8;

function getMenuShift(root: HTMLElement | null, target: HTMLElement | null): number {
  if (!root || !target) {
    return 0;
  }
  const card = root.getBoundingClientRect();
  const button = target.getBoundingClientRect();
  if (getComputedStyle(root).direction === 'rtl') {
    return button.right - card.right + MENU_INSET;
  }
  return card.left + MENU_INSET - button.left;
}

function SignalBars({ level }: { level: RecommendationSignal }) {
  return (
    <span className={classes.bars} data-level={level} aria-hidden>
      {SIGNAL_LEVELS.map((bar) => (
        <span
          key={bar}
          className={classes.bar}
          data-bar={bar}
          data-on={bar <= level || undefined}
        />
      ))}
    </span>
  );
}

/** Suggestion card with how sure the app is, alternatives to switch to and accept with undo */
export function RecommendationCard({
  options,
  recommendedId,
  value,
  defaultValue,
  onChange,
  acceptedId,
  defaultAcceptedId = null,
  onAccept,
  onUndo,
  withUndo = true,
  accepting = false,
  open,
  defaultOpen = true,
  onOpenChange,
  title,
  icon,
  loading = false,
  error,
  onRetry,
  disabled = false,
  withCard = true,
  labels: labelsProp,
  className,
  style,
}: RecommendationCardProps) {
  const labels = { ...DEFAULT_RECOMMENDATION_CARD_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const bodyId = `${baseId}-body`;
  const recommended = getRecommended(options, recommendedId);

  const [pickedId, setPickedId] = useUncontrolled<string | undefined>({
    value,
    defaultValue,
    finalValue: undefined,
  });
  const [acceptedValue, setAccepted] = useUncontrolled<string | null>({
    value: acceptedId,
    defaultValue: defaultAcceptedId,
    finalValue: null,
  });
  const [opened, setOpened] = useUncontrolled<boolean>({
    value: open,
    defaultValue: defaultOpen,
    finalValue: true,
    onChange: onOpenChange,
  });

  const accepted = findOption(options, acceptedValue);
  const picked = findOption(options, pickedId) ?? recommended;
  const shown = accepted ?? picked;
  const isAlternative = !!shown && !!recommended && shown.id !== recommended.id;
  const signal = clampSignal(shown?.signal);

  const [swapped, setSwapped] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const focusAfter = useRef<string | null | undefined>(undefined);
  const previousAccepted = useRef(accepted);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const alternativesRef = useRef<HTMLButtonElement>(null);
  const [menuOpened, setMenuOpened] = useState(false);
  const [menuShift, setMenuShift] = useState(0);
  const undoRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const previous = previousAccepted.current;
    previousAccepted.current = accepted;
    if (previous?.id === accepted?.id) {
      return;
    }
    if (accepted) {
      setAnnouncement(labels.accepted(accepted.label));
    } else if (previous) {
      setAnnouncement(labels.undone(previous.label));
    }
    const target = focusAfter.current;
    focusAfter.current = undefined;
    if (target === undefined || target !== (accepted?.id ?? null)) {
      return;
    }
    if (accepted) {
      (undoRef.current ?? doneRef.current)?.focus();
    } else {
      acceptRef.current?.focus();
    }
  }, [accepted, labels]);

  const savingFocus = useRef(accepting);
  useLayoutEffect(() => {
    const active = typeof document === 'undefined' ? null : document.activeElement;
    if (accepting && !savingFocus.current && active === acceptRef.current) {
      rootRef.current?.focus({ preventScroll: true });
    }
    if (savingFocus.current && !accepting && !accepted && active === rootRef.current) {
      acceptRef.current?.focus({ preventScroll: true });
    }
    savingFocus.current = accepting;
  }, [accepting, accepted]);

  const wasAccepting = useRef(accepting);
  useEffect(() => {
    if (wasAccepting.current && !accepting) {
      focusAfter.current = undefined;
    }
    wasAccepting.current = accepting;
  }, [accepting]);

  useEffect(() => {
    if (accepted) {
      setMenuOpened(false);
    }
  }, [accepted]);

  const toggleMenu = (next: boolean) => {
    if (next) {
      setMenuShift(getMenuShift(rootRef.current, alternativesRef.current));
    }
    setMenuOpened(next);
  };

  const pick = (id: string) => {
    const option = findOption(options, id);
    if (!option || option.id === picked?.id) {
      return;
    }
    setSwapped(true);
    setPickedId(id);
    onChange?.(id, option);
  };

  const accept = () => {
    if (!picked) {
      return;
    }
    focusAfter.current = picked.id;
    setAccepted(picked.id);
    onAccept?.(picked);
  };

  const undo = () => {
    if (!accepted) {
      return;
    }
    focusAfter.current = null;
    setAccepted(null);
    onUndo?.(accepted);
  };

  const ready = !loading && !error && options.length > 0 && !!shown;

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.reason} role="status">
          <VisuallyHidden>{labels.loading}</VisuallyHidden>
          <Skeleton className={classes.skeletonLine} aria-hidden />
          <Skeleton className={classes.skeletonLine} data-short aria-hidden />
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.reason}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (!shown) {
      return <p className={classes.reason}>{labels.empty}</p>;
    }
    return (
      <div key={shown.id} className={classes.reason} data-swap={swapped || undefined}>
        {shown.reason}
      </div>
    );
  };

  const renderOption = (option: RecommendationOption) => {
    const level = clampSignal(option.signal);
    return (
      <Menu.RadioItem
        key={option.id}
        value={option.id}
        className={classes.option}
        classNames={{ itemIndicator: classes.check }}
        closeMenuOnClick
        checkIcon={<IconCheck />}
        rightSection={
          level === undefined ? undefined : (
            <>
              <SignalBars level={level} />
              <VisuallyHidden>{labels.signal[level]}</VisuallyHidden>
            </>
          )
        }
      >
        <span className={classes.optionLabel}>
          <span className={classes.optionName} title={option.label}>
            {option.label}
          </span>
          {option.id === recommended?.id && (
            <Badge size="xs" className={classes.tag}>
              {labels.recommended}
            </Badge>
          )}
        </span>
      </Menu.RadioItem>
    );
  };

  const renderActions = () => {
    if (!picked) {
      return null;
    }
    if (accepted) {
      return (
        <>
          <span ref={doneRef} className={classes.done} tabIndex={-1}>
            <IconCheck className={classes.doneIcon} aria-hidden />
            <span className={classes.doneText} title={labels.accepted(accepted.label)}>
              {labels.accepted(accepted.label)}
            </span>
          </span>
          {withUndo && (
            <Button
              ref={undoRef}
              variant="default"
              size="sm"
              className={classes.action}
              leftSection={<IconArrowBackUp className={classes.actionIcon} aria-hidden />}
              disabled={disabled}
              onClick={undo}
            >
              {labels.undo}
            </Button>
          )}
        </>
      );
    }
    const acceptLabel = getAcceptLabel(picked, labels);
    return (
      <>
        {options.length > 1 && (
          <Menu
            opened={menuOpened}
            onChange={toggleMenu}
            position="top-start"
            offset={{ mainAxis: 6, crossAxis: menuShift }}
            width={`var(--ae-recommendation-card-menu-width, ${rem(248)})`}
            disabled={disabled}
          >
            <Menu.Target>
              <Button
                ref={alternativesRef}
                variant="default"
                size="sm"
                className={classes.action}
                leftSection={<IconArrowsSort className={classes.actionIcon} aria-hidden />}
                disabled={disabled}
              >
                {labels.alternatives}
              </Button>
            </Menu.Target>
            <Menu.Dropdown className={classes.menu} aria-label={labels.alternatives}>
              <Menu.RadioGroup value={picked.id} onChange={pick}>
                {options.map(renderOption)}
              </Menu.RadioGroup>
            </Menu.Dropdown>
          </Menu>
        )}
        <Button
          ref={acceptRef}
          size="sm"
          className={cx(classes.action, classes.accept)}
          loading={accepting}
          disabled={disabled}
          title={acceptLabel}
          onClick={accept}
        >
          <span className={classes.acceptText}>{acceptLabel}</span>
        </Button>
      </>
    );
  };

  const content = (
    <>
      <UnstyledButton
        className={classes.header}
        aria-expanded={opened}
        aria-controls={bodyId}
        onClick={() => setOpened(!opened)}
      >
        <span className={classes.icon} aria-hidden>
          {icon ?? <IconSparkles className={classes.sparkle} />}
        </span>
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {ready && isAlternative && (
          <Badge size="xs" className={classes.pill}>
            {labels.alternative}
          </Badge>
        )}
        <IconChevronDown className={classes.chevron} aria-hidden />
      </UnstyledButton>
      <Divider className={classes.headRule} />
      <Unfold
        id={bodyId}
        open={opened}
        className={classes.body}
        contentClassName={classes.bodyContent}
      >
        {renderBody()}
      </Unfold>
      {(ready || loading) && (
        <>
          <Divider />
          <div className={classes.footer}>
            {loading ? (
              <Skeleton className={classes.skeletonSignal} />
            ) : (
              signal !== undefined && (
                <span className={classes.signal}>
                  <SignalBars level={signal} />
                  <span className={classes.signalWord}>{labels.signal[signal]}</span>
                </span>
              )
            )}
            <div className={classes.actions}>
              {loading ? <Skeleton className={classes.skeletonAction} /> : renderActions()}
            </div>
          </div>
        </>
      )}
      <VisuallyHidden role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </>
  );

  const rootProps = {
    ref: rootRef,
    tabIndex: -1,
    className: cx(classes.root, className),
    style,
    'aria-labelledby': titleId,
    'aria-busy': loading || undefined,
    'data-open': opened || undefined,
    'data-accepted': accepted ? true : undefined,
    'data-loading': loading || undefined,
  };

  if (withCard) {
    return (
      <Paper component="section" variant="card" data-with-card {...rootProps}>
        {content}
      </Paper>
    );
  }

  return <section {...rootProps}>{content}</section>;
}

RecommendationCard.displayName = 'RecommendationCard';
