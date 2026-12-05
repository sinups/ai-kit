import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const tone = (n: number, hue: string): AeComponentTokenMeta => ({
  component: 'ExtractionSourceMap',
  kind: 'color',
  description: `Colour number ${n} that pairs words and fields of a source map, ${hue} by default`,
});

export const NEW_SOURCE_MAP_COMPONENT_TOKENS = {
  'source-map-tone-1': tone(1, 'blue'),
  'source-map-tone-2': tone(2, 'violet'),
  'source-map-tone-3': tone(3, 'teal'),
  'source-map-tone-4': tone(4, 'orange'),
  'source-map-tone-5': tone(5, 'pink'),
  'source-map-gutter': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Space between the input card and the fields card where the lines run',
  },
  'source-map-card-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Surface of the input and fields cards of a source map and the fill of line ends',
  },
  'source-map-card-padding': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Padding of the input and fields cards around their header and body',
  },
  'source-map-head-height': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Least height of the header of each source map card',
  },
  'source-map-head-padding': {
    component: 'ExtractionSourceMap',
    kind: 'other',
    description: 'Padding of the header with the icon, the name and the summary',
  },
  'source-map-head-gap': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Space between the icon tile, the name and the summary in a card header',
  },
  'source-map-who-direction': {
    component: 'ExtractionSourceMap',
    kind: 'other',
    description: 'Whether the name and its description sit in a row or stack in a card header',
  },
  'source-map-who-align': {
    component: 'ExtractionSourceMap',
    kind: 'other',
    description: 'Alignment of the name and its description in a card header',
  },
  'source-map-who-gap': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Space between the name and its description in a card header',
  },
  'source-map-name-font-size': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Text size of the source and extractor names in the card headers',
  },
  'source-map-summary-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Fill of the summary tag that counts the fields found in the input',
  },
  'source-map-summary-color': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Text colour of the summary tag that counts the fields found in the input',
  },
  'source-map-well-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Fill behind the input text and behind the list of fields',
  },
  'source-map-well-border-top': {
    component: 'ExtractionSourceMap',
    kind: 'other',
    description: 'Line between a card header and its body, as a border shorthand',
  },
  'source-map-well-radius': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Corner radius of the body that holds the text or the fields',
  },
  'source-map-well-shadow': {
    component: 'ExtractionSourceMap',
    kind: 'shadow',
    description: 'Inner ring of the body that holds the text or the fields',
  },
  'source-map-text-max-height': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Tallest the input text grows before it scrolls inside its card',
  },
  'source-map-text-padding': {
    component: 'ExtractionSourceMap',
    kind: 'other',
    description: 'Padding around the title, the meta line and the input text',
  },
  'source-map-text-color': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Colour of the input text outside the marked words',
  },
  'source-map-text-font-size': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Text size of the input text',
  },
  'source-map-doc-title-font-size': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Text size of the title above the input text',
  },
  'source-map-doc-title-line-height': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Line height of the title above the input text',
  },
  'source-map-doc-meta-font-size': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Text size of the meta line under the title of the input',
  },
  'source-map-mark-radius': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Corner radius of the marked words a field came from',
  },
  'source-map-fields-padding': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Padding around the list of extracted fields',
  },
  'source-map-fields-gap': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Space between the rows of extracted fields',
  },
  'source-map-row-height': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Height of a field row under a mouse pointer',
  },
  'source-map-row-lit-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Fill of the field row that is pointed at or focused',
  },
  'source-map-row-lit-shadow': {
    component: 'ExtractionSourceMap',
    kind: 'shadow',
    description: 'Shadow of the field row that is pointed at or focused',
  },
  'source-map-row-selected-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description: 'Fill of the pinned field row',
  },
  'source-map-row-selected-shadow': {
    component: 'ExtractionSourceMap',
    kind: 'shadow',
    description:
      'Shadow of the pinned field row, which also shows a 2px bar in the colour of its words',
  },
  'source-map-key-radius': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Corner radius of the key chip of a field',
  },
  'source-map-value-font-size': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Text size of an extracted value',
  },
  'source-map-chip-bg': {
    component: 'ExtractionSourceMap',
    kind: 'color',
    description:
      'Fill of the chip that says where a value came from or that it is not in the input',
  },
  'source-map-chip-shadow': {
    component: 'ExtractionSourceMap',
    kind: 'shadow',
    description:
      'Ring of the chip that says where a value came from or that it is not in the input',
  },
  'source-map-chip-radius': {
    component: 'ExtractionSourceMap',
    kind: 'length',
    description: 'Corner radius of the origin chip and the Not in input chip',
  },
  'source-map-wire-width': {
    component: 'ExtractionSourceMap',
    kind: 'number',
    description: 'Stroke width of a line from the words to their field at rest',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_SOURCE_MAP_TOKEN_FILES: AeComponentTokenFiles = {
  ExtractionSourceMap: {
    prefix: 'source-map-',
    files: [
      'ExtractionSourceMap/ExtractionSourceMap.module.css',
      'ExtractionSourceMap/ExtractionSourceMap.tsx',
    ],
  },
};
