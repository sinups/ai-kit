import { writeFileSync } from 'node:fs';
import { AE_COMPONENT_TOKENS } from '../package/src/theme/component-tokens';
import { AE_TOKENS } from '../package/src/theme/tokens';
import frozen from '../package/src/theme/__frozen__/public-tokens.json';

const current = [...AE_TOKENS, ...Object.keys(AE_COMPONENT_TOKENS)];
const names = [...new Set([...(frozen as string[]), ...current])].sort();
writeFileSync(
  new URL('../package/src/theme/__frozen__/public-tokens.json', import.meta.url),
  `${JSON.stringify(names, null, 1)}\n`,
);
console.log(`${names.length} public tokens frozen`);
