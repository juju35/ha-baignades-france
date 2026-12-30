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
      this.form.schema = [
        { name: 'entity', selector: { entity: { domain: 'sensor' } } },
        { name: 'title', selector: { text: {} } },
        { name: 'illustration_theme', selector: { select: { options: ['day', 'night'] } } },
      ];
      this.form.computeLabel = (field) =>
        this._hass.localize?.('ui.panel.lovelace.editor.card.generic.' + field.name) || field.name;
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
    this.form.hass = this._hass;
    this.form.data = this.config;
  }
}
