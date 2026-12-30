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
  window.customCards.push({ type, name, preview: true, description: `${name} · v${BAIGNADES_CARD_VERSION}` });
}
