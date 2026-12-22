// Optional GitHub Contents API sync for notes:* localStorage data.
// Token and repo are stored outside notes:* so JSON backups never include the token.
const REPO_KEY = 'gh_sync_repo';
const TOKEN_KEY = 'gh_sync_token';
const SYNC_PATH = 'data/journal-sync.json';

export const getRepo = () => { try { return localStorage.getItem(REPO_KEY) || ''; } catch { return ''; } };
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } };
export function saveCreds(repo, token) {
  try {
    const r = String(repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    const t = String(token || '').trim();
    if (r) localStorage.setItem(REPO_KEY, r); else localStorage.removeItem(REPO_KEY);
    if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

function toB64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromB64(b64) {
  const bin = atob(String(b64 || '').replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function collectDump() {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('notes:')) dump[k] = localStorage.getItem(k);
  }
  return dump;
}

function endpoint(repo) {
  return `https://api.github.com/repos/${repo}/contents/${SYNC_PATH}`;
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
}

export async function pushToRepo() {
  const repo = getRepo(), token = getToken();
  if (!repo || !token) return { ok: false, msg: 'Missing repo or token.' };
  const url = endpoint(repo), h = headers(token);
  let sha = undefined;
  const check = await fetch(url, { headers: h, cache: 'no-store' });
  if (check.ok) {
    const j = await check.json();
    sha = j.sha;
  } else if (check.status !== 404) {
    return { ok: false, msg: `Error ${check.status}` };
  }
  const body = {
    message: 'Sync journal and logs',
    content: toB64(JSON.stringify(collectDump(), null, 2)),
    ...(sha ? { sha } : {}),
  };
  const put = await fetch(url, { method: 'PUT', headers: h, body: JSON.stringify(body) });
  if (!put.ok) return { ok: false, msg: `Error ${put.status}` };
  return { ok: true, msg: 'Synced.' };
}

export async function pullFromRepo() {
  const repo = getRepo(), token = getToken();
  if (!repo || !token) return { ok: false, msg: 'Missing repo or token.' };
  const res = await fetch(endpoint(repo), { headers: headers(token), cache: 'no-store' });
  if (!res.ok) return { ok: false, msg: `Error ${res.status}` };
  const j = await res.json();
  const data = JSON.parse(fromB64(j.content));
  Object.entries(data).forEach(([k, v]) => {
    if (k.startsWith('notes:') && typeof v === 'string') localStorage.setItem(k, v);
  });
  return { ok: true, msg: 'Loaded.' };
}

let timer = null;
export function scheduleSync() {
  if (!getRepo() || !getToken()) return;
  clearTimeout(timer);
  timer = setTimeout(() => { pushToRepo().catch(() => {}); }, 2500);
}
