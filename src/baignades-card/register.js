import { pickerDefine } from "./card-picker.js";
import { BaignadesCard, BaignadesMiniCard } from "./card.js";
import { BaignadesEditor } from "./editor.js";
import { BAIGNADES_CARD_VERSION } from "./core.js";
window.customCards ||= [];
if (!customElements.get('baignades-card-editor')) pickerDefine('baignades-card-editor', BaignadesEditor);
for (const [type, Card, name] of [
  ['baignades-card', BaignadesCard, 'Baignades France'],
  ['baignades-mini-card', BaignadesMiniCard, 'Baignades France Mini'],
]) {
  if (customElements.get(type)) continue;
  pickerDefine(type, Card);
  window.customCards.push({
    type,
    name,
    preview: true,
    description: 'Bathing sites near home in France: water samples, bans and closures.',
    documentationURL: 'https://github.com/juju35/ha-baignades-france',
  });
}
console.info(`%c HA-BAIGNADES-FRANCE %c v${BAIGNADES_CARD_VERSION} `, 'background:#077697;color:#fff;font-weight:700', '');
