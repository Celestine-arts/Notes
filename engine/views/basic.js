// Full interactive Notes app: Home, Levels grid, Level detail with sticky tabs
// (Lessons, Labs, Videos, 3D Flashcards, Quiz, Gate), Lesson/Lab reader,
// searchable Videos library (all 136+ registry links), private Journal, and Me/Backup.
import { text } from '../core/loader.js';
import { frontMatter, render } from '../render/markdown.js';
import * as store from '../core/store.js';
import { getRepo, getToken, saveCreds, pushToRepo, pullFromRepo } from '../core/sync.js';
import { applyMood } from '../core/mood.js';
import { filmsIndex, filmView, filmsSection } from './films.js';

const show = h => {
  const a = document.getElementById('app');
  a.innerHTML = h;
  a.classList.remove('in'); void a.offsetWidth; a.classList.add('in');
  scrollTo(0, 0);
};
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const missing = '<p class="empty">Nothing here yet.</p>';
const lost = '<p class="empty">Nothing found. <a class="btn pri" href="#/">Back to Home</a></p>';

let linkCache = null;
async function loadLinks() {
  if (linkCache) return linkCache;
  const raw = await text('content/registry/links.txt') || '';
  const map = new Map();
  const list = [];
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const parts = t.split('|').map(x => x.trim());
    if (parts.length !== 4) continue;
    const obj = { id: parts[0], kind: parts[1].toUpperCase(), title: parts[2], url: parts[3] };
    const m = obj.url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    obj.yt = m ? m[1] : '';
    map.set(obj.id, obj);
    list.push(obj);
  }
  linkCache = { map, list };
  return linkCache;
}

async function body(path) {
  const t = path && await text(path);
  return t ? frontMatter(t).body : null;
}

function setActiveNav(key) {
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
}

function heroImg(levelN, title) {
  return `<div class="hero-art"><img src="assets/levels/level-${esc(levelN)}.svg" alt="${esc(title)}" loading="lazy"></div>`;
}

