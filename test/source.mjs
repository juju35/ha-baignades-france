import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
export const source = readFileSync('custom_components/baignades_france/frontend/baignades-card.js', 'utf8');
export function load() {
  const registry = new Map();
  const sandbox = {
    HTMLElement: class {},
    window: {},
    customElements: { get: (name) => registry.get(name), define: (name, cls) => registry.set(name, cls) },
  };
  return runInNewContext(
    source + '\n;({STRINGS,styles,scene,cards:window.customCards,discover:BaignadesCard.discover})',
    sandbox,
  );
}
