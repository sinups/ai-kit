import type React from 'react';
import type { AgentDefinition } from '../../agents/types';

export type VoiceSessionStatus = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'ended';

export type VoiceSpeaker = 'person' | 'agent';

export type VoiceLatencyStage = 'endpoint' | 'transcribe' | 'model' | 'voice' | 'network';

/** Milliseconds each stage of one answer took, from the end of the person's speech to the agent's first sound */
export type VoiceLatency = Partial<Record<VoiceLatencyStage, number>>;

export interface VoiceTurn {
  /** Stable identifier */
  id: string;
  /** Who said it */
  speaker: VoiceSpeaker;
  /** The words of the turn, as recognised or as the agent says them */
  text: string;
  /** How many words of `text` are said so far, the rest is shown dimmed; all of them when omitted */
  spokenWords?: number;
  /** The other side cut this turn off */
  interrupted?: boolean;
  /** Agent turns: voice to voice in ms, from the end of the person's speech to the first sound; the sum of `latency` when omitted */
  responseMs?: number;
  /** Agent turns: where the wait went */
  latency?: VoiceLatency;
}

export interface VoiceSessionLevels {
  /** Loudness of the person right now, from 0 to 1 */
  person?: number;
  /** Loudness of the agent right now, from 0 to 1 */
  agent?: number;
}

export type VoiceSessionAgent = Pick<AgentDefinition, 'name' | 'displayName' | 'color' | 'icon'>;

export interface VoiceSessionPerson {
  /** Name on the lane and in the transcript */
  name: string;
  /** Photo before the name; initials in a circle without one */
  avatarUrl?: string;
}

export interface VoiceSessionSettingItem {
  /** Stable identifier */
  id: string;
  /** Text of the item */
  label: string;
  /** Icon before the label, about 16px */
  icon?: React.ReactNode;
  /** Makes the item a check item that keeps the menu open and is read as checked or not; `true` shows the check */
  checked?: boolean;
  /** Called when the item is picked */
  onSelect?: () => void;
}

export interface VoiceSessionSettingsSection {
  /** Heading of the section */
  title?: string;
  /** One item of the section is on at a time: its check items are read as radio buttons, `false` by default */
  exclusive?: boolean;
  /** Items of the section */
  items: VoiceSessionSettingItem[];
}

export interface VoiceSessionLabels {
  /** Accessible name of the card, `Voice call with {name}` */
  region: (agentName: string) => string;
  /** The person when `person` is not set */
  you: string;
  /** Number of the current turn */
  turn: (index: number) => string;
  /** Status `connecting` */
  connecting: string;
  /** Status `listening` */
  listening: string;
  /** Status `thinking` */
  thinking: string;
  /** Status `speaking` */
  speaking: string;
  /** Status `ended` */
  ended: string;
  /** Status while paused */
  paused: string;
  /** Status while `error` is set */
  disconnected: string;
  /** Chip after a turn the other side cut off */
  interrupted: string;
  /** Transcript before anyone has spoken */
  emptyTranscript: string;
  /** Under the latency while no agent turn has finished */
  waitingForAnswer: string;
  /** Unit after the big latency number when `formatMs` is the default one */
  unit: string;
  /** Big latency number before any answer is measured */
  noValue: string;
  /** Label after the big latency number */
  voiceToVoice: string;
  /** Budget badge when the answer was fast enough */
  under: (ms: string) => string;
  /** Budget badge when the answer took too long */
  over: (ms: string) => string;
  /** Budget badge while the agent thinks */
  measuring: string;
  /** Stage `endpoint`: deciding the person stopped talking */
  endpoint: string;
  /** Stage `transcribe`: speech to text */
  transcribe: string;
  /** Stage `model`: the model until its first token */
  model: string;
  /** Stage `voice`: text to speech until the first sound */
  voice: string;
  /** Stage `network`: transport both ways */
  network: string;
  /** Accessible name of the latency bar */
  latencyBar: (total: string, budget: string, parts: string) => string;
  /** Read for a legend item */
  stagePart: (stage: string, ms: string, percent: number) => string;
  /** Read for a pause label on the lanes */
  pause: (ms: string, overBy: string | null, parts: string) => string;
  /** Muted words after the pause value in its tooltip */
  pauseCaption: string;
  /** Turns chip in the footer */
  turns: (count: number) => string;
  /** Median chip in the footer */
  median: (ms: string) => string;
  /** Accessible name of the call time chip */
  callTime: string;
  /** Pause button */
  pauseCall: string;
  /** Resume button */
  resumeCall: string;
  /** Barge in button */
  bargeIn: string;
  /** Accessible name of the settings button and menu */
  settings: string;
  /** Read for a finished turn, `Atlas: …` */
  said: (speaker: string, text: string) => string;
}

