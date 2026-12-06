import { execFileSync } from 'node:child_process';
import { watch } from 'rollup';
import config from '../rollup.config.mjs';

const watcher = watch({ ...config, watch: { include: 'package/src/**', exclude: ['**/*.test.*', '**/*.story.*'] } });

watcher.on('event', (event) => {
  if (event.code === 'BUNDLE_END') {
    event.result.close();
    execFileSync('npx', ['tsx', 'scripts/prepare-css'], { stdio: 'ignore' });
    console.log(`kit rebuilt in ${event.duration}ms`);
  }
  if (event.code === 'ERROR') {
    console.error(event.error.message);
  }
});
