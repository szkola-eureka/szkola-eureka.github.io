'use strict';
/* Porządki w komputerze — gra o folderach dla klasy 1 (Szkoła Eureka) */

const KEY = 'porzadki-v1';
const NOWE = '@nowe', KOSZ = 'Kosz';

// ---------- dane ----------
const P = {}; // id -> pełna ścieżka docelowa
function add(ids, path) { ids.split(' ').forEach(id => P[id] = path); }
add('c1 c2 c3', 'Zwierzęta/Psy'); add('c4 c5 c6', 'Zwierzęta/Koty'); add('c7 c8 c9', 'Zwierzęta/Ptaki');
add('f1 f2 f3', 'Zwierzęta/Ryby');
add('a1 a2 a3', 'Pojazdy/Samochody/Czerwone'); add('a4 a5 g1', 'Pojazdy/Samochody/Niebieskie');
add('a7 g5 g7', 'Pojazdy/Samochody/Żółte');
add('b1 b2 b3', 'Pojazdy/Rowery'); add('b4 b5 b6', 'Pojazdy/Autobusy');
add('d1 d2 d3', 'Jedzenie/Owoce'); add('d4 d5 d6', 'Jedzenie/Warzywa'); add('d7 d8 d9', 'Jedzenie/Słodycze');
add('e1 e2 e3', 'Budynki/Domy'); add('e4 e5 e6', 'Budynki/Zamki'); add('e7 e8 e9', 'Budynki/Wieżowce');
add('f4 f5 f6', 'Kwiaty'); add('f7 f8 f9', 'Zabawki');
add('b7 b8 b9', KOSZ);
const ALL = Object.keys(P);
const img = id => 'img/' + id + '.jpg';

const META = {
  'Zwierzęta': ['1f43e', '#22a06b'], 'Psy': ['1f436'], 'Koty': ['1f431'], 'Ptaki': ['1f426'], 'Ryby': ['1f41f'],
  'Pojazdy': ['1f6a6', '#3b82f6'], 'Samochody': ['1f697'], 'Rowery': ['1f6b2'], 'Autobusy': ['1f68c'],
  'Czerwone': ['1f534', '#e5484d'], 'Niebieskie': ['1f535', '#2f6fe4'], 'Żółte': ['1f7e1', '#f0b400'],
  'Jedzenie': ['1f37d', '#f08c00'], 'Owoce': ['1f34e'], 'Warzywa': ['1f955'], 'Słodycze': ['1f36d'],
  'Budynki': ['1f3d8', '#d6457a'], 'Domy': ['1f3e0'], 'Zamki': ['1f3f0'], 'Wieżowce': ['1f3d9'],
  'Kwiaty': ['1f337'], 'Zabawki': ['1f9f8'], 'Rakiety': ['1f680'], 'Gwiazdy': ['2b50'], 'Serca': ['2764'],
};
const PICK = ['Ryby', 'Kwiaty', 'Zabawki', 'Rakiety', 'Gwiazdy', 'Serca'];
const REQ = ['Zwierzęta/Ryby', 'Kwiaty', 'Zabawki']; // foldery, które dzieci tworzą same (od etapu 7)

const STAGES = [
  { f: ['Zwierzęta', 'Pojazdy', 'Jedzenie'], p: 'c1 c4 c7 a1 b1 b4 d1 d4 d7', prog: 'memory' },
  { f: ['Zwierzęta/Psy', 'Zwierzęta/Koty', 'Zwierzęta/Ptaki'], p: 'c2 c3 c5 c6 c8 c9', prog: 'puzzle' },
  { f: ['Pojazdy/Samochody', 'Pojazdy/Rowery', 'Pojazdy/Autobusy'], p: 'b2 b3 b5 b6 a4 a7', prog: 'lapacz' },
  { f: ['Pojazdy/Samochody/Czerwone', 'Pojazdy/Samochody/Niebieskie', 'Pojazdy/Samochody/Żółte'], p: 'a2 a3 a5 g1 g5 g7', prog: 'paint' },
  { f: ['Jedzenie/Owoce', 'Jedzenie/Warzywa', 'Jedzenie/Słodycze'], p: 'd2 d3 d5 d6 d8 d9' },
  { f: ['Budynki', 'Budynki/Domy', 'Budynki/Zamki', 'Budynki/Wieżowce', KOSZ], p: 'e2 e3 e4 e5 e6 e7 e8 e9 b7 b8 b9', kosz: 'e1' },
  { f: [], p: 'f1 f2 f3 f4 f5 f6 f7 f8 f9', req: ['Zwierzęta/Ryby', 'Kwiaty', 'Zabawki'], nowy: true },
];
const LOOP = STAGES.length; // etap 8+: wielkie porządki
const PROGS = {
  memory: { ic: '1f0cf', name: 'Memory' }, puzzle: { ic: '1f9e9', name: 'Puzzle' },
  lapacz: { ic: '1f9fa', name: 'Łapacz' }, paint: { ic: '1f3a8', name: 'Malowanie' },
};

