'use strict';
/* Okienkowo — gra o oknach (przesuwanie, zamykanie, minimalizacja, maksymalizacja, zmiana rozmiaru, układanie) dla klasy 1 (Szkoła Eureka) */

const KEY = 'okienka-v1';
const TB = 46; // wysokość paska tytułu
const $ = id => document.getElementById(id);
const ic = c => 'ic/' + c + '.svg';
const desk = $('desk');
const D = { w: 0, h: 0 };
function measure() { D.w = desk.clientWidth; D.h = desk.clientHeight; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- obrazki ----------
const BG = {
  sky: 'linear-gradient(#bfe3ff,#eef8ff)', sea: 'linear-gradient(#93dcff,#0284c7)', night: 'linear-gradient(#1e1b4b,#4c1d95)',
  day: 'linear-gradient(#bfe3ff,#fff3c4)', grass: 'linear-gradient(#e0f7c8,#86d97a)', sun: 'linear-gradient(#fff7c2,#fcd78a)',
  storm: 'linear-gradient(#9ca3af,#4b5563)', pink: 'linear-gradient(#ffe4f1,#fbcfe8)', mint: 'linear-gradient(#dcfce7,#a7f3d0)',
  sav: 'linear-gradient(#cfe8ff 0,#eaf6ff 55%,#f3d98c 55%,#e0b85c)', rail: 'linear-gradient(#cfe8ff 0,#e8f4ff 78%,#9ca3af 78%,#9ca3af 81%,#86d97a 81%)',
  meadow: 'linear-gradient(#bfe3ff 0,#e3f3ff 55%,#9be27d 55%,#5fbf55)', space: 'radial-gradient(circle at 30% 30%,#3b2a7a,#0b1026 75%)',
  forest: 'linear-gradient(#cdeeff 0,#e6f7ff 42%,#8fd88a 42%,#4aa55a)',
};
const ANIMALS = ['1f431', '1f436', '1f430', '1f98a', '1f43b', '1f422', '1f99c', '1f427', '1f438', '1f98b', '1f41d', '1f994', '1f412', '1f981', '1f993', '1f433'];
const NAMES = { '1f431': 'Kot', '1f436': 'Pies', '1f430': 'Królik', '1f98a': 'Lis', '1f43b': 'Miś', '1f422': 'Żółw', '1f99c': 'Papuga',
  '1f427': 'Pingwin', '1f438': 'Żaba', '1f98b': 'Motyl', '1f41d': 'Pszczoła', '1f994': 'Jeż', '1f412': 'Małpa', '1f981': 'Lew',
  '1f993': 'Zebra', '1f433': 'Wieloryb', '1f41f': 'Ryba', '1f989': 'Sowa', '1f987': 'Nietoperz', '1f992': 'Żyrafa', '1f418': 'Słoń', '1f682': 'Pociąg' };
const ANIBG = ['sky', 'grass', 'sun', 'pink', 'mint', 'day'];

function pic(icon, bg, decor) {
  return `<div class="pic" style="background:${BG[bg] || bg}"><img src="${ic(icon)}" alt="">` +
    (decor || []).map(d => `<img src="${ic(d[0])}" alt="" style="position:absolute;left:${d[1]}%;top:${d[2]}%;height:${d[3]}%">`).join('') + '</div>';
}
const psotka = () => pic('1f47e', 'storm', [['26a1', 8, 10, 22], ['1f327', 70, 6, 24]]);

const SCENES = {
  laka: { bg: 'meadow', it: [['2600', .88, .14, .2], ['1f308', .17, .18, .26], ['2601', .52, .12, .14], ['1f3e0', .27, .62, .3], ['1f333', .7, .52, .36],
    ['1f332', .91, .58, .28], ['1f404', .52, .8, .2], ['1f430', .1, .86, .14], ['1f337', .37, .9, .1], ['1f33b', .84, .88, .16], ['1f98b', .62, .3, .1], ['1f41d', .38, .34, .08]] },
  zoo: { bg: 'sav', it: [['2600', .08, .12, .14], ['1f334', .3, .34, .32], ['1f992', .14, .62, .44], ['1f418', .43, .73, .32], ['1f981', .68, .76, .26],
    ['1f993', .88, .68, .28], ['1f99c', .6, .24, .14], ['1f412', .86, .28, .17], ['2601', .45, .1, .12]] },
  kosmos: { bg: 'space', it: [['1f680', .5, .55, .32], ['1fa90', .17, .25, .26], ['1f30d', .83, .7, .28], ['1f319', .85, .18, .16], ['1f6f8', .24, .76, .2],
    ['1f320', .62, .14, .12], ['2728', .1, .55, .08], ['2728', .7, .45, .07], ['2728', .4, .86, .07], ['2728', .93, .42, .06]] },
  las: { bg: 'forest', it: [['1f332', .2, .38, .3], ['1f332', .8, .36, .3], ['1f333', .36, .33, .22], ['1f333', .64, .33, .22], ['1f98c', .5, .6, .24],
    ['1f344', .1, .86, .1], ['1f344', .93, .82, .1], ['1f98a', .27, .8, .16], ['1f994', .73, .86, .12], ['1f98b', .5, .2, .08], ['2600', .06, .1, .12]] },
  morze: { bg: 'sea', it: [['26f5', .52, .1, .16], ['1f433', .5, .55, .26], ['1f42c', .2, .38, .18], ['1f419', .8, .75, .18], ['1f41f', .3, .8, .1],
    ['1f41f', .72, .32, .1], ['1f980', .12, .9, .1], ['1f41a', .9, .92, .08], ['1f30a', .9, .2, .12], ['1f30a', .08, .14, .1]] },
};
function sceneHTML(name, w, h, style, stars) {
  const sc = SCENES[name];
  let s = `<div class="scene" style="width:${w}px;height:${h}px;background:${BG[sc.bg]};${style || ''}">`;
  sc.it.forEach(([c, x, y, z]) => { const sz = z * h; s += `<img src="${ic(c)}" alt="" style="left:${x * w - sz / 2}px;top:${y * h - sz / 2}px;width:${sz}px;height:${sz}px">`; });
  (stars || []).forEach(([x, y], i) => { const sz = Math.max(70, .1 * h); s += `<img class="grab" data-i="${i}" src="${ic('2b50')}" alt="" style="left:${x * w - sz / 2}px;top:${y * h - sz / 2}px;width:${sz}px;height:${sz}px">`; });
  return s + '</div>';
}

// ---------- stan ----------
let S;
function fresh() { return { stage: 0, round: 0, parts: 0, tickets: 0, unlocked: [], newProg: [], hints: true, gameMin: 3, loops: 0, lap: [] }; }
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || typeof S !== 'object' || typeof S.stage !== 'number') S = fresh();
  S = Object.assign(fresh(), S);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

// ---------- okna ----------
const SVG = {
  min: '<svg viewBox="0 0 18 18"><path d="M3 9.5h12"/></svg>',
  max: '<svg viewBox="0 0 18 18"><rect x="3.5" y="3.5" width="11" height="11" rx="1.5"/></svg>',
  res: '<svg viewBox="0 0 18 18"><rect x="3" y="6" width="9" height="9" rx="1.5"/><path d="M6 6V4.6Q6 3 7.6 3h5.8Q15 3 15 4.6v5.8q0 1.6-1.6 1.6H12"/></svg>',
  x: '<svg viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14"/></svg>',
};
function shellHTML(o) {
  return `<div class="tb"><img class="wi" src="${ic(o.icon)}" alt=""><span class="wt">${o.title || ''}</span><div class="wb">` +
    `<button class="bmin${o.min ? '' : ' off'}">${SVG.min}</button><button class="bmax${o.max ? '' : ' off'}">${SVG.max}</button>` +
    `<button class="bx${o.close === 'no' ? ' off' : ''}">${SVG.x}</button></div></div><div class="wc">${o.html || ''}</div>`;
}
let wins = [], zTop = 10, wid = 0;
const LEARN = { min: 2, max: 3, resize: 4 };
const can = k => S.stage >= LEARN[k];

