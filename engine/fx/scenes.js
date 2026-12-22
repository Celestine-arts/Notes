// Mood scenery. A mood's header says e.g. "fx: petals+glints"; each name below is one canvas layer.
// Colours come from the mood's --fx1..3 variables. To add an effect: add a layer here, then use its name in a mood.
let stopPrev = null;
const R = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

const DRIFT = {
  petals:   { n: 55, shape: 'petal', s: [5, 12],  vx: [-.9, -.25], vy: [.5, 1.3],  sway: .9,  spin: .04, a: [.55, .9] },
  leaves:   { n: 36, shape: 'leaf',  s: [6, 13],  vx: [-.5, .4],   vy: [.5, 1.2],  sway: 1.1, spin: .05, a: [.5, .85] },
  snow:     { n: 90, shape: 'dot',   s: [1.5, 4], vx: [-.2, .2],   vy: [.4, 1.1],  sway: .5,  a: [.5, .95] },
  motes:    { n: 60, shape: 'glow',  s: [2, 6],   vx: [.15, .5],   vy: [-.25, .15], sway: .4, a: [.3, .8] },
  bubbles:  { n: 34, shape: 'ring',  s: [6, 22],  vx: [-.1, .1],   vy: [-1.1, -.35], sway: .6, a: [.35, .75] },
  fireflies:{ n: 34, shape: 'glow',  s: [3, 8],   vx: [-.3, .3],   vy: [-.3, .3],  sway: 1.2, a: [.5, 1], twinkle: 1 },
  rain:     { n: 120, shape: 'line', s: [1, 1],   vx: [-.8, -.5],  vy: [9, 15],    a: [.25, .55] },
  embers:   { n: 55, shape: 'glow',  s: [1.5, 4], vx: [-.3, .3],   vy: [-1.3, -.4], sway: .8, a: [.5, 1] },
  confetti: { n: 70, shape: 'rect', s: [3, 7], vx: [-.4, .4], vy: [.8, 2], sway: 1.4, spin: .12, a: [.7, 1] },
  glints:   { n: 22, shape: 'spark', s: [5, 12],  vx: [0, 0],      vy: [0, 0],      a: [.5, 1], twinkle: 1 },
};

function drift(o, E) {
  let P = [];
  const mk = first => {
    const vm = (o.vy[0] + o.vy[1]) / 2, hm = (o.vx[0] + o.vx[1]) / 2, pad = 30 * E.dpr;
    const p = { x: R(0, E.W), y: R(0, E.H), s: R(...o.s) * E.dpr, vx: R(...o.vx) * E.dpr, vy: R(...o.vy) * E.dpr,
      ph: R(0, TAU), r: R(0, TAU), vr: R(-1, 1) * (o.spin || 0), a: R(...o.a), c: E.col[(Math.random() * 3) | 0] };
    if (!first) { if (vm > .2) p.y = -pad; else if (vm < -.2) p.y = E.H + pad; else if (hm > .1) p.x = -pad; else if (hm < -.1) p.x = E.W + pad; }
    return p;
  };
  return {
    init() { P = Array.from({ length: Math.round(o.n * E.density) }, () => mk(true)); },
    draw(c, k) {
      const pad = 40 * E.dpr;
      for (const p of P) {
        p.ph += .02 * k; p.r += p.vr * k;
        p.x += (p.vx + Math.sin(p.ph) * (o.sway || 0) * E.dpr * .5) * k; p.y += p.vy * k;
        if (p.y > E.H + pad || p.y < -pad || p.x > E.W + pad || p.x < -pad) { Object.assign(p, mk(false)); continue; }
        c.globalAlpha = p.a * (o.twinkle ? .3 + .7 * Math.abs(Math.sin(p.ph * 2.2)) : 1);
        c.fillStyle = c.strokeStyle = p.c; const s = p.s;
        if (o.shape === 'petal' || o.shape === 'leaf') {
          c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.beginPath();
          c.ellipse(0, 0, o.shape === 'leaf' ? s * 1.3 : s, o.shape === 'leaf' ? s * .5 : s * .55, 0, 0, TAU); c.fill(); c.restore();
        } else if (o.shape === 'rect') {
          c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-s, -s * .5, s * 2, s); c.restore();
        } else if (o.shape === 'dot') { c.beginPath(); c.arc(p.x, p.y, s, 0, TAU); c.fill(); }
        else if (o.shape === 'glow') {
          const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 3); g.addColorStop(0, p.c); g.addColorStop(1, p.c + '00');
          c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, s * 3, 0, TAU); c.fill();
        } else if (o.shape === 'ring') {
          c.lineWidth = Math.max(1, E.dpr * 1.2); c.beginPath(); c.arc(p.x, p.y, s, 0, TAU); c.stroke(); c.globalAlpha *= .22; c.fill();
        } else if (o.shape === 'line') {
          c.lineWidth = E.dpr * 1.2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); c.stroke();
        } else if (o.shape === 'spark') {
          c.save(); c.translate(p.x, p.y); c.beginPath(); c.moveTo(0, -s);
          c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s); c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s); c.fill(); c.restore();
        }
      }
    },
  };
}

