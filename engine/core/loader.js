// Fetches files from the repo. A missing file returns null, never an error.
const cache = new Map();
const url = p => new URL(p, document.baseURI).href;
export async function text(p) {
  if (cache.has(p)) return cache.get(p);
  let t = null;
  try { const r = await fetch(url(p)); if (r.ok) t = await r.text(); } catch {}
  cache.set(p, t);
  return t;
}
export async function json(p) {
  const t = await text(p);
  try { return t ? JSON.parse(t) : null; } catch { return null; }
}
export const manifest = () => json('generated/manifest.json');