// ---------- stan ----------
let S;
function fresh() {
  return { stage: 0, loops: 0, folders: [], custom: {}, loc: {}, tickets: 0, unlocked: [], newProg: [],
    hints: true, gameMin: 3, freshF: [] };
}
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || typeof S !== 'object' || !S.loc) { S = fresh(); startStage(0, true); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

function startStage(n, quiet) {
  S.stage = n;
  if (n < LOOP) {
    const st = STAGES[n];
    st.f.forEach(f => { if (!S.folders.includes(f)) S.folders.push(f); });
    S.freshF = st.f.slice();
    shuffle(st.p.split(' ')).forEach(id => S.loc[id] = NOWE);
    if (st.kosz) st.kosz.split(' ').forEach(id => S.loc[id] = KOSZ);
  } else {
    S.freshF = [];
    shuffle(ALL.slice()).forEach(id => S.loc[id] = NOWE);
  }
  save();
  if (!quiet) { cur = ''; hist = []; render(); }
}

// ---------- ścieżki ----------
const parentOf = p => p === '' ? null : (p === NOWE || p === KOSZ || !p.includes('/')) ? '' : p.slice(0, p.lastIndexOf('/'));
const nameOf = p => p === '' ? 'Pulpit' : p === NOWE ? 'Nowe zdjęcia' : p.slice(p.lastIndexOf('/') + 1);
function exists(p) { return p === '' || p === NOWE || S.folders.includes(p); }
function iconOf(p) {
  if (p === '') return '1f5a5'; if (p === NOWE) return '1f4f7'; if (p === KOSZ) return '1f5d1';
  const m = META[nameOf(p)]; return m ? m[0] : '1f4c1';
}
function colorOf(p) {
  if (p === NOWE) return '#64748b';
  const own = META[nameOf(p)]; if (own && own[1]) return own[1];
  const top = META[p.split('/')[0]];
  return top && top[1] && !S.custom[p.split('/')[0]] ? top[1] : '#8b5cf6';
}
function childFolders(p) {
  const out = S.folders.filter(f => f !== KOSZ && parentOf(f) === p);
  if (p === '') { out.unshift(NOWE); if (S.folders.includes(KOSZ)) out.push(KOSZ); }
  return out;
}
function photosIn(p) { return ALL.filter(id => S.loc[id] === p); }
// folder tworzony przez dzieci liczy się, gdziekolwiek go założą (np. Ryby na Pulpicie)
function findReq(r) {
  if (S.folders.includes(r)) return r;
  const n = nameOf(r);
  return S.folders.find(f => nameOf(f) === n) || null;
}
function expected(id) {
  if (S.stage >= 6 && REQ.includes(P[id])) { const f = findReq(P[id]); if (f) return f; }
  const segs = P[id].split('/'); let best = '';
  for (let i = 1; i <= segs.length; i++) { const q = segs.slice(0, i).join('/'); if (S.folders.includes(q)) best = q; }
  return best;
}
function inPlay(id) { return S.loc[id] !== undefined; }
function needsFolder(id) { return S.stage >= 6 && REQ.includes(P[id]) && !findReq(P[id]); }
function done(id) { return S.loc[id] !== NOWE && !needsFolder(id) && S.loc[id] === expected(id); }
function missingHere() { // brakujące foldery, które da się utworzyć w bieżącym miejscu
  return S.stage < 6 || cur === NOWE || cur === KOSZ ? [] :
    REQ.filter(r => !findReq(r) && ALL.some(id => inPlay(id) && P[id] === r)).map(r => nameOf(r));
}
function waitingUnder(p) {
  return ALL.some(id => inPlay(id) && !done(id) && S.loc[id] !== NOWE &&
    (S.loc[id] === p || S.loc[id].startsWith(p + '/')));
}

// ---------- widok ----------
let cur = '', hist = [], sel = null;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  r = Math.round(r * (1 + f)); g = Math.round(g * (1 + f)); b = Math.round(b * (1 + f));
  const c = v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
function folderIcon(p) {
  if (p === KOSZ) return `<div class="fic trash"><img src="ic/1f5d1.svg" alt=""></div>`;
  const c = colorOf(p);
  return `<div class="fic"><svg viewBox="0 0 120 96"><path d="M8 18q0-8 8-8h30l10 10h48q8 0 8 8v6H8z" fill="${shade(c, -0.25)}"/>` +
    `<rect x="5" y="26" width="110" height="66" rx="10" fill="${c}"/><rect x="5" y="26" width="110" height="10" rx="5" fill="${shade(c, 0.18)}"/></svg>` +
    `<img class="emb" src="ic/${iconOf(p)}.svg" alt=""></div>`;
}

function go(p, noHist) {
  if (!exists(p) && p !== KOSZ) p = '';
  if (p !== cur && !noHist) hist.push(cur);
  cur = p; sel = null;
  S.freshF = S.freshF.filter(f => f !== p); save();
  render();
}

function render() {
  if (!exists(cur)) cur = '';
  $('tIcon').innerHTML = `<img src="ic/${iconOf(cur)}.svg" alt="">`;
  $('tName').textContent = nameOf(cur);
  $('bBack').classList.toggle('off', !hist.length);
  $('bUp').classList.toggle('off', cur === '');
  const nowy = S.stage >= 6;
  $('bNew').hidden = !nowy;
  $('bNew').classList.toggle('glow', ALL.some(id => inPlay(id) && needsFolder(id)));
  // okruszki
  const chain = []; let q = cur; while (q !== null) { chain.unshift(q); q = parentOf(q); }
  $('crumbs').innerHTML = chain.map((p, i) =>
    (i ? '<span class="chev">›</span>' : '') +
    `<span class="crumb${i === chain.length - 1 ? ' last' : ''}" data-go="${esc(p)}" data-drop="${esc(p)}"><img src="ic/${iconOf(p)}.svg" alt="">${esc(nameOf(p))}</span>`).join('');
  // drzewo
  let t = '';
  const walk = (p, d) => {
    t += `<div class="tnode${p === cur ? ' cur' : ''}" style="padding-left:${8 + d * 18}px" data-go="${esc(p)}" data-drop="${esc(p)}"><img src="ic/${iconOf(p)}.svg" alt="">${esc(nameOf(p))}</div>`;
    if (p === '' || cur === p || cur.startsWith(p + '/')) childFolders(p).forEach(c => walk(c, d + 1));
  };
  walk('', 0);
  $('tree').innerHTML = t;
  // zawartość
  let h = '';
  childFolders(cur).forEach(p => {
    const cnt = p === NOWE ? photosIn(NOWE).length : 0;
    const cls = ['item', S.freshF.includes(p) ? 'fresh' : '', p === NOWE && cnt ? 'pulse' : '', sel === 'F:' + p ? 'sel' : ''].join(' ');
    h += `<div class="${cls}" data-folder="${esc(p)}" data-drop="${esc(p)}"${S.custom[p] ? ' data-drag="F:' + esc(p) + '"' : ''}>` +
      folderIcon(p) + `<div class="lbl">${esc(nameOf(p))}</div>` +
      (cnt ? `<span class="badge cnt">${cnt}</span>` : '') +
      (S.hints && p !== NOWE && waitingUnder(p) ? '<span class="dot"></span>' : '') + '</div>';
  });
  photosIn(cur).forEach(id => {
    const nf = needsFolder(id);
    const bad = S.hints && cur !== NOWE && !done(id);
    h += `<div class="item${sel === id ? ' sel' : ''}" data-photo="${id}" data-drag="${id}"><div class="thumb"><img src="${img(id)}" alt=""></div>` +
      (nf ? `<span class="badge nf"><img src="ic/1f4c1.svg" alt="">+</span>` : bad ? '<span class="badge">?</span>' : '') + '</div>';
  });
  if (!h) h = `<div class="empty"><img src="ic/${iconOf(cur)}.svg" alt=""></div>`;
  $('main').innerHTML = h;
  $('main').dataset.drop = cur;
  renderBar();
}

function renderBar() {
  let h = '';
  Object.keys(PROGS).forEach(k => {
    const u = S.unlocked.includes(k);
    h += `<button class="tb${u ? '' : ' locked'}${S.newProg.includes(k) ? ' new' : ''}" data-prog="${k}" title="${PROGS[k].name}">` +
      `<img src="ic/${PROGS[k].ic}.svg" alt="">${u ? '' : '<img class="lock" src="ic/1f512.svg" alt="">'}</button>`;
  });
  $('progs').innerHTML = h;
  $('tCount').textContent = S.tickets;
  let s = '';
  for (let i = 0; i < LOOP; i++) s += `<img src="ic/2b50.svg" class="${S.stage > i ? '' : 'off'}" alt="">`;
  if (S.loops) s += `<img src="ic/1f3c6.svg" alt=""><b style="font-size:20px;color:#b45309">${S.loops}</b>`;
  $('stars').innerHTML = s;
}

function clock() { const d = new Date(); $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }

// ---------- przenoszenie ----------
function movePhoto(id, to) {
  if (to === S.loc[id] || !exists(to) && to !== KOSZ) return false;
  S.loc[id] = to; S.freshF = S.freshF.filter(f => f !== to); save(); return true;
}
function moveFolder(p, to) {
  if (to === NOWE || to === p || to.startsWith(p + '/') || parentOf(p) === to) return false;
  if (to === KOSZ) { // usuń folder, zawartość wraca piętro wyżej
    const par = parentOf(p);
    S.folders = S.folders.filter(f => f !== p && !f.startsWith(p + '/'));
    Object.keys(S.custom).forEach(k => { if (k === p || k.startsWith(p + '/')) delete S.custom[k]; });
    ALL.forEach(id => { if (S.loc[id] === p || (S.loc[id] || '').startsWith(p + '/')) S.loc[id] = par; });
    save(); return true;
  }
  const np = (to === '' ? '' : to + '/') + nameOf(p);
  if (S.folders.includes(np)) return false;
  const ren = f => f === p ? np : f.startsWith(p + '/') ? np + f.slice(p.length) : f;
  S.folders = S.folders.map(ren);
  const nc = {}; Object.keys(S.custom).forEach(k => nc[ren(k)] = S.custom[k]); S.custom = nc;
  ALL.forEach(id => { if (S.loc[id]) S.loc[id] = ren(S.loc[id]); });
  if (cur === p || cur.startsWith(p + '/')) cur = ren(cur);
  hist = hist.map(ren);
  save(); return true;
}

// podpowiedź: gdzie i jak utworzyć brakujący folder
function callHint(id) {
  const els = [$('bNew')];
  if (cur === NOWE || cur === KOSZ) { const t = document.querySelector('.tnode[data-go=""]'); if (t) els.push(t); }
  els.forEach(el => { el.classList.remove('call'); void el.offsetWidth; el.classList.add('call'); setTimeout(() => el.classList.remove('call'), 2600); });
}

function stageDone() {
  const inGame = ALL.filter(inPlay);
  if (!inGame.every(done)) return false;
  const st = STAGES[S.stage];
  if (S.stage >= 6 && !REQ.every(findReq)) return false;
  return true;
}
function afterMove() {
  render();
  if (stageDone()) setTimeout(celebrate, 400);
}

// ---------- przeciąganie ----------
let drag = null;
document.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const it = e.target.closest('[data-drag]');
  if (!it || !$('desk').contains(it)) return;
  drag = { key: it.dataset.drag, el: it, x: e.clientX, y: e.clientY, on: false, tgt: null, spring: null };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    drag.on = true;
    const g = document.createElement('div'); g.className = 'ghost';
    g.innerHTML = drag.key.startsWith('F:') ? folderIcon(drag.key.slice(2)) : `<div class="thumb"><img src="${img(drag.key)}" alt=""></div>`;
    document.body.appendChild(g); drag.ghost = g;
    drag.el.style.opacity = '.3';
  }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  const under = document.elementFromPoint(e.clientX, e.clientY);
  let t = under && under.closest('[data-drop]');
  if (t && t.dataset.drag === drag.key) t = null;
  if (t !== drag.tgt) {
    if (drag.tgt) drag.tgt.classList.remove('droptgt', 'springing');
    clearTimeout(drag.spring);
    drag.tgt = t;
    if (t && t !== $('main')) {
      t.classList.add('droptgt');
      const p = t.dataset.drop;
      if ((t.dataset.folder !== undefined || t.classList.contains('tnode')) && p !== cur) {
        t.classList.add('springing');
        drag.spring = setTimeout(() => { if (drag && drag.tgt === t) { go(p); drag.tgt = null; } }, 900);
      }
    }
  }
});
document.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null; clearTimeout(d.spring);
  if (!d.on) return;
  d.ghost.remove();
  if (d.el.isConnected) d.el.style.opacity = '';
  const to = d.tgt ? d.tgt.dataset.drop : null;
  let ok = false;
  if (to !== null && to !== undefined) {
    if (d.key.startsWith('F:')) ok = moveFolder(d.key.slice(2), to);
    else if (to !== '' || cur === '' || d.tgt.classList.contains('crumb') || d.tgt.classList.contains('tnode')) ok = movePhoto(d.key, to);
  }
  if (ok) afterMove(); else render();
});