const LAYERS = {
  clouds: E => { let C = [];
    return { init() { C = Array.from({ length: Math.max(4, Math.round(7 * E.density)) }, () => ({ x: R(-.2, 1.1) * E.W, y: R(.04, .5) * E.H, s: R(.6, 1.5) * E.dpr * 90, v: R(.08, .3) * E.dpr, a: R(.35, .6),
        puffs: Array.from({ length: 5 }, (_, i) => ({ dx: (i - 2) * .55 + R(-.15, .15), dy: R(-.2, .15), r: R(.6, 1) })) })); },
      draw(c, k) { for (const o of C) { o.x += o.v * k; if (o.x > E.W + o.s * 2) o.x = -o.s * 2;
        for (const q of o.puffs) { const x = o.x + q.dx * o.s, y = o.y + q.dy * o.s, r = q.r * o.s * .7, g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, E.col[0]); g.addColorStop(1, E.col[0] + '00'); c.globalAlpha = o.a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } } }; },
  waves: E => ({ init() {}, draw(c) { for (let i = 0; i < 3; i++) {
      c.globalAlpha = .3 - i * .07; c.fillStyle = E.col[i]; c.beginPath(); c.moveTo(0, E.H);
      const base = E.H * (.84 + i * .05), amp = E.dpr * (14 + i * 6);
      for (let x = 0; x <= E.W; x += 12 * E.dpr) c.lineTo(x, base + Math.sin(x / (160 * E.dpr) + E.t * (.012 + i * .006) + i * 2) * amp + Math.sin(x / (70 * E.dpr) - E.t * .02) * amp * .35);
      c.lineTo(E.W, E.H); c.closePath(); c.fill(); } } }),
  ribbons: E => ({ init() {}, draw(c) { for (let i = 0; i < 4; i++) {
      const y0 = E.H * (.16 + i * .07), h = E.H * .3, g = c.createLinearGradient(0, y0 - E.H * .1, 0, y0 + h);
      g.addColorStop(0, E.col[i % 3] + '00'); g.addColorStop(.35, E.col[i % 3]); g.addColorStop(1, E.col[i % 3] + '00');
      c.globalAlpha = .24; c.fillStyle = g; c.beginPath(); c.moveTo(0, y0 + h);
      for (let x = 0; x <= E.W; x += 14 * E.dpr) c.lineTo(x, y0 + Math.sin(x / (260 * E.dpr) + E.t * .008 * (i + 1) + i) * E.H * .07 + Math.sin(x / (110 * E.dpr) - E.t * .011) * E.H * .025);
      c.lineTo(E.W, y0 + h); c.closePath(); c.fill(); } } }),
  stars: E => { let S = [], sh = null;
    return { init() { S = Array.from({ length: Math.round(110 * E.density) }, () => ({ x: R(0, E.W), y: R(0, E.H * .8), r: R(.6, 1.8) * E.dpr, ph: R(0, TAU), v: R(.01, .04) })); },
      draw(c, k) { c.fillStyle = E.col[2]; for (const s of S) { s.ph += s.v * k; c.globalAlpha = .3 + .7 * Math.abs(Math.sin(s.ph)); c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); }
        if (!sh && Math.random() < .004) sh = { x: R(.2, 1) * E.W, y: R(0, .4) * E.H, l: 0 };
        if (sh) { sh.l += k; const x = sh.x - sh.l * 9 * E.dpr, y = sh.y + sh.l * 4 * E.dpr; c.globalAlpha = Math.max(0, 1 - sh.l / 40); c.strokeStyle = E.col[0]; c.lineWidth = 2 * E.dpr;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 * E.dpr, y - 27 * E.dpr); c.stroke(); if (sh.l > 40) sh = null; } } }; },
  birds: E => { let B = [];
    return { init() { B = Array.from({ length: Math.round(4 * E.density) + 2 }, () => ({ x: R(-.2, 1) * E.W, y: R(.08, .35) * E.H, s: R(9, 15) * E.dpr, v: R(.5, 1.1) * E.dpr, f: R(0, TAU) })); },
      draw(c, k) { c.strokeStyle = E.ink; c.lineCap = 'round'; for (const b of B) { b.x += b.v * k; b.f += .12 * k; if (b.x > E.W + 40) b.x = -40 * E.dpr;
        const w = Math.sin(b.f) * b.s * .55; c.globalAlpha = .5; c.lineWidth = Math.max(1.2, b.s * .12); c.beginPath(); c.moveTo(b.x - b.s, b.y - w);
        c.quadraticCurveTo(b.x - b.s * .45, b.y - b.s * .35, b.x, b.y); c.quadraticCurveTo(b.x + b.s * .45, b.y - b.s * .35, b.x + b.s, b.y - w); c.stroke(); } } }; },
  fog: E => ({ init() {}, draw(c) { for (let i = 0; i < 4; i++) {
      const x = ((E.t * (.25 + i * .12) * E.dpr + i * E.W * .3) % (E.W * 1.6)) - E.W * .3, y = E.H * (.55 + i * .1), r = E.H * .22;
      c.save(); c.translate(x, y); c.scale(2.6, 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, E.col[i % 3]); g.addColorStop(1, E.col[i % 3] + '00'); c.globalAlpha = .38; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); } } }),
  ridges: E => ({ init() {}, draw(c) { for (let i = 0; i < 4; i++) {
      c.globalAlpha = .16 + i * .07; c.fillStyle = E.col[i % 3]; c.beginPath(); c.moveTo(0, E.H);
      const base = E.H * (.5 + i * .11), amp = E.H * (.11 - i * .012), sh = E.t * (.0006 + i * .0004);
      for (let x = 0; x <= E.W; x += 10 * E.dpr) { const u = x / E.W * 6.28; c.lineTo(x, base + Math.sin(u * (1.2 + i * .3) + i * 2 + sh) * amp + Math.sin(u * 2.7 + i + sh * 1.7) * amp * .45); }
      c.lineTo(E.W, E.H); c.closePath(); c.fill(); } } }),
  ripples: E => { let Q = []; return { init() { Q = []; }, draw(c, k) {
      if (Q.length < 9 && Math.random() < .03 * k) Q.push({ x: R(.05, .95) * E.W, y: R(.4, .95) * E.H, r: 0, a: .6 });
      c.lineWidth = 1.4 * E.dpr; c.strokeStyle = E.col[2];
      for (let i = Q.length - 1; i >= 0; i--) { const o = Q[i]; o.r += .7 * E.dpr * k; o.a -= .004 * k; if (o.a <= 0) { Q.splice(i, 1); continue; }
        c.globalAlpha = o.a; c.beginPath(); c.ellipse(o.x, o.y, o.r, o.r * .38, 0, 0, TAU); c.stroke(); } } }; },
  koi: E => { let K = []; return {
    init() { K = Array.from({ length: 4 }, (_, i) => ({ x: R(.1, .9) * E.W, y: R(.45, .9) * E.H, a: R(0, TAU), v: R(.5, .9) * E.dpr, tr: [], c: E.col[i % 2], s: R(7, 10) * E.dpr, ph: R(0, TAU) })); },
    draw(c, k) { for (const f of K) {
        f.ph += .03 * k; f.a += Math.sin(f.ph) * .02 * k; f.x += Math.cos(f.a) * f.v * k; f.y += Math.sin(f.a) * f.v * k * .6;
        const m = 60 * E.dpr; if (f.x < -m) f.x = E.W + m; if (f.x > E.W + m) f.x = -m; if (f.y < E.H * .35) f.a += .05; if (f.y > E.H * 1.02) f.a -= .05;
        f.tr.unshift({ x: f.x, y: f.y }); if (f.tr.length > 22) f.tr.pop(); c.fillStyle = f.c;
        f.tr.forEach((p, i) => { c.globalAlpha = .75 - i * .015; c.beginPath(); c.arc(p.x, p.y + Math.sin(f.ph * 2 - i * .4) * 2 * E.dpr, Math.max(1, f.s * (1 - i / 26)), 0, TAU); c.fill(); }); } } }; },
  lanterns: E => { let L = []; return {
    init() { L = Array.from({ length: Math.max(6, Math.round(14 * E.density)) }, () => ({ x: R(0, E.W), y: R(.2, 1.1) * E.H, s: R(10, 22) * E.dpr, v: R(.25, .6) * E.dpr, ph: R(0, TAU), c: E.col[(Math.random() * 3) | 0] })); },
    draw(c, k) { for (const l of L) { l.ph += .015 * k; l.y -= l.v * k; l.x += Math.sin(l.ph) * .4 * E.dpr * k; if (l.y < -l.s * 3) { l.y = E.H + l.s * 3; l.x = R(0, E.W); }
        const g = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.s * 3.2); g.addColorStop(0, l.c); g.addColorStop(1, l.c + '00');
        c.globalAlpha = .45 + .15 * Math.sin(l.ph * 3); c.fillStyle = g; c.beginPath(); c.arc(l.x, l.y, l.s * 3.2, 0, TAU); c.fill();
        c.globalAlpha = .9; c.fillStyle = l.c; c.beginPath(); c.ellipse(l.x, l.y, l.s * .7, l.s, 0, 0, TAU); c.fill(); } } }; },
  lightning: E => { let fl = 0, bolt = null; return { init() {}, draw(c, k) {
      if (fl <= 0 && Math.random() < .005 * k) { fl = 1; let x = R(.15, .85) * E.W, y = 0; bolt = [[x, y]]; while (y < E.H * .6) { x += R(-40, 40) * E.dpr; y += R(20, 50) * E.dpr; bolt.push([x, y]); } }
      if (fl > 0) { c.globalAlpha = fl * .22; c.fillStyle = E.col[2]; c.fillRect(0, 0, E.W, E.H);
        c.globalAlpha = fl; c.strokeStyle = E.col[0]; c.lineWidth = 2.2 * E.dpr; c.beginPath(); bolt.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); fl -= .045 * k; } } }; },
  constellation: E => { let N = []; return {
    init() { N = Array.from({ length: Math.round(64 * E.density) }, () => ({ x: R(0, E.W), y: R(0, E.H), vx: R(-.25, .25) * E.dpr, vy: R(-.25, .25) * E.dpr })); },
    draw(c, k) { const D = 150 * E.dpr; c.strokeStyle = E.col[0]; c.fillStyle = E.col[2]; c.lineWidth = E.dpr;
      for (const n of N) { n.x += n.vx * k; n.y += n.vy * k; if (n.x < 0 || n.x > E.W) n.vx *= -1; if (n.y < 0 || n.y > E.H) n.vy *= -1; }
      for (let i = 0; i < N.length; i++) { for (let j = i + 1; j < N.length; j++) { const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y);
          if (d < D) { c.globalAlpha = (1 - d / D) * .5; c.beginPath(); c.moveTo(N[i].x, N[i].y); c.lineTo(N[j].x, N[j].y); c.stroke(); } }
        c.globalAlpha = .9; c.beginPath(); c.arc(N[i].x, N[i].y, 1.8 * E.dpr, 0, TAU); c.fill(); } } }; },
  grid: E => ({ init() {}, draw(c) { const hz = E.H * .62, sg = c.createLinearGradient(0, hz - E.H * .22, 0, hz);
      sg.addColorStop(0, E.col[1]); sg.addColorStop(1, E.col[0]); c.globalAlpha = .8; c.fillStyle = sg; c.beginPath(); c.arc(E.W / 2, hz, E.H * .2, Math.PI, 0); c.fill();
      c.globalAlpha = .55; c.strokeStyle = E.col[1]; c.lineWidth = 1.4 * E.dpr;
      for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(E.W / 2 + i * 14 * E.dpr, hz); c.lineTo(E.W / 2 + i * E.W * .16, E.H); c.stroke(); }
      for (let i = 0; i < 12; i++) { const u = (i + (E.t * .012) % 1) / 12, y = hz + (E.H - hz) * u * u; c.globalAlpha = .15 + u * .5; c.beginPath(); c.moveTo(0, y); c.lineTo(E.W, y); c.stroke(); } } }),
  jellyfish: E => { let J = []; return {
    init() { J = Array.from({ length: Math.max(3, Math.round(6 * E.density)) }, (_, i) => ({ x: R(0, E.W), y: R(.2, 1) * E.H, s: R(22, 44) * E.dpr, ph: R(0, TAU), c: E.col[i % 3], v: R(.15, .4) * E.dpr })); },
    draw(c, k) { for (const j of J) { j.ph += .03 * k; const p = Math.sin(j.ph); j.y -= j.v * (1 + p * .8) * k; j.x += Math.sin(j.ph * .5) * .3 * E.dpr * k; if (j.y < -j.s * 4) { j.y = E.H + j.s * 4; j.x = R(0, E.W); }
        const g = c.createRadialGradient(j.x, j.y, 0, j.x, j.y, j.s * 1.6); g.addColorStop(0, j.c); g.addColorStop(1, j.c + '00');
        c.globalAlpha = .5; c.fillStyle = g; c.beginPath(); c.ellipse(j.x, j.y, j.s, j.s * .8 * (1 + p * .12), 0, Math.PI, 0); c.fill();
        c.globalAlpha = .35; c.strokeStyle = j.c; c.lineWidth = 1.4 * E.dpr;
        for (let t = -2; t <= 2; t++) { c.beginPath(); c.moveTo(j.x + t * j.s * .35, j.y); for (let q = 1; q <= 6; q++) c.lineTo(j.x + t * j.s * .35 + Math.sin(j.ph + q * .8 + t) * j.s * .18, j.y + q * j.s * .28); c.stroke(); } } } }; },
  sunbeams: E => ({ init() {}, draw(c) { const ox = E.W * .85, oy = -E.H * .1, L = E.H * 1.6;
      for (let i = 0; i < 7; i++) { const a = 1.9 + i * .17 + Math.sin(E.t * .004 + i) * .05, w = .05 + (i % 3) * .02;
        const g = c.createLinearGradient(ox, oy, ox + Math.cos(a) * L, oy + Math.sin(a) * L); g.addColorStop(0, E.col[i % 3]); g.addColorStop(1, E.col[i % 3] + '00');
        c.globalAlpha = .22 + .1 * Math.sin(E.t * .01 + i * 2); c.fillStyle = g; c.beginPath(); c.moveTo(ox, oy);
        c.lineTo(ox + Math.cos(a - w) * L, oy + Math.sin(a - w) * L); c.lineTo(ox + Math.cos(a + w) * L, oy + Math.sin(a + w) * L); c.closePath(); c.fill(); } } }),
};

