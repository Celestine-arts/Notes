// Small localStorage wrapper. Progress is keyed by stable ids like "acting/00/01".
import { scheduleSync } from './sync.js';
const K = 'notes:';
export const get = (k, d = null) => {
  try { const v = localStorage.getItem(K + k); return v === null ? d : JSON.parse(v); } catch { return d; }
};
export const set = (k, v) => {
  try { localStorage.setItem(K + k, JSON.stringify(v)); } catch {}
  if (k === 'done' || k === 'journal') scheduleSync();
};
export const done = () => new Set(get('done', []));
export function toggleDone(id) {
  const s = done();
  s.has(id) ? s.delete(id) : s.add(id);
  set('done', [...s]);
  return s.has(id);
}