// ---------- kliknięcia ----------
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g && !drag) { go(g.dataset.go); return; }
  const it = e.target.closest('#main .item');
  if (it) {
    sel = it.dataset.photo || 'F:' + it.dataset.folder;
    document.querySelectorAll('#main .item.sel').forEach(x => x.classList.remove('sel'));
    it.classList.add('sel');
    if (it.dataset.photo && needsFolder(it.dataset.photo)) callHint(it.dataset.photo);
    return;
  }
  const pr = e.target.closest('[data-prog]');
  if (pr) { openProg(pr.dataset.prog, pr); return; }
});
document.addEventListener('dblclick', e => {
  const it = e.target.closest('#main .item');
  if (!it) return;
  if (it.dataset.folder !== undefined) go(it.dataset.folder);
  else if (it.dataset.photo) viewer(it.dataset.photo);
});
$('bBack').onclick = () => { if (hist.length) go(hist.pop(), true); };
$('bUp').onclick = () => { if (cur !== '') go(parentOf(cur)); };
$('bHome').onclick = () => go('');
$('bNew').onclick = picker;

// ---------- okna ----------
function modal(title, icon, inner, opts = {}) {
  const bg = document.createElement('div'); bg.className = 'modalbg';
  bg.innerHTML = `<div class="window mwin ${opts.cls || ''}"><div class="titlebar"><span class="ticon"><img src="ic/${icon}.svg" alt=""></span><span>${esc(title)}</span>` +
    (opts.extra || '') + (opts.close === false ? '' : '<button class="x">×</button>') + `</div>${inner}</div>`;
  $('layer').appendChild(bg);
  const close = () => bg.remove();
  const x = bg.querySelector('.x'); if (x) x.onclick = close;
  return { bg, close };
}
function viewer(id) {
  modal('Zdjęcie', '1f4f7', `<div class="viewer"><img src="${img(id)}" alt=""></div>`);
}
function picker() {
  if (cur === NOWE || cur === KOSZ) { go(''); }
  const m = modal('Nowy folder', '1f4c1', `<div class="picker">${PICK.map(n =>
    `<button class="pick${missingHere().includes(n) ? ' need' : ''}" data-n="${n}"><img src="ic/${META[n][0]}.svg" alt="">${n}</button>`).join('')}</div>`);
  m.bg.querySelectorAll('.pick').forEach(b => b.onclick = () => {
    const np = (cur === '' ? '' : cur + '/') + b.dataset.n;
    if (!S.folders.includes(np)) { S.folders.push(np); S.custom[np] = 1; S.freshF.push(np); save(); }
    m.close(); afterMove();
  });
}