function totalProgress(m) {
  const d = store.done();
  let total = 0, done = 0;
  for (const c of m.courses) {
    for (const l of c.levels) {
      for (const it of [...l.lessons, ...l.labs]) {
        total++;
        if (d.has(`${c.id}/${l.n}/${it.n}`)) done++;
      }
    }
  }
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

function levelProgress(c, l) {
  const d = store.done();
  const items = [...l.lessons, ...l.labs];
  const done = items.filter(it => d.has(`${c.id}/${l.n}/${it.n}`)).length;
  return { total: items.length, done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
}

export async function view(parts, m) {
  const [p0, p1, p2] = parts;
  if (!p0) { setActiveNav('home'); return homeView(m); }
  if (p0 === 'videos') { setActiveNav('videos'); return videosView(m); }
  if (p0 === 'journal') { setActiveNav('journal'); return journalView(m); }
  if (p0 === 'films') { setActiveNav('films'); return filmsIndex(m); }
  if (p0 === 'film') { setActiveNav('films'); return filmView(m, p1); }
  if (p0 === 'me') { setActiveNav('me'); return meView(m); }
  const course = m.courses.find(c => c.id === p0);
  if (!course) return show(lost);
  setActiveNav('acting');
  if (!p1) return courseView(course);
  const level = course.levels.find(l => l.n === p1);
  if (!level) return show(lost);
  if (!p2 || ['lessons', 'labs', 'videos', 'cards', 'quiz', 'gate'].includes(p2)) {
    await levelView(course, level, p2 || 'lessons');
    return filmsSection('level', `${course.id}/${level.n}`, p2 || 'lessons');
  }
  return itemView(course, level, p2);
}

// --- HOME ---
async function homeView(m) {
  applyMood('', 'home-' + new Date().getDate());
  const p = totalProgress(m);
  const intro = await body('content/site/home.md');
  const firstCourse = m.courses[0];
  const nextLvl = firstCourse?.levels.find(l => levelProgress(firstCourse, l).pct < 100) || firstCourse?.levels[0];

  show(`
    <div class="hero-card">
      <div class="hero-kicker">Acting · Directing · Cinema Studio</div>
      <h1>Notes</h1>
      <p class="hero-sub">${p.done} of ${p.total} lessons &amp; labs completed · <strong>${p.pct}%</strong></p>
      <div class="meter"><span style="width:${p.pct}%"></span></div>
      <div class="hero-cta">
        <a class="btn pri" href="#/${firstCourse.id}/${nextLvl.n}">Continue Level ${nextLvl.n} →</a>
        <a class="btn ghost" href="#/journal">Open Journal</a>
      </div>
    </div>
    <div class="quick-grid">
      <a class="qcard" href="#/${firstCourse.id}"><strong>${firstCourse.levels.length} Levels</strong><span>${firstCourse.levels.reduce((s, l) => s + l.lessons.length, 0)} lessons · ${firstCourse.levels.reduce((s, l) => s + l.labs.length, 0)} labs inside</span></a>
      <a class="qcard" href="#/films"><strong>${m.films.length} Films</strong><span>Visual study library</span></a>
      <a class="qcard" href="#/journal"><strong>Journal</strong><span>${countJournalEntries()} entries saved</span></a>
      <a class="qcard" href="#/me"><strong>Progress</strong><span>Ring · Streak · Backup</span></a>
    </div>
    <article class="prose">${intro ? render(intro) : ''}</article>
    <div class="card-grid">
      ${firstCourse.levels.slice(0, 4).map(l => {
        const lp = levelProgress(firstCourse, l);
        return `<a class="level-tile" href="#/${firstCourse.id}/${l.n}">
          <img src="assets/levels/level-${l.n}.svg" alt="${esc(l.title)}" loading="lazy">
          <div class="tile-body"><strong>${l.n}. ${esc(l.title)}</strong><span>${lp.done}/${lp.total} done</span><div class="meter sm"><span style="width:${lp.pct}%"></span></div></div>
        </a>`;
      }).join('')}
    </div>
    <p class="center"><a class="btn ghost" href="#/${firstCourse.id}">Explore all 11 levels →</a></p>
  `);
}

// --- COURSE / LEVELS GRID ---
async function courseView(c) {
  applyMood('', 'course-' + c.id);
  const intro = await body(`content/courses/${c.id}/course.md`);
  show(`
    <p class="crumb"><a href="#/">Home</a> / Levels</p>
    <h1>${esc(c.title)}</h1>
    <article class="prose compact">${intro ? render(intro) : ''}</article>
    <div class="card-grid">
      ${c.levels.map(l => {
        const lp = levelProgress(c, l);
        return `<a class="level-tile" href="#/${c.id}/${l.n}">
          <img src="assets/levels/level-${l.n}.svg" alt="${esc(l.title)}" loading="lazy">
          <div class="tile-body">
            <strong>${l.n}. ${esc(l.title)}</strong>
            <span class="tile-tag">${esc(l.tagline)}</span>
            <div class="tile-meta">${l.lessons.length} lessons · ${l.labs.length} labs · ${lp.pct}%</div>
            <div class="meter sm"><span style="width:${lp.pct}%"></span></div>
          </div>
        </a>`;
      }).join('')}
    </div>
  `);
}

// --- LEVEL DETAIL WITH STICKY INTERACTIVE TABS ---
async function levelView(c, l, tab = 'lessons') {
  applyMood('', `${c.id}/${l.n}/${tab}`);
  const lp = levelProgress(c, l);
  const tabs = [
    ['lessons', `Lessons (${l.lessons.length})`],
    ['quiz', 'Quiz'],
    ['gate', 'Gate'],
  ];

  let panel = '';
  if (tab === 'lessons' || tab === 'labs') {
    const items = tab === 'lessons' ? l.lessons : l.labs;
    const d = store.done();
    const intro = tab === 'lessons' ? await body(`content/courses/${c.id}/${l.dir}/level.md`) : '';
    panel = `${intro ? `<article class="prose compact">${render(intro)}</article>` : ''}
      <div class="item-list">
        ${items.map(it => {
          const id = `${c.id}/${l.n}/${it.n}`;
          const isDone = d.has(id);
          return `<div class="item-card ${isDone ? 'done' : ''}" data-item="${id}">
            <button class="chk ${isDone ? 'on' : ''}" data-toggle="${id}" aria-label="Mark done"></button>
            <a class="item-link" href="#/${c.id}/${l.n}/${it.n}">
              <span class="item-title">${esc(it.title)}</span>
              <span class="item-meta">${it.mins} min${it.mood ? ` · ${esc(it.mood)}` : ''}</span>
            </a>
          </div>`;
        }).join('') || missing}
      </div>`;
  } else if (tab === 'videos') {
    const md = await text(`content/courses/${c.id}/${l.dir}/resources.md`) || '';
    const { map } = await loadLinks();
    const refs = [...md.matchAll(/^-\s*(\w+):\s*(\S+)/gm)].map(x => ({ kind: x[1], link: map.get(x[2]) })).filter(x => x.link);
    panel = `<div class="vid-list">
      ${refs.map(r => `<div class="vid-card">
        <div class="vid-head"><span class="tag ${esc(r.kind)}">${esc(r.kind)}</span><a href="${esc(r.link.url)}" target="_blank" rel="noopener">${esc(r.link.title)}</a></div>
        ${r.link.yt ? `<button class="btn sm ghost play-btn" data-yt="${esc(r.link.yt)}" data-title="${esc(r.link.title)}">▶ Play here</button><div class="inline-yt"></div>` : ''}
      </div>`).join('')}
    </div>
    ${md ? `<article class="prose compact"><h3>Full reading &amp; film guide</h3>${render(md.replace(/^-\s*\w+:\s*\S+$/gm, ''))}</article>` : ''}`;
  } else if (tab === 'cards') {
    panel = await renderCardsTab(`content/courses/${c.id}/${l.dir}/cards.txt`, `${c.id}/${l.n}`);
  } else if (tab === 'quiz') {
    panel = await renderQuizTab(`content/courses/${c.id}/${l.dir}/quiz.txt`, `${c.id}/${l.n}`);
  } else if (tab === 'gate') {
    panel = await renderGateTab(`content/courses/${c.id}/${l.dir}/gate.md`, `${c.id}/${l.n}`);
  }

  show(`
    <p class="crumb"><a href="#/">Home</a> / <a href="#/${c.id}">Levels</a> / ${l.n}</p>
    ${heroImg(l.n, l.title)}
    <h1>${esc(l.title)}</h1>
    <p class="sub">${lp.done}/${lp.total} completed · ${lp.pct}%</p>
    <div class="meter sm"><span style="width:${lp.pct}%"></span></div>
    <div class="tabs">${tabs.map(([k, lbl]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/${c.id}/${l.n}/${k}">${lbl}</a>`).join('')}</div>
    <section id="tab-panel">${panel}</section>
  `);

  // Wire row checkboxes
  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      const on = store.toggleDone(btn.dataset.toggle);
      btn.classList.toggle('on', on);
      btn.closest('.item-card')?.classList.toggle('done', on);
    };
  });
  // Wire inline YouTube previews
  document.querySelectorAll('.play-btn').forEach(btn => {
    btn.onclick = () => {
      const box = btn.nextElementSibling;
      if (box.innerHTML) { box.innerHTML = ''; btn.textContent = '▶ Play here'; return; }
      box.innerHTML = `<div class="yt-frame"><iframe src="https://www.youtube-nocookie.com/embed/${btn.dataset.yt}" title="${esc(btn.dataset.title)}" allowfullscreen></iframe></div>`;
      btn.textContent = '✕ Hide video';
    };
  });
  if (tab === 'cards') wireCards(`${c.id}/${l.n}`);
  if (tab === 'quiz') wireQuiz(`${c.id}/${l.n}`);
  if (tab === 'gate') wireGate(`${c.id}/${l.n}`);
}

// --- FLASHCARDS ---
let cardState = { list: [], idx: 0, flipped: false };
async function renderCardsTab(path, key) {
  const raw = await text(path) || '';
  const list = raw.split('\n').map(l => l.trim()).filter(l => l.includes('::')).map(l => {
    const i = l.indexOf('::');
    return { q: l.slice(0, i).trim(), a: l.slice(i + 2).trim() };
  });
  if (!list.length) return missing;
  cardState = { list, idx: 0, flipped: false };
  const got = store.get(`got:${key}`, []).length;
  return `<div class="fc-wrap">
    <div class="fc-meta"><span id="fc-pos">1 / ${list.length}</span><span id="fc-got">${got} mastered</span></div>
    <button id="fc-card" class="flash" type="button"><div class="fc-face"><span class="fc-label">TERM</span><strong id="fc-text">${esc(list[0].q)}</strong><small>Tap to flip</small></div></button>
    <div class="fc-actions">
      <button id="fc-prev" class="btn ghost sm">← Prev</button>
      <button id="fc-know" class="btn pri sm">Got it ✓</button>
      <button id="fc-next" class="btn ghost sm">Next →</button>
    </div>
    <p class="center"><button id="fc-shuf" class="btn sm ghost">Shuffle deck</button></p>
  </div>`;
}
function wireCards(key) {
  const card = document.getElementById('fc-card');
  if (!card) return;
  const paint = () => {
    const item = cardState.list[cardState.idx];
    const got = new Set(store.get(`got:${key}`, []));
    document.getElementById('fc-pos').textContent = `${cardState.idx + 1} / ${cardState.list.length}`;
    document.getElementById('fc-got').textContent = `${got.size} mastered`;
    card.classList.toggle('flipped', cardState.flipped);
    card.innerHTML = `<div class="fc-face"><span class="fc-label">${cardState.flipped ? 'DEFINITION' : 'TERM'}</span><strong>${esc(cardState.flipped ? item.a : item.q)}</strong><small>Tap to flip</small></div>`;
  };
  card.onclick = () => { cardState.flipped = !cardState.flipped; paint(); };
  document.getElementById('fc-prev').onclick = () => { cardState.idx = (cardState.idx - 1 + cardState.list.length) % cardState.list.length; cardState.flipped = false; paint(); };
  document.getElementById('fc-next').onclick = () => { cardState.idx = (cardState.idx + 1) % cardState.list.length; cardState.flipped = false; paint(); };
  document.getElementById('fc-know').onclick = () => {
    const got = new Set(store.get(`got:${key}`, []));
    got.add(cardState.list[cardState.idx].q);
    store.set(`got:${key}`, [...got]);
    cardState.idx = (cardState.idx + 1) % cardState.list.length; cardState.flipped = false; paint();
  };
  document.getElementById('fc-shuf').onclick = () => {
    cardState.list.sort(() => Math.random() - 0.5); cardState.idx = 0; cardState.flipped = false; paint();
  };
}

// --- QUIZ ---
async function renderQuizTab(path, key) {
  const raw = await text(path) || '';
  const blocks = raw.trim().split(/\n(?=\?)/).filter(b => b.trim().startsWith('?'));
  if (!blocks.length) return missing;
  const best = store.get(`quiz:${key}`, null);
  const qs = blocks.map(b => {
    const lines = b.split('\n');
    const q = lines[0].replace(/^\?\s*/, '').trim();
    const opts = []; let ans = 0; let why = '';
    for (const l of lines.slice(1)) {
      if (l.startsWith('+')) { ans = opts.length; opts.push(l.slice(1).trim()); }
      else if (l.startsWith('-')) opts.push(l.slice(1).trim());
      else if (l.startsWith('>')) why = l.slice(1).trim();
    }
    return { q, opts, ans, why };
  });
  return `<div class="quiz-head"><span>${qs.length} questions</span><span id="qz-score">${best !== null ? `Best: ${best}/${qs.length}` : 'Not scored yet'}</span></div>
    <div id="qz-list">${qs.map((q, qi) => `<div class="q-card" data-qi="${qi}" data-ans="${q.ans}" data-why="${esc(q.why)}">
      <div class="q-title">${qi + 1}. ${esc(q.q)}</div>
      <div class="q-opts">${q.opts.map((o, oi) => `<button class="q-opt" data-oi="${oi}">${esc(o)}</button>`).join('')}</div>
      <div class="q-why"></div>
    </div>`).join('')}</div>`;
}
function wireQuiz(key) {
  const cards = [...document.querySelectorAll('.q-card')];
  if (!cards.length) return;
  let right = 0, answered = 0;
  cards.forEach(c => {
    c.querySelectorAll('.q-opt').forEach(btn => {
      btn.onclick = () => {
        if (c.classList.contains('done')) return;
        c.classList.add('done'); answered++;
        const pick = +btn.dataset.oi, ans = +c.dataset.ans;
        if (pick === ans) { btn.classList.add('ok'); right++; }
        else { btn.classList.add('bad'); c.querySelector(`[data-oi="${ans}"]`)?.classList.add('ok'); }
        const why = c.dataset.why;
        if (why) c.querySelector('.q-why').textContent = why;
        const best = store.get(`quiz:${key}`, 0);
        if (answered === cards.length && right > best) store.set(`quiz:${key}`, right);
        document.getElementById('qz-score').textContent = `Score: ${right}/${cards.length}`;
      };
    });
  });
}

// --- GATE ---
async function renderGateTab(path, key) {
  const raw = await text(path) || '';
  const items = raw.split('\n').filter(l => /^-\s*\[[ x]\]\s+/.test(l)).map(l => l.replace(/^-\s*\[[ x]\]\s+/, '').trim());
  if (!items.length) return missing;
  const checked = new Set(store.get(`gate:${key}`, []));
  return `<div class="item-list">${items.map((t, i) => `<div class="item-card ${checked.has(i) ? 'done' : ''}">
    <button class="chk ${checked.has(i) ? 'on' : ''}" data-gi="${i}" aria-label="Toggle gate"></button>
    <span class="item-title">${esc(t)}</span>
  </div>`).join('')}</div>`;
}
function wireGate(key) {
  const checked = new Set(store.get(`gate:${key}`, []));
  document.querySelectorAll('[data-gi]').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.gi;
      checked.has(i) ? checked.delete(i) : checked.add(i);
      store.set(`gate:${key}`, [...checked]);
      btn.classList.toggle('on', checked.has(i));
      btn.closest('.item-card')?.classList.toggle('done', checked.has(i));
    };
  });
}


// --- DAILY GROUPED AUTO-JOURNAL HELPERS ---
function todayParts() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return {
    dayKey: `${y}-${m}-${d}`,
    date: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    time: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  };
}

export function logToJournal(text, tag = '', href = '') {
  const { dayKey, date, time } = todayParts();
  const raw = store.get('journal', []);
  const item = { time, text, tag, href, auto: !!href };
  const idx = raw.findIndex(e => e.dayKey === dayKey || (!e.dayKey && e.date === date));
  if (idx >= 0) {
    const day = raw[idx];
    if (!Array.isArray(day.items)) {
      day.items = [{ time: '', text: day.text || '', tag: day.tag || '', href: '' }];
      delete day.text; delete day.tag;
    }
    day.dayKey = dayKey;
    day.date = date;
    day.items.push(item);
    // Move today's card to top
    raw.splice(idx, 1);
    raw.unshift(day);
  } else {
    raw.unshift({ dayKey, date, items: [item] });
  }
  store.set('journal', raw);
  return time;
}


export function wireMediaLogs(root, tag = '', pageHref = '') {
  if (!root) return;
  const doneSet = () => new Set(store.get('media_done', []));
  const saveSet = s => store.set('media_done', [...s]);
  const showToast = msg => {
    let t = document.getElementById('j-toast');
    if (!t) {
      t = document.createElement('p');
      t.id = 'j-toast'; t.className = 'j-toast'; t.setAttribute('aria-live', 'polite');
      root.appendChild(t);
    }
    t.textContent = msg;
  };
  const makeBtn = (key, labelIdle, labelDone, logMsg) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'media-log-btn';
    const paint = () => {
      const on = doneSet().has(key);
      btn.classList.toggle('on', on);
      btn.textContent = on ? labelDone : labelIdle;
    };
    btn.onclick = () => {
      const s = doneSet();
      const nowOn = !s.has(key);
      if (nowOn) s.add(key); else s.delete(key);
      saveSet(s);
      paint();
      if (nowOn) {
        const tm = logToJournal(logMsg, tag, pageHref);
        showToast(`Logged in today's Journal · ${tm}`);
      } else {
        showToast('Removed watched/listened mark.');
      }
    };
    paint();
    return btn;
  };

  // YouTube embeds
  root.querySelectorAll('figure.yt-embed').forEach(fig => {
    if (fig.querySelector('.media-log-btn')) return;
    const iframe = fig.querySelector('iframe');
    const src = iframe?.getAttribute('src') || '';
    const title = iframe?.getAttribute('title') || 'Video';
    const key = 'yt:' + (src.split('/embed/')[1]?.split('?')[0] || title);
    fig.appendChild(makeBtn(key, 'Mark video watched', '✓ Watched — Logged', `Watched video: ${title}`));
  });

  // Spotify audio cards
  root.querySelectorAll('.spotify-card').forEach(card => {
    if (card.querySelector('.media-log-btn')) return;
    const title = card.querySelector('.spotify-title')?.textContent?.trim() || 'Song';
    const key = 'sp:' + title.toLowerCase();
    card.appendChild(makeBtn(key, 'Mark song listened', '✓ Listened — Logged', `Listened: ${title}`));
  });

  // Film study bullets inside lessons ("Film study for this lesson")
  root.querySelectorAll('h2').forEach(h => {
    if (!/film study/i.test(h.textContent)) return;
    const ul = h.nextElementSibling;
    if (!ul || ul.tagName !== 'UL') return;
    ul.querySelectorAll('li').forEach(li => {
      if (li.querySelector('.media-log-btn')) return;
      const raw = li.querySelector('strong')?.textContent?.replace(/:$/, '').trim() || li.textContent.slice(0, 60).trim();
      const key = 'film:' + raw.toLowerCase();
      const wrap = document.createElement('div');
      wrap.className = 'media-log-row';
      wrap.appendChild(makeBtn(key, 'Mark film watched', '✓ Watched film', `Watched film: ${raw}`));
      li.appendChild(wrap);
    });
  });
}

