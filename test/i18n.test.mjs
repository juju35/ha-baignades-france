import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './source.mjs';
import { parse } from 'css-tree';
const { STRINGS, styles: css, scene, cards, discover } = load();
import { readFileSync } from 'node:fs';
test('translation parity and no filled buttons', () => {
  assert.equal(Object.keys(STRINGS).length, 22);
  for (const [code, table] of Object.entries(STRINGS)) {
    assert.deepEqual(Object.keys(table), Object.keys(STRINGS.en));
    assert.ok(Object.values(table).every(Boolean));
    assert.ok(JSON.parse(readFileSync(`custom_components/baignades_france/translations/${code}.json`)).config);
  }
  assert.match(css, /button\{[^}]*background:transparent/);
  assert.match(css, /button:hover\{[^}]*8%,transparent/);
});
test('built CSS, scenes and picker contracts', () => {
  parse(css, {
    onParseError: (error) => {
      throw error;
    },
  });
  assert.match(css, /button\{border:1px solid color-mix/);
  assert.equal(cards.length, 2);
  assert.ok(cards.every((c) => c.preview));
  assert.equal(
    new Set(
      [true, false].flatMap((dark) =>
        [true, false].flatMap((alert) => [true, false].map((mini) => scene(dark, alert, mini))),
      ),
    ).size,
    8,
  );
  const state = { attributes: { sites: [], report_year: 2025 } };
  const ids = ['sensor.hidden', 'sensor.config', 'sensor.diag', 'sensor.renamed'];
  assert.equal(
    discover({
      states: Object.fromEntries(ids.map((id) => [id, state])),
      entities: {
        'sensor.hidden': { hidden: true },
        'sensor.config': { entity_category: 'config' },
        'sensor.diag': { entity_category: 'diagnostic' },
      },
    }),
    'sensor.renamed',
  );
});
