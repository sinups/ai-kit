import React from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DEFAULT_SPEAKING_INDICATOR_LABELS, SpeakingIndicator } from './SpeakingIndicator';

describe('voice/SpeakingIndicator', () => {
  it('announces speech once, shows its level and stops it', async () => {
    const user = userEvent.setup({ delay: null });
    const onStop = jest.fn();
    const { rerender, container } = render(
      <SpeakingIndicator speaking={false} levels={[0.2, 0.8, 0.4]} onStop={onStop} />
    );
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<SpeakingIndicator speaking levels={[0.2, 0.8, 0.4]} onStop={onStop} />);
    expect(screen.getByRole('status')).toHaveTextContent('Speaking');
    expect(container.querySelectorAll('[data-source="assistant"] > span')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Stop speaking' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('hides the stop button without onStop and takes labels', () => {
    expect(DEFAULT_SPEAKING_INDICATOR_LABELS).toEqual({
      speaking: 'Speaking',
      stop: 'Stop speaking',
      stopCaption: 'Stop',
      region: 'Assistant voice',
    });
    render(<SpeakingIndicator speaking labels={{ speaking: 'Говорю' }} />);
    expect(screen.getByRole('status')).toHaveTextContent('Говорю');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the stop button named by labels.stop while it carries a caption', () => {
    render(
      <SpeakingIndicator
        speaking
        onStop={() => {}}
        labels={{ stop: 'Остановить речь', stopCaption: 'Остановить' }}
      />
    );
    const button = screen.getByRole('button', { name: 'Остановить речь' });
    expect(button).toHaveTextContent('Остановить');
  });

  it('keeps focus in the indicator when the stop button disappears', async () => {
    const user = userEvent.setup({ delay: null });
    function Host() {
      const [speaking, setSpeaking] = React.useState(true);
      return <SpeakingIndicator speaking={speaking} onStop={() => setSpeaking(false)} />;
    }
    render(<Host />);
    await user.click(screen.getByRole('button', { name: 'Stop speaking' }));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Assistant voice' })).toHaveFocus();
    expect(document.body).not.toHaveFocus();
  });

  it('does not steal focus when speech ends without the stop button', async () => {
    const user = userEvent.setup({ delay: null });
    function Host() {
      const [speaking, setSpeaking] = React.useState(true);
      return (
        <>
          <SpeakingIndicator speaking={speaking} onStop={() => setSpeaking(false)} />
          <button type="button" onClick={() => setSpeaking(false)}>
            End call
          </button>
        </>
      );
    }
    render(<Host />);
    await user.click(screen.getByRole('button', { name: 'End call' }));
    expect(screen.queryByRole('button', { name: 'Stop speaking' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'End call' })).toHaveFocus();
  });

  it('keeps one announced caption: the visible ones are hidden from assistive tech', () => {
    render(<SpeakingIndicator speaking />);
    const captions = screen.getAllByText('Speaking', { selector: '[aria-hidden="true"]' });
    expect(captions).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Speaking');
  });

  it('names the group only while it speaks or holds focus after stop', async () => {
    const user = userEvent.setup({ delay: null });
    function Host() {
      const [speaking, setSpeaking] = React.useState(false);
      return (
        <>
          <SpeakingIndicator speaking={speaking} onStop={() => setSpeaking(false)} />
          <button type="button" onClick={() => setSpeaking(true)}>
            Play
          </button>
        </>
      );
    }
    render(<Host />);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('group', { name: 'Assistant voice' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Stop speaking' }));
    const group = screen.getByRole('group', { name: 'Assistant voice' });
    expect(group).toHaveFocus();
    await user.tab();
    expect(group).not.toHaveFocus();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('forgets an ignored stop once focus leaves the button', async () => {
    const user = userEvent.setup({ delay: null });
    const onStop = jest.fn();
    let endSpeech = () => {};
    function Host() {
      const [speaking, setSpeaking] = React.useState(true);
      endSpeech = () => setSpeaking(false);
      return <SpeakingIndicator speaking={speaking} onStop={onStop} />;
    }
    render(<Host />);
    await user.click(screen.getByRole('button', { name: 'Stop speaking' }));
    expect(onStop).toHaveBeenCalledTimes(1);
    await user.click(document.body);
    act(() => endSpeech());
    expect(document.body).toHaveFocus();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});