export const DEFAULT_VOICE_SESSION_LABELS: VoiceSessionLabels = {
  region: (agentName) => `Voice call with ${agentName}`,
  you: 'You',
  turn: (index) => `Turn ${index}`,
  connecting: 'Connecting',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  ended: 'Call ended',
  paused: 'Paused',
  disconnected: 'Disconnected',
  interrupted: 'Interrupted',
  emptyTranscript: 'The words show up here as they are spoken.',
  waitingForAnswer: 'Waiting for the first answer.',
  unit: 'ms',
  noValue: '—',
  voiceToVoice: 'voice to voice',
  under: (ms) => `${ms} under`,
  over: (ms) => `${ms} over`,
  measuring: 'Measuring',
  endpoint: 'Endpoint',
  transcribe: 'Transcribe',
  model: 'Model',
  voice: 'Voice',
  network: 'Network',
  latencyBar: (total, budget, parts) => `${total} of a ${budget} budget: ${parts}`,
  stagePart: (stage, ms, percent) => `${stage}: ${ms}, ${percent}% of the wait`,
  pause: (ms, overBy, parts) =>
    `Answered in ${ms}${overBy ? `, ${overBy} over budget` : ''}${parts ? ` – ${parts}` : ''}`,
  pauseCaption: 'voice to voice',
  turns: (count) => `${count} ${count === 1 ? 'turn' : 'turns'}`,
  median: (ms) => `P50 ${ms}`,
  callTime: 'Call time',
  pauseCall: 'Pause',
  resumeCall: 'Resume',
  bargeIn: 'Barge in',
  settings: 'Call settings',
  said: (speaker, text) => `${speaker}: ${text}`,
};

export const VOICE_LATENCY_STAGES: VoiceLatencyStage[] = [
  'endpoint',
  'transcribe',
  'model',
  'voice',
  'network',
];

export const VOICE_SAMPLE_MS = 90;

export function formatVoiceNumber(ms: number): string {
  return Math.round(ms).toLocaleString('en-US');
}

export function formatVoiceMs(ms: number): string {
  return `${formatVoiceNumber(ms)} ms`;
}

export function formatCallTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

export function splitWords(text: string): string[] {
  return text.match(/\S+\s*/g) ?? [];
}

export function latencySum(latency: VoiceLatency | undefined): number {
  return VOICE_LATENCY_STAGES.reduce((sum, stage) => sum + Math.max(0, latency?.[stage] ?? 0), 0);
}

export function turnResponseMs(turn: VoiceTurn): number | undefined {
  if (turn.speaker !== 'agent') {
    return undefined;
  }
  if (turn.responseMs !== undefined && Number.isFinite(turn.responseMs)) {
    return Math.max(0, turn.responseMs);
  }
  const sum = latencySum(turn.latency);
  return sum > 0 ? sum : undefined;
}

