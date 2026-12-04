import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_VOICE_COMPONENT_TOKENS = {
  'mic-button-size': {
    component: 'MicButton',
    kind: 'length',
    description: 'Width and height of the microphone button',
  },
  'mic-button-radius': {
    component: 'MicButton',
    kind: 'length',
    description: 'Corner radius of the microphone button',
  },
  'mic-button-ring-radius': {
    component: 'MicButton',
    kind: 'length',
    description: 'Corner radius of the level ring around the microphone button while it listens',
  },
  'mic-button-ring-bg': {
    component: 'MicButton',
    kind: 'color',
    description: 'Color of the level ring around the microphone button while it listens',
  },
  'mic-button-ring-duration': {
    component: 'MicButton',
    kind: 'duration',
    description: 'Duration of the level ring following a new input level',
  },
  'mic-button-ring-easing': {
    component: 'MicButton',
    kind: 'other',
    description: 'Timing function of the level ring following a new input level',
  },
  'mic-button-ring-scale': {
    component: 'MicButton',
    kind: 'number',
    description:
      'How much the level ring grows past the button at full level, as a share of its size',
  },
  'mic-button-pulse-easing': {
    component: 'MicButton',
    kind: 'other',
    description: 'Timing function of the icon pulse while the microphone is requested',
  },
  'mic-button-hover-bg': {
    component: 'MicButton',
    kind: 'color',
    description: 'Background of the idle microphone button on hover',
  },
  'voice-level-user-color': {
    component: 'VoiceLevel',
    kind: 'color',
    description: 'Color of the level bars of the microphone (source user)',
  },
  'voice-level-assistant-color': {
    component: 'VoiceLevel',
    kind: 'color',
    description: 'Color of the level bars of speech the app plays (source assistant)',
  },
  'voice-level-gap': {
    component: 'VoiceLevel',
    kind: 'length',
    description: 'Space between the level bars',
  },
  'voice-level-bar-width': {
    component: 'VoiceLevel',
    kind: 'length',
    description: 'Width of one level bar',
  },
  'voice-level-bar-radius': {
    component: 'VoiceLevel',
    kind: 'length',
    description: 'Corner radius of one level bar',
  },
  'voice-level-floor': {
    component: 'VoiceLevel',
    kind: 'number',
    description: 'Share of the full height a bar keeps at level 0, from 0 to 1',
  },
  'voice-level-duration': {
    component: 'VoiceLevel',
    kind: 'duration',
    description: 'Duration of a bar following a new level',
  },
  'voice-level-easing': {
    component: 'VoiceLevel',
    kind: 'other',
    description: 'Timing function of a bar following a new level',
  },
  'speaking-indicator-shimmer-display': {
    component: 'SpeakingIndicator',
    kind: 'other',
    description: 'CSS display of the shimmering "Speaking" caption; none hides it',
  },
  'speaking-indicator-caption-display': {
    component: 'SpeakingIndicator',
    kind: 'other',
    description:
      'CSS display of the still "Speaking" caption shown instead of the shimmer; none hides it',
  },
  'speaking-indicator-stop-radius': {
    component: 'SpeakingIndicator',
    kind: 'length',
    description: 'Corner radius of the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-color': {
    component: 'SpeakingIndicator',
    kind: 'color',
    description: 'Color of the square on the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-hover-color': {
    component: 'SpeakingIndicator',
    kind: 'color',
    description:
      'Color of the square on the stop button of the speaking indicator on hover or press',
  },
  'speaking-indicator-stop-width': {
    component: 'SpeakingIndicator',
    kind: 'length',
    description:
      'Width of the stop button of the speaking indicator; auto lets it grow to its caption',
  },
  'speaking-indicator-stop-padding': {
    component: 'SpeakingIndicator',
    kind: 'length',
    description: 'Padding of the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-gap': {
    component: 'SpeakingIndicator',
    kind: 'length',
    description:
      'Space between the square and the caption on the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-bg': {
    component: 'SpeakingIndicator',
    kind: 'color',
    description: 'Background of the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-hover-bg': {
    component: 'SpeakingIndicator',
    kind: 'color',
    description: 'Background of the stop button of the speaking indicator on hover or press',
  },
  'speaking-indicator-stop-shadow': {
    component: 'SpeakingIndicator',
    kind: 'shadow',
    description: 'Shadow ring of the stop button of the speaking indicator',
  },
  'speaking-indicator-stop-hover-shadow': {
    component: 'SpeakingIndicator',
    kind: 'shadow',
    description: 'Shadow ring of the stop button of the speaking indicator on hover',
  },
  'speaking-indicator-stop-caption-display': {
    component: 'SpeakingIndicator',
    kind: 'other',
    description:
      'CSS display of the visible labels.stopCaption word on the stop button; none leaves only the square',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_VOICE_TOKEN_FILES: AeComponentTokenFiles = {
  MicButton: {
    prefix: 'mic-button-',
    files: ['voice/MicButton/MicButton.module.css'],
  },
  VoiceLevel: {
    prefix: 'voice-level-',
    files: ['voice/VoiceLevel/VoiceLevel.module.css'],
  },
  SpeakingIndicator: {
    prefix: 'speaking-indicator-',
    files: ['voice/SpeakingIndicator/SpeakingIndicator.module.css'],
  },
};
