// Enhanced Markdown renderer: headings, paragraphs, ul/ol lists, quotes,
// bold/italic/code, links, GFM tables, :::name ... ::: blocks, :::yt embeds,
// :::spotify cards WITH "Why listen" rationale, and :::bars CSS charts.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, `<figure class="md-img"><img src="$2" alt="$1" loading="lazy" onerror="var f=this.closest('figure');if(f)f.remove();"><figcaption>$1</figcaption></figure>`)
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

const SPOTIFY_WHY = [
  [/whiplash/i, 'Listen for sharp tempo discipline and rising tension—feel how relentless repetition builds focus without panic.'],
  [/nature of daylight/i, 'Listen to the slow, unhurried string swells. Use it to train deep breath release and honest stillness before a dramatic take.'],
  [/hurt/i, 'Notice how zero shouting creates maximum devastation. A masterclass in vocal restraint and subtext beneath every pause.'],
  [/time.*zimmer|hans zimmer.*time/i, 'Feel how one simple four-chord motif layers slowly toward awe. Practice holding eye focus through long silences as it builds.'],
  [/can you hear the music/i, 'Track the accelerating pulse and polyrhythms—ideal for practicing escalating stakes and sharp scene rhythm.'],
  [/hand covers bruise/i, 'Minimal, cool, and calm under the surface. Play this quietly before self-tapes to center your nerves without numbing your focus.'],
  [/merry-go-round/i, 'Watch how a single waltz motif changes emotional color across joy, memory, and longing—perfect for studying character arcs.'],
  [/yumeji/i, 'Hear how repeating one hypnotic cadence turns a simple walk down a hallway into unforgettable yearning and pacing.'],
  [/cornfield chase/i, 'Listen to how interlocking organ arpeggios drive urgency forward—study how sound alone makes stillness feel explosive.'],
  [/experience/i, 'Follow the patient structural build from quiet seed to full climax; mirror that arc in how you pace longer emotional scenes.'],
  [/dynamite|bts/i, 'Study how unmistakable visual-sonic identity and energetic rhythm unify an era and make fans replay endlessly.'],
];

function whyFor(q, label) {
  const hay = `${q} ${label}`;
  for (const [re, txt] of SPOTIFY_WHY) if (re.test(hay)) return txt;
  return 'Listen closely with your eyes closed for tempo, breath, silence, and emotional shift—then bring that exact rhythm into your next camera rep.';
}

const isTableSep = line => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
const splitRow = line => {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map(c => c.trim());
};

