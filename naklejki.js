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
  window.addEventListener('pageshow', odswiezLicznik);
  odswiezLicznik();
})();
