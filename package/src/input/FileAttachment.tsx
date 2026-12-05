import React, { useId, useRef, useState } from 'react';
import { Box, Loader, Progress, RingProgress, UnstyledButton } from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import {
  IconBraces,
  IconFileCode,
  IconFileText,
  IconPhoto,
  IconRefresh,
  IconX,
} from '@tabler/icons-react';
import { ImageLightbox, type ImageLightboxLabels } from '../ImageLightbox/ImageLightbox';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import type { AttachmentUpload } from '../types';
import { cx } from '../utils/cx';
import classes from './FileAttachment.module.css';

export type FileAttachmentActionLabel = string | ((filename: string) => string);

export interface FileAttachmentLabels {
  /** Accessible label of the image thumbnail, `Preview image` by default; a string is described by the file name */
  preview: FileAttachmentActionLabel;
  /** Accessible label of the remove button, `Remove attachment` by default; a string is described by the file name */
  remove: FileAttachmentActionLabel;
  /** File size under the name, `1.2 KB` by default */
  size: (bytes: number) => string;
  /** Labels of the fullscreen image preview */
  lightbox: Partial<ImageLightboxLabels>;
  /** Accessible label of the upload progress, `Uploading` by default */
  uploading: string;
  /** Line under the name when the upload failed without `error`, `Upload failed` by default */
  uploadFailed: string;
  /** Announced once when the upload fails, `Upload failed: report.pdf. Too large` by default */
  uploadFailedStatus: (filename: string, error?: string) => string;
  /** Accessible label of the × button during an upload, `Cancel upload` by default; a string is described by the file name */
  cancelUpload: FileAttachmentActionLabel;
  /** Accessible label of the retry button, `Retry upload` by default; a string is described by the file name */
  retryUpload: FileAttachmentActionLabel;
  /** Text of the upload progress, `42%` by default */
  progress: (percent: number) => string;
  /** Accessible label of the mark shown after an upload finishes, `Uploaded` by default */
  uploaded: string;
  /** Announced once when an upload finishes, `Uploaded: report.pdf` by default */
  uploadedStatus: (filename: string) => string;
}

export const DEFAULT_FILE_ATTACHMENT_LABELS: FileAttachmentLabels = {
  preview: 'Preview image',
  remove: 'Remove attachment',
  size: formatFileSize,
  lightbox: {},
  uploading: 'Uploading',
  uploadFailed: 'Upload failed',
  uploadFailedStatus: (filename, error) => `Upload failed: ${filename}${error ? `. ${error}` : ''}`,
  cancelUpload: 'Cancel upload',
  retryUpload: 'Retry upload',
  progress: (percent) => `${percent}%`,
  uploaded: 'Uploaded',
  uploadedStatus: (filename) => `Uploaded: ${filename}`,
};

