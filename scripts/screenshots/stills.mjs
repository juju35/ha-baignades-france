import { mkdirSync } from "node:fs";
import { chromium, webkit } from 'playwright';
import { preview } from './preview.mjs';
import { recordGif } from './gif.mjs';
mkdirSync("screenshots",{recursive:true});
const browser = await (process.env.WEBKIT ? webkit : chromium).launch({executablePath:process.env.BROWSER_PATH,args:process.env.WEBKIT?[]:["--disable-partial-raster"]});
try {
  for (const dark of [false, true]) {
    for (const mini of [false, true]) {
      const page = await preview(browser, mini, dark);
      const save = (name) =>
        page.locator('ha-card').screenshot({ path: 'screenshots/' + name + (dark ? '-dark' : '') + '.png', animations: 'disabled' });
      await save(mini ? 'mini' : 'comparison');
      if (!mini) {
        await recordGif(page, 'baignades-card', `screenshots/seaside${dark ? '-dark' : ''}.gif`, 9000);
        await page.locator("[data-site='1']").click();
        await save('history');
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}
