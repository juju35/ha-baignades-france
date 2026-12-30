export const BAIGNADES_CARD_VERSION = '1.0.0';
export const escapeText = (value) =>
  String(value ?? '—').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const wave =
  '<i><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 7q3-3 6 0t6 0t8 0M2 12q3-3 6 0t6 0t8 0M2 17q3-3 6 0t6 0t8 0"/></svg></i>';