function mkWin(o) {
  const W = Object.assign({ min: can('min'), max: can('max'), resize: can('resize'), close: 'no' }, o);
  W.id = ++wid; W.isMax = false; W.isMin = false; W.closed = false;
  const el = document.createElement('div'); el.className = 'w' + (W.resize ? '' : ' nores');
  el.innerHTML = shellHTML(W) + ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => `<div class="rz rz-${d}" data-d="${d}"></div>`).join('');
  el._w = W; W.el = el; W.wc = el.querySelector('.wc');
  desk.appendChild(el); wins.push(W);
  place(W); focus(W, true);
  return W;
}
function place(W) { const s = W.el.style; s.left = W.x + 'px'; s.top = W.y + 'px'; s.width = W.w + 'px'; s.height = W.h + 'px'; }
function animate(W, fn) { W.el.classList.add('anim'); fn(); clearTimeout(W.at); W.at = setTimeout(() => W.el.classList.remove('anim'), 320); }
const visible = () => wins.filter(w => !w.closed && !w.isMin);
function isFront(W) { return !W.isMin && !W.closed && visible().every(w => w.z <= W.z); }
function focus(W, quiet) {
  if (W.closed) return;
  if (!isFront(W) || W.z === undefined) { W.z = ++zTop; W.el.style.zIndex = W.z; }
  wins.forEach(w => w.el.classList.toggle('back', w !== W));
  renderApps();
  if (!quiet) evt('focus', W);
}
function minimize(W) {
  if (!W.min || W.isMin || W.closed) return;
  const b = appBtn(W), dr = desk.getBoundingClientRect();
  let dx = 0, dy = D.h;
  if (b) { const r = b.getBoundingClientRect(); dx = r.left + r.width / 2 - dr.left - (W.x + W.w / 2); dy = r.top + r.height / 2 - dr.top - (W.y + W.h / 2); }
  W.isMin = true;
  animate(W, () => { W.el.style.transform = `translate(${dx}px,${dy}px) scale(.1)`; W.el.style.opacity = 0; });
  setTimeout(() => { if (W.isMin) W.el.style.visibility = 'hidden'; }, 300);
  const top = visible().sort((a, b) => b.z - a.z)[0];
  if (top) focus(top, true); else renderApps();
  evt('min', W);
}
function unminimize(W) {
  if (!W.isMin) return;
  W.isMin = false; W.el.style.visibility = '';
  animate(W, () => { W.el.style.transform = ''; W.el.style.opacity = ''; });
  focus(W, true);
  evt('restore', W);
}
function toggleMax(W) {
  if (!W.max || W.closed) return;
  if (!W.isMax) {
    W.prev = { x: W.x, y: W.y, w: W.w, h: W.h };
    Object.assign(W, { x: 0, y: 0, w: D.w, h: D.h }); W.isMax = true;
    W.el.classList.add('max'); W.el.querySelector('.bmax').innerHTML = SVG.res;
    animate(W, () => place(W)); evt('max', W);
  } else {
    Object.assign(W, W.prev); W.isMax = false;
    W.el.classList.remove('max'); W.el.querySelector('.bmax').innerHTML = SVG.max;
    animate(W, () => place(W)); evt('unmax', W);
  }
}
function closeWin(W) {
  if (W.closed) return;
  if (W.close === 'no') return;
  if (W.close === 'shake') { W.el.classList.remove('shakeW'); void W.el.offsetWidth; W.el.classList.add('shakeW'); evt('noclose', W); return; }
  W.closed = true; W.el.classList.add('gone');
  setTimeout(() => W.el.remove(), 260);
  const top = visible().sort((a, b) => b.z - a.z)[0];
  if (top) focus(top, true); else renderApps();
  evt('close', W);
}
function glowBtn(W, k) {
  W.el.querySelectorAll('.wb button').forEach(b => b.classList.remove('glow'));
  if (k && S.hints) W.el.querySelector('.b' + k).classList.add('glow');
}
function glowRz(W, d) {
  W.el.querySelectorAll('.rz').forEach(b => b.classList.remove('glow'));
  if (d && S.hints) W.el.querySelector('.rz-' + d).classList.add('glow');
}

// ---------- pasek zadań ----------
function appBtn(W) { return document.querySelector(`#apps [data-w="${W.id}"]`); }
function renderApps() {
  $('apps').innerHTML = wins.filter(w => !w.closed).map(w =>
    `<button class="app${isFront(w) ? ' act' : ''}${w.calling ? ' call' : ''}" data-w="${w.id}"><img src="${ic(w.icon)}" alt="">` +
    (w.calling ? `<span class="bdg"><img src="${ic('1f514')}" alt=""></span>` : w.starBadge ? `<span class="bdg star"><img src="${ic('2b50')}" alt=""></span>` : '') + '</button>').join('');
}
const PROGS = {
  psotki: { ic: '1f47e', name: 'Psotki' }, okiennice: { ic: '1fa9f', name: 'Okiennice' },
  lapacz: { ic: '1f9fa', name: 'Łapacz' }, paint: { ic: '1f3a8', name: 'Malowanie' },
};
function renderBar() {
  $('progs').innerHTML = Object.keys(PROGS).map(k => {
    const u = S.unlocked.includes(k);
    return `<button class="pg${u ? '' : ' locked'}${S.newProg.includes(k) ? ' new' : ''}" data-prog="${k}"><img src="${ic(PROGS[k].ic)}" alt="">${u ? '' : `<img class="lock" src="${ic('1f512')}" alt="">`}</button>`;
  }).join('');
  $('tCount').textContent = S.tickets;
  const n = roundsInStage();
  $('stamps').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < S.parts ? 'on' : ''}"></i>`).join('');
  let s = '';
  for (let i = 0; i < LOOP; i++) s += `<img src="${ic('2b50')}" class="${S.stage > i ? '' : 'off'}" alt="">`;
  if (S.loops) s += `<img src="${ic('1f3c6')}" alt=""><b style="font-size:20px;color:#b45309">${S.loops}</b>`;
  $('stars').innerHTML = s;
}
function clock() { const d = new Date(); $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }

// ---------- obsługa myszy ----------
let op = null, lastPtr = Date.now(), lastProg = Date.now();
function deskXY(e) { const r = desk.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
document.addEventListener('pointerdown', e => {
  lastPtr = Date.now(); stopGhost();
  if (e.button !== 0) return;
  const el = e.target.closest('#desk .w'); if (!el) return;
  const W = el._w; if (W.closed) return;
  focus(W);
  const [x, y] = deskXY(e);
  const rz = e.target.closest('.rz');
  if (rz && W.resize && !W.isMax) { op = { t: 'rz', d: rz.dataset.d, W, sx: x, sy: y, r0: { x: W.x, y: W.y, w: W.w, h: W.h }, moved: false }; }
  else if (e.target.closest('.tb') && !e.target.closest('.wb')) op = { t: 'mv', W, sx: x, sy: y, r0: { x: W.x, y: W.y, w: W.w, h: W.h }, moved: false };
  else if (e.target.closest('.wc') && !e.target.closest('.grab')) op = { t: 'body', W, sx: x, sy: y, moved: false };
  if (op) { try { el.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); }
});
document.addEventListener('pointermove', e => {
  if (!op) return;
  lastPtr = Date.now();
  const [x, y] = deskXY(e), W = op.W;
  let dx = x - op.sx, dy = y - op.sy;
  if (!op.moved && Math.hypot(dx, dy) < 4) return;
  op.moved = true;
  if (op.t === 'body') return;
  if (op.t === 'mv') {
    if (W.isMax) { // przeciągnięcie zmaksymalizowanego okna przywraca je (jak w Windows)
      const fx = op.sx / D.w; Object.assign(W, W.prev); W.isMax = false;
      W.el.classList.remove('max'); W.el.querySelector('.bmax').innerHTML = SVG.max;
      W.x = x - fx * W.w; W.y = 0; op.r0 = { x: W.x, y: W.y, w: W.w, h: W.h }; op.sx = x; op.sy = y; dx = dy = 0;
      evt('unmax', W);
    }
    // okno zawsze w całości na pulpicie: żadna krawędź ani narożnik nie chowa się za brzeg ekranu
    W.x = clamp(op.r0.x + dx, 0, Math.max(0, D.w - W.w));
    W.y = clamp(op.r0.y + dy, 0, Math.max(0, D.h - W.h));
  } else {
    const r = op.r0, d = op.d, MW = 200, MH = 150;
    let { x: nx, y: ny, w: nw, h: nh } = r;
    const XW = W.maxW || 1e9, XH = W.maxH || 1e9; // okna w zadaniach nie rosną ponad potrzebny rozmiar
    if (d.includes('e')) nw = clamp(r.w + dx, MW, Math.min(D.w - r.x, Math.max(XW, r.w)));
    if (d.includes('s')) nh = clamp(r.h + dy, MH, Math.min(D.h - r.y, Math.max(XH, r.h)));
    if (d.includes('w')) { const v = clamp(dx, Math.max(-r.x, Math.min(0, r.w - XW)), r.w - MW); nx = r.x + v; nw = r.w - v; }
    if (d.includes('n')) { const v = clamp(dy, Math.max(-r.y, Math.min(0, r.h - XH)), r.h - MH); ny = r.y + v; nh = r.h - v; }
    Object.assign(W, { x: nx, y: ny, w: nw, h: nh });
  }
  place(W);
  if (R && R.onMove) R.onMove(W);
});
document.addEventListener('pointerup', () => {
  if (!op) return;
  const o = op; op = null;
  if (o.moved && o.t === 'body') { wrongDrag(o.W); return; }
  if (o.moved) evt(o.t === 'mv' ? 'moved' : 'resized', o.W);
});
document.addEventListener('click', e => {
  const b = e.target.closest('#desk .wb button');
  if (b) {
    const W = b.closest('.w')._w; if (b.classList.contains('off')) return;
    if (b.classList.contains('bmin')) minimize(W); else if (b.classList.contains('bmax')) toggleMax(W); else closeWin(W);
    return;
  }
  const g = e.target.closest('#desk .grab');
  if (g) { evt('grab', g.closest('.w')._w, g); return; }
  const a = e.target.closest('#apps .app');
  if (a) {
    const W = wins.find(w => w.id === +a.dataset.w); if (!W) return;
    if (W.isMin) unminimize(W); else if (isFront(W)) { if (W.min) minimize(W); } else focus(W);
    return;
  }
  const pr = e.target.closest('[data-prog]');
  if (pr) openProg(pr.dataset.prog, pr);
});
document.addEventListener('dblclick', e => {
  const t = e.target.closest('#desk .tb'); if (!t || e.target.closest('.wb')) return;
  toggleMax(t.closest('.w')._w);
});

// dziecko ciągnie okno za obrazek, a nie za pasek: pasek miga, duszek pokazuje, gdzie złapać
function wrongDrag(W) {
  const t = W.el.querySelector('.tb'); t.classList.remove('tbflash'); void t.offsetWidth; t.classList.add('tbflash');
  if (R && !R.finished && S.hints) { R.demo = true; R.t0 = Date.now(); R.demoWait = 500; lastPtr = 0; }
}

// ---------- zadania ----------
let R = null, timers = [];
const later = (ms, f) => timers.push(setTimeout(f, ms));
function evt(type, W, extra) {
  if (!R || R.finished) return;
  if (R.on) R.on(type, W, extra);
  if (R.done && R.done()) finishRound();
}
function progress() { lastProg = Date.now(); }
// nowy rodzaj czynności w zadaniu: duszek pokazuje ją od razu
function phase(wait) { progress(); if (R && S.hints) { R.demo = true; R.t0 = Date.now(); R.demoWait = wait || 1200; } }
function near(W, r, tol) {
  return !W.isMax && !W.isMin && !W.closed && Math.abs(W.x - r.x) <= tol && Math.abs(W.y - r.y) <= tol &&
    Math.abs(W.x + W.w - r.x - r.w) <= tol && Math.abs(W.y + W.h - r.y - r.h) <= tol;
}
function snap(W, r) { Object.assign(W, { x: r.x, y: r.y, w: r.w, h: r.h }); animate(W, () => place(W)); }
function mkTarget(r, inner) {
  const t = document.createElement('div'); t.className = 'target';
  Object.assign(t.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  t.innerHTML = `<div class="gh" style="top:${TB}px">${inner || ''}</div><div class="gtb"></div>`;
  desk.appendChild(t); return t;
}
const baseW = () => Math.round(clamp(D.w * .19, 240, 380));
const R4 = (fx, fy, w, h) => ({ x: Math.round(fx * D.w), y: Math.round(fy * D.h), w: Math.round(w), h: Math.round(h) });

// punkty dla podpowiedzi (współrzędne ekranu)
function cl(x, y) { const r = desk.getBoundingClientRect(); return [r.left + x, r.top + y]; }
function tbP(r) { return cl(r.x + Math.max(50, (r.w - 174) / 2), r.y + 23); }
function edgeP(r, d) {
  const x = d.includes('e') ? r.x + r.w - 3 : d.includes('w') ? r.x + 3 : r.x + r.w / 2;
  const y = d.includes('s') ? r.y + r.h - 3 : d.includes('n') ? r.y - 7 : r.y + r.h / 2;
  return cl(x, y);
}
function elP(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
const btnP = (W, k) => elP(W.el.querySelector('.b' + k));
const appP = W => { const b = appBtn(W); return b ? elP(b) : null; };
function hitW(p, W) { const u = document.elementFromPoint(p[0], p[1]); return u && u.closest('.w') === W.el; }
function visP(W) {
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) {
    const p = cl(W.x + 8 + (W.w - 16) * i / 8, W.y + 20 + (W.h - 30) * j / 5);
    if (hitW(p, W)) return p;
  }
  return null;
}
// wspólna podpowiedź: doprowadź okno W do prostokąta r
function fitHint(W, r, tol, dir) {
  if (W.isMin) return { t: 'click', at: appP(W) };
  if (W.isMax) return { t: 'click', at: btnP(W, 'max') };
  if (!isFront(W)) { const p = visP(W); return { t: 'click', at: p || appP(W) }; }
  const dw = Math.abs(W.w - r.w) > tol, dh = Math.abs(W.h - r.h) > tol;
  // okno przy brzegu ekranu nie ma miejsca, żeby urosnąć: najpierw przesuń je na miejsce ramki
  if ((dw || dh) && (W.x + r.w > D.w || W.y + r.h > D.h) && (Math.abs(W.x - r.x) > tol || Math.abs(W.y - r.y) > tol))
    return { t: 'drag', from: tbP(W), to: tbP(r) };
  if (dw || dh) {
    const d = dw && dh ? 'se' : dh ? (dir === 'n' ? 'n' : 's') : 'e';
    const to = { x: W.x, y: d === 'n' ? W.y + W.h - r.h : W.y, w: r.w, h: r.h };
    if (d === 'n' && to.y < 0) return { t: 'drag', from: tbP(W), to: tbP({ ...W, y: W.y - to.y + 4 }) };
    return { t: 'drag', from: edgeP(W, d), to: edgeP(to, d) };
  }
  return { t: 'drag', from: tbP(W), to: tbP(r) };
}

// --- etap 1: przesuwanie ---
function moveRound(defs, tol) {
  const bw = baseW(), bh = Math.round(bw * .78);
  const items = defs.map(d => {
    const bg = d[1], tr = R4(d[3][0], d[3][1], bw, bh);
    const t = mkTarget(tr, pic(d[0], bg));
    const W = mkWin({ title: NAMES[d[0]] || '', icon: d[0], html: pic(d[0], bg), ...R4(d[2][0], d[2][1], bw, bh) });
    return { W, tr, t, ok: false };
  });
  return {
    on(type, W) {
      items.forEach(it => {
        if (it.W !== W) return;
        if (near(W, it.tr, tol)) { if (!it.ok) { snap(W, it.tr); it.ok = true; progress(); } }
        else it.ok = false;
        it.t.classList.toggle('ok', it.ok); it.t.classList.remove('near');
      });
    },
    onMove(W) { items.forEach(it => { if (it.W === W) it.t.classList.toggle('near', near(W, it.tr, tol)); }); },
    done: () => items.every(it => it.ok && near(it.W, it.tr, 3)),
    hint() { const it = items.find(i => !(i.ok && near(i.W, i.tr, 3))); return it && fitHint(it.W, it.tr, tol); },
  };
}

// --- etap 2: zamykanie ---
function cells(n, w, h) {
  const cols = Math.max(2, Math.floor((D.w - 40) / (w + 30))), rows = Math.max(2, Math.floor((D.h - 30) / (h + 30)));
  const cw = (D.w - w - 40) / Math.max(1, cols - 1), ch = (D.h - h - 30) / Math.max(1, rows - 1);
  const all = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) all.push([20 + c * cw, 15 + r * ch]);
  return shuffle(all).slice(0, n).map(([x, y]) => [Math.round(x + rnd(-10, 10)), Math.round(y + rnd(-8, 8))]);
}
function closeRound(nBad, nGood, nHidden) {
  const w = Math.round(baseW() * .78), h = Math.round(w * .78);
  const pos = cells(nBad + nGood, nHidden ? w * 1.5 : w, nHidden ? h * 1.25 : h);
  const bad = [], good = [], an = shuffle(ANIMALS.slice());
  const mkBad = p => { const W = mkWin({ icon: '1f47e', title: '', html: psotka(), close: true, x: p[0], y: p[1], w, h }); if (!nGood && !nHidden) glowBtn(W, 'x'); bad.push(W); };
  const mkGood = (p, i) => good.push(mkWin({ icon: an[i], title: NAMES[an[i]], html: pic(an[i], 'sun', [['2600', 74, 6, 22]]), close: 'shake', x: p[0], y: p[1], w, h }));
  pos.slice(0, nBad).forEach(mkBad);
  pos.slice(nBad).forEach(mkGood);
  for (let i = 0; i < nHidden; i++) { const b = bad[i]; mkGood([clamp(b.x + w * .45, 0, D.w - w), clamp(b.y - 18, 0, D.h - h)], nGood + i); }
  return {
    on(type) { if (type === 'close') progress(); },
    done: () => bad.every(b => b.closed),
    hint() {
      const left = bad.filter(b => !b.closed);
      for (const b of left) { if (b.isMin) continue; const p = btnP(b, 'x'); if (hitW(p, b)) return { t: 'click', at: p }; }
      for (const b of left) { if (b.isMin) return { t: 'click', at: appP(b) }; const p = visP(b); if (p) return { t: 'click', at: p }; }
      return null;
    },
  };
}

// --- etap 3: minimalizacja i pasek zadań ---
function owl(day) { return day ? pic('1f989', 'day', [['2600', 72, 6, 24]]) : pic('1f989', 'night', [['1f319', 74, 6, 22], ['2728', 8, 12, 14], ['2728', 16, 70, 10]]); }
function bat(day) { return day ? pic('1f987', 'day', [['2600', 72, 6, 24]]) : pic('1f987', 'night', [['1f319', 8, 8, 20], ['2728', 78, 66, 12]]); }
function minRound(n) {
  const bw = baseW(), bh = Math.round(bw * .78);
  const defs = [['1f989', owl], ['1f987', bat]].slice(0, n);
  const ws = defs.map((d, i) => {
    const W = mkWin({ icon: d[0], title: NAMES[d[0]], html: d[1](false), min: true, x: Math.round(D.w * (n === 1 ? .38 : .2 + i * .38)), y: Math.round(D.h * .2), w: bw, h: bh });
    W.draw = d[1]; glowBtn(W, 'min'); return W;
  });
  let caller = null, done = false, tm = null;
  function arm() {
    if (caller || !ws.every(w => w.isMin)) return;
    clearTimeout(tm); tm = setTimeout(() => {
      if (R !== self || caller || !ws.every(w => w.isMin)) return;
      caller = ws[Math.random() * ws.length | 0]; caller.calling = true; renderApps(); phase();
    }, 1500); timers.push(tm);
  }
  const self = {
    on(type, W) {
      if (type === 'min') { glowBtn(W, null); progress(); arm(); }
      if (type === 'restore' && W === caller) {
        W.calling = false; done = true; W.wc.innerHTML = W.draw(true); renderApps();
      }
    },
    done: () => done,
    hint() {
      if (caller) return caller.isMin ? { t: 'click', at: appP(caller) } : null;
      const w = ws.find(x => !x.isMin); return w ? { t: 'click', at: btnP(w, 'min') } : null;
    },
  };
  return self;
}
function switchRound() {
  const bw = Math.round(baseW() * 1.25), bh = Math.round(bw * .75);
  const an = shuffle(ANIMALS.slice()).slice(0, 3), bgs = shuffle(ANIBG.slice());
  const x0 = Math.round((D.w - bw) / 2 - 60), y0 = Math.round((D.h - bh) / 2 - 50);
  const ws = an.map((a, i) => mkWin({ icon: a, title: NAMES[a], html: pic(a, bgs[i]), min: true, x: x0 + i * 55, y: y0 + i * 45, w: bw, h: bh }));
  const seq = [ws[0], ws[1]]; let k = 0;
  function upd() {
    ws.forEach(w => { w.starBadge = w === seq[k]; const s = w.wc.querySelector('.grab'); if (s && (w !== seq[k] || !isFront(w))) s.remove(); });
    const T = seq[k];
    if (T && isFront(T) && !T.wc.querySelector('.grab')) {
      T.wc.insertAdjacentHTML('beforeend', `<img class="grab" src="${ic('2b50')}" alt="" style="position:absolute;right:8%;top:10%;width:${Math.round(bh * .32)}px">`);
      if (R === self) phase();
    }
    renderApps();
  }
  const self = {
    on(type, W, el) {
      if (type === 'grab' && W === seq[k]) { sparkle(...elP(el)); el.remove(); k++; progress(); }
      upd();
    },
    done: () => k >= seq.length,
    hint() {
      const T = seq[k]; if (!T) return null;
      if (!isFront(T)) return { t: 'click', at: appP(T) };
      const s = T.wc.querySelector('.grab'); return s ? { t: 'click', at: elP(s) } : null;
    },
  };
  later(50, upd);
  return self;
}

// --- etap 4: maksymalizacja ---
const STARPOS = [[.07, .13], [.93, .86], [.92, .12], [.08, .87], [.5, .08], [.5, .92]];
const phase_ = w => phase(w);
function maxRound(scene, n) {
  const sw = D.w, sh = D.h - TB;
  const stars = shuffle(STARPOS.slice()).slice(0, n);
  const bw = Math.round(baseW() * 1.1), bh = Math.round(bw * .75);
  const W = mkWin({ icon: { las: '1f98c', morze: '1f433', kosmos: '1f680' }[scene], title: '', min: true, max: true,
    html: sceneHTML(scene, sw, sh, `left:50%;top:50%;margin-left:${-sw / 2}px;margin-top:${-sh / 2}px`, stars),
    x: Math.round((D.w - bw) / 2), y: Math.round((D.h - bh) / 2 - 20), w: bw, h: bh });
  glowBtn(W, 'max');
  let got = 0, phase = 0; const phaseDemo = () => phase_();
  return {
    on(type, w, el) {
      if (type === 'max' && phase === 0) { glowBtn(W, null); phaseDemo(); }
      if (type === 'grab') { sparkle(...elP(el)); el.remove(); got++; progress(); if (got >= n) { phase = 1; glowBtn(W, W.isMax ? 'max' : null); if (W.isMax) phaseDemo(); } }
      if (type === 'unmax' && phase === 1) phase = 2;
      if (type === 'unmax' && phase === 0) glowBtn(W, 'max');
    },
    done: () => phase === 2 || (phase === 1 && !W.isMax && !W.isMin),
    hint() {
      if (W.isMin) return { t: 'click', at: appP(W) };
      if (phase === 0) { if (!W.isMax) return { t: 'click', at: btnP(W, 'max') }; const s = W.wc.querySelector('.grab'); return s ? { t: 'click', at: elP(s) } : null; }
      return W.isMax ? { t: 'click', at: btnP(W, 'max') } : null;
    },
  };
}

// --- etap 5: zmiana rozmiaru ---
function sizeRound(o, tol) {
  const tg = mkTarget(o.to, o.ghost || '');
  const W = mkWin({ icon: o.icon, title: NAMES[o.icon] || '', html: o.html, resize: true, ...o.from, maxW: Math.max(o.to.w, o.from.w), maxH: Math.max(o.to.h, o.from.h) });
  glowRz(W, o.dir);
  let ok = false;
  return {
    on(type, w) {
      if (w !== W) return;
      if (type === 'resized' || type === 'moved') {
        if (near(W, o.to, tol)) { if (!ok) { snap(W, o.to); ok = true; glowRz(W, null); progress(); } } else ok = false;
        tg.classList.toggle('ok', ok); tg.classList.remove('near');
      }
    },
    onMove(w) { if (w === W) tg.classList.toggle('near', near(W, o.to, tol)); },
    done: () => ok && near(W, o.to, 3),
    hint: () => fitHint(W, o.to, tol, o.dir),
  };
}
function anchorHTML(bg, icons, size) {
  return `<div class="pic" style="background:${BG[bg]}"></div><div class="anchor">${icons.map(c => `<img src="${ic(c)}" alt="" style="width:${size}px;height:${size}px">`).join('')}</div>`;
}
function giraffeRound() {
  const grow = Math.round(D.h * .3), fh = Math.round(clamp(D.h * .26, 190, 280));
  const toH = fh + grow, gs = toH - TB - 14, w = gs + 70;
  const from = { x: Math.round((D.w - w) / 2), y: Math.round(D.h * .62 - fh), w, h: fh };
  const to = { x: from.x, y: from.y - grow, w, h: toH };
  const html = anchorHTML('sav', ['1f992'], gs);
  return sizeRound({ icon: '1f992', from, to, dir: 'n', html, ghost: html }, 30);
}
function trainRound() {
  const fh = Math.round(clamp(D.h * .3, 200, 300)), sz = Math.round(Math.min(fh - TB - 30, (D.w * .8 - 60) / 5));
  const from = { x: Math.round(D.w * .08), y: Math.round(D.h * .3), w: sz + 70, h: fh };
  const to = { x: from.x, y: from.y, w: Math.round(sz * 5 + 60), h: fh };
  const html = anchorHTML('rail', ['1f682', '1f683', '1f683', '1f683', '1f683'], sz);
  return sizeRound({ icon: '1f682', from, to, dir: 'e', html, ghost: html }, 30);
}
function shrinkRound() {
  const a = shuffle(ANIMALS.slice())[0];
  const from = R4(.12, .06, D.w * .62, D.h * .74), to = R4(.12, .06, D.w * .3, D.h * .38);
  return sizeRound({ icon: a, from, to, dir: 'se', html: pic(a, 'pink'), ghost: pic(a, 'pink') }, 30);
}
function elephantRound() {
  const to = R4(.25, .1, D.w * .5, D.h * .66), sz = Math.round(Math.min(to.w - 60, to.h - TB - 16));
  const from = R4(.25, .1, Math.max(240, D.w * .2), Math.max(200, D.h * .3));
  const html = anchorHTML('grass', ['1f418'], sz);
  return sizeRound({ icon: '1f418', from, to, dir: 'se', html, ghost: html }, 30);
}

// --- etap 6: układanie ---
const LAYOUTS = { h2: [[0, 0, .5, 1], [.5, 0, .5, 1]], q4: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]] };
function arrangeRound(scene, layout, shrink, tol) {
  let lw = Math.min(D.w * .64, D.h * .82 * 1.6); const lh = Math.round(lw / 1.6); lw = Math.round(lw);
  const L = { x: Math.round((D.w - lw) / 2), y: Math.round((D.h - lh) / 2), w: lw, h: lh };
  const slots = LAYOUTS[layout].map(s => ({ x: L.x + Math.round(s[0] * lw), y: L.y + Math.round(s[1] * lh), w: Math.round(s[2] * lw), h: Math.round(s[3] * lh) }));
  const fr = document.createElement('div'); fr.className = 'frame';
  Object.assign(fr.style, { left: L.x - 4 + 'px', top: L.y - 4 + 'px', width: lw + 8 + 'px', height: lh + 8 + 'px' });
  fr.innerHTML = `<div class="full" style="opacity:.22">${sceneHTML(scene, lw, lh)}</div>` +
    slots.map(s => `<div class="slot" style="left:${s.x - L.x}px;top:${s.y - L.y}px;width:${s.w}px;height:${s.h}px"></div>`).join('');
  desk.appendChild(fr);
  let order; do { order = shuffle(slots.map((_, i) => i)); } while (order.some((v, i) => v === i));
  const items = slots.map((s, i) => {
    const o = slots[order[i]], k = shrink ? .66 : 1;
    const w = Math.round(s.w * k), h = Math.round(s.h * k);
    const x = clamp(o.x + (o.x < L.x + lw / 2 ? -1 : 1) * rnd(40, 90), 0, D.w - w), y = clamp(o.y + rnd(-30, 40), 0, D.h - h);
    const html = sceneHTML(scene, lw, lh, `left:${-(s.x - L.x)}px;top:${-(s.y - L.y + TB)}px`);
    return { s, ok: false, W: mkWin({ icon: '1fa9f', title: '', html, resize: shrink, max: false, maxW: s.w, maxH: s.h, x: Math.round(x), y: Math.round(y), w, h }) };
  });
  if (shrink) items.forEach(it => glowRz(it.W, 'se'));
  return {
    delay: 1900,
    on(type, W) {
      items.forEach(it => {
        if (it.W !== W) return;
        if (near(W, it.s, tol)) { if (!it.ok) { snap(W, it.s); it.ok = true; glowRz(W, null); progress(); } } else it.ok = false;
      });
    },
    done: () => items.every(it => it.ok && near(it.W, it.s, 3)),
    onDone() {
      items.forEach(it => it.W.el.classList.add('gone'));
      fr.classList.add('done'); fr.querySelector('.full').style.opacity = '';
    },
    hint() { const it = items.find(i => !(i.ok && near(i.W, i.s, 3))); return it && fitHint(it.W, it.s, tol); },
  };
}

