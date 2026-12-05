import {
  DEFAULT_VOICE_SESSION_LABELS,
  VOICE_LANES_CAPACITY,
  createVoiceLanes,
  followVoiceStatus,
  formatCallTime,
  formatVoiceMs,
  layoutLatency,
  median,
  pauseMs,
  pushVoiceSample,
  shownVoiceTick,
  splitWords,
  stagePartsText,
  summarizeVoiceSession,
  turnResponseMs,
  type VoiceTurn,
} from './voice-session';

const TURNS: VoiceTurn[] = [
  { id: 'p1', speaker: 'person', text: 'Hi, my plan renewed twice.' },
  {
    id: 'a1',
    speaker: 'agent',
    text: 'Let me check that.',
    latency: { endpoint: 175, transcribe: 70, model: 220, voice: 115, network: 45 },
  },
  { id: 'p2', speaker: 'person', text: 'Thanks.' },
  { id: 'a2', speaker: 'agent', text: 'Refunds land in three days.', responseMs: 1060 },
];

describe('voice/VoiceSession/voice-session', () => {
  it('formats milliseconds and call time', () => {
    expect(formatVoiceMs(625)).toBe('625 ms');
    expect(formatVoiceMs(1060.4)).toBe('1,060 ms');
    expect(formatCallTime(99_000)).toBe('01:39');
    expect(formatCallTime(3_725_000)).toBe('1:02:05');
    expect(formatCallTime(-5)).toBe('00:00');
  });

  it('splits text into words that keep their spacing', () => {
    expect(splitWords('I can  see it.')).toEqual(['I ', 'can  ', 'see ', 'it.']);
    expect(splitWords('   ')).toEqual([]);
  });

  it('takes the response of an agent turn from responseMs or the sum of its stages', () => {
    expect(turnResponseMs(TURNS[0])).toBeUndefined();
    expect(turnResponseMs(TURNS[1])).toBe(625);
    expect(turnResponseMs(TURNS[3])).toBe(1060);
    expect(turnResponseMs({ id: 'x', speaker: 'agent', text: '' })).toBeUndefined();
  });

  it('summarises the call: turn number, last exchange, last measured answer and P50', () => {
    const summary = summarizeVoiceSession(TURNS);
    expect(summary.turnNumber).toBe(2);
    expect(summary.personTurns).toBe(2);
    expect(summary.exchange.map((turn) => turn.id)).toEqual(['p2', 'a2']);
    expect(summary.measured?.id).toBe('a2');
    expect(summary.medianMs).toBe(842.5);
    expect(summarizeVoiceSession([]).turnNumber).toBe(1);
    expect(median([3, 1, 2])).toBe(2);
    expect(median([])).toBeUndefined();
  });

  it('lays the stages out against the budget with room past it', () => {
    const fast = layoutLatency(TURNS[1].latency, 625, 800);
    expect(fast.budgetAt).toBe(80);
    expect(fast.delta).toBe(-175);
    expect(
      fast.segments.map((segment) => [segment.stage, Math.round(segment.width * 10) / 10])
    ).toEqual([
      ['endpoint', 17.5],
      ['transcribe', 7],
      ['model', 22],
      ['voice', 11.5],
      ['network', 4.5],
    ]);
    expect(fast.segments.map((segment) => segment.share)).toEqual([28, 11, 35, 18, 7]);

    const slow = layoutLatency({ model: 560, endpoint: 500 }, 1060, 800);
    expect(slow.delta).toBe(260);
    expect(slow.budgetAt).toBeCloseTo(75.47, 1);
    expect(slow.segments.map((segment) => segment.stage)).toEqual(['endpoint', 'model']);
  });

  it('names the stages from the largest share down', () => {
    expect(stagePartsText(TURNS[1].latency, DEFAULT_VOICE_SESSION_LABELS)).toBe(
      'Model 35%, Endpoint 28%, Voice 18%, Transcribe 11%, Network 7%'
    );
    expect(stagePartsText(undefined, DEFAULT_VOICE_SESSION_LABELS)).toBe('');
  });

  it('keeps a window of samples and starts filled from initial levels', () => {
    let lanes = createVoiceLanes([{ person: 2, agent: -1 }, { person: 0.5 }]);
    expect(lanes.tick).toBe(2);
    expect(lanes.person).toEqual([1, 0.5]);
    expect(lanes.agent).toEqual([0, 0]);
    lanes = pushVoiceSample(lanes, { agent: 0.4 });
    expect(lanes.tick).toBe(3);
    expect(lanes.agent).toEqual([0, 0, 0.4]);
    for (let index = 0; index < VOICE_LANES_CAPACITY + 10; index += 1) {
      lanes = pushVoiceSample(lanes, {});
    }
    expect(lanes.person).toHaveLength(VOICE_LANES_CAPACITY);
  });

  it('measures the pause from thinking to speaking and reports the answer of the turn', () => {
    let lanes = createVoiceLanes();
    lanes = followVoiceStatus(lanes, 'thinking', undefined);
    expect(lanes.pauses).toHaveLength(1);
    lanes = followVoiceStatus(lanes, 'thinking', undefined);
    expect(lanes.pauses).toHaveLength(1);
    for (let index = 0; index < 6; index += 1) {
      lanes = pushVoiceSample(lanes, {});
    }
    expect(pauseMs(lanes.pauses[0], lanes.tick, TURNS)).toBe(540);
    lanes = followVoiceStatus(lanes, 'speaking', 'a2');
    expect(lanes.pauses[0]).toMatchObject({ start: 0, end: 6, turnId: 'a2' });
    expect(pauseMs(lanes.pauses[0], lanes.tick, TURNS)).toBe(1060);

    lanes = followVoiceStatus(lanes, 'thinking', undefined);
    lanes = followVoiceStatus(lanes, 'listening', undefined);
    expect(lanes.pauses).toHaveLength(1);
  });

  it('drops a pause once it scrolls out of the window', () => {
    let lanes = followVoiceStatus(createVoiceLanes(), 'thinking', undefined);
    lanes = pushVoiceSample(lanes, {});
    lanes = followVoiceStatus(lanes, 'speaking', 'a1');
    for (let index = 0; index < VOICE_LANES_CAPACITY + 2; index += 1) {
      lanes = pushVoiceSample(lanes, {});
    }
    expect(lanes.pauses).toEqual([]);
  });

  it('has labels for every text', () => {
    const labels = DEFAULT_VOICE_SESSION_LABELS;
    expect(labels.region('Atlas')).toBe('Voice call with Atlas');
    expect(labels.turns(1)).toBe('1 turn');
    expect(labels.turns(6)).toBe('6 turns');
    expect(labels.pause('1,060 ms', '260 ms', 'Model 53%')).toBe(
      'Answered in 1,060 ms, 260 ms over budget – Model 53%'
    );
    expect(labels.pause('625 ms', null, '')).toBe('Answered in 625 ms');
    expect(labels.stagePart('Model', '220 ms', 35)).toBe('Model: 220 ms, 35% of the wait');
  });

  it('redraws the lanes once a second instead of every sample under reduced motion', () => {
    expect(shownVoiceTick(37, false)).toBe(37);
    expect(shownVoiceTick(37, true)).toBe(33);
    expect([33, 34, 43].map((tick) => shownVoiceTick(tick, true))).toEqual([33, 33, 33]);
    expect(shownVoiceTick(44, true)).toBe(44);
  });
});
