import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { OutputStylePicker } from './OutputStylePicker';

const styles = [
  { id: 'default', name: 'Default', description: 'Concise answers' },
  { id: 'explanatory', name: 'Explanatory', description: 'Explains choices', example: 'Because…' },
];

describe('model-settings/OutputStylePicker', () => {
  it('selects a style card', async () => {
    const onChange = jest.fn();
    render(
      <OutputStylePicker styles={styles} value="default" onChange={onChange} label="Output style" />
    );

    const cards = screen.getAllByRole('radio');
    expect(cards[0]).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Because…')).toBeInTheDocument();
    await userEvent.click(cards[1]);
    expect(onChange).toHaveBeenCalledWith('explanatory');
  });

  it('moves between styles with the arrow keys and respects disabled', async () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <OutputStylePicker styles={styles} value="default" onChange={onChange} label="Output style" />
    );

    screen.getAllByRole('radio')[0].focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('explanatory');

    onChange.mockClear();
    rerender(
      <OutputStylePicker
        styles={styles}
        value="default"
        onChange={onChange}
        label="Output style"
        disabled
      />
    );
    await userEvent.click(screen.getAllByRole('radio')[1]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('names the group by an outside heading through labelledBy', () => {
    render(
      <>
        <h2 id="style-heading">Answer style</h2>
        <OutputStylePicker
          styles={styles}
          value={null}
          onChange={() => {}}
          labelledBy="style-heading"
        />
      </>
    );
    expect(screen.getByRole('radiogroup', { name: 'Answer style' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('radio').every((card) => card.getAttribute('aria-checked') === 'false')
    ).toBe(true);
  });

  it('disables every card and keeps the selection readable', () => {
    render(<OutputStylePicker styles={styles} value="explanatory" onChange={() => {}} disabled />);

    const cards = screen.getAllByRole('radio');
    expect(cards.every((card) => (card as HTMLButtonElement).disabled)).toBe(true);
    expect(cards[1]).toHaveAttribute('aria-checked', 'true');
  });
});