// ---------- etapy ----------
const STAGES = [
  { prog: 'psotki', rounds: [
    () => moveRound([['1f41f', 'sea', [.12, .3], [.6, .4]]], 45),
    () => moveRound([['1f431', 'pink', [.62, .1], [.15, .5]]], 35),
    () => moveRound([['1f436', 'grass', [.08, .08], [.6, .52]], ['1f430', 'sun', [.66, .12], [.14, .5]]], 30)] },
  { prog: 'okiennice', rounds: [() => closeRound(3, 0, 0), () => closeRound(3, 2, 0), () => closeRound(4, 1, 2)] },
  { prog: 'lapacz', rounds: [() => minRound(1), () => minRound(2), switchRound] },
  { prog: 'paint', rounds: [() => maxRound('las', 1), () => maxRound('morze', 2), () => maxRound('kosmos', 3)] },
  { rounds: [giraffeRound, trainRound, shrinkRound, elephantRound] },
  { rounds: [() => arrangeRound('laka', 'h2', false, 40), () => arrangeRound('zoo', 'q4', false, 35), () => arrangeRound('kosmos', 'h2', true, 35)] },
];
const LOOP = STAGES.length; // potem: wielki bałagan (losowe zadania)
function newLap() {
  const all = []; STAGES.forEach((s, i) => s.rounds.forEach((_, j) => all.push([i, j])));
  S.lap = shuffle(all).slice(0, 4); S.round = 0; S.parts = 0;
}
function roundsInStage() { return S.stage < LOOP ? STAGES[S.stage].rounds.length : (S.lap.length || 4); }

