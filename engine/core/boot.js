import { manifest } from './loader.js';
import { start } from './router.js';
import { initMoods, applyMood } from './mood.js';
import { view } from '../views/basic.js';

// A photo that fails to load is removed, never shown as a broken icon.
addEventListener('error', e => { const i = e.target; if (i && i.tagName === 'IMG') { const f = i.closest('.md-img'); if (f) f.remove(); } }, true);

const m = await manifest();
if (!m) {
  document.getElementById('app').innerHTML = '<p class="empty">Nothing built yet. Run <code>python3 tools/build.py</code>.</p>';
} else {
  initMoods(m.moods);
  applyMood('', 'home');
  start(parts => view(parts, m));
}
