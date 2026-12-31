import { escapeText, wave } from "./core.js";

export function bulletinView(t, lang, date) {
  const when = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const stamp = (b) => (Number.isFinite(Date.parse(b?.checked)) ? when.format(new Date(b.checked)) : '—');
  const grade = (r) => (['good', 'poor', 'pending', 'fair'].includes(r?.grade) ? t[r.grade] : t.pending);
  const notices = (b) => (Array.isArray(b?.notices) ? b.notices : []);
  const samples = (b) => (Array.isArray(b?.results) ? b.results : []);
  const flag = (b) => b?.flagged === true && b.season === true;
  const notice = (b) => {
    const n = notices(b)[0];
    if (!n && !b?.flagged) return '';
    return `<small class="${flag(b) ? 'alert' : ''}">${t.ban} · ${n ? date(n.date) : t.pending}${n?.end ? ' – ' + date(n.end) : ''}</small>`;
  };
  const tone = (b) => {
    if (flag(b)) return 'alert';
    const value = samples(b)[0]?.grade;
    return value === 'good' ? 'good' : value === 'fair' ? 'fair' : value === 'poor' ? 'alert' : 'idle';
  };
  const badge = (b) => (b.unavailable || b.partial ? t.unavailable : grade(samples(b)[0]));
  const summary = (b, km) => {
    const r = samples(b)[0];
    return `<div class="summary">${km} km${r ? ' · ' + date(r.date) : ''}
      ${b.season === false ? `<small>${t.outside}</small>` : ''}${notice(b)}</div>`;
  };
  const details = (b) => {
    if (!b) return '';
    if (b.unavailable) return `<p>${t.ministry} · ${t.unavailable}</p>`;
    const link =
      typeof b.url === 'string' && b.url.startsWith('https://baignades.sante.gouv.fr/baignades/consultSite.do?')
        ? `<a href="${escapeText(b.url)}" target="_blank" rel="noopener noreferrer">${t.ministry} ↗</a>`
        : t.ministry;
    return `<p>${link}<br>${t.checked} ${stamp(b)}${b.season === false ? ' · ' + t.outside : ''}</p>
   ${b.partial ? `<p>${t.samples} · ${t.unavailable}</p>` : ''}
   ${notices(b)
     .map(
       (n) =>
         `<div class="tile ${flag(b) ? 'alert' : 'idle'}">${wave}<div><b>${t.ban}</b>${date(n.date)}${n.end ? ' – ' + date(n.end) : ''}</div><span>!</span></div>`,
     )
     .join('')}
   ${!notices(b).length ? notice(b) : ''}
   ${samples(b)
     .map(
       (r) =>
         `<div class="tile ${tone({ results: [r] })}">${wave}<div><b>${date(r.date)}</b></div><span>${grade(r)}</span></div>`,
     )
     .join('')}`;
  };
  return { summary, details, flag, stamp, tone, badge };
}