function clearDesk() {
  timers.forEach(clearTimeout); timers = [];
  desk.innerHTML = ''; wins = []; zTop = 10;
  renderApps();
}
function startRound() {
  stopGhost(); clearDesk(); measure();
  if (S.stage >= LOOP && (!S.lap.length || S.round >= S.lap.length)) { newLap(); save(); }
  if (S.stage < LOOP && S.round >= STAGES[S.stage].rounds.length) S.round = 0;
  const fn = S.stage < LOOP ? STAGES[S.stage].rounds[S.round] : STAGES[S.lap[S.round][0]].rounds[S.lap[S.round][1]];
  R = null;
  const r = fn() || {};
  R = r; R.t0 = Date.now(); R.demo = S.stage < LOOP; R.demoWait = S.round === 0 ? 1400 : 4000;
  lastProg = Date.now(); lastPtr = Date.now();
  renderBar();
}
function finishRound() {
  if (R.finished) return;
  R.finished = true; stopGhost();
  if (R.onDone) R.onDone();
  setTimeout(() => {
    const total = roundsInStage();
    S.parts = Math.min(S.parts + 1, total); S.round++; save(); renderBar();
    const d = $('stamps').children[S.parts - 1]; if (d) d.classList.add('pop');
    const r = desk.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 14);
    if (S.round >= total) setTimeout(stageDone, 600); else setTimeout(startRound, 1000);
  }, R.delay || 700);
}

