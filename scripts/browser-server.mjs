import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const server = await chromium.launchServer({ channel: 'chrome', headless: true });
writeFileSync(process.argv[2] ?? '.browser-ws', server.wsEndpoint());
console.log(server.wsEndpoint());