export function startScene(spec) {
  if (stopPrev) { stopPrev(); stopPrev = null; }
  const cv = document.getElementById('fx'), c = cv && cv.getContext('2d');
  if (!c) return () => {};
  const names = String(spec || '').split('+').map(s => s.trim()).filter(n => n && n !== 'none');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim() || '#ffffff';
  const E = { dpr: Math.min(2, devicePixelRatio || 1), W: 0, H: 0, t: 0, density: 1, col: [v('--fx1'), v('--fx2'), v('--fx3')], ink: v('--ink') };
  const layers = names.map(n => DRIFT[n] ? drift(DRIFT[n], E) : LAYERS[n] && LAYERS[n](E)).filter(Boolean);
  let raf = 0, last = 0, alive = true;
  const size = () => { E.W = cv.width = Math.round(innerWidth * E.dpr); E.H = cv.height = Math.round(innerHeight * E.dpr);
    E.density = Math.max(.5, Math.min(1.6, (E.W * E.H) / (1280 * 720 * E.dpr * E.dpr))); layers.forEach(l => l.init()); };
  const frame = ts => { if (!alive) return; const k = Math.min(3, (ts - last) / 16.7 || 1); last = ts; E.t += k;
    c.clearRect(0, 0, E.W, E.H); for (const l of layers) { c.save(); l.draw(c, k); c.restore(); } if (!reduce) raf = requestAnimationFrame(frame); };
  const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else if (!reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(frame);
  return stopPrev = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', onVis); c.clearRect(0, 0, E.W, E.H); };
}
