// Film library: index, film page (with your private notes), and auto-built "films for this lesson/level" lists.
import { text, manifest } from '../core/loader.js';
import { frontMatter, render } from '../render/markdown.js';
import * as store from '../core/store.js';
import { applyMood } from '../core/mood.js';
import { logToJournal, wireMediaLogs } from './basic.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const show = h => { const a = document.getElementById('app'); a.innerHTML = h; a.classList.remove('in'); void a.offsetWidth; a.classList.add('in'); scrollTo(0, 0); };
const card = f => `<div class="item-card"><a class="item-link" href="#/film/${f.slug}"><span class="item-title">${esc(f.title)} <small>(${esc(f.year)})</small></span><span class="item-meta">${esc(f.director)}${f.concepts.length ? ' · ' + esc(f.concepts.slice(0, 3).join(', ')) : ''}</span></a></div>`;

function lessonRef(m, id) {
  const [c, l, n] = id.split('/'), lvl = m.courses.find(x => x.id === c)?.levels.find(x => x.n === l);
  const it = lvl && [...lvl.lessons, ...lvl.labs].find(x => x.n === n);
  return it ? { href: `#/${id}`, title: it.title, level: lvl.title } : null;
}

export async function filmsIndex(m) {
  applyMood('', 'films');
  show(`<h1>Film library</h1><p class="sub">${m.films.length} study pages. Watch with the Three Passes first, then read the page. Films are named only: find them through your library or any service you already use.</p>
    <div class="item-list">${m.films.map(card).join('') || '<p class="empty">Not written yet.</p>'}</div>`);
}

export async function filmView(m, slug) {
  const f = m.films.find(x => x.slug === slug);
  if (!f) return show('<p class="empty">No such film. <a href="#/films">Film library</a></p>');
  applyMood('', 'film/' + slug);
  const t = await text(f.path), md = t ? frontMatter(t).body : '';
  const used = f.lessons.map(id => ({ id, r: lessonRef(m, id) })).filter(x => x.r);
  show(`<p class="crumb"><a href="#/films">Film library</a></p>
    <h1>${esc(f.title)}</h1>
    <p class="film-meta">${esc(f.year)} · ${esc(f.director)}${f.country ? ' · ' + esc(f.country) : ''}</p>
    <div class="chips">${f.concepts.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    <p class="film-watch-bar"><button type="button" id="film-watched-btn" class="media-log-btn"></button><span id="j-toast" class="j-toast" aria-live="polite"></span></p>
    <article class="prose">${md ? render(md) : '<p class="empty">Not written yet.</p>'}</article>
    ${used.length ? `<h2>Used in these lessons</h2><div class="item-list">${used.map(u => `<div class="item-card"><a class="item-link" href="${u.r.href}"><span class="item-title">${esc(u.r.title)}</span><span class="item-meta">${esc(u.r.level)}</span></a></div>`).join('')}</div>` : ''}
    <h2>Your notes</h2><p class="film-meta">Private. Saved only in this browser.</p>
    <textarea id="fnotes" class="notes-box" rows="7" placeholder="Pass 1: what I felt. Pass 2: what the camera did. Pass 3: what I heard."></textarea>`);
  const box = document.getElementById('fnotes'); box.value = store.get('film:' + slug, '');
  box.oninput = () => store.set('film:' + slug, box.value);
  const fw = document.getElementById('film-watched-btn');
  const jt = document.getElementById('j-toast');
  if (fw) {
    const fkey = 'film:' + f.title.toLowerCase();
    const paintFw = () => {
      const s = new Set(store.get('media_done', []));
      const on = s.has(fkey);
      fw.classList.toggle('on', on);
      fw.textContent = on ? '✓ Watched — Logged in Journal' : 'Mark film watched (Log to Journal)';
    };
    fw.onclick = () => {
      const s = new Set(store.get('media_done', []));
      const nowOn = !s.has(fkey);
      if (nowOn) s.add(fkey); else s.delete(fkey);
      store.set('media_done', [...s]);
      paintFw();
      if (nowOn) {
        const tm = logToJournal(`Watched film: ${f.title} (${f.year})`, 'Film Library', `#/film/${slug}`);
        if (jt) jt.textContent = ` · Logged ${tm}`;
      } else if (jt) jt.textContent = '';
    };
    paintFw();
  }
  wireMediaLogs(document.querySelector('#app article.prose'), 'Film Essay', `#/film/${slug}`);
}

export async function filmsSection(kind, id, tab = 'lessons') {
  const m = await manifest(); if (!m || !m.films || !m.films.length) return;
  const hit = kind === 'item' ? m.films.filter(f => f.lessons.includes(id)) : tab === 'lessons' ? m.films.filter(f => f.lessons.some(x => x.startsWith(id + '/'))) : [];
  if (!hit.length) return;
  const html = `<section class="film-links"><h2>${kind === 'item' ? 'Film study for this lesson' : 'Films for this level'}</h2><div class="item-list">${hit.map(card).join('')}</div></section>`;
  const host = kind === 'item' ? document.querySelector('#app .actions') : document.querySelector('#app .item-list');
  if (host) host.insertAdjacentHTML(kind === 'item' ? 'beforebegin' : 'afterend', html);
}
