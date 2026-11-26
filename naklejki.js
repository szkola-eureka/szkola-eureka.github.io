// Wspólny skrypt: album naklejek zapisany w przeglądarce (localStorage)
(function () {
  var KLUCZ = 'miasteczko-naklejki-v1';
  var NAKLEJKI = [
    { id: 'witaj',   nakl: '🐝', wsk: '🏠', gdzie: 'index.html',      nazwa: 'Wejście do miasteczka (wpisanie adresu)' },
    { id: 'tort',    nakl: '🎂', wsk: '🧁', gdzie: 'piekarnia.html',  nazwa: 'Piekarnia: tort z list rozwijanych' },
    { id: 'lupa',    nakl: '🦒', wsk: '🔍', gdzie: 'zoo.html',        nazwa: 'Zoo: powiększenie obrazka' },
    { id: 'skarb',   nakl: '💎', wsk: '🌊', gdzie: 'zoo.html',        nazwa: 'Zoo: przewinięcie na sam dół' },
    { id: 'ksiazki', nakl: '🦉', wsk: '📚', gdzie: 'biblioteka.html', nazwa: 'Biblioteka: 3 książki (linki tekstowe)' },
    { id: 'memory',  nakl: '🌈', wsk: '🎠', gdzie: 'plac-zabaw.html', nazwa: 'Plac zabaw: gra w pary' },
    { id: 'pojazd',  nakl: '🚀', wsk: '🔧', gdzie: 'warsztat.html',   nazwa: 'Warsztat: pola wyboru' },
    { id: 'ukryty',  nakl: '🦔', wsk: '🌲', gdzie: 'las.html',        nazwa: 'Las: ukryty klikalny krzak' },
    { id: 'wstecz',  nakl: '🦇', wsk: '🕳️', gdzie: 'las.html',        nazwa: 'Jaskinia: powrót strzałką „wstecz”' }
  ];

  function wczytaj() {
    try { return JSON.parse(localStorage.getItem(KLUCZ)) || {}; } catch (e) { return {}; }
  }
  function zapisz(s) {
    try { localStorage.setItem(KLUCZ, JSON.stringify(s)); } catch (e) {}
  }
  function ile() { var s = wczytaj(); return NAKLEJKI.filter(function (n) { return s[n.id]; }).length; }

  function odswiezLicznik() {
    var el = document.getElementById('licznik');
    if (el) el.textContent = ile() + '/' + NAKLEJKI.length;
  }

  function konfetti() {
    var znaki = ['⭐', '✨', '🌟', '💛', '🎉'];
    for (var i = 0; i < 18; i++) {
      var k = document.createElement('div');
      k.className = 'konfetti';
      k.textContent = znaki[i % znaki.length];
      k.style.left = Math.random() * 100 + 'vw';
      k.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(k);
      setTimeout(function (el) { return function () { el.remove(); }; }(k), 3200);
    }
  }

  function pokaz(n) {
    var pop = document.getElementById('pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'pop';
      pop.innerHTML = '<div class="pop-in"><div class="pop-nakl"></div><div class="pop-slowo">NOWA NAKLEJKA!</div></div>';
      document.body.appendChild(pop);
    }
    pop.querySelector('.pop-nakl').textContent = n.nakl;
    pop.hidden = false;
    konfetti();
    var zamknij = function () {
      pop.hidden = true;
      var b = document.querySelector('.album-btn');
      if (b) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
    };
    pop.onclick = zamknij;
    clearTimeout(pokaz.t);
    pokaz.t = setTimeout(zamknij, 3500);
  }

  function daj(id) {
    var s = wczytaj();
    var n = NAKLEJKI.filter(function (x) { return x.id === id; })[0];
    if (!n || s[id]) return false;
    s[id] = Date.now();
    zapisz(s);
    odswiezLicznik();
    pokaz(n);
    return true;
  }

  window.Naklejki = {
    lista: NAKLEJKI, wczytaj: wczytaj, daj: daj, ile: ile,
    ma: function (id) { return !!wczytaj()[id]; },
    wyczysc: function () { try { localStorage.removeItem(KLUCZ); sessionStorage.clear(); } catch (e) {} odswiezLicznik(); }
  };
  // ---- emoji → płaskie ilustracje Twemoji (img/*.svg) ----
  var POMIN = { '✕': 1, '↖': 1, '←': 1, '›': 1, '→': 1, '✓': 1 };
  var RE = /(?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u2190-\u21FF\u2300-\u23FF]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)/gu;
  function plik(seq) {
    var cps = [];
    for (var ch of seq) cps.push(ch.codePointAt(0).toString(16));
    if (cps.indexOf('200d') < 0) cps = cps.filter(function (c) { return c !== 'fe0f'; });
    return 'em-' + cps.join('-') + '.svg';
  }
  var BEZ = { SCRIPT: 1, STYLE: 1, OPTION: 1, TITLE: 1, TEXTAREA: 1, SELECT: 1 };
  function parse(root) {
    if (!root) return;
    if (root.nodeType === 3) { zamien(root); return; }
    if (root.nodeType !== 1 || BEZ[root.nodeName] || root.namespaceURI === 'http://www.w3.org/2000/svg') return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), lista = [], n;
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(zamien);
  }
  function zamien(t) {
    var p = t.parentNode;
    if (!p || BEZ[p.nodeName] || p.namespaceURI === 'http://www.w3.org/2000/svg' || p.closest && p.closest('svg,select')) return;
    var s = t.nodeValue; RE.lastIndex = 0;
    if (!RE.test(s)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), last = 0, m;
    while ((m = RE.exec(s))) {
      if (POMIN[m[0]]) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      var img = document.createElement('img');
      img.className = 'emo'; img.src = plik(m[0]); img.alt = ''; img.draggable = false;
      frag.appendChild(img); last = m.index + m[0].length;
    }
    if (last === 0) return;
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, t);
  }
  parse(document.body);
  new MutationObserver(function (lista) {
    lista.forEach(function (m) {
      if (m.type === 'characterData') zamien(m.target);
      else m.addedNodes.forEach(parse);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.Naklejki.plik = plik;

  window.addEventListener('pageshow', odswiezLicznik);
  odswiezLicznik();
})();