function sparkle(x, y, n) {
  for (let i = 0; i < (n || 9); i++) {
    const s = document.createElement('img'); s.className = 'spark'; s.src = ic(i % 3 ? '2728' : '2b50');
    s.style.left = x - 17 + 'px'; s.style.top = y - 17 + 'px';
    const a = Math.random() * 6.3, d = 60 + Math.random() * 90;
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.appendChild(s); setTimeout(() => s.remove(), 950);
  }
}
function confetti() {
  const cols = ['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7', '#ef4444'];
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.top = -20 - Math.random() * 200 + 'px';
    c.style.background = cols[i % cols.length]; c.style.animationDuration = 2 + Math.random() * 2 + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 4500);
  }
}
function modal(title, icon, inner, opts = {}) {
  const bg = document.createElement('div'); bg.className = 'modalbg';
  bg.innerHTML = `<div class="mwin ${opts.cls || ''}"><div class="tb"><img class="wi" src="${ic(icon)}" alt=""><span class="wt">${title}</span>` +
    (opts.extra || '') + (opts.close === false ? '' : '<button class="x">✕</button>') + `</div>${inner}</div>`;
  $('layer').appendChild(bg);
  const close = () => bg.remove();
  const x = bg.querySelector('.x'); if (x) x.onclick = close;
  return { bg, close };
}
let celebrating = false;
function stageDone() {
  if (celebrating) return; celebrating = true;
  clearDesk(); confetti();
  const st = STAGES[S.stage];
  const prog = st && st.prog && !S.unlocked.includes(st.prog) ? st.prog : null;
  const icn = prog ? PROGS[prog].ic : '1f39f';
  const m = modal('', icn, `<div class="install"><img class="big" src="${ic(icn)}" alt=""><div class="pbar"><i></i></div><img class="check" src="${ic('2b50')}" alt=""></div>`, { close: false });
  requestAnimationFrame(() => requestAnimationFrame(() => m.bg.querySelector('.pbar i').style.width = '100%'));
  setTimeout(() => {
    m.bg.querySelector('.check').style.opacity = 1;
    setTimeout(() => {
      const from = m.bg.querySelector('.big').getBoundingClientRect();
      if (prog) { S.unlocked.push(prog); S.newProg.push(prog); }
      S.tickets++;
      if (S.stage >= LOOP) S.loops++; else S.stage++;
      S.round = 0; S.parts = 0; if (S.stage >= LOOP) newLap();
      save(); m.close(); renderBar();
      const target = (prog ? document.querySelector(`[data-prog="${prog}"]`) : $('tickets')).getBoundingClientRect();
      const f = document.createElement('img'); f.className = 'fly'; f.src = ic(icn);
      f.style.left = from.left + 'px'; f.style.top = from.top + 'px'; document.body.appendChild(f);
      requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = target.left + 'px'; f.style.top = target.top + 'px'; f.style.width = f.style.height = '40px'; }));
      setTimeout(() => { f.remove(); celebrating = false; startRound(); }, 1100);
    }, 700);
  }, 2600);
}

// ---------- duszek-kursor (podpowiedź) ----------
let gTok = 0, ghostBusy = false;
const ghost = $('ghost');
function gSet(p) { ghost.style.transform = `translate(${p[0] - 4}px,${p[1] - 3}px)`; }
function tween(a, b, ms, tok) {
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      if (tok !== gTok) return res(false);
      const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      gSet([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]);
      if (k < 1) requestAnimationFrame(step); else res(true);
    };
    requestAnimationFrame(step);
  });
}
const wait = (ms, tok) => new Promise(r => setTimeout(() => r(tok === gTok), ms));
async function playGhost(h) {
  const tok = ++gTok; ghostBusy = true;
  const a = h.t === 'click' ? h.at : h.from, s = [a[0] + 80, a[1] + 70];
  ghost.hidden = false; ghost.classList.remove('press'); gSet(s);
  requestAnimationFrame(() => ghost.style.opacity = 1);
  let ok = await tween(s, a, 650, tok)
    && await wait(150, tok);
  if (ok) { ghost.classList.add('press'); ok = await wait(300, tok); }
  if (ok && h.t === 'drag') ok = await tween(a, h.to, 1300, tok) && await wait(250, tok);
  if (ok) { ghost.classList.remove('press'); ok = await wait(400, tok); }
  if (ok) { ghost.style.opacity = 0; ok = await wait(2400, tok); }
  if (tok === gTok) ghostBusy = false;
}
function stopGhost() { gTok++; ghost.style.opacity = 0; ghost.classList.remove('press'); ghostBusy = false; }
setInterval(() => {
  if (!R || R.finished || game || !S.hints || op || ghostBusy || celebrating || document.querySelector('.modalbg')) return;
  const now = Date.now();
  const due = (R.demo && now - R.t0 > R.demoWait && now - lastPtr > Math.min(R.demoWait, 3000)) || now - lastPtr > 6000 || now - lastProg > 12000;
  if (!due) return;
  const h = R.hint && R.hint();
  if (!h || (h.t === 'click' && !h.at) || (h.t === 'drag' && (!h.from || !h.to))) return;
  R.demo = false; lastProg = now;
  playGhost(h);
}, 400);