export interface FileAttachmentProps extends AttachmentUpload {
  /** Stable id of the file, also the id of the image in the fullscreen preview */
  id: string;
  /** File name with extension; picks the icon and names the chip */
  filename: string;
  /** File size in bytes, shown under the name when provided */
  size?: number;
  /** Treats the file as an image: a thumbnail when `url` is set, an image icon otherwise */
  isImage?: boolean;
  /** Image URL, required for thumbnails and preview */
  url?: string;
  /** Removes the file; shows the × button. While uploading, `onCancel` takes its place when set */
  onRemove?: () => void;
  /** Stops the upload; the × button calls it instead of `onRemove` while `uploading` */
  onCancel?: () => void;
  /** Starts a failed upload again */
  onRetry?: () => void;
  /** Class of the chip root */
  className?: string;
  /** `'chip'` renders icon + name, `'image-only'` renders a square thumbnail (images with `url` only) */
  display?: 'chip' | 'image-only';
  /** Opens the image thumbnail in a fullscreen preview on click, `true` by default */
  enableImagePreview?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<FileAttachmentLabels>;
  /** Inline style of the chip root */
  style?: React.CSSProperties;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${Math.round(bytes)} B`;
  }
  if (bytes < 1024 ** 2) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 ** 3) {
    return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  }
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

type FileIconName = 'image' | 'code' | 'data' | 'text';

const CODE_EXTENSIONS = [
  'js',
  'ts',
  'jsx',
  'tsx',
  'py',
  'rb',
  'go',
  'rs',
  'java',
  'kt',
  'swift',
  'c',
  'cpp',
  'h',
  'hpp',
  'cs',
  'php',
];
const DATA_EXTENSIONS = ['json', 'yaml', 'yml', 'xml'];

function getFileIconName(filename: string, isImage?: boolean): FileIconName {
  if (isImage) {
    return 'image';
  }
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (CODE_EXTENSIONS.includes(ext)) {
    return 'code';
  }
  if (DATA_EXTENSIONS.includes(ext)) {
    return 'data';
  }
  return 'text';
}

function renderFileIcon(iconName: FileIconName) {
  switch (iconName) {
    case 'image':
      return <IconPhoto size={16} className={classes.fileIcon} />;
    case 'code':
      return <IconFileCode size={16} className={classes.fileIcon} />;
    case 'data':
      return <IconBraces size={16} className={classes.fileIcon} />;
    default:
      return <IconFileText size={16} className={classes.fileIcon} />;
  }
}

function splitExtension(filename: string): [string, string] | undefined {
  const match = /^(.+)(\.[A-Za-z0-9]{1,8})$/.exec(filename);
  return match ? [match[1], match[2]] : undefined;
}

function useClippedName(filename: string) {
  const ref = useRef<HTMLSpanElement>(null);
  const [clipped, setClipped] = useState<string>();

  useIsomorphicEffect(() => {
    const node = ref.current;
    if (!node) {
      return undefined;
    }
    const measure = () => {
      if (node.scrollWidth > node.clientWidth) {
        setClipped(filename);
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [filename]);

  return { ref, parts: clipped === filename ? splitExtension(filename) : undefined };
}

function actionName(label: FileAttachmentActionLabel, filename: string, describedBy: string) {
  return typeof label === 'function'
    ? { 'aria-label': label(filename) }
    : { 'aria-label': label, 'aria-describedby': describedBy };
}

function Thumb({
  className,
  canPreview,
  onOpen,
  name,
  children,
}: {
  className: string;
  canPreview: boolean;
  onOpen: (event: React.MouseEvent) => void;
  name: ReturnType<typeof actionName>;
  children: React.ReactNode;
}) {
  if (canPreview) {
    return (
      <UnstyledButton
        className={cx(classes.thumb, className)}
        data-preview
        onClick={onOpen}
        {...name}
      >
        {children}
      </UnstyledButton>
    );
  }
  return <div className={cx(classes.thumb, className)}>{children}</div>;
}

/** Staged attachment shown above the composer: a chip with icon and name, or an image thumbnail */
export function FileAttachment({
  id,
  filename,
  size,
  isImage,
  url,
  onRemove,
  onCancel,
  onRetry,
  status,
  progress,
  error,
  className,
  display = 'chip',
  enableImagePreview = true,
  labels: labelsProp,
  style,
}: FileAttachmentProps) {
  const labels = { ...DEFAULT_FILE_ATTACHMENT_LABELS, ...labelsProp };
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [seenStatus, setSeenStatus] = useState(status);
  const [uploaded, setUploaded] = useState(false);
  const [entering, setEntering] = useState(status === 'uploading');
  const [nudged, setNudged] = useState(false);
  if (seenStatus !== status) {
    setSeenStatus(status);
    setUploaded(seenStatus === 'uploading' && status !== 'error');
    setEntering(false);
    setNudged(status === 'error');
  }
  const nameId = useId();
  const errorId = useId();
  const clippedName = useClippedName(filename);
  const iconName = getFileIconName(filename, isImage);
  const isImageOnly = display === 'image-only' && isImage && !!url;
  const uploading = status === 'uploading';
  const failed = status === 'error';
  const canPreview = Boolean(enableImagePreview && isImage && url && !uploading && !failed);
  const percent =
    progress === undefined || !Number.isFinite(progress)
      ? undefined
      : Math.round(Math.min(100, Math.max(0, progress)));
  const cancels = Boolean(uploading && onCancel);
  const dismiss = cancels ? onCancel : onRemove;
  const progressText = percent === undefined ? undefined : labels.progress(percent);

  const describedByError = (label: FileAttachmentActionLabel) =>
    failed && !isImageOnly
      ? { 'aria-describedby': typeof label === 'function' ? errorId : `${nameId} ${errorId}` }
      : {};

  const openLightbox = (event: React.MouseEvent) => {
    event.stopPropagation();
    setIsLightboxOpen(true);
  };

  return (
    <Box
      className={cx(classes.root, className)}
      data-image-only={isImageOnly || undefined}
      data-status={status}
      data-entering={entering || undefined}
      data-nudge={nudged || undefined}
      role="group"
      aria-label={filename}
      aria-busy={uploading || undefined}
      style={style}
    >
      {isImageOnly ? (
        <Thumb
          className={classes.thumbSquare}
          canPreview={canPreview}
          onOpen={openLightbox}
          name={actionName(labels.preview, filename, nameId)}
        >
          <img src={url} alt={filename} id={nameId} className={classes.img} />
          {uploading &&
            (percent === undefined ? (
              <Loader
                size="xs"
                color="var(--ae-fg-muted)"
                className={classes.ring}
                role="progressbar"
                aria-label={labels.uploading}
              />
            ) : (
              <RingProgress
                size={32}
                thickness={3}
                sections={[{ value: percent, color: 'var(--ae-fg-muted)' }]}
                rootColor="var(--file-attachment-ring-track)"
                className={classes.ring}
                role="progressbar"
                aria-label={labels.uploading}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={progressText}
              />
            ))}
        </Thumb>
      ) : (
        <>
          {isImage && url ? (
            <Thumb
              className={classes.thumbStretch}
              canPreview={canPreview}
              onOpen={openLightbox}
              name={actionName(labels.preview, filename, nameId)}
            >
              <img src={url} alt="" className={cx(classes.img, classes.imgSquare)} />
            </Thumb>
          ) : (
            <div className={classes.iconBox}>{renderFileIcon(iconName)}</div>
          )}

          <div className={classes.meta}>
            <span className={classes.nameRow}>
              <span
                ref={clippedName.ref}
                id={nameId}
                className={classes.name}
                title={filename}
                data-split={clippedName.parts ? true : undefined}
              >
                {clippedName.parts ? (
                  <>
                    <span className={classes.nameHead}>{clippedName.parts[0]}</span>
                    <span className={classes.nameTail}>{clippedName.parts[1]}</span>
                  </>
                ) : (
                  filename
                )}
              </span>
              {uploading && <span className={classes.doneSlot} aria-hidden />}
              {uploaded && (
                <StatusMark
                  status="success"
                  size={12}
                  className={classes.done}
                  aria-label={labels.uploaded}
                />
              )}
            </span>
            {uploading ? (
              <div className={classes.line}>
                <Progress.Root size="xs" className={classes.progress}>
                  <Progress.Section
                    className={classes.progressSection}
                    value={percent ?? 100}
                    color="var(--ae-file-attachment-progress-color, var(--ae-fg-muted))"
                    animated={percent === undefined}
                    withAria={percent !== undefined}
                    role="progressbar"
                    aria-label={labels.uploading}
                    aria-valuetext={progressText}
                  />
                </Progress.Root>
              </div>
            ) : failed ? (
              <span id={errorId} className={classes.size} title={error ?? labels.uploadFailed}>
                {error ?? labels.uploadFailed}
              </span>
            ) : (
              size !== undefined &&
              Number.isFinite(size) &&
              size >= 0 && <span className={classes.size}>{labels.size(size)}</span>
            )}
          </div>
        </>
      )}

      {failed && onRetry && (
        <UnstyledButton
          className={classes.retry}
          onClick={onRetry}
          {...actionName(labels.retryUpload, filename, nameId)}
          {...describedByError(labels.retryUpload)}
        >
          <IconRefresh size={14} />
        </UnstyledButton>
      )}

      {dismiss && (
        <UnstyledButton
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          className={classes.remove}
          {...actionName(cancels ? labels.cancelUpload : labels.remove, filename, nameId)}
          {...describedByError(labels.remove)}
        >
          <IconX size={12} className={classes.removeIcon} />
        </UnstyledButton>
      )}

      <VisuallyHiddenStatus>
        {failed && labels.uploadFailedStatus(filename, error)}
        {uploaded && labels.uploadedStatus(filename)}
      </VisuallyHiddenStatus>

      {canPreview && url && (
        <ImageLightbox
          open={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
          images={[{ id, url, filename }]}
          labels={labels.lightbox}
        />
      )}
    </Box>
  );
}

FileAttachment.displayName = 'FileAttachment';
