import { bulletinView } from "./bulletin.js";
import { STRINGS } from "./i18n/strings.js";
import { escapeText, wave, expand, collapse } from "./core.js";
import { scene } from "./scene.js";
import { styles } from "./styles.js";

// A header written again goes on moving from where it was: every loop counts from the same instant, that of the page.
const keepLoops = (root) => {
  for (const run of root.getAnimations?.() ?? []) if (run.effect.getTiming().iterations === Infinity) run.startTime = 0;
};

export class BaignadesCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement('baignades-card-editor');
  }
  static discover(hass) {
    return Object.keys(hass?.states || {}).find((id) => {
      const meta = hass.entities?.[id];
      const attr = hass.states[id]?.attributes;
      if (!id.startsWith('sensor.') || meta?.hidden || meta?.hidden_by || meta?.entity_category) return false;
      return meta?.platform === 'baignades_france' || (attr?.report_year && Array.isArray(attr.sites));
    });
  }
  getGridOptions() {
    return this.mini && !this.open ? { columns: 6, min_columns: 6 } : { columns: 12, min_columns: 6 };
  }
  static getStubConfig(hass) {
    const entity = BaignadesCard.discover(hass);
    return entity ? { entity } : {};
  }
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${styles}</style><ha-card></ha-card>`;
    this.hostCard = root.querySelector('ha-card');
    root.addEventListener('click', (event) => this.act(event.target));
    root.addEventListener('keydown', (event) => {
      if (event.target.matches('[data-site]') && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.act(event.target);
      }
    });
    this.outside = (e) => {
      if (!e.composedPath().includes(this) && this.open) {
        this.reset();
        this.render();
      }
    };
  }
  connectedCallback() {
    document.addEventListener('click', this.outside);
    this.render();
  }
  disconnectedCallback() {
    document.removeEventListener('click', this.outside);
    this.reset();
    this.render();
  }
  reset() {
    this.open = false;
    this.selected = null;
    this.offset = 0;
  }
  act(target) {
    const row = target.closest('[data-site]');
    if (row) {
      this.offset = this.hostCard.querySelector('.list').scrollTop;
      this.selected = row.dataset.site;
      this.left = this.selected;
    } else if (target.closest('[data-back]')) this.selected = null;
    else if (target.closest('[data-toggle]')) {
      this.open = !this.open;
      this.selected = null;
    } else if (this.mini && !target.closest('a,main')) this.reset();
    this.render();
  }
  setConfig(config) {
    this.shown = null;
    if (config.entity !== this._config?.entity) this.reset();
    this._config = config;
    this.render();
  }
  set hass(value) {
    this._hass = value;
    if (!this._config) return;
    // Home Assistant sends its states several times a second: nothing is computed while those shown are the same.
    const id = this.entityId();
    const shown = [id, value.states?.[id], value.language, value.themes?.darkMode];
    if (this.shown && shown.every((part, i) => part === this.shown[i])) return;
    this.shown = shown;
    this.render();
  }
  get hass() {
    return this._hass;
  }
  // The entity of the options, or the one discovered: looked for again only when it is gone or the entities changed.
  entityId() {
    if (this._config.entity) return this._config.entity;
    const { states = {}, entities } = this._hass;
    const count = Object.keys(states).length;
    if (!states[this.found] || this.registry !== entities || this.count !== count) {
      this.found = BaignadesCard.discover(this._hass);
      this.registry = entities;
      this.count = count;
    }
    return this.found;
  }
  getCardSize() {
    return this.mini && !this.open ? 3 : 8;
  }
  // The keyboard goes on from the same place: the button pressed, « back » once a site is open, or the site left.
  focusAgain(focused, site) {
    const q = (selector) => this.hostCard.querySelector(selector);
    const same = focused.matches('[data-toggle]')
      ? q('[data-toggle]')
      : site
        ? q('[data-back]')
        : [...this.hostCard.querySelectorAll('[data-site]')].find(
            (row) => row.dataset.site === (focused.dataset.site ?? this.left),
          );
    same?.focus({ preventScroll: true });
  }
  render() {
    if (!this._config || !this._hass) return;
    const h = this._hass,
      cfg = this._config;
    const lang = h.language || 'en';
    const table = STRINGS[lang] || STRINGS[lang.split('-')[0]];
    const t = table?.near ? table : STRINGS.en;
    const id = this.entityId();
    const entity = id ? h.states[id] : undefined;
    const available = entity && !['unavailable', 'unknown'].includes(entity.state);
    const sites =
      available && Array.isArray(entity.attributes.sites)
        ? entity.attributes.sites.filter((s) => s && Array.isArray(s.samples) && Array.isArray(s.closures))
        : [];
    const site = sites.find((s) => s.id === this.selected);
    const night = ['day', 'night'].includes(cfg.illustration_theme)
      ? cfg.illustration_theme === 'night'
      : !!h.themes?.darkMode;
    const num = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
    const fmt = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' });
    const date = (v) => (Number.isFinite(Date.parse(v)) ? fmt.format(new Date(v)) : '—');
    const result = (r) => (r ? `E. coli ${escapeText(r.ecoli)} · ENT ${escapeText(r.enterococci)}` : t.empty);
    const year = escapeText(entity?.attributes?.report_year);

    const view = bulletinView(t, lang, date);
    const latest = sites.find((s) => s.bulletin?.checked)?.bulletin;
    const enabled = sites.some((s) => s.bulletin);
    const warning = (site ? [site] : sites).some((s) => view.flag(s.bulletin));
    const subtitle = enabled
      ? latest
        ? t.checked + ' ' + view.stamp(latest)
        : t.unavailable
      : t.samples + ' · ' + year;
    const status = warning
      ? t.ban
      : site
        ? site.bulletin
          ? view.badge(site.bulletin)
          : year
        : available
          ? String(sites.length)
          : '—';
    const zoom = this.open ? t.zoom_out : t.zoom_in;
    const toggle = this.mini
      ? `<button class="zoom" data-toggle title="${zoom}" aria-label="${zoom}" aria-expanded="${!!this.open}">${this.open ? collapse : expand}</button>`
      : '';
    let html = `<article class="${h.themes?.darkMode ? 'dark' : ''}"><header class="${night ? 'night' : 'day'} ${warning ? 'alert' : sites.length ? '' : 'idle'}">${scene(night, warning, !!this.mini && !this.open)}${wave}<div><b>${escapeText(site?.name || cfg.title || t.near)}</b><small>${site ? num.format(site.km) + ' km' : sites.length ? subtitle : t.empty}</small></div><span>${status}</span>${toggle}</header>`;
    if (!this.mini || this.open) {
      let body = '';
      if (site) {
        body =
          view.details(site.bulletin) +
          `<p>${t.samples} · ${year}</p>` +
          site.samples
            .map(
              (r) => `<div class="tile">${wave}<div><b>${date(r.date)}</b>${result(r)}</div><span>100 mL</span></div>`,
            )
            .join('');
        if (!site.samples.length) body += t.empty;
        body +=
          `<p>${t.closures} · ${year}</p>` +
          (site.closures
            .map(
              (c) =>
                `<div class="tile alert">${wave}<div><b>${date(c.date)} — ${date(c.end)}</b></div><span>!</span></div>`,
            )
            .join('') || t.empty);
      } else {
        body =
          sites
            .map((s) => {
              const r = s.samples[0];
              if (s.bulletin)
                return `<div tabindex="0" role="button" class="tile ${view.tone(s.bulletin)}" data-site="${escapeText(s.id)}">${wave}<div><b>${escapeText(s.name)}</b>${view.summary(s.bulletin, num.format(s.km))}</div><span>${view.badge(s.bulletin)} ›</span></div>`;
              return `<div tabindex="0" role="button" class="tile ${r ? '' : 'idle'}" data-site="${escapeText(s.id)}">${wave}<div><b>${escapeText(s.name)}</b>${result(r)}<br><small>${r ? date(r.date) + ' · 100 mL' : ''}</small>
              ${s.closures.length ? `<br><small class="alert">${t.closures} · ${date(s.closures[0].date)}</small>` : ''}</div><span>${num.format(s.km)} km ›</span></div>`;
            })
            .join('') || `<p>${available ? t.empty : escapeText(h.localize?.('state.default.unavailable') || '—')}</p>`;
      }
      html += `<main><div class="list">${body}</div><footer><small>${t.notice}.</small>${site ? `<button data-back>${t.back}</button>` : ''}</footer></main>`;
    }
    html += '</article>';
    if (this.last === html) return;
    const scroll =
      site?.id === this.previous ? this.hostCard.querySelector('.list')?.scrollTop : site ? 0 : this.offset;
    this.previous = site?.id;
    this.last = html;
    const focused = this.shadowRoot.activeElement;
    this.hostCard.innerHTML = html;
    keepLoops(this.shadowRoot);
    const list = this.hostCard.querySelector('.list');
    if (list) list.scrollTop = scroll || 0;
    if (focused) this.focusAgain(focused, site);
  }
}
export class BaignadesMiniCard extends BaignadesCard {
  get mini() {
    return true;
  }
}