function confetti() {
  const cols = ['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7', '#ef4444'];
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.top = -20 - Math.random() * 200 + 'px';
    c.style.background = cols[i % cols.length];
    c.style.animationDuration = 2 + Math.random() * 2 + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 4500);
  }
}

let celebrating = false;
function celebrate() {
  if (celebrating || !stageDone()) return;
  celebrating = true;
  confetti();
  const st = STAGES[S.stage];
  const prog = st && st.prog && !S.unlocked.includes(st.prog) ? st.prog : null;
  const ic = prog ? PROGS[prog].ic : '1f39f';
  const m = modal('', ic, `<div class="install"><img class="big" src="ic/${ic}.svg" alt=""><div class="pbar"><i></i></div><img class="check" src="ic/2b50.svg" alt=""></div>`, { close: false });
  requestAnimationFrame(() => requestAnimationFrame(() => m.bg.querySelector('.pbar i').style.width = '100%'));
  setTimeout(() => {
    m.bg.querySelector('.check').style.opacity = 1;
    setTimeout(() => {
      const from = m.bg.querySelector('.big').getBoundingClientRect();
      if (prog) { S.unlocked.push(prog); S.newProg.push(prog); }
      S.tickets++;
      if (S.stage >= LOOP) S.loops++;
      const next = Math.min(S.stage + 1, LOOP);
      m.close();
      startStage(next, true); cur = ''; hist = [];
      render();
      const target = (prog ? document.querySelector(`[data-prog="${prog}"]`) : $('tickets')).getBoundingClientRect();
      const f = document.createElement('img'); f.className = 'fly'; f.src = `ic/${ic}.svg`;
      f.style.left = from.left + 'px'; f.style.top = from.top + 'px';
      document.body.appendChild(f);
      requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = target.left + 'px'; f.style.top = target.top + 'px'; f.style.width = f.style.height = '40px'; }));
      setTimeout(() => { f.remove(); celebrating = false; }, 1100);
    }, 700);
  }, 2600);
}