// ---------- minigry ----------
let game = null;
function openProg(k, btn) {
  if (game || celebrating) return;
  if (!S.unlocked.includes(k)) { btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 500); return; }
  if (S.tickets < 1) { $('tickets').classList.add('shake'); setTimeout(() => $('tickets').classList.remove('shake'), 500); return; }
  S.tickets--; S.newProg = S.newProg.filter(x => x !== k); save(); renderBar(); stopGhost();
  const m = modal(PROGS[k].name, PROGS[k].ic, '<div class="gbody"></div>', { cls: 'gwin', close: false, extra: '<div class="tbar"><i></i></div>' });
  const body = m.bg.querySelector('.gbody'), bar = m.bg.querySelector('.tbar');
  const total = S.gameMin * 60000, t0 = Date.now();
  game = { modal: m };
  game.stop = { psotki: gPsotki, okiennice: gOkiennice, lapacz: gLapacz, paint: gPaint }[k](body);
  game.iv = setInterval(() => {
    const left = Math.max(0, total - (Date.now() - t0));
    bar.firstChild.style.width = (left / total * 100) + '%';
    bar.classList.toggle('end', left < 15000);
    if (!left) endGame();
  }, 250);
}
function endGame() {
  if (!game) return;
  clearInterval(game.iv); if (game.stop) game.stop();
  game.modal.close(); game = null; lastPtr = lastProg = Date.now();
}
function scoreBox(body) { body.insertAdjacentHTML('afterbegin', `<div class="score"><img src="${ic('2b50')}" alt=""><b>0</b></div>`); return body.querySelector('.score b'); }
function arenaSize() { return [Math.round(Math.min(1000, innerWidth * .9)), Math.round(Math.min(580, innerHeight * .72))]; }

// Psotki: zamykaj wyskakujące okienka
function gPsotki(body) {
  const sc = scoreBox(body); let score = 0;
  const [AW, AH] = arenaSize();
  body.insertAdjacentHTML('beforeend', `<div class="arena" style="width:${AW}px;height:${AH}px"></div>`);
  const ar = body.querySelector('.arena');
  let gap = 1300, tm, alive = true;
  function spawn() {
    if (!alive) return;
    if (ar.querySelectorAll('.w:not(.bye)').length < 6) {
      const w = 190, h = 150, good = Math.random() < .25;
      const el = document.createElement('div'); el.className = 'w in';
      const a = ANIMALS[Math.random() * ANIMALS.length | 0];
      el.innerHTML = shellHTML(good ? { icon: a, html: pic(a, 'sun'), close: 'no' } : { icon: '1f47e', html: psotka(), close: true });
      Object.assign(el.style, { left: rnd(10, AW - w - 10) + 'px', top: rnd(10, AH - h - 10) + 'px', width: w + 'px', height: h + 'px', zIndex: 1 + score });
      ar.appendChild(el);
      const bye = () => { el.classList.add('bye'); setTimeout(() => el.remove(), 320); };
      const life = setTimeout(bye, good ? 2600 : 3800);
      el.querySelector('.bx').onclick = () => {
        if (good || el.classList.contains('bye')) return;
        clearTimeout(life); score++; sc.textContent = score; sparkle(...elP(el), 6);
        el.querySelector('.wc').innerHTML = pic('1f4a5', 'sun'); setTimeout(bye, 150);
      };
    }
    gap = Math.max(650, gap - 18); tm = setTimeout(spawn, gap);
  }
  spawn();
  return () => { alive = false; clearTimeout(tm); };
}

// Okiennice: memory w okienkach
function gOkiennice(body) {
  let first = null, lock = false;
  function round() {
    const ids = shuffle(ANIMALS.slice()).slice(0, 6), cards = shuffle(ids.concat(ids));
    const mtb = '<div class="mtb"><i></i><i></i><i></i></div>';
    body.innerHTML = '<div class="mem">' + cards.map(id => `<div class="card" data-id="${id}"><div class="in"><div class="b">${mtb}<div class="cur"></div></div><div class="f">${mtb}<div class="ct"><img src="${ic(id)}" alt=""></div></div></div></div>`).join('') + '</div>';
    body.querySelectorAll('.card').forEach(c => c.onclick = () => {
      if (lock || c.classList.contains('up') || c.classList.contains('ok')) return;
      c.classList.add('up');
      if (!first) { first = c; return; }
      if (first.dataset.id === c.dataset.id) {
        first.classList.add('ok'); c.classList.add('ok'); first = null; sparkle(...elP(c), 6);
        if (!body.querySelector('.card:not(.ok)')) { confetti(); setTimeout(round, 1600); }
      } else { lock = true; const a = first; first = null; setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); lock = false; }, 900); }
    });
  }
  round();
  return () => {};
}

// Łapacz: okienko-koszyk łapie owoce i gwiazdki
function loadIcons(list) { const o = {}; list.forEach(c => { const i = new Image(); i.src = ic(c); o[c] = i; }); return o; }
function gLapacz(body) {
  const sc = scoreBox(body);
  const [W, H] = arenaSize();
  body.insertAdjacentHTML('beforeend', `<canvas class="gc" width="${W}" height="${H}"></canvas>`);
  const cv = body.querySelector('canvas'), cx = cv.getContext('2d');
  const GOOD = ['1f34e', '1f34c', '1f353', '1f352', '1f34b', '1f349', '1f347', '1f350', '2b50', '1f36d', '1f369', '1f9c1'], BAD = ['1f47e'];
  const im = loadIcons(GOOD.concat(BAD));
  let score = 0, bx = W / 2, items = [], spawn = 0, raf, sparks = [];
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); bx = (e.clientX - r.left) * W / r.width; });
  function frame() {
    const now = Date.now();
    if (now > spawn) {
      const bad = Math.random() < .22, c = bad ? BAD[0] : GOOD[Math.random() * GOOD.length | 0];
      items.push({ c, bad, x: 50 + Math.random() * (W - 100), y: -50, v: 1.7 + Math.random() * 1.8 + Math.min(1.5, score / 40) });
      spawn = now + 850;
    }
    cx.clearRect(0, 0, W, H);
    const bw = 190, bh = 86, by = H - bh - 8;
    bx = clamp(bx, bw / 2, W - bw / 2);
    items.forEach(it => {
      it.y += it.v; if (it.off) { it.x += it.vx; it.vy += .5; it.y += it.vy; }
      cx.save(); if (it.off) cx.globalAlpha = .4;
      const p = im[it.c]; if (p.complete) cx.drawImage(p, it.x - 30, it.y - 30, 60, 60);
      cx.restore();
      if (!it.off && !it.got && it.y > by - 10 && it.y < by + 30 && Math.abs(it.x - bx) < bw / 2) {
        if (it.bad) { it.off = true; it.vx = (it.x < bx ? -5 : 5); it.vy = -8; }
        else { it.got = true; score++; sc.textContent = score; for (let k = 0; k < 14; k++) sparks.push({ x: it.x, y: by, vx: (Math.random() - .5) * 8, vy: -Math.random() * 7, l: 40 }); }
      }
    });
    items = items.filter(it => !it.got && it.y < H + 80);
    sparks.forEach(s => { s.x += s.vx; s.y += s.vy; s.vy += .3; s.l--; cx.fillStyle = `hsl(${s.l * 9},90%,55%)`; cx.fillRect(s.x, s.y, 6, 6); });
    sparks = sparks.filter(s => s.l > 0);
    // koszyk w kształcie okna
    const x0 = bx - bw / 2;
    cx.fillStyle = '#ffffff'; cx.strokeStyle = '#9aa7b8'; cx.lineWidth = 2;
    cx.beginPath(); cx.roundRect(x0, by, bw, bh, 10); cx.fill(); cx.stroke();
    cx.fillStyle = '#eef2f8'; cx.beginPath(); cx.roundRect(x0 + 1, by + 1, bw - 2, 26, [10, 10, 0, 0]); cx.fill();
    cx.strokeStyle = '#1f2937'; cx.lineWidth = 1.6;
    const bxr = x0 + bw - 18;
    cx.beginPath(); cx.moveTo(bxr - 5, by + 9); cx.lineTo(bxr + 5, by + 19); cx.moveTo(bxr + 5, by + 9); cx.lineTo(bxr - 5, by + 19); cx.stroke();
    cx.strokeRect(bxr - 34, by + 9, 10, 10);
    cx.beginPath(); cx.moveTo(bxr - 66, by + 14); cx.lineTo(bxr - 56, by + 14); cx.stroke();
    cx.fillStyle = '#fef3c7'; cx.fillRect(x0 + 6, by + 32, bw - 12, bh - 38);
    raf = requestAnimationFrame(frame);
  }
  frame();
  return () => cancelAnimationFrame(raf);
}

