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
          window.card.hass = { ...window.mock };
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
        window.card.hass = { ...window.mock };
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