// ---------- minigry ----------
let game = null;
function openProg(k, btn) {
  if (game) return;
  if (!S.unlocked.includes(k)) { btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 500); return; }
  if (S.tickets < 1) { $('tickets').classList.add('shake'); setTimeout(() => $('tickets').classList.remove('shake'), 500); return; }
  S.tickets--; S.newProg = S.newProg.filter(x => x !== k); save(); renderBar();
  const m = modal(PROGS[k].name, PROGS[k].ic, '<div class="gbody"></div>', { cls: 'gwin', close: false, extra: '<div class="tbar"><i></i></div>' });
  const body = m.bg.querySelector('.gbody');
  const total = S.gameMin * 60000, t0 = Date.now();
  const bar = m.bg.querySelector('.tbar');
  game = { stop: null };
  game.stop = { memory: gMemory, puzzle: gPuzzle, lapacz: gLapacz, paint: gPaint }[k](body);
  game.iv = setInterval(() => {
    const left = Math.max(0, total - (Date.now() - t0));
    bar.firstChild.style.width = (left / total * 100) + '%';
    bar.classList.toggle('end', left < 15000);
    if (!left) endGame(m);
  }, 250);
  game.modal = m;
}
function endGame(m) {
  if (!game) return;
  clearInterval(game.iv); if (game.stop) game.stop();
  (m || game.modal).close(); game = null; render();
}
function photosFor(n) { return shuffle(ALL.slice()).slice(0, n); }

