import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_VOICE_SESSION_COMPONENT_TOKENS = {
  'voice-session-agent-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the agent voice lane and of its pause marks in a voice session',
  },
  'voice-session-endpoint-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the endpoint stage in the latency bar and legend of a voice session',
  },
  'voice-session-transcribe-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the transcribe stage in the latency bar and legend of a voice session',
  },
  'voice-session-model-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the model stage in the latency bar and legend of a voice session',
  },
  'voice-session-voice-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the voice stage in the latency bar and legend of a voice session',
  },
  'voice-session-network-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Color of the network stage in the latency bar and legend of a voice session',
  },
  'voice-session-speaker-width': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Width of the speaker column of the transcript and the lanes of a voice session',
  },
  'voice-session-header-gap': {
    component: 'VoiceSession',
    kind: 'length',
    description:
      'Space between the agent mark, the title and the topic in the header of a voice session',
  },
  'voice-session-header-height': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Minimum height of the header row of a voice session',
  },
  'voice-session-header-margin': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Margin around the header row of a voice session',
  },
  'voice-session-header-margin-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Margin around the header row of a voice session narrower than 380px',
  },
  'voice-session-header-padding': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the header row of a voice session',
  },
  'voice-session-header-height-coarse': {
    component: 'VoiceSession',
    kind: 'length',
    description:
      'Minimum height of the header row of a voice session on touch screens, room for the 40px target of the settings icon',
  },
  'voice-session-header-padding-coarse': {
    component: 'VoiceSession',
    kind: 'length',
    description:
      'Padding of the header row of a voice session on touch screens, room for the 40px target of the settings icon',
  },
  'voice-session-header-font-size': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Text size of the title and the topic of a voice session',
  },
  'voice-session-header-line-height': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Line height of the title and the topic of a voice session',
  },
  'voice-session-header-rule-display': {
    component: 'VoiceSession',
    kind: 'other',
    description: 'CSS display of the line under the header of a voice session; none hides it',
  },
  'voice-session-panel-bg': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Background of the turn and the latency panels of a voice session',
  },
  'voice-session-panel-gap': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Space between the turn row, the transcript and the lanes of a voice session',
  },
  'voice-session-panel-padding': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the turn panel of a voice session',
  },
  'voice-session-panel-padding-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the turn panel of a voice session narrower than 380px',
  },
  'voice-session-panel-padding-x': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Side padding of the connection error line of a voice session',
  },
  'voice-session-panel-padding-x-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Side padding of the connection error line of a voice session narrower than 380px',
  },
  'voice-session-words-min-height': {
    component: 'VoiceSession',
    kind: 'length',
    description:
      'Minimum height of the transcript lines of a voice session, so the lanes do not move',
  },
  'voice-session-lanes-offset': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Extra space above the voice lanes of a voice session',
  },
  'voice-session-latency-gap': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Space between the latency number, the bar and the legend of a voice session',
  },
  'voice-session-latency-padding': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the latency panel of a voice session',
  },
  'voice-session-latency-padding-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the latency panel of a voice session narrower than 380px',
  },
  'voice-session-number-font-size': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Text size of the voice to voice number of a voice session',
  },
  'voice-session-number-line-height': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Line height of the voice to voice number of a voice session',
  },
  'voice-session-number-letter-spacing': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Letter spacing of the voice to voice number of a voice session',
  },
  'voice-session-badge-offset': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Top offset of the budget badge next to the voice to voice number',
  },
  'voice-session-legend-columns': {
    component: 'VoiceSession',
    kind: 'other',
    description:
      'CSS grid-template-columns of the latency legend of a voice session wider than 380px; equal columns put each value at the end of its column',
  },
  'voice-session-legend-gap': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Row and column gap of the latency legend of a voice session',
  },
  'voice-session-legend-gap-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Row and column gap of the latency legend of a voice session narrower than 380px',
  },
  'voice-session-legend-icon-gap': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Gap between the stage icon and its name in the latency legend of a voice session',
  },
  'voice-session-pause-font-size': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Font size of the pause label between the voices on the lanes of a voice session',
  },
  'voice-session-wave-opacity': {
    component: 'VoiceSession',
    kind: 'number',
    description: 'Opacity of the bars of both voice waves on the lanes of a voice session',
  },
  'voice-session-pause-color': {
    component: 'VoiceSession',
    kind: 'color',
    description: 'Text color of a finished pause label on the lanes of a voice session',
  },
  'voice-session-stat-color': {
    component: 'VoiceSession',
    kind: 'color',
    description:
      'Text color of the call time, turns and P50 chips in the footer of a voice session',
  },
  'voice-session-legend-offset': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Extra space above the latency legend of a voice session',
  },
  'voice-session-footer-height': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Minimum height of the footer with the call totals and actions of a voice session',
  },
  'voice-session-footer-height-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Minimum height of the footer of a voice session narrower than 380px',
  },
  'voice-session-footer-padding': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the footer with the call totals and actions of a voice session',
  },
  'voice-session-footer-padding-narrow': {
    component: 'VoiceSession',
    kind: 'length',
    description: 'Padding of the footer of a voice session narrower than 380px',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_VOICE_SESSION_TOKEN_FILES: AeComponentTokenFiles = {
  VoiceSession: {
    prefix: 'voice-session-',
    files: ['voice/VoiceSession/VoiceSession.module.css'],
  },
};
