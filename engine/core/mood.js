// Picks a mood (your choice > the lesson's own > rotation by page), applies it and runs its "fx:" layers.
import { startScene } from '../fx/scenes.js';
import * as store from './store.js';
let moods = [], stop = null, last = { hint: '', key: 'home' };
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function initMoods(list) {
  moods = list;
  for (const m of list) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `theme/moods/${m.id}.css`; document.head.appendChild(l); }
  const prog = document.getElementById('prog');
  if (prog) addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = h > 0 ? `${Math.min(100, (scrollY / h) * 100)}%` : '0%'; }, { passive: true });
  const menu = document.createElement('div'); menu.id = 'mood-menu'; menu.hidden = true; document.body.appendChild(menu);
  const item = m => `<button data-id="${m.id}"><i style="background:${m.bg}"></i><i style="background:${m.accent}"></i><i style="background:${m.accent2}"></i>${m.name}</button>`;
  menu.innerHTML = `<button data-id="auto" class="auto">Auto: changes with the page</button><h4>Light</h4>${list.filter(m => m.scheme === 'light').map(item).join('')}<h4>Reading Mode</h4>${list.filter(m => m.scheme !== 'light').map(item).join('')}`;
  menu.onclick = e => { const b = e.target.closest('button'); if (!b) return; store.set('mood', b.dataset.id); menu.hidden = true; applyMood(last.hint, last.key); };
  const pill = document.getElementById('mood-pill');
  if (pill) {
    pill.removeAttribute('aria-hidden'); pill.setAttribute('role', 'button'); pill.setAttribute('aria-haspopup', 'true'); pill.tabIndex = 0; pill.title = 'Choose a mood';
    pill.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; };
    pill.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); menu.hidden = !menu.hidden; } };
  }
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu.hidden = true; });
}

function show(i) {
  const m = moods[i];
  document.documentElement.dataset.mood = m.id;
  const pill = document.getElementById('mood-pill'); if (pill) pill.textContent = m.name;
  if (stop) { stop(); stop = null; }
  stop = startScene(m.fx);
}

export async function applyMood(hint = '', key = '') {
  if (!moods.length) return;
  last = { hint, key };
  const pref = store.get('mood', 'auto'), pi = moods.findIndex(m => m.id === pref), hi = moods.findIndex(m => m.id === hint);
  if (pi >= 0) return show(pi);
  if (hi >= 0) return show(hi);
  const light = moods.map((m, i) => ({ m, i })).filter(x => x.m.scheme === 'light');
  const pool = light.length ? light : moods.map((m, i) => ({ m, i }));
  show(pool[hash(key || 'home') % pool.length].i);
}
