import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { TranscriptSearch } from './TranscriptSearch';

describe('MessageList/TranscriptSearch', () => {
  it('types at the touch font size on a coarse pointer so phones do not zoom the page', () => {
    const css = readFileSync(join(__dirname, 'TranscriptSearch.module.css'), 'utf8');
    const input = css.slice(css.indexOf('.input {'), css.indexOf('.searchIcon'));
    expect(input).toMatch(/@media \(pointer: coarse\) \{\s+--input-fz: var\(--ae-font-size-md\);/);
  });

  it('navigates with Enter and Shift+Enter and closes with Escape', async () => {
    const onNext = jest.fn();
    const onPrevious = jest.fn();
    const onClose = jest.fn();
    render(
      <TranscriptSearch
        value="token"
        onChange={() => {}}
        activeIndex={2}
        total={12}
        onNext={onNext}
        onPrevious={onPrevious}
        onClose={onClose}
      />
    );
    expect(screen.getByText('3/12')).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Search conversation' });
    await userEvent.type(input, '{Enter}');
    await userEvent.type(input, '{Shift>}{Enter}{/Shift}');
    await userEvent.type(input, '{Escape}');
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('MessageList/TranscriptSearch states', () => {
  const props = {
    onChange: () => {},
    onNext: () => {},
    onPrevious: () => {},
    onClose: () => {},
  };

  it('hides the counter for an empty query and disables navigation without matches', () => {
    const { rerender } = render(
      <TranscriptSearch {...props} value="  " activeIndex={-1} total={0} />
    );
    expect(screen.queryByText('0/0')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous match' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next match' })).toBeDisabled();

    rerender(<TranscriptSearch {...props} value="nope" activeIndex={-1} total={0} />);
    expect(screen.getByText('0/0')).toHaveAttribute('aria-live', 'polite');

    rerender(
      <TranscriptSearch
        {...props}
        value="nope"
        activeIndex={-1}
        total={0}
        labels={{ noResults: 'No matches' }}
      />
    );
    expect(screen.getByText('No matches')).toBeInTheDocument();
  });

  it('runs the buttons and passes the typed query', async () => {
    const onChange = jest.fn();
    const onNext = jest.fn();
    const onPrevious = jest.fn();
    const onClose = jest.fn();
    render(
      <TranscriptSearch
        value=""
        onChange={onChange}
        activeIndex={0}
        total={2}
        onNext={onNext}
        onPrevious={onPrevious}
        onClose={onClose}
      />
    );
    expect(screen.getByRole('search')).toHaveAttribute('data-search-ignore');
    expect(screen.getByRole('textbox', { name: 'Search conversation' })).toHaveFocus();
    await userEvent.type(screen.getByRole('textbox'), 'a');
    expect(onChange).toHaveBeenCalledWith('a');
    await userEvent.click(screen.getByRole('button', { name: 'Next match' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous match' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close search' }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves Enter and Escape to an input method while it composes text', () => {
    const onNext = jest.fn();
    const onClose = jest.fn();
    render(
      <TranscriptSearch
        {...props}
        value="ka"
        activeIndex={0}
        total={3}
        onNext={onNext}
        onClose={onClose}
      />
    );
    const input = screen.getByRole('textbox');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(onNext).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('passes className and style to the root', () => {
    render(
      <TranscriptSearch
        {...props}
        value=""
        activeIndex={-1}
        total={0}
        className="host"
        style={{ maxWidth: 320 }}
      />
    );
    expect(screen.getByRole('search')).toHaveClass('host');
    expect(screen.getByRole('search')).toHaveStyle({ maxWidth: '320px' });
  });
});