function gMemory(body) {
  let first = null, lock = false;
  function round() {
    const ids = photosFor(6), cards = shuffle(ids.concat(ids));
    body.innerHTML = '<div class="mem">' + cards.map(id => `<div class="card" data-id="${id}"><div class="in"><div class="b"><img src="ic/1f0cf.svg" alt=""></div><div class="f"><img src="${img(id)}" alt=""></div></div></div>`).join('') + '</div>';
    body.querySelectorAll('.card').forEach(c => c.onclick = () => {
      if (lock || c.classList.contains('up') || c.classList.contains('ok')) return;
      c.classList.add('up');
      if (!first) { first = c; return; }
      if (first.dataset.id === c.dataset.id) {
        first.classList.add('ok'); c.classList.add('ok'); first = null;
        if (body.querySelectorAll('.card:not(.ok)').length === 0) { confetti(); setTimeout(round, 1500); }
      } else {
        lock = true; const a = first; first = null;
        setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); lock = false; }, 900);
      }
    });
  }
  round();
  return () => {};
}

function gPuzzle(body) {
  let order, pid, pd = null;
  function round() {
    pid = photosFor(1)[0];
    do { order = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); } while (order.every((v, i) => v === i));
    draw();
  }
  function draw(done) {
    body.innerHTML = `<div class="pz${done ? ' done' : ''}">` + order.map((v, i) =>
      `<div data-i="${i}" class="${v === i ? 'ok' : ''}" style="background-image:url(${img(pid)});background-position:${(v % 3) * 50}% ${Math.floor(v / 3) * 50}%"></div>`).join('') + '</div>';
  }
  const down = e => { const t = e.target.closest('.pz div'); if (!t || body.querySelector('.pz.done')) return; pd = { i: +t.dataset.i, el: t }; t.style.opacity = .5; };
  const up = e => {
    if (!pd) return;
    const u = document.elementFromPoint(e.clientX, e.clientY);
    const t = u && u.closest('.pz div');
    pd.el.style.opacity = '';
    if (t && +t.dataset.i !== pd.i) {
      const j = +t.dataset.i;[order[pd.i], order[j]] = [order[j], order[pd.i]];
      draw();
      if (order.every((v, i) => v === i)) { draw(true); confetti(); setTimeout(round, 2200); }
    }
    pd = null;
  };
  const mv = e => {
    if (!pd) return;
    body.querySelectorAll('.pz div.tgt').forEach(x => x.classList.remove('tgt'));
    const u = document.elementFromPoint(e.clientX, e.clientY); const t = u && u.closest('.pz div');
    if (t && t !== pd.el) t.classList.add('tgt');
  };
  body.addEventListener('pointerdown', down); document.addEventListener('pointerup', up); document.addEventListener('pointermove', mv);
  round();
  return () => { document.removeEventListener('pointerup', up); document.removeEventListener('pointermove', mv); };
}

function loadImgs(ids) { const o = {}; ids.forEach(id => { const i = new Image(); i.src = img(id); o[id] = i; }); return o; }

