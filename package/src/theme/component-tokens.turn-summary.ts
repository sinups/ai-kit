import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const token = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'TurnSummary', kind, description }) satisfies AeComponentTokenMeta;

export const TURN_SUMMARY_COMPONENT_TOKENS = {
  'turn-summary-color': token('color', 'Color of the end-of-turn line: its text and its mark'),
  'turn-summary-font-size': token('length', 'Font size of the end-of-turn line'),
  'turn-summary-line-height': token('length', 'Line height of the end-of-turn line'),
  'turn-summary-numeric': token(
    'other',
    'Numeric variant of the end-of-turn line; tabular-nums keeps the time from jumping'
  ),
  'turn-summary-value-weight': token(
    'number',
    'Font weight of the time inside the end-of-turn line'
  ),
  'turn-summary-value-color': token('color', 'Color of the time inside the end-of-turn line'),
  'turn-summary-separator-color': token(
    'color',
    'Color of the dots between the parts of the end-of-turn line'
  ),
  'turn-summary-icon-size': token(
    'length',
    'Width and height of the clock and of the running ring of the end-of-turn line'
  ),
  'turn-summary-icon-color': token(
    'color',
    'Color of the clock and of the running ring of the end-of-turn line'
  ),
  'turn-summary-running-color': token(
    'color',
    'Color of the running ring of the end-of-turn line, the icon color when unset'
  ),
  'turn-summary-loader-display': token(
    'other',
    'Display of the Mantine loader shown while background tasks run, none hides it'
  ),
  'turn-summary-spinner-display': token(
    'other',
    'Display of the kit ring shown while background tasks run, inline-block shows it'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TURN_SUMMARY_TOKEN_FILES: AeComponentTokenFiles = {
  TurnSummary: {
    prefix: 'turn-summary-',
    files: ['TurnSummary/TurnSummary.module.css'],
  },
};
