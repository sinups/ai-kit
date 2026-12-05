import React, { useEffect, useRef, useState } from 'react';
import { ActionIcon, Avatar, Text, Textarea } from '@mantine/core';
import { IconArrowUp } from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { CommandChip } from '../message-actions/CommandChip/CommandChip';
import { cx } from '../utils/cx';
import {
  authorName,
  parseCommentText,
  toCommentTime,
  type CommentAuthor,
  type CommentDate,
} from './comments';
import classes from './Comment.module.css';

export function CommentAvatar({ author }: { author: CommentAuthor }) {
  if (author.agent) {
    return (
      <AgentAvatar
        agent={{
          name: author.name,
          displayName: author.displayName,
          color: author.color,
          icon: author.icon,
        }}
        size={20}
        className={classes.avatar}
      />
    );
  }
  return (
    <Avatar
      src={author.avatar}
      name={authorName(author)}
      color="gray"
      size={20}
      radius="xl"
      alt=""
      aria-hidden
      className={classes.avatar}
    />
  );
}

export function CommentMeta({
  author,
  createdAt,
  now,
  formatTime,
  aside,
  muted = false,
}: {
  author: CommentAuthor;
  createdAt?: CommentDate;
  now: Date;
  formatTime: (date: Date, now: Date) => string;
  aside?: React.ReactNode;
  muted?: boolean;
}) {
  const time = toCommentTime(createdAt);
  const date = time === null ? null : new Date(time);
  const name = authorName(author);
  return (
    <div className={classes.meta} data-muted={muted || undefined}>
      <CommentAvatar author={author} />
      <span className={classes.name} title={name}>
        {name}
      </span>
      {date && (
        <time className={classes.time} dateTime={date.toISOString()} title={date.toLocaleString()}>
          {formatTime(date, now)}
        </time>
      )}
      {aside}
    </div>
  );
}

export function CommentText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className ?? classes.text}>
      {parseCommentText(text).map((segment, i) => {
        if (segment.type === 'command') {
          return <CommandChip key={i} name={segment.name} className={classes.command} />;
        }
        if (segment.type === 'mention') {
          return (
            <span key={i} className={classes.mention}>
              @{segment.name}
            </span>
          );
        }
        return <React.Fragment key={i}>{segment.text}</React.Fragment>;
      })}
    </div>
  );
}

export function CommentComposer({
  value,
  onChange,
  onSubmit,
  placeholder,
  fieldLabel,
  sendLabel,
  failedLabel,
  author,
  sendClassName,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (text: string) => void | Promise<unknown>;
  placeholder: string;
  fieldLabel: string;
  sendLabel: string;
  failedLabel: string;
  author?: CommentAuthor;
  sendClassName?: string;
}) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const text = value.trim();

  const submit = () => {
    if (!text || sending) {
      return;
    }
    const draft = value;
    setFailed(false);
    onChange('');
    fieldRef.current?.focus();
    let result: void | Promise<unknown>;
    try {
      result = onSubmit(text);
    } catch {
      onChange(draft);
      setFailed(true);
      return;
    }
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      setSending(true);
      (result as Promise<unknown>).then(
        () => setSending(false),
        () => {
          setSending(false);
          onChange(draft);
          setFailed(true);
        }
      );
    }
  };

  return (
    <div className={classes.composerWrap}>
      <form
        className={classes.composer}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {author && <CommentAvatar author={author} />}
        <Textarea
          ref={fieldRef}
          variant="unstyled"
          autosize
          minRows={1}
          maxRows={5}
          value={value}
          placeholder={placeholder}
          aria-label={fieldLabel}
          aria-invalid={failed || undefined}
          className={classes.field}
          classNames={{ input: classes.input }}
          onChange={(event) => {
            onChange(event.currentTarget.value);
            if (failed) {
              setFailed(false);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
        />
        <ActionIcon
          type="submit"
          size="sm"
          variant="filled"
          aria-label={sendLabel}
          disabled={!text && !sending}
          loading={sending}
          className={cx(classes.send, sendClassName)}
        >
          <IconArrowUp size={14} aria-hidden />
        </ActionIcon>
      </form>
      {failed && (
        <Text component="p" size="xs" role="alert" className={classes.failed}>
          {failedLabel}
        </Text>
      )}
    </div>
  );
}

export function useArrived(seen: Set<string>, id: string): boolean {
  const [fresh] = useState(() => !seen.has(id));
  useEffect(() => {
    seen.add(id);
  }, [seen, id]);
  return fresh;
}