function countJournalEntries() {
  return store.get('journal', []).reduce((sum, e) => sum + (Array.isArray(e.items) ? e.items.length : 1), 0);
}

// --- UNIFIED ALL-IN-ONE LESSON / LAB READER ---
async function loadLevelCards(path) {
  const raw = await text(path) || '';
  return raw.split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#') && l.includes('::'))
    .map(l => {
      const [q, ...rest] = l.split('::');
      return { q: q.trim(), a: rest.join('::').trim() };
    });
}

async function itemView(c, l, n) {
  const isLabRoute = n.startsWith('L');
  const pool = isLabRoute ? [...l.lessons, ...l.labs] : l.lessons;
  const idx = pool.findIndex(x => x.n === n);
  if (idx < 0) return show(lost);
  const it = pool[idx], id = `${c.id}/${l.n}/${it.n}`;
  applyMood(it.mood, id);
  const sub = isLabRoute ? 'labs' : 'lessons';
  const md = await body(`content/courses/${c.id}/${l.dir}/${sub}/${it.file}`);

  // Integrated paired Lab(s) for this lesson (distributed cleanly across lessons in the level)
  let labsHtml = '';
  let pairedLabs = [];
  if (!isLabRoute && l.labs.length) {
    pairedLabs = l.labs.filter((_, li) => (li % l.lessons.length) === idx);
    if (pairedLabs.length) {
      const labParts = [];
      for (const lab of pairedLabs) {
        const lid = `${c.id}/${l.n}/${lab.n}`;
        const lmd = await body(`content/courses/${c.id}/${l.dir}/labs/${lab.file}`);
        const lDone = store.done().has(lid);
        labParts.push(`
          <details class="inline-lab-card"${labParts.length === 0 ? ' open' : ''}>
            <summary>
              <span class="tag lab">LAB ${esc(lab.n)}</span>
              <strong>${esc(lab.title)}</strong>
              <span class="lab-min">${lab.mins} min</span>
            </summary>
            <div class="inline-lab-body">
              <article class="prose compact">${lmd ? render(lmd) : missing}</article>
              <button class="btn sm ${lDone ? 'completed' : 'ghost'} lab-done-btn" data-lid="${esc(lid)}" data-ltitle="${esc(lab.title)}" data-ln="${esc(lab.n)}">
                ${lDone ? '✓ Lab Completed' : 'Mark Lab Done ✓'}
              </button>
            </div>
          </details>`);
      }
      labsHtml = `<section class="integrated-sec">
        <h2>Practical Lab for this Lesson</h2>
        ${labParts.join('')}
      </section>`;
    }
  }

  // Integrated 3D Flashcard Self-Check for this lesson
  let cardsHtml = '';
  if (!isLabRoute) {
    const allCards = await loadLevelCards(`content/courses/${c.id}/${l.dir}/cards.txt`);
    if (allCards.length) {
      const start = (idx * 2) % allCards.length;
      const slice = [];
      const take = Math.min(3, allCards.length);
      for (let k = 0; k < take; k++) slice.push(allCards[(start + k) % allCards.length]);
      cardsHtml = `<section class="integrated-sec">
        <h2>Quick Self-Check Flashcards</h2>
        <p class="sub">Tap any card to flip and test your recall before finishing this lesson.</p>
        <div class="mini-cards-grid">
          ${slice.map(cd => `
            <button type="button" class="mini-flip" aria-label="Flip flashcard">
              <div class="mini-flip-inner">
                <div class="mini-front"><span class="tag">Recall</span><strong>${esc(cd.q)}</strong><small>Tap to flip</small></div>
                <div class="mini-back"><span class="tag">Answer</span><p>${esc(cd.a)}</p></div>
              </div>
            </button>`).join('')}
        </div>
      </section>`;
    }
  }

  const prev = pool[idx - 1], next = pool[idx + 1];
  show(`
    <p class="crumb"><a href="#/${c.id}/${l.n}/lessons">${esc(l.title)}</a> / ${esc(it.n)}</p>
    ${heroImg(l.n, l.title)}
    <article class="prose">${md ? render(md) : missing}</article>
    ${labsHtml}
    ${cardsHtml}
    <div class="actions">
      <button id="done" class="btn pri"></button>
      <a class="btn ghost" href="#/journal">Open Journal</a>
    </div>
    <p id="j-toast" class="j-toast" aria-live="polite"></p>
    <nav class="pager">
      ${prev ? `<a class="btn ghost sm" href="#/${c.id}/${l.n}/${prev.n}">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn pri sm" href="#/${c.id}/${l.n}/${next.n}">${esc(next.title)} →</a>` : `<a class="btn pri sm" href="#/${c.id}/${l.n}/quiz">Level Quiz →</a>`}
    </nav>
  `);
  filmsSection('item', id);
  wireMediaLogs(document.querySelector('#app article.prose'), `Level ${l.n}`, `#/${c.id}/${l.n}/${it.n}`);

  // Wire lesson Mark as read / done + auto-journal
  const b = document.getElementById('done');
  const toast = document.getElementById('j-toast');
  const paint = () => {
    const on = store.done().has(id);
    b.textContent = on ? '✓ Read / Completed — Tap to undo' : 'Mark as read / done ✓';
    b.classList.toggle('completed', on);
  };
  b.onclick = () => {
    store.toggleDone(id);
    const nowOn = store.done().has(id);
    paint();
    if (nowOn) {
      const kind = isLabRoute ? 'Lab' : 'Lesson';
      const t = logToJournal(`Completed ${kind} ${it.n}: ${it.title}`, `Level ${l.n}`, `#/${c.id}/${l.n}/${it.n}`);
      if (toast) toast.textContent = `Logged in today's Journal · ${t}`;
    } else if (toast) {
      toast.textContent = 'Marked incomplete.';
    }
  };
  paint();

  // Wire inline lab done buttons (also auto-journal!)
  document.querySelectorAll('.lab-done-btn').forEach(btn => {
    btn.onclick = () => {
      const lid = btn.dataset.lid;
      store.toggleDone(lid);
      const on = store.done().has(lid);
      btn.textContent = on ? '✓ Lab Completed' : 'Mark Lab Done ✓';
      btn.classList.toggle('completed', on);
      btn.classList.toggle('ghost', !on);
      if (on) {
        const t = logToJournal(`Completed Lab ${btn.dataset.ln}: ${btn.dataset.ltitle}`, `Level ${l.n}`, `#/${c.id}/${l.n}/${btn.dataset.ln}`);
        if (toast) toast.textContent = `Lab logged in today's Journal · ${t}`;
      }
    };
  });

  // Wire inline 3D flip flashcards
  document.querySelectorAll('.mini-flip').forEach(card => {
    card.onclick = () => card.classList.toggle('flipped');
  });
}

// --- VIDEOS LIBRARY (ALL 136+ VERIFIED LINKS) ---
async function videosView() {
  applyMood('', 'videos-hub');
  const { list } = await loadLinks();
  show(`
    <h1>Video &amp; Resource Library</h1>
    <p class="sub">${list.length} free videos, hubs, and study links from your registry.</p>
    <input id="vid-q" class="search" type="search" placeholder="Search videos, directors, acting, self-tape...">
    <div id="vid-out" class="vid-list"></div>
  `);
  const out = document.getElementById('vid-out');
  const renderList = (q = '') => {
    const ql = q.toLowerCase();
    const hits = list.filter(x => !ql || x.title.toLowerCase().includes(ql) || x.kind.toLowerCase().includes(ql));
    out.innerHTML = hits.map(r => `<div class="vid-card">
      <div class="vid-head"><span class="tag ${esc(r.kind)}">${esc(r.kind)}</span><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></div>
      ${r.yt ? `<button class="btn sm ghost play-btn" data-yt="${esc(r.yt)}" data-title="${esc(r.title)}">▶ Play here</button><div class="inline-yt"></div>` : ''}
    </div>`).join('') || missing;
    out.querySelectorAll('.play-btn').forEach(btn => {
      btn.onclick = () => {
        const box = btn.nextElementSibling;
        if (box.innerHTML) { box.innerHTML = ''; btn.textContent = '▶ Play here'; return; }
        box.innerHTML = `<div class="yt-frame"><iframe src="https://www.youtube-nocookie.com/embed/${btn.dataset.yt}" title="${esc(btn.dataset.title)}" allowfullscreen></iframe></div>`;
        btn.textContent = '✕ Hide video';
      };
    });
  };
  document.getElementById('vid-q').oninput = e => renderList(e.target.value);
  renderList();
}

// --- PRIVATE LOCAL JOURNAL (GROUPED BY DAY WITH TIMESTAMPS) ---
function journalView() {
  applyMood('', 'journal-page');
  const entries = store.get('journal', []);
  show(`
    <h1>Studio Journal</h1>
    <p class="sub">Saved privately in this browser. Lessons you mark as read automatically log into today's entry with the exact time.</p>
    <form id="j-form" class="j-form">
      <textarea id="j-text" rows="4" placeholder="What clicked today? What did you notice in your breath, eyes, or take?"></textarea>
      <div class="j-row">
        <input id="j-tag" type="text" placeholder="Tag (e.g. Level 03, Self-tape)">
        <button class="btn pri" type="submit">Add to Today</button>
      </div>
    </form>
    <div id="j-list" class="j-list">
      ${entries.map((e, di) => {
        const items = Array.isArray(e.items)
          ? e.items
          : [{ time: e.time || '', text: e.text || '', tag: e.tag || '', href: '' }];
        return `<article class="j-card">
          <div class="j-meta j-day-head">
            <strong>${esc(e.date)}</strong>
            <span class="tag">${items.length} ${items.length === 1 ? 'log' : 'logs'}</span>
            <button class="j-del" data-di="${di}" aria-label="Delete day">✕</button>
          </div>
          <div class="j-day-items">
            ${items.map((it, ii) => `<div class="j-entry-row${it.auto ? ' j-auto' : ''}">
              <div class="j-entry-top">
                ${it.time ? `<span class="j-time">${esc(it.time)}</span>` : ''}
                ${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ''}
                <button class="j-item-del" data-di="${di}" data-ii="${ii}" aria-label="Delete entry">✕</button>
              </div>
              <p>${it.href ? `<a href="${esc(it.href)}">${esc(it.text)}</a>` : esc(it.text)}</p>
            </div>`).join('')}
          </div>
        </article>`;
      }).join('') || '<p class="empty">No entries yet. Mark a lesson as read or write your first note above.</p>'}
    </div>
  `);
  document.getElementById('j-form').onsubmit = ev => {
    ev.preventDefault();
    const txt = document.getElementById('j-text').value.trim();
    if (!txt) return;
    const tag = document.getElementById('j-tag').value.trim();
    logToJournal(txt, tag, '');
    journalView();
  };
  document.querySelectorAll('.j-del').forEach(btn => {
    btn.onclick = () => {
      const list = store.get('journal', []);
      list.splice(+btn.dataset.di, 1);
      store.set('journal', list);
      journalView();
    };
  });
  document.querySelectorAll('.j-item-del').forEach(btn => {
    btn.onclick = () => {
      const di = +btn.dataset.di, ii = +btn.dataset.ii;
      const list = store.get('journal', []);
      const day = list[di];
      if (!day) return;
      if (Array.isArray(day.items)) {
        day.items.splice(ii, 1);
        if (!day.items.length) list.splice(di, 1);
      } else {
        list.splice(di, 1);
      }
      store.set('journal', list);
      journalView();
    };
  });
}

// --- ME / PROGRESS RING + EXPORT / IMPORT ---
function meView(m) {
  applyMood('', 'me-progress');
  const p = totalProgress(m);
  const jCount = countJournalEntries();
  const r = 54, circ = 2 * Math.PI * r, off = circ - (p.pct / 100) * circ;
  show(`
    <h1>Your Progress</h1>
    <div class="ring-card">
      <svg viewBox="0 0 130 130" width="130" height="130">
        <circle cx="65" cy="65" r="${r}" stroke="var(--rule)" stroke-width="10" fill="none"/>
        <circle cx="65" cy="65" r="${r}" stroke="var(--accent)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 65 65)"/>
        <text x="65" y="72" text-anchor="middle" fill="var(--ink)" font-size="26" font-weight="700">${p.pct}%</text>
      </svg>
      <div><strong>${p.done} / ${p.total}</strong> lessons &amp; labs done<br><span class="sub">${jCount} journal entries saved locally</span></div>
    </div>
    <div class="actions">
      <button id="exp-btn" class="btn pri">Export Backup (.json)</button>
      <label class="btn ghost">Import Backup<input id="imp-file" type="file" accept="application/json" hidden></label>
    </div>
    <p id="bak-msg" class="sub"></p>
    <div class="sync-box">
      <input id="gh-repo" class="sync-in" type="text" placeholder="owner/repo" value="${getRepo().replace(/"/g, '&quot;')}" autocomplete="off" spellcheck="false">
      <input id="gh-tok" class="sync-in" type="password" placeholder="Token key" value="${getToken().replace(/"/g, '&quot;')}" autocomplete="off" spellcheck="false">
      <div class="actions">
        <button id="gh-sync" class="btn pri">Sync</button>
        <button id="gh-load" class="btn ghost">Load</button>
      </div>
      <p id="gh-msg" class="sub"></p>
    </div>
  `);
  document.getElementById('exp-btn').onclick = () => {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('notes:')) dump[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'notes-backup.json'; a.click();
    document.getElementById('bak-msg').textContent = 'Backup downloaded!';
  };
  document.getElementById('imp-file').onchange = async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      Object.entries(data).forEach(([k, v]) => { if (k.startsWith('notes:')) localStorage.setItem(k, v); });
      document.getElementById('bak-msg').textContent = 'Backup restored! Reloading...';
      setTimeout(() => meView(m), 500);
    } catch { document.getElementById('bak-msg').textContent = 'Could not read that file.'; }
  };
  const ghMsg = document.getElementById('gh-msg');
  document.getElementById('gh-sync').onclick = async () => {
    saveCreds(document.getElementById('gh-repo').value, document.getElementById('gh-tok').value);
    ghMsg.textContent = 'Syncing...';
    try { const r = await pushToRepo(); ghMsg.textContent = r.msg; }
    catch { ghMsg.textContent = 'Sync failed.'; }
  };
  document.getElementById('gh-load').onclick = async () => {
    saveCreds(document.getElementById('gh-repo').value, document.getElementById('gh-tok').value);
    ghMsg.textContent = 'Loading...';
    try {
      const r = await pullFromRepo();
      ghMsg.textContent = r.msg;
      if (r.ok) setTimeout(() => meView(m), 500);
    } catch { ghMsg.textContent = 'Load failed.'; }
  };
}