function gLapacz(body) {
  const W = 900, H = 560;
  body.innerHTML = `<canvas class="gc" width="${W}" height="${H}"></canvas>`;
  const cv = body.querySelector('canvas'), cx = cv.getContext('2d');
  const cats = ['Zwierzęta', 'Pojazdy', 'Jedzenie', 'Budynki'];
  const pool = ALL.filter(id => cats.includes(P[id].split('/')[0]) || P[id] === KOSZ);
  const pics = loadImgs(pool);
  const emb = {}; cats.concat(['2b50']).forEach(c => { const i = new Image(); i.src = 'ic/' + (META[c] ? META[c][0] : c) + '.svg'; emb[c] = i; });
  let ci = 0, catT = Date.now(), score = 0, bx = W / 2, items = [], spawn = 0, raf, sparks = [], flash = 0;
  const mm = e => { const r = cv.getBoundingClientRect(); bx = (e.clientX - r.left) * W / r.width; };
  cv.addEventListener('pointermove', mm);
  function frame() {
    const now = Date.now();
    if (now - catT > 20000) { ci = (ci + 1) % cats.length; catT = now; flash = 60; }
    if (now > spawn) {
      const good = Math.random() < 0.5;
      const cand = pool.filter(id => (P[id].split('/')[0] === cats[ci]) === good);
      items.push({ id: cand[Math.random() * cand.length | 0], x: 60 + Math.random() * (W - 120), y: -60, v: 1.6 + Math.random() * 1.6 });
      spawn = now + 900;
    }
    cx.clearRect(0, 0, W, H);
    const bw = 150, by = H - 70;
    items.forEach(it => {
      it.y += it.v;
      const p = pics[it.id];
      cx.save(); if (it.miss) cx.globalAlpha = .35;
      cx.fillStyle = '#fff'; cx.fillRect(it.x - 46, it.y - 32, 92, 64);
      if (p.complete && p.naturalWidth) cx.drawImage(p, it.x - 43, it.y - 29, 86, 58);
      cx.restore();
      if (!it.miss && !it.got && it.y > by - 20 && it.y < by + 20 && Math.abs(it.x - bx) < bw / 2 + 20) {
        if (P[it.id].split('/')[0] === cats[ci]) { it.got = true; score++; for (let k = 0; k < 14; k++) sparks.push({ x: it.x, y: by, vx: (Math.random() - .5) * 8, vy: -Math.random() * 7, l: 40 }); }
        else it.miss = true;
      }
    });
    items = items.filter(it => !it.got && it.y < H + 60);
    sparks.forEach(s => { s.x += s.vx; s.y += s.vy; s.vy += .3; s.l--; cx.fillStyle = `hsl(${s.l * 9},90%,55%)`; cx.fillRect(s.x, s.y, 6, 6); });
    sparks = sparks.filter(s => s.l > 0);
    bx = Math.max(bw / 2, Math.min(W - bw / 2, bx));
    cx.fillStyle = flash > 0 && flash-- % 10 < 5 ? '#fde047' : '#f59e0b';
    cx.beginPath(); cx.moveTo(bx - bw / 2, by); cx.lineTo(bx + bw / 2, by); cx.lineTo(bx + bw / 2 - 18, by + 56); cx.lineTo(bx - bw / 2 + 18, by + 56); cx.closePath(); cx.fill();
    const e = emb[cats[ci]]; if (e.complete) cx.drawImage(e, bx - 22, by + 6, 44, 44);
    if (emb['2b50'].complete) cx.drawImage(emb['2b50'], W - 130, 14, 40, 40);
    cx.fillStyle = '#92400e'; cx.font = 'bold 36px Segoe UI, sans-serif'; cx.fillText(score, W - 82, 48);
    if (e.complete) { cx.globalAlpha = .9; cx.drawImage(e, 16, 14, 48, 48); cx.globalAlpha = 1; }
    raf = requestAnimationFrame(frame);
  }
  frame();
  return () => cancelAnimationFrame(raf);
}

