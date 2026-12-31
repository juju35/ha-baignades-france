import { resolve } from 'node:path';
export async function preview(browser, mini, dark, width = 410, language = process.env.PREVIEW_LANG || 'en') {
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  await page.setContent(
    '<style>body{margin:0}ha-card{background:white;border-radius:16px}body.dark baignades-card,body.dark baignades-mini-card{--ha-card-background:#1b2833;--primary-text-color:#eef6ff}</style>',
  );
  await page.evaluate(() => {
    customElements.define(
      'ha-card',
      class extends HTMLElement {
        constructor() {
          super();
          const root = this.attachShadow({ mode: 'open' });
          queueMicrotask(() => root.append(document.createElement('slot')));
        }
      },
    );
  });
  await page.addScriptTag({ path: resolve('custom_components/baignades_france/frontend/baignades-card.js') });
  await page.evaluate(
    ({ mini, dark, language }) => {
      document.body.classList.toggle('dark', dark);
      const names =
        language === 'en'
          ? ['Pine Beach', 'Fort Cove', 'Willow Lake', 'Sandy Bay', 'Dune Pond']
          : ['Plage des Pins', 'Anse du Fort', 'Lac des Saules', 'Baie des Sables', 'Étang des Dunes'];
      const sites = names.map((name, i) => ({
        name,
        id: String(i),
        km: [1.8, 4.2, 8.6, 10, 14][i],
        samples:
          i === 2
            ? []
            : [16, 9, 2].map((day, j) => ({
                date: '2025-07-' + String(day).padStart(2, '0'),
                ecoli: [46, 120, 31][j] + i * 27,
                enterococci: j ? 24 + i : '≤15',
              })),
        closures: i === 1 ? [{ date: '2025-07-10', end: '2025-07-12' }] : [],
      }));
      for (const [i, site] of sites.entries()) {
        site.bulletin =
          i === 2
            ? { unavailable: true }
            : {
                checked: '2026-07-18T09:00:00Z',
                season: i !== 4,
                flagged: i === 1,
                results: [
                  { date: '2026-07-17', grade: ['good', 'poor', 'pending', 'fair', 'pending'][i] },
                  { date: '2026-07-10', grade: 'good' },
                ],
                notices: i === 1 ? [{ date: '2026-07-17', end: null }] : [],
              };
      }
      window.mock = {
        language,
        themes: { darkMode: dark },
        states: { 'sensor.baignades_france': { state: '5', attributes: { sites, report_year: 2025 } } },
      };
      // As Home Assistant does: a new state object for the entity that changed.
      window.update = () => {
        const [[id, state]] = Object.entries(window.mock.states);
        window.mock.states = { [id]: { ...state } };
        window.card.hass = { ...window.mock };
      };
      window.card = document.createElement(mini ? 'baignades-mini-card' : 'baignades-card');
      document.body.append(window.card);
      window.card.setConfig({ entity: 'sensor.baignades_france' });
      window.card.hass = window.mock;
    },
    { mini, dark, language },
  );
  return page;
}
