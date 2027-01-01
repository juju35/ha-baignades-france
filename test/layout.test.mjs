import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { preview } from '../scripts/screenshots/preview.mjs';
test('charter, same content, redraw, scroll and mini', async () => {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch({ executablePath: process.env.BROWSER_PATH });
  try {
    for (const mini of [false, true]) {
      const page = await preview(browser, mini, mini, 320, 'fr');
      if (mini) await page.locator('[data-toggle]').click();
      assert.deepEqual(
        await page.evaluate(() => {
          const root = window.card.shadowRoot;
          const q = (s) => root.querySelector(s);
          const list = q('.list');
          list.scrollTop = 30;
          const host = q('ha-card');
          window.mock.states['sensor.baignades_france'].attributes.sites[0].km = 1.801;
          window.update();
          const stable = list === q('.list');
          window.card.hass = { ...window.mock, themes: { darkMode: !window.mock.themes.darkMode } };
          return [
            stable,
            host === q('ha-card'),
            q('.list').scrollTop,
            getComputedStyle(q('.tile')).borderRadius,
            q('header i').offsetWidth,
            q('.sea').getBoundingClientRect().height,
            host.scrollWidth,
          ];
        }),
        [true, true, 30, '10px', 40, 90, 320],
      );
      await page.locator("[data-site='1']").click();
      assert.match(await page.locator('.list').innerText(), /Interdictions/);
      assert.match(await page.locator('.list').innerText(), /Interdiction signalée/);
      assert.match(await page.locator('.list').innerText(), /Mauvais/);
      await page.locator('[data-back]').click();
      await page.evaluate(() => {
        const s = window.mock.states['sensor.baignades_france'].attributes.sites[1];
        s.bulletin.season = false;
        s.bulletin.url = 'javascript:alert(1)';
        window.update();
      });
      assert.equal(await page.locator('header.alert').count(), 0);
      await page.locator("[data-site='1']").click();
      assert.match(await page.locator('.list').innerText(), /Hors saison/);
      assert.equal(await page.locator('a').count(), 0);
      await page.locator('[data-back]').click();
      assert.equal(await page.locator('[data-site]').count(), 5);
      if (mini) {
        await page.mouse.click(10, 890);
        assert.equal(await page.locator('main').count(), 0);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
test('100 unchanged updates, delayed slots, editor and page scroll', async () => {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch({ executablePath: process.env.BROWSER_PATH });
  try {
    for (const mini of [false, true]) {
      const page = await preview(browser, mini, false, 375, 'fr');
      if (mini) await page.locator('[data-toggle]').click();
      const result = await page.evaluate(async () => {
        const { card, mock } = window,
          root = card.shadowRoot;
        const frame = () =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        document.documentElement.style.overflowAnchor = 'none';
        document.body.style.paddingTop = '1800px';
        window.scrollTo(0, document.documentElement.scrollHeight);
        await frame();
        const host = root.querySelector('ha-card'),
          first = root.querySelector('.tile');
        const observer = new MutationObserver(() => {});
        observer.observe(root, { childList: true, attributes: true, characterData: true, subtree: true });
        const top = window.scrollY,
          height = host.offsetHeight;
        for (let i = 0; i < 100; i++) {
          mock.states['sensor.baignades_france'].attributes.sites[0].km = 1.8 + i * 1e-5;
          window.update();
          if (i < 10 && height !== host.offsetHeight) throw Error('height changed');
        }
        const writes = observer.takeRecords().length;
        observer.disconnect();
        const stable = first === root.querySelector('.tile');
        mock.states['sensor.baignades_france'].attributes.sites[0].km = 5;
        window.update();
        await frame();
        const editor = card.constructor.getConfigElement();
        editor.setConfig({});
        editor.hass = mock;
        const form = editor.querySelector('ha-form');
        return [
          writes,
          stable,
          host === root.querySelector('ha-card'),
          first !== root.querySelector('.tile'),
          top > 0 && window.scrollY === top,
          form.schema.at(-1).selector.select.options[2].label,
        ];
      });
      assert.deepEqual(result, [0, true, true, true, true, 'Nuit']);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
test('90 px header, keyboard focus and no work for the other entities', async () => {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch({ executablePath: process.env.BROWSER_PATH });
  try {
    for (const width of [320, 375, 520]) {
      const page = await preview(browser, true, false, width, 'fr');
      const read = () =>
        page.evaluate(() => {
          const { shadowRoot: root } = window.card;
          const box = (s) => root.querySelector(s).getBoundingClientRect();
          return [root.querySelector('ha-card').offsetHeight, box('header').height, box('.zoom').width];
        });
      assert.deepEqual(await read(), [90, 90, 24]);
      const focused = () => page.evaluate(() => Object.keys(window.card.shadowRoot.activeElement?.dataset ?? {})[0]);
      await page.locator('[data-toggle]').press('Enter');
      assert.equal(await focused(), 'toggle');
      await page.locator("[data-site='1']").press('Enter');
      assert.equal(await focused(), 'back');
      await page.locator('[data-back]').press('Enter');
      assert.equal(await page.evaluate(() => window.card.shadowRoot.activeElement?.dataset.site), '1');
      const reads = await page.evaluate(() => {
        let count = 0;
        const state = window.mock.states['sensor.baignades_france'];
        const { attributes } = state;
        Object.defineProperty(state, 'attributes', { get: () => (count++, attributes) });
        for (let i = 0; i < 100; i++) window.card.hass = { ...window.mock, states: { ...window.mock.states, x: { i } } };
        return count;
      });
      assert.equal(reads, 0);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});