function gPaint(body) {
  const W = 900, H = 520;
  const cols = ['#111827', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];
  const stamps = photosFor(5);
  body.innerHTML = `<canvas class="gc" width="${W}" height="${H}"></canvas><div class="ptools">` +
    cols.map((c, i) => `<button class="sw${i ? '' : ' on'}" data-c="${c}" style="background:${c}"></button>`).join('') +
    [6, 14, 30].map((s, i) => `<button class="sz${i === 1 ? ' on' : ''}" data-s="${s}"><i style="width:${s}px;height:${s}px"></i></button>`).join('') +
    stamps.map(id => `<button class="st" data-st="${id}"><img src="${img(id)}" alt=""></button>`).join('') +
    `<button class="sz" data-clear="1"><img src="ic/1f5d1.svg" alt="" style="width:30px"></button></div>`;
  const cv = body.querySelector('canvas'), cx = cv.getContext('2d');
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); cx.lineCap = cx.lineJoin = 'round';
  let col = cols[0], size = 14, stamp = null, drawing = false, lx, ly;
  const pics = loadImgs(stamps);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  body.querySelector('.ptools').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { col = b.dataset.c; stamp = null; body.querySelectorAll('.sw,.st').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.s) { size = +b.dataset.s; body.querySelectorAll('[data-s]').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.st) { stamp = b.dataset.st; body.querySelectorAll('.sw,.st').forEach(x => x.classList.remove('on')); b.classList.add('on'); }
    if (b.dataset.clear) { cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); }
  };
  cv.addEventListener('pointerdown', e => {
    const [x, y] = pos(e);
    if (stamp) { const p = pics[stamp]; const w = 140, h = w * p.naturalHeight / (p.naturalWidth || 1); cx.drawImage(p, x - w / 2, y - h / 2, w, h); return; }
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
function teacher() {
  const st = Array.from({ length: LOOP + 1 }, (_, i) => `<button data-st="${i}" class="${S.stage === i ? 'on' : ''}">${i < LOOP ? i + 1 : 'pętla'}</button>`).join('');
  const m = modal('Panel nauczyciela', '1f512', `<div class="teacher">
    <div><h3>Etap</h3><div class="row">${st}</div><small>Przejście do etapu ustawia foldery i zdjęcia tak, jakby poprzednie etapy były zrobione.</small></div>
    <div><h3>Bilety na minigry: ${S.tickets}</h3><div class="row"><button data-t="1">+1 bilet</button><button data-t="-1">−1 bilet</button><button data-unl="1">Odblokuj wszystkie gry</button></div></div>
    <div><h3>Czas minigry</h3><div class="row">${[2, 3, 4].map(n => `<button data-min="${n}" class="${S.gameMin === n ? 'on' : ''}">${n} min</button>`).join('')}</div></div>
    <div><h3>Podpowiedzi (znaczki „?” i kropki)</h3><div class="row"><button data-h="1" class="${S.hints ? 'on' : ''}">Włączone</button><button data-h="0" class="${S.hints ? '' : 'on'}">Wyłączone</button></div></div>
    ${game ? '<div><div class="row"><button data-endgame="1">Zakończ minigrę</button></div></div>' : ''}
    <div><h3>Reset</h3><div class="row"><button class="danger" data-reset="1">Wyzeruj postęp na tym komputerze</button></div><small>Kliknij dwa razy, żeby potwierdzić.</small></div>
  </div>`);
  let resetArm = 0;
  m.bg.querySelector('.teacher').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.st !== undefined) { jumpTo(+d.st); }
    if (d.t) S.tickets = Math.max(0, S.tickets + +d.t);
    if (d.unl) S.unlocked = Object.keys(PROGS);
    if (d.min) S.gameMin = +d.min;
    if (d.h) S.hints = d.h === '1';
    if (d.endgame) endGame();
    if (d.reset) { if (Date.now() - resetArm < 3000) { localStorage.removeItem(KEY); location.reload(); return; } resetArm = Date.now(); b.textContent = 'Kliknij jeszcze raz'; return; }
    save(); m.close(); render(); teacher();
  };
}
function jumpTo(n) {
  const keep = { tickets: S.tickets, hints: S.hints, gameMin: S.gameMin, unlocked: S.unlocked, loops: S.loops };
  S = Object.assign(fresh(), keep);
  for (let i = 0; i < Math.min(n, LOOP); i++) {
    const st = STAGES[i];
    st.f.forEach(f => S.folders.push(f));
    if (st.req) st.req.forEach(r => { if (!S.folders.includes(r)) { S.folders.push(r); S.custom[r] = 1; } });
    st.p.split(' ').concat(st.kosz ? st.kosz.split(' ') : []).forEach(id => S.loc[id] = null);
  }
  ALL.forEach(id => { if (S.loc[id] === null) S.loc[id] = expected(id); });
  for (let i = 0; i < Math.min(n, LOOP); i++) { const p = STAGES[i].prog; if (p && !S.unlocked.includes(p)) S.unlocked.push(p); }
  startStage(n, true); cur = ''; hist = [];
}

// ---------- start ----------
load();
render(); clock(); setInterval(clock, 10000);
document.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => { if (e.key === 'Escape') { const v = document.querySelector('.modalbg .x'); if (v) v.click(); } });
