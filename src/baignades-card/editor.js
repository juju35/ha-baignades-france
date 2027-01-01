import { STRINGS } from "./i18n/strings.js";
export class BaignadesEditor extends HTMLElement {
  setConfig(config) {
    this.config = config;
    this.draw();
  }
  set hass(value) {
    this._hass = value;
    this.draw();
  }
  draw() {
    if (!this.config || !this._hass) return;
    if (!this.form) {
      this.form = document.createElement('ha-form');
      this.form.addEventListener('value-changed', (e) =>
        this.dispatchEvent(
          new CustomEvent('config-changed', {
            detail: { config: { ...this.config, ...e.detail.value } },
            bubbles: true,
            composed: true,
          }),
        ),
      );
      this.append(this.form);
    }
    const lang = this._hass.language || 'en';
    const table = STRINGS[lang] || STRINGS[lang.split('-')[0]];
    const t = table?.day ? table : STRINGS.en;
    if (this.labels !== t || this.dayLabel !== t.day) {
      this.dayLabel = t.day;
      this.labels = t;
      this.form.computeLabel = (field) => t[field.name];
      const options = ['auto', 'day', 'night'].map((value) => ({ value, label: t[value] }));
      this.form.schema = [
        { name: 'entity', selector: { entity: { domain: 'sensor', integration: 'baignades_france' } } },
        { name: 'title', selector: { text: {} } },
        { name: 'animations', selector: { boolean: {} } },
        { name: 'illustration_theme', selector: { select: { options } } },
      ];
    }
    this.form.hass = this._hass;
    this.form.data = { animations: true, illustration_theme: 'auto', ...this.config };
  }
}
