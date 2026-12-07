const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** '2026-12-07' -> 'lun 7 dic 2026' (sin depender de Intl ni de la zona horaria). */
export function formatDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DIAS[dow]} ${d} ${MESES[m - 1]} ${y}`;
}

/** Fecha y hora local: '7 dic · 14:05'. */
export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MESES[d.getMonth()]} · ${hh}:${mm}`;
}

export const fullName = (u) => [u?.nombres, u?.apellidos].filter(Boolean).join(' ') || u?.correo || '—';

export const initials = (u) =>
  ((u?.nombres?.[0] || '') + (u?.apellidos?.[0] || '') || u?.correo?.[0] || '?').toUpperCase();

export const percent = (n) => (n === null || n === undefined ? 'Sin datos' : `${n} %`);
