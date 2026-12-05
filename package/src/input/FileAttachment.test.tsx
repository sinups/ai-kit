import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { FileAttachment } from './FileAttachment';

describe('input/FileAttachment', () => {
  it('formats the size and names the remove button in English by default', () => {
    render(<FileAttachment id="a" filename="notes.txt" size={2048} onRemove={() => {}} />);
    expect(screen.getByText('2.0 KB')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove attachment' })).toBeInTheDocument();
  });

  it('takes the size and the remove button from labels', () => {
    render(
      <FileAttachment
        id="a"
        filename="notes.txt"
        size={2048}
        onRemove={() => {}}
        labels={{ remove: 'Entfernen', size: (bytes) => `${bytes} Bytes` }}
      />
    );
    expect(screen.getByText('2048 Bytes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entfernen' })).toBeInTheDocument();
  });

  it.each([
    [512, '512 B'],
    [1536, '1.5 KB'],
    [4_200_000, '4.0 MB'],
    [3 * 1024 ** 3, '3.0 GB'],
  ])('formats %d bytes as %s', (bytes, text) => {
    render(<FileAttachment id="a" filename="notes.txt" size={bytes} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it.each([Number.NaN, -1, Number.POSITIVE_INFINITY])('hides a size of %d', (bytes) => {
    const { container } = render(<FileAttachment id="a" filename="notes.txt" size={bytes} />);
    expect(container).not.toHaveTextContent(/B$/);
  });
});

const IMAGE_URL = 'https://example.com/shot.png';

describe('input/FileAttachment chip', () => {
  it.each([
    ['data.json', 'tabler-icon-braces'],
    ['config.yaml', 'tabler-icon-braces'],
    ['index.tsx', 'tabler-icon-file-code'],
    ['notes.md', 'tabler-icon-file-text'],
    ['README', 'tabler-icon-file-text'],
  ])('picks the icon of %s by its extension', (filename, icon) => {
    const { container } = render(<FileAttachment id="a" filename={filename} />);
    expect(container.querySelector('svg')).toHaveClass(icon);
  });

  it('is a group named by the file, and its buttons are described by the file name', () => {
    render(<FileAttachment id="a" filename="report.pdf" size={1200} onRemove={() => {}} />);
    expect(screen.getByRole('group', { name: 'report.pdf' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove attachment' })).toHaveAccessibleDescription(
      'report.pdf'
    );
  });

  it('describes the buttons of a failed chip by the file name and the whole error', () => {
    const error = 'The server did not answer in time. Check the connection and try again';
    render(
      <FileAttachment
        id="a"
        filename="report.pdf"
        status="error"
        error={error}
        onRetry={() => {}}
        onRemove={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Remove attachment' })).toHaveAccessibleDescription(
      `report.pdf ${error}`
    );
    expect(screen.getByRole('button', { name: 'Retry upload' })).toHaveAccessibleDescription(
      `report.pdf ${error}`
    );
  });

  it('builds the button names from the file name when a label is a function', () => {
    render(
      <FileAttachment
        id="a"
        filename="report.pdf"
        status="error"
        onRetry={() => {}}
        onRemove={() => {}}
        labels={{
          remove: (filename) => `Remove ${filename}`,
          retryUpload: (filename) => `Retry ${filename}`,
        }}
      />
    );
    const remove = screen.getByRole('button', { name: 'Remove report.pdf' });
    expect(remove).toHaveAccessibleDescription('Upload failed');
    expect(screen.getByRole('button', { name: 'Retry report.pdf' })).toBeInTheDocument();
  });

  it('renders no second line without a size', () => {
    const { container } = render(<FileAttachment id="a" filename="notes.md" />);
    expect(screen.getByText('notes.md').parentElement?.parentElement?.childElementCount).toBe(1);
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
  });

  it('keeps the click on × away from the parent', async () => {
    const user = userEvent.setup({ delay: null });
    const onRemove = jest.fn();
    const onParentClick = jest.fn();
    render(<FileAttachment id="a" filename="notes.md" onRemove={onRemove} />);
    document.body.addEventListener('click', onParentClick);
    await user.click(screen.getByRole('button', { name: 'Remove attachment' }));
    document.body.removeEventListener('click', onParentClick);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it('keeps the name in one piece while it fits', () => {
    render(<FileAttachment id="a" filename="notes.md" />);
    expect(screen.getByText('notes.md')).not.toHaveAttribute('data-split');
  });

  it('keeps the extension in view when the name does not fit', () => {
    const scrollWidth = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(400);
    const clientWidth = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(120);
    const filename = 'A-very-long-quarterly-board-report-final.pdf';
    const { rerender } = render(<FileAttachment id="a" filename={filename} />);
    const name = screen.getByTitle(filename);
    expect(name).toHaveAttribute('data-split');
    expect(name).toHaveTextContent(filename);
    expect(screen.getByText('A-very-long-quarterly-board-report-final')).toBeInTheDocument();
    expect(screen.getByText('.pdf')).toBeInTheDocument();

    scrollWidth.mockReturnValue(80);
    rerender(
      <>
        <FileAttachment id="a" filename="short.txt" />
      </>
    );
    expect(screen.getByText('short.txt')).not.toHaveAttribute('data-split');
    scrollWidth.mockRestore();
    clientWidth.mockRestore();
  });

  it('leaves a clipped name without an extension in one piece', () => {
    const scrollWidth = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(400);
    render(<FileAttachment id="a" filename="A-very-long-file-name-without-an-extension" />);
    expect(screen.getByText('A-very-long-file-name-without-an-extension')).not.toHaveAttribute(
      'data-split'
    );
    scrollWidth.mockRestore();
  });
});

describe('input/FileAttachment image', () => {
  it('falls back to a chip when image-only has no url', () => {
    const { container } = render(
      <FileAttachment id="i" filename="shot.png" isImage display="image-only" />
    );
    expect(container.firstElementChild).not.toHaveAttribute('data-image-only');
    expect(screen.getByText('shot.png')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('opens the fullscreen preview from the thumbnail and closes it on Escape', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <FileAttachment id="i" filename="shot.png" isImage url={IMAGE_URL} display="image-only" />
    );
    const thumb = screen.getByRole('button', { name: 'Preview image' });
    expect(thumb).toHaveAccessibleDescription('shot.png');
    await user.click(thumb);
    expect(screen.getByRole('dialog', { name: 'shot.png' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders a plain thumbnail when the preview is off', () => {
    render(
      <FileAttachment
        id="i"
        filename="shot.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        enableImagePreview={false}
      />
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'shot.png' })).toBeInTheDocument();
  });

  it('puts the retry over a failed thumbnail and turns its preview off', async () => {
    const user = userEvent.setup({ delay: null });
    const onRetry = jest.fn();
    render(
      <FileAttachment
        id="i"
        filename="shot.png"
        isImage
        url={IMAGE_URL}
        display="image-only"
        status="error"
        onRetry={onRetry}
      />
    );
    expect(screen.queryByRole('button', { name: 'Preview image' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry upload' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
