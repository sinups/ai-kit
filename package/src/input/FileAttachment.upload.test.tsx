import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DEFAULT_FILE_ATTACHMENT_LABELS, FileAttachment } from './FileAttachment';

describe('input/FileAttachment upload states', () => {
  it('cancels instead of removing while uploading and shows the progress', async () => {
    const user = userEvent.setup({ delay: null });
    const onRemove = jest.fn();
    const onCancel = jest.fn();
    render(
      <FileAttachment
        id="f1"
        filename="report.pdf"
        status="uploading"
        progress={42}
        onRemove={onRemove}
        onCancel={onCancel}
      />
    );

    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(bar).toHaveAttribute('aria-valuetext', '42%');
    await user.click(screen.getByRole('button', { name: 'Cancel upload' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('offers a retry after a failure and announces it', async () => {
    const user = userEvent.setup({ delay: null });
    const onRetry = jest.fn();
    render(
      <FileAttachment
        id="f1"
        filename="report.pdf"
        status="error"
        error="File is too large"
        onRetry={onRetry}
        onRemove={() => {}}
      />
    );

    expect(screen.getByText('File is too large')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Upload failed: report.pdf. File is too large'
    );
    expect(screen.getByRole('button', { name: 'Remove attachment' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry upload' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('draws a ring with its value over an image thumbnail and turns its preview off', () => {
    const { rerender } = render(
      <FileAttachment
        id="i1"
        filename="shot.png"
        isImage
        url="https://example.com/shot.png"
        display="image-only"
        status="uploading"
        progress={40}
      />
    );
    expect(screen.queryByRole('button', { name: 'Preview image' })).not.toBeInTheDocument();
    const ring = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(ring).toHaveAttribute('aria-valuenow', '40');
    expect(ring).toHaveAttribute('aria-valuetext', '40%');

    rerender(
      <FileAttachment
        id="i1"
        filename="shot.png"
        isImage
        url="https://example.com/shot.png"
        display="image-only"
        status="uploading"
      />
    );
    expect(screen.getByRole('progressbar', { name: 'Uploading' })).not.toHaveAttribute(
      'aria-valuenow'
    );
  });

  it('reports no value while the amount is unknown', () => {
    render(<FileAttachment id="f1" filename="recording.m4a" status="uploading" />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuetext');
  });

  it('keeps the English defaults and the plain chip unchanged', () => {
    expect(DEFAULT_FILE_ATTACHMENT_LABELS).toMatchObject({
      uploading: 'Uploading',
      uploadFailed: 'Upload failed',
      cancelUpload: 'Cancel upload',
      retryUpload: 'Retry upload',
    });
    expect(DEFAULT_FILE_ATTACHMENT_LABELS.progress(7)).toBe('7%');
    expect(DEFAULT_FILE_ATTACHMENT_LABELS.uploadFailedStatus('a.pdf')).toBe('Upload failed: a.pdf');
    const { container } = render(<FileAttachment id="f1" filename="notes.md" size={2048} />);
    expect(screen.getByText('2.0 KB')).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('data-status');
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it.each([
    [140, '100'],
    [-20, '0'],
    [41.6, '42'],
  ])('keeps a progress of %s inside 0–100', (progress, value) => {
    render(<FileAttachment id="f1" filename="report.pdf" status="uploading" progress={progress} />);
    expect(screen.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute(
      'aria-valuenow',
      value
    );
  });

  it('treats a progress that is not a number as unknown', () => {
    render(<FileAttachment id="f1" filename="report.pdf" status="uploading" progress={NaN} />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuetext');
  });

  it('marks the chip busy only while it uploads', () => {
    const { rerender } = render(
      <FileAttachment id="f1" filename="report.pdf" status="uploading" progress={10} />
    );
    expect(screen.getByRole('group', { name: 'report.pdf' })).toHaveAttribute('aria-busy', 'true');
    rerender(<FileAttachment id="f1" filename="report.pdf" status="done" />);
    expect(screen.getByRole('group', { name: 'report.pdf' })).not.toHaveAttribute('aria-busy');
  });

  it('marks and announces an upload that finished in front of the user', () => {
    const { rerender } = render(
      <FileAttachment id="f1" filename="report.pdf" status="uploading" progress={90} />
    );
    expect(screen.queryByRole('img', { name: 'Uploaded' })).not.toBeInTheDocument();
    rerender(
      <>
        <FileAttachment id="f1" filename="report.pdf" status="done" size={2048} />
      </>
    );
    expect(screen.getByRole('img', { name: 'Uploaded' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Uploaded: report.pdf');
    expect(screen.getByText('2.0 KB')).toBeInTheDocument();

    rerender(
      <>
        <FileAttachment id="f1" filename="report.pdf" status="uploading" progress={5} />
      </>
    );
    expect(screen.queryByRole('img', { name: 'Uploaded' })).not.toBeInTheDocument();
  });

  it('shows no mark on a file that was never seen uploading, or that failed', () => {
    const { rerender } = render(<FileAttachment id="f1" filename="report.pdf" status="done" />);
    expect(screen.queryByRole('img', { name: 'Uploaded' })).not.toBeInTheDocument();
    rerender(
      <>
        <FileAttachment id="f1" filename="report.pdf" status="uploading" />
      </>
    );
    rerender(
      <>
        <FileAttachment id="f1" filename="report.pdf" status="error" />
      </>
    );
    expect(screen.queryByRole('img', { name: 'Uploaded' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Upload failed: report.pdf');
  });

  it('takes the names of the finished upload from labels', () => {
    const labels = { uploaded: 'Hochgeladen', uploadedStatus: (name: string) => `Fertig: ${name}` };
    const { rerender } = render(
      <FileAttachment id="f1" filename="report.pdf" status="uploading" labels={labels} />
    );
    rerender(
      <>
        <FileAttachment id="f1" filename="report.pdf" labels={labels} />
      </>
    );
    expect(screen.getByRole('img', { name: 'Hochgeladen' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Fertig: report.pdf');
  });

  it('plays the shake only on the switch to failure and no entry for a chip already on screen', () => {
    const { rerender } = render(<FileAttachment id="f1" filename="old.pdf" status="error" />);
    const chip = screen.getByRole('group', { name: 'old.pdf' });
    expect(chip).not.toHaveAttribute('data-entering');
    expect(chip).not.toHaveAttribute('data-nudge');

    rerender(
      <>
        <FileAttachment id="f1" filename="old.pdf" status="uploading" />
      </>
    );
    expect(screen.getByRole('group', { name: 'old.pdf' })).not.toHaveAttribute('data-entering');

    rerender(
      <>
        <FileAttachment id="f1" filename="old.pdf" status="error" />
      </>
    );
    expect(screen.getByRole('group', { name: 'old.pdf' })).toHaveAttribute('data-nudge');
  });

  it('marks a chip that mounts while uploading as entering', () => {
    render(<FileAttachment id="f1" filename="new.pdf" status="uploading" />);
    expect(screen.getByRole('group', { name: 'new.pdf' })).toHaveAttribute('data-entering');
  });
});
