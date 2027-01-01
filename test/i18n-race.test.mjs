import { execFileSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright';
import { source } from './source.mjs';
import { splitI18n } from '../scripts/i18n-split.mjs';

test('a failed language request recovers on both a card and its editor', async () => {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch({ executablePath: process.env.BROWSER_PATH });
  const outDir = mkdtempSync(join(tmpdir(), 'baignades-i18n-'));
  try {
    const { code } = splitI18n(source, { stem: 'baignades-card', version: '1.0.0', outDir, module: true });
    const main = join(outDir, 'baignades-card.js');
    writeFileSync(main, code);
    execFileSync(process.execPath, ['scripts/minify.mjs', outDir]);
    const page = await browser.newPage({ locale: 'en-US' });
    let attempts = 0;
    await page.route('https://dashboard.test/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<script type="module" src="/baignades-card.js"></script><body></body>',
        });
      if (path === '/baignades-card.js')
        return route.fulfill({ contentType: 'text/javascript', body: readFileSync(main) });
      if (path === '/baignades-card.i18n.fr.js') {
        if (++attempts === 1) return route.fulfill({ status: 503, body: 'Unavailable' });
        return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(outDir, path.slice(1))) });
      }
      return route.abort();
    });
    await page.goto('https://dashboard.test/');
    await page.evaluate(async () => {
      await customElements.whenDefined('baignades-card');
      for (const name of ['baignades-card', 'baignades-card-editor']) {
        const el = document.createElement(name);
        document.body.append(el);
        el.setConfig({});
        el.hass = { language: 'fr', states: {} };
      }
    });
    await page.waitForFunction(
      () =>
        document.querySelector('baignades-card').shadowRoot.textContent.includes('Baignades à proximité') &&
        document.querySelector('ha-form').schema.at(-1).selector.select.options[2].label === 'Nuit',
      null,
      { timeout: 6500 },
    );
    assert.equal(attempts, 2);
  } finally {
    await browser.close();
    rmSync(outDir, { recursive: true, force: true });
  }
});