// Malowanie z pieczątkami
function gPaint(body) {
  const [W, H] = arenaSize();
  const cols = ['#111827', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];
  const stamps = shuffle(ANIMALS.slice()).slice(0, 5).concat(['2b50', '1f308']);
  body.innerHTML = `<canvas class="gc" width="${W}" height="${H - 70}"></canvas><div class="ptools">` +
    cols.map((c, i) => `<button class="sw${i ? '' : ' on'}" data-c="${c}" style="background:${c}"></button>`).join('') +
    [6, 14, 30].map((s, i) => `<button class="sz${i === 1 ? ' on' : ''}" data-s="${s}"><i style="width:${s}px;height:${s}px"></i></button>`).join('') +
    stamps.map(id => `<button class="st" data-st="${id}"><img src="${ic(id)}" alt=""></button>`).join('') +
    `<button class="sz" data-clear="1"><img src="${ic('1f5d1')}" alt="" style="width:30px"></button></div>`;
  const cv = body.querySelector('canvas'), cx = cv.getContext('2d'), CH = H - 70;
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, CH); cx.lineCap = cx.lineJoin = 'round';
  let col = cols[0], size = 14, stamp = null, drawing = false, lx, ly;
  const pics = loadIcons(stamps);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * CH / r.height]; };
  body.querySelector('.ptools').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { col = b.dataset.c; stamp = null; body.querySelectorAll('.sw,.st').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.s) { size = +b.dataset.s; body.querySelectorAll('[data-s]').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.st) { stamp = b.dataset.st; body.querySelectorAll('.sw,.st').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.clear) { cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, CH); }
  };
  cv.addEventListener('pointerdown', e => {
    const [x, y] = pos(e);
    if (stamp) { const p = pics[stamp], s = 110; cx.drawImage(p, x - s / 2, y - s / 2, s, s); return; }
    drawing = true; lx = x; ly = y; cx.fillStyle = col; cx.beginPath(); cx.arc(x, y, size / 2, 0, 7); cx.fill();
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; const [x, y] = pos(e);
    cx.strokeStyle = col; cx.lineWidth = size; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(x, y); cx.stroke(); lx = x; ly = y;
  });
  cv.addEventListener('pointerup', () => drawing = false);
  return () => {};
}

// ---------- panel nauczyciela (5 kliknięć w zegar) ----------
let clicks = [];
$('clock').addEventListener('click', () => {
  const now = Date.now(); clicks = clicks.filter(t => now - t < 3000); clicks.push(now);
  if (clicks.length >= 5) { clicks = []; teacher(); }
});
const SNAMES = ['1. Przesuwanie', '2. Zamykanie', '3. Pasek zadań', '4. Powiększanie', '5. Rozmiar', '6. Układanie', 'Wielki bałagan'];
function teacher() {
  const st = SNAMES.map((n, i) => `<button data-st="${i}" class="${S.stage === i ? 'on' : ''}">${n}</button>`).join('');
  const m = modal('Panel nauczyciela', '1f512', `<div class="teacher">
    <div><h3>Etap</h3><div class="row">${st}</div><small>Teraz: ${SNAMES[Math.min(S.stage, LOOP)]}, zadanie ${S.round + 1} z ${roundsInStage()}.</small>
      <div class="row" style="margin-top:6px"><button data-skip="1">Pomiń bieżące zadanie</button><button data-again="1">Zacznij zadanie od nowa</button></div></div>
    <div><h3>Bilety na minigry: ${S.tickets}</h3><div class="row"><button data-t="1">+1 bilet</button><button data-t="-1">−1 bilet</button><button data-unl="1">Odblokuj wszystkie minigry</button></div></div>
    <div><h3>Czas minigry</h3><div class="row">${[2, 3, 4].map(n => `<button data-min="${n}" class="${S.gameMin === n ? 'on' : ''}">${n} min</button>`).join('')}</div></div>
    <div><h3>Podpowiedzi (kursor-duszek i świecące przyciski)</h3><div class="row"><button data-h="1" class="${S.hints ? 'on' : ''}">Włączone</button><button data-h="0" class="${S.hints ? '' : 'on'}">Wyłączone</button></div></div>
    ${game ? '<div><div class="row"><button data-endgame="1">Zakończ minigrę</button></div></div>' : ''}
    <div><h3>Reset</h3><div class="row"><button class="danger" data-reset="1">Wyzeruj postęp na tym komputerze</button></div><small>Kliknij dwa razy, żeby potwierdzić.</small></div>
  </div>`);
  let resetArm = 0;
  m.bg.querySelector('.teacher').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.reset) { if (Date.now() - resetArm < 3000) { localStorage.removeItem(KEY); location.reload(); return; } resetArm = Date.now(); b.textContent = 'Kliknij jeszcze raz'; return; }
    if (d.st !== undefined) {
      const n = +d.st; S.stage = n; S.round = 0; S.parts = 0; S.lap = [];
      STAGES.slice(0, n).forEach(s => { if (s.prog && !S.unlocked.includes(s.prog)) S.unlocked.push(s.prog); });
      if (!game) startRound();
    }
    if (d.skip && R && !R.finished && !game) { R.done = () => true; finishRound(); }
    if (d.again && !game) startRound();
    if (d.t) S.tickets = Math.max(0, S.tickets + +d.t);
    if (d.unl) S.unlocked = Object.keys(PROGS);
    if (d.min) S.gameMin = +d.min;
    if (d.h) { S.hints = d.h === '1'; if (!game) startRound(); }
    if (d.endgame) endGame();
    save(); renderBar(); m.close(); if (!d.skip) teacher();
  };
}

// ---------- start ----------
load(); measure(); startRound(); clock(); setInterval(clock, 10000);
document.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => { if (e.key === 'Escape') { const v = document.querySelector('.modalbg .x'); if (v) v.click(); } });
let rsz;
window.addEventListener('resize', () => {
  clearTimeout(rsz);
  rsz = setTimeout(() => { const w = D.w, h = D.h; measure(); if (!game && !celebrating && (Math.abs(w - D.w) > 30 || Math.abs(h - D.h) > 30)) startRound(); }, 400);
});