export function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/), meta = {};
  if (m) {
    for (const l of m[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
    src = src.slice(m[0].length);
  }
  return { meta, body: src };
}

export function render(md) {
  const out = []; let para = [], list = null, listTag = 'ul', inBars = false, bars = [], asideDepth = 0;
  const flush = () => {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
    if (list) { out.push(`<${listTag}>` + list.map(x => '<li>' + inline(x) + '</li>').join('') + `</${listTag}>`); list = null; }
  };
  const flushBars = () => {
    if (!bars.length) return;
    const max = Math.max(...bars.map(b => b.val), 1);
    const rows = bars.map(b => {
      const pct = Math.max(2, Math.round((b.val / max) * 100));
      return `<div class="bar-row"><div class="bar-meta"><span class="bar-lbl">${inline(b.lbl)}</span><span class="bar-val">${inline(b.disp)}</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>${b.note ? `<div class="bar-note">${inline(b.note)}</div>` : ''}</div>`;
    }).join('');
    out.push(`<div class="chart-bars">${rows}</div>`);
    bars = [];
  };
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trimEnd(); let m;
    if (inBars) {
      if (l.trim() === ':::') { flushBars(); inBars = false; continue; }
      const parts = l.split('|').map(x => x.trim());
      if (parts.length >= 2) {
        const num = parseFloat(parts[1]) || 0;
        bars.push({ lbl: parts[0], val: num, disp: parts[1], note: parts[2] || '' });
      }
      continue;
    }
    if (l.trim() === ':::bars') { flush(); inBars = true; continue; }
    // GFM Markdown table: header row followed by |---|---| separator row
    if (l.trim().includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flush();
      const headers = splitRow(l);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        bodyRows.push(splitRow(lines[i]));
        i++;
      }
      i--; // outer loop increments i
      const thead = '<thead><tr>' + headers.map(h => `<th>${inline(h)}</th>`).join('') + '</tr></thead>';
      const tbody = '<tbody>' + bodyRows.map(r => '<tr>' + headers.map((_, idx) => `<td>${inline(r[idx] || '')}</td>`).join('') + '</tr>').join('') + '</tbody>';
      out.push(`<div class="table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
      continue;
    }
    if ((m = l.match(/^:::img\s+([^|\s]+)(?:\s*\|\s*(.*))?$/))) {
      flush();
      const src = m[1].trim(), cap = m[2] ? m[2].trim() : '';
      out.push(`<figure class="md-img"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy" onerror="var f=this.closest('figure');if(f)f.remove();">${cap ? `<figcaption>${inline(cap)}</figcaption>` : ''}</figure>`);
      continue;
    }
    if ((m = l.match(/^:::yt\s+([A-Za-z0-9_-]{11})(?:\s*\|\s*(.*))?$/))) {
      flush();
      const vid = m[1], cap = m[2] ? m[2].trim() : 'Watch on YouTube';
      out.push(
        `<figure class="yt-embed">` +
        `<div class="yt-frame"><iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="${esc(cap)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>` +
        `<figcaption>${inline(cap)} — <a href="https://www.youtube.com/watch?v=${vid}" target="_blank" rel="noopener">Open on YouTube</a></figcaption>` +
        `</figure>`
      );
      continue;
    }
    if ((m = l.match(/^:::spotify\s+([^|]+?)(?:\s*\|\s*([^|]+?))?(?:\s*\|\s*(.*))?$/))) {
      flush();
      const q = m[1].trim();
      const label = m[2] ? m[2].trim() : q;
      const why = m[3] ? m[3].trim() : whyFor(q, label);
      const href = `https://open.spotify.com/search/${encodeURIComponent(q)}`;
      out.push(
        `<div class="spotify-card">` +
        `<div class="spotify-top"><span class="spotify-badge">♫ Spotify Audio Study</span><a class="spotify-btn" href="${href}" target="_blank" rel="noopener">Listen →</a></div>` +
        `<div class="spotify-title">${inline(label)}</div>` +
        `<div class="spotify-why"><strong>Why listen:</strong> ${inline(why)}</div>` +
        `</div>`
      );
      continue;
    }
    if ((m = l.trim().match(/^:::(\w+)$/))) { flush(); asideDepth++; out.push(`<aside class="block block-${m[1]}">`); continue; }
    if (l.trim() === ':::') { flush(); if (asideDepth > 0) { asideDepth--; out.push('</aside>'); } continue; }
    if (!l.trim()) { flush(); continue; }
    if ((m = l.match(/^(#{1,6})\s+(.*)/))) { flush(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
    if ((m = l.match(/^>\s?(.*)/))) { flush(); out.push('<blockquote>' + inline(m[1]) + '</blockquote>'); continue; }
    if ((m = l.match(/^[-*]\s+(.*)/))) { if (para.length || (list && listTag !== 'ul')) flush(); listTag = 'ul'; (list = list || []).push(m[1]); continue; }
    if ((m = l.match(/^\d+\.\s+(.*)/))) { if (para.length || (list && listTag !== 'ol')) flush(); listTag = 'ol'; (list = list || []).push(m[1]); continue; }
    if (list) flush();
    para.push(l);
  }
  flush();
  if (inBars) flushBars();
  while (asideDepth > 0) { asideDepth--; out.push('</aside>'); }
  return out.join('\n');
}