export function median(values: number[]): number | undefined {
  if (values.length === 0) {
    return undefined;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export interface VoiceLatencySegment {
  stage: VoiceLatencyStage;
  ms: number;
  share: number;
  width: number;
}

export interface VoiceLatencyLayout {
  total: number;
  segments: VoiceLatencySegment[];
  budgetAt: number;
  delta: number;
}

export function layoutLatency(
  latency: VoiceLatency | undefined,
  total: number,
  budgetMs: number
): VoiceLatencyLayout {
  const sum = latencySum(latency);
  const scale = Math.max(budgetMs * 1.25, total, sum, 1);
  const segments = VOICE_LATENCY_STAGES.filter((stage) => (latency?.[stage] ?? 0) > 0).map(
    (stage) => {
      const ms = Math.max(0, latency?.[stage] ?? 0);
      return {
        stage,
        ms,
        share: sum > 0 ? Math.round((ms / sum) * 100) : 0,
        width: (ms / scale) * 100,
      };
    }
  );
  return { total, segments, budgetAt: (budgetMs / scale) * 100, delta: total - budgetMs };
}

export interface VoiceSessionSummary {
  turnNumber: number;
  personTurns: number;
  exchange: VoiceTurn[];
  measured: VoiceTurn | undefined;
  medianMs: number | undefined;
}

export function summarizeVoiceSession(turns: VoiceTurn[]): VoiceSessionSummary {
  const personTurns = turns.filter((turn) => turn.speaker === 'person').length;
  const responses = turns
    .map(turnResponseMs)
    .filter((value): value is number => value !== undefined);
  const measured = [...turns].reverse().find((turn) => turnResponseMs(turn) !== undefined);
  return {
    turnNumber: Math.max(1, personTurns),
    personTurns,
    exchange: turns.slice(-2),
    measured,
    medianMs: median(responses),
  };
}

export function stagePartsText(
  latency: VoiceLatency | undefined,
  labels: Pick<VoiceSessionLabels, VoiceLatencyStage>
): string {
  const segments = layoutLatency(latency, latencySum(latency), 1).segments;
  return [...segments]
    .sort((a, b) => b.ms - a.ms)
    .map((segment) => `${labels[segment.stage]} ${segment.share}%`)
    .join(', ');
}

export interface VoicePause {
  id: number;
  start: number;
  end?: number;
  turnId?: string;
}

export interface VoiceLanesState {
  tick: number;
  person: number[];
  agent: number[];
  pauses: VoicePause[];
  nextPauseId: number;
}

export const VOICE_LANES_CAPACITY = 320;

export const VOICE_REDUCED_STEP = Math.round(1000 / VOICE_SAMPLE_MS);

export function shownVoiceTick(tick: number, reducedMotion: boolean): number {
  return reducedMotion ? Math.floor(tick / VOICE_REDUCED_STEP) * VOICE_REDUCED_STEP : tick;
}

function clampLevel(value: number | undefined): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? (value as number) : 0));
}

export function createVoiceLanes(initial: VoiceSessionLevels[] = []): VoiceLanesState {
  const recent = initial.slice(-VOICE_LANES_CAPACITY);
  return {
    tick: recent.length,
    person: recent.map((sample) => clampLevel(sample.person)),
    agent: recent.map((sample) => clampLevel(sample.agent)),
    pauses: [],
    nextPauseId: 1,
  };
}

export function pushVoiceSample(
  state: VoiceLanesState,
  sample: VoiceSessionLevels
): VoiceLanesState {
  const tick = state.tick + 1;
  const person = [...state.person, clampLevel(sample.person)].slice(-VOICE_LANES_CAPACITY);
  const agent = [...state.agent, clampLevel(sample.agent)].slice(-VOICE_LANES_CAPACITY);
  const oldest = tick - VOICE_LANES_CAPACITY;
  const pauses = state.pauses.filter((pause) => pause.end === undefined || pause.end > oldest);
  return { ...state, tick, person, agent, pauses };
}

export function followVoiceStatus(
  state: VoiceLanesState,
  status: VoiceSessionStatus,
  agentTurnId: string | undefined
): VoiceLanesState {
  const open = state.pauses.find((pause) => pause.end === undefined);
  if (status === 'thinking') {
    if (open) {
      return state;
    }
    return {
      ...state,
      pauses: [...state.pauses, { id: state.nextPauseId, start: state.tick }],
      nextPauseId: state.nextPauseId + 1,
    };
  }
  if (!open) {
    return state;
  }
  if (status === 'speaking') {
    return {
      ...state,
      pauses: state.pauses.map((pause) =>
        pause === open
          ? { ...pause, end: Math.max(state.tick, pause.start + 1), turnId: agentTurnId }
          : pause
      ),
    };
  }
  return { ...state, pauses: state.pauses.filter((pause) => pause !== open) };
}

export function pauseMs(pause: VoicePause, tick: number, turns: VoiceTurn[]): number {
  const turn = pause.turnId ? turns.find((item) => item.id === pause.turnId) : undefined;
  const reported = turn ? turnResponseMs(turn) : undefined;
  return reported ?? ((pause.end ?? tick) - pause.start) * VOICE_SAMPLE_MS;
}
