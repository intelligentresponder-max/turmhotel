/* Hausmeister-Service Frankfurt — Seitenlogik (Webseite betreut von ASGlobal)
   Braucht ../kategorien.js (TECH_KATALOG, techKategorie) — derselbe Katalog wie
   im Housekeeping Manager und im Facility-Board. Kategorien nur dort ändern. */
(function () {
  'use strict';

  // ══ KONFIGURATION — vor dem Livegang ausfüllen (siehe README) ══
  var CONFIG = {
    // Betreiber = der Hausmeister, der die Aufträge annimmt und bezahlt wird.
    // ⚠ TODO: Daten des Betreibers eintragen (auch in index.html, impressum.html,
    // datenschutz.html und flyer/ – Suche nach „Betreiber“ bzw. gelben Platzhaltern).
    firma: 'Hausmeister-Service Frankfurt',
    telefon: '[Telefon Betreiber]',     // Anzeige, z. B. '+49 151 2345678' (wird als 0151 … dargestellt)
    telefonLink: '',                    // für tel:-Links, z. B. '+491512345678'
    email: 'intelligent.responder@gmail.com',  // Empfänger der Schadensmeldungen (Postfach von ASGlobal, leitet an Lee Roy Sales weiter)
    // Webseite erstellt und betreut von:
    verwalter: 'ASGlobal · André Schwarz',
  };

  var KATALOG = (typeof TECH_KATALOG !== 'undefined') ? TECH_KATALOG : [
    { name: 'Sanitär', icon: '🚿', prio: 'hoch', css: 'sanitaer', hsk: true },
    { name: 'Sonstiges', icon: '📋', prio: 'mittel', css: 'sonstiges', hsk: true }
  ];
  function kat(name) {
    for (var i = 0; i < KATALOG.length; i++) if (KATALOG[i].name === name) return KATALOG[i];
    return null;
  }
  var PRIO_TEXT = { hoch: 'hoch – heute', mittel: 'mittel – diese Woche', niedrig: 'niedrig – bei Gelegenheit' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function nowStr() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  // ══ Kontaktdaten aus CONFIG überall einsetzen ══
  document.querySelectorAll('[data-cfg-tel]').forEach(function (a) {
    a.href = 'tel:' + CONFIG.telefonLink;
    if (!/^Anrufen$/.test(a.textContent.trim())) a.textContent = CONFIG.telefon.replace(/^\+49 /, '0');
  });
  document.querySelectorAll('[data-cfg-mail]').forEach(function (a) {
    a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email || '[E-Mail Betreiber]';
  });
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ══ Mobiles Menü ══
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
  }

  // ══ Aktiver Menüpunkt + Einblenden beim Scrollen ══
  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav-list a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) navObs.observe(s); });

    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revObs.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // ══ Facility-Board (Demo) ══
  // Gleiche Datenfelder wie /facility/tasks im echten Board (facility.html).
  var DEMO = [
    { id: 'd1', title: 'WC-Spülung läuft durch', cat: 'Sanitär', prio: 'hoch', location: 'Zimmer 214', status: 'offen', created: 'heute 08:12 · Housekeeping' },
    { id: 'd2', title: 'Steckdose am Schreibtisch locker', cat: 'Steckdose', prio: 'hoch', location: 'Zimmer 305', status: 'progress', created: 'heute 08:40 · Housekeeping' },
    { id: 'd3', title: 'Heizkörper bleibt kalt', cat: 'Klima / Heizung', prio: 'mittel', location: 'Büro EG, Berger Str.', status: 'offen', created: 'heute 09:05 · Webformular' },
    { id: 'd4', title: 'Fernbedienung ohne Funktion', cat: 'TV / Fernbedienung', prio: 'niedrig', location: 'Zimmer 108', status: 'offen', created: 'heute 09:30 · Housekeeping' },
    { id: 'd5', title: 'Leuchtmittel Flur defekt', cat: 'Beleuchtung', prio: 'mittel', location: 'Treppenhaus B, 4. OG', status: 'done', created: 'heute 07:50 · Rundgang' },
  ];
  var boardEl = document.getElementById('board-demo');
  if (boardEl) {
    var tasks = store('hm_demo_board') || DEMO.map(function (t) { return Object.assign({}, t); });
    var filter = 'all';
    var matches = function (t) {
      if (filter === 'all') return true;
      if (filter === 'hoch') return t.prio === 'hoch';
      var k = kat(t.cat);
      return (k ? k.css : 'sonstiges') === filter;
    };
    var renderBoard = function () {
      ['offen', 'progress', 'done'].forEach(function (st) {
        var list = tasks.filter(function (t) { return t.status === st && matches(t); })
          .sort(function (a, b) { return (a.prio === 'hoch' ? 0 : 1) - (b.prio === 'hoch' ? 0 : 1); });
        boardEl.querySelector('[data-count="' + st + '"]').textContent = list.length;
        var col = boardEl.querySelector('[data-col="' + st + '"]');
        if (!list.length) { col.innerHTML = '<div class="board-empty">Keine Aufgaben</div>'; return; }
        col.innerHTML = list.map(function (t) {
          var k = kat(t.cat) || { icon: '📋' };
          var btn = st === 'offen' ? '<button type="button" class="ticket-btn" data-move="' + t.id + '" data-to="progress">In Arbeit</button>'
            : st === 'progress' ? '<button type="button" class="ticket-btn" data-move="' + t.id + '" data-to="done">✓ Erledigt</button>'
            : '<span class="chip chip-done">erledigt</span>';
          return '<article class="ticket prio-' + esc(t.prio) + '">' +
            '<div class="ticket-top"><span class="chip chip-cat">' + k.icon + ' ' + esc(t.cat) + '</span><span class="chip chip-' + esc(t.prio) + '">' + esc(t.prio) + '</span></div>' +
            '<h5 class="ticket-title">' + esc(t.title) + '</h5>' +
            '<div class="ticket-loc">📍 ' + esc(t.location) + '</div>' +
            '<div class="ticket-foot"><span>' + esc(t.created) + '</span>' + btn + '</div></article>';
        }).join('');
      });
    };
    boardEl.addEventListener('click', function (e) {
      var f = e.target.closest('[data-filter]');
      if (f) {
        filter = f.getAttribute('data-filter');
        boardEl.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === f)); });
        renderBoard(); return;
      }
      var m = e.target.closest('[data-move]');
      if (m) {
        var t = tasks.find(function (x) { return x.id === m.getAttribute('data-move'); });
        if (t) { t.status = m.getAttribute('data-to'); store('hm_demo_board', tasks); renderBoard(); }
      }
    });
    renderBoard();
  }

  // ══ Schaden melden (Assistent) ══
  var form = document.getElementById('wizard');
  if (!form) return;
  var step = 1, LAST = 4;
  var steps = form.querySelectorAll('fieldset[data-step]');
  var progress = form.querySelectorAll('.progress li');
  var btnNext = document.getElementById('btn-next');
  var btnBack = document.getElementById('btn-back');
  var grid = document.getElementById('cat-grid');
  var $ = function (id) { return document.getElementById(id); };

  // Kategorien aus dem gemeinsamen Katalog — dieselben Knöpfe wie in der Housekeeping-Checkliste.
  grid.innerHTML = KATALOG.filter(function (k) { return k.hsk; }).map(function (k, i) {
    var id = 'cat-' + i;
    return '<div class="cat-option"><input type="radio" name="cat" id="' + id + '" value="' + esc(k.name) + '">' +
      '<label for="' + id + '"><span class="ico" aria-hidden="true">' + k.icon + '</span><span class="nm">' + esc(k.name) + '</span>' +
      '<span class="pr">meist ' + esc(k.prio) + '</span></label></div>';
  }).join('');

  grid.addEventListener('change', function (e) {
    var k = kat(e.target.value);
    if (!k) return;
    $('p-' + k.prio).checked = true;
    $('prio-hint').textContent = 'Vorschlag für „' + k.name + '“: ' + PRIO_TEXT[k.prio] + '. Sie können das ändern.';
    $('err-cat').classList.remove('show');
    saveDraft();
  });

  // Entwurf merken, falls die Seite versehentlich geschlossen wird.
  var FIELDS = ['f-title', 'f-object', 'f-room', 'f-desc', 'f-name', 'f-phone', 'f-mail'];
  function saveDraft() {
    var d = { cat: (form.querySelector('input[name="cat"]:checked') || {}).value, prio: form.querySelector('input[name="prio"]:checked').value };
    FIELDS.forEach(function (id) { d[id] = $(id).value; });
    store('hm_meldung_entwurf', d);
  }
  (function loadDraft() {
    var d = store('hm_meldung_entwurf');
    if (!d) return;
    FIELDS.forEach(function (id) { if (d[id]) $(id).value = d[id]; });
    if (d.cat) { var r = form.querySelector('input[name="cat"][value="' + CSS.escape(d.cat) + '"]'); if (r) r.checked = true; }
    if (d.prio && $('p-' + d.prio)) $('p-' + d.prio).checked = true;
  })();
  form.addEventListener('input', saveDraft);

  function setError(inputId, errId, bad) {
    if (inputId) $(inputId).setAttribute('aria-invalid', String(bad));
    $(errId).classList.toggle('show', bad);
    return bad;
  }
  function validate(n) {
    var firstBad = null, bad;
    if (n === 1) {
      bad = !form.querySelector('input[name="cat"]:checked');
      $('err-cat').classList.toggle('show', bad);
      if (bad) firstBad = grid.querySelector('input');
    }
    if (n === 2) {
      if (setError('f-title', 'err-title', !$('f-title').value.trim())) firstBad = firstBad || $('f-title');
      if (setError('f-object', 'err-object', !$('f-object').value.trim())) firstBad = firstBad || $('f-object');
    }
    if (n === 3) {
      if (setError('f-name', 'err-name', !$('f-name').value.trim())) firstBad = firstBad || $('f-name');
      var mail = $('f-mail').value.trim(), phone = $('f-phone').value.trim();
      var mailBad = mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
      var noContact = (!mail && !phone) || mailBad;
      $('err-contact').textContent = mailBad ? 'Die E-Mail-Adresse sieht unvollständig aus.' : 'Bitte Telefon oder E-Mail angeben, damit wir zurückmelden können.';
      setError(null, 'err-contact', noContact);
      $('f-mail').setAttribute('aria-invalid', String(noContact));
      $('f-phone').setAttribute('aria-invalid', String(noContact && !mailBad));
      if (noContact) firstBad = firstBad || (mailBad ? $('f-mail') : $('f-phone'));
      if (setError('f-consent', 'err-consent', !$('f-consent').checked)) firstBad = firstBad || $('f-consent');
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  // Ticket im selben Format wie das Facility-Board (facility.html, /facility/tasks/<id>).
  function buildTicket() {
    var cat = form.querySelector('input[name="cat"]:checked').value;
    var room = $('f-room').value.trim();
    var kontakt = [$('f-name').value.trim(), $('f-phone').value.trim(), $('f-mail').value.trim()].filter(Boolean).join(' · ');
    var desc = $('f-desc').value.trim();
    return {
      id: 'w' + Date.now(),
      title: $('f-title').value.trim(),
      cat: cat,
      prio: form.querySelector('input[name="prio"]:checked').value,
      location: $('f-object').value.trim() + (room ? ', ' + room : ''),
      desc: (desc ? desc + '\n' : '') + 'Kontakt: ' + kontakt,
      status: 'offen',
      created: nowStr(),
      quelle: 'Webseite'
    };
  }
  var ticket = null;
  function ticketText(t) {
    var k = kat(t.cat) || { icon: '' };
    return 'Schadensmeldung ' + t.id + '\n\n' +
      'Kategorie: ' + k.icon + ' ' + t.cat + '\n' +
      'Dringlichkeit: ' + PRIO_TEXT[t.prio] + '\n' +
      'Was: ' + t.title + '\n' +
      'Wo: ' + t.location + '\n' +
      t.desc + '\n' +
      'Gemeldet: ' + t.created + '\n\n' +
      '— Für das Facility-Board —\n' + JSON.stringify(t);
  }
  function renderSummary() {
    ticket = buildTicket();
    var k = kat(ticket.cat) || { icon: '' };
    var rows = [
      ['Ticket', '<span class="ticket-id">' + esc(ticket.id) + '</span>'],
      ['Kategorie', k.icon + ' ' + esc(ticket.cat)],
      ['Dringlichkeit', '<span class="chip chip-' + ticket.prio + '">' + esc(PRIO_TEXT[ticket.prio]) + '</span>'],
      ['Was', esc(ticket.title)],
      ['Wo', esc(ticket.location)],
      ['Details', esc(ticket.desc).replace(/\n/g, '<br>')]
    ];
    $('summary').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    $('send-mail').href = 'mailto:' + CONFIG.email +
      '?subject=' + encodeURIComponent('[' + ticket.prio.toUpperCase() + '] ' + ticket.cat + ': ' + ticket.title) +
      '&body=' + encodeURIComponent(ticketText(ticket));
    $('copy-status').textContent = CONFIG.email ? '' : '⚠ Noch keine Empfänger-Adresse hinterlegt (CONFIG.email in assets/site.js).';
  }

  function show(n) {
    step = n;
    steps.forEach(function (fs) { fs.hidden = Number(fs.getAttribute('data-step')) !== n; });
    progress.forEach(function (li, i) {
      li.classList.toggle('is-done', i + 1 < n);
      li.classList.toggle('is-current', i + 1 === n);
    });
    btnBack.hidden = n === 1;
    btnNext.hidden = n === LAST;
    btnNext.textContent = n === LAST - 1 ? 'Prüfen' : 'Weiter';
    $('step-status').textContent = 'Schritt ' + n + ' von ' + LAST;
    if (n === LAST) renderSummary();
    var legend = steps[n - 1].querySelector('legend');
    legend.setAttribute('tabindex', '-1'); legend.focus({ preventScroll: true });
    var top = form.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * .6) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (step < LAST && validate(step)) show(step + 1);
  });
  btnBack.addEventListener('click', function () { if (step > 1) show(step - 1); });

  $('send-mail').addEventListener('click', function () {
    // Nach dem Absenden Entwurf löschen; Ticket bleibt als Beleg sichtbar.
    store('hm_meldung_entwurf', null);
    $('copy-status').textContent = 'Ihr E-Mail-Programm öffnet sich mit der fertigen Meldung. Ticketnummer: ' + ticket.id + '.';
  });
  $('copy-ticket').addEventListener('click', function () {
    var txt = ticketText(ticket).split('\n\n— Für das Facility-Board —')[0];
    var ok = function () { $('copy-status').textContent = '✓ Kopiert. Einfügen und an ' + CONFIG.telefon + ' senden.'; store('hm_meldung_entwurf', null); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(ok, function () { $('copy-status').textContent = 'Kopieren nicht möglich – bitte E-Mail nutzen.'; });
    } else {
      var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (err) { $('copy-status').textContent = 'Kopieren nicht möglich – bitte E-Mail nutzen.'; }
      ta.remove();
    }
  });

  // Direktlink auf eine Kategorie, z. B. QR-Code im Treppenhaus: …/hausmeister/?kategorie=Sanitär#melden
  var qp = new URLSearchParams(location.search).get('kategorie');
  if (qp) {
    var r = form.querySelector('input[name="cat"][value="' + CSS.escape(qp) + '"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
})();
