/* Kasse & Auftragsbuch — internes Werkzeug für den Hausmeister vor Ort.
   - Bezahlen per GiroCode (EPC-QR, Standard der europäischen Banken): die Banking-App
     des Kunden liest Empfänger, IBAN, Betrag und Verwendungszweck ein.
   - Alles bleibt im localStorage dieses Handys. Kein Server, keine Hotel-Firebase.
   - Zähler: je BONUS_ALLE bezahlte Aufträge = 1 Stunde Quality Time für André. */
(function () {
  'use strict';
  var BONUS_ALLE = 10;
  var ANDRE_WA = '4915256044541'; // Vorbelegung, in den Einstellungen änderbar
  var K_CFG = 'hm_team_cfg', K_ORD = 'hm_team_orders', K_USED = 'hm_team_used';

  // ══ Speicher ══
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('⚠ Speichern nicht möglich (privater Modus?)'); return false; } }
  var cfg = get(K_CFG, { name: '', iban: '', bic: '', klein: true, wa: ANDRE_WA });
  var orders = get(K_ORD, []);
  var used = get(K_USED, 0);

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function eur(n) { return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
  function heute() { return new Date().toLocaleDateString('de-DE'); }
  var toastT;
  function toast(t) {
    var el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 3500);
  }

  // ══ Tabs ══
  var tabs = ['kasse', 'buch', 'setup'];
  function tab(name) {
    tabs.forEach(function (t) {
      $('t-' + t).setAttribute('aria-selected', String(t === name));
      $('p-' + t).hidden = t !== name;
    });
    if (name === 'buch') renderList();
  }
  tabs.forEach(function (t) { $('t-' + t).addEventListener('click', function () { tab(t); }); });

  // ══ IBAN ══
  function ibanClean(s) { return String(s || '').replace(/\s+/g, '').toUpperCase(); }
  function ibanOk(s) {
    s = ibanClean(s);
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
    var r = s.slice(4) + s.slice(0, 4), rest = 0;
    for (var i = 0; i < r.length; i++) {
      var c = r.charCodeAt(i), v = c >= 65 ? String(c - 55) : r[i];
      for (var j = 0; j < v.length; j++) rest = (rest * 10 + Number(v[j])) % 97;
    }
    return rest === 1;
  }
  function ibanPretty(s) { return ibanClean(s).replace(/(.{4})/g, '$1 ').trim(); }

  // ══ GiroCode (EPC069-12, Version 002, UTF-8) ══
  function epc(betrag, zweck) {
    return ['BCD', '002', '1', 'SCT', ibanClean(cfg.bic), cfg.name.slice(0, 70), ibanClean(cfg.iban),
      'EUR' + betrag.toFixed(2), '', '', zweck.slice(0, 140)].join('\n');
  }
  function qrSvg(text) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    var q = qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
    var n = q.getModuleCount(), m = 4, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" shape-rendering="crispEdges" role="img" aria-label="GiroCode zum Bezahlen"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }

  // ══ Einstellungen ══
  function fillSetup() {
    $('s-name').value = cfg.name; $('s-iban').value = ibanPretty(cfg.iban); $('s-bic').value = cfg.bic;
    $('s-klein').checked = cfg.klein !== false; $('s-wa').value = cfg.wa || '';
  }
  function setupOk() { return cfg.name && ibanOk(cfg.iban); }
  $('f-setup').addEventListener('submit', function (e) {
    e.preventDefault();
    var iban = $('s-iban').value, bad = !ibanOk(iban);
    $('s-iban-err').classList.toggle('show', bad); $('s-iban').setAttribute('aria-invalid', String(bad));
    if (!$('s-name').value.trim()) { $('s-name').focus(); return; }
    if (bad) { $('s-iban').focus(); return; }
    cfg = { name: $('s-name').value.trim(), iban: ibanClean(iban), bic: ibanClean($('s-bic').value), klein: $('s-klein').checked, wa: $('s-wa').value.replace(/[^\d]/g, '').replace(/^0/, '49') };
    if (put(K_CFG, cfg)) { $('s-ok').hidden = false; setTimeout(function () { $('s-ok').hidden = true; }, 2500); }
    fillSetup(); updateAll();
  });

  // ══ Kasse ══
  var current = null;
  function parseBetrag(s) {
    s = String(s || '').trim().replace(/\s|€/g, '');
    if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    var n = Number(s);
    return isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  function zweckFor(o) { return ('Auftrag ' + (o.ticket || o.id) + ' ' + o.leistung).trim(); }

  $('f-order').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('o-err'), betrag = parseBetrag($('o-betrag').value), leistung = $('o-leistung').value.trim();
    var msg = !setupOk() ? 'Zuerst unter „Einstellungen“ Kontoinhaber und IBAN speichern.'
      : !leistung ? 'Bitte die Leistung eintragen.'
      : !(betrag >= 0.01 && betrag <= 999999.99) ? 'Bitte einen Betrag eingeben, z. B. 85 oder 85,50.' : '';
    err.textContent = msg; err.classList.toggle('show', !!msg);
    if (msg) { (!setupOk() ? $('t-setup') : !leistung ? $('o-leistung') : $('o-betrag')).focus(); return; }
    current = { id: 'A' + Date.now().toString(36).toUpperCase(), datum: heute(), ts: Date.now(), leistung: leistung,
      kunde: $('o-kunde').value.trim(), ticket: $('o-ticket').value.trim(), betrag: betrag, status: 'offen' };
    orders.push(current); put(K_ORD, orders);
    showPay(current);
  });

  function showPay(o) {
    current = o;
    $('pay-qr').innerHTML = qrSvg(epc(o.betrag, zweckFor(o)));
    $('pay-sum').textContent = eur(o.betrag);
    $('pay-dl').innerHTML = '<dt>Empfänger</dt><dd>' + esc(cfg.name) + '</dd><dt>IBAN</dt><dd>' + esc(ibanPretty(cfg.iban)) + '</dd><dt>Zweck</dt><dd>' + esc(zweckFor(o)) + '</dd>';
    $('f-order').hidden = true; $('pay').hidden = false;
    $('pay').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closePay() {
    $('pay').hidden = true; $('f-order').hidden = false; current = null;
    ['o-leistung', 'o-kunde', 'o-ticket', 'o-betrag'].forEach(function (id) { $(id).value = ''; });
    updateAll();
  }
  function markPaid(o) {
    var vorher = paidCount();
    o.status = 'bezahlt'; o.bezahltAm = heute(); put(K_ORD, orders);
    var n = paidCount();
    if (Math.floor(n / BONUS_ALLE) > Math.floor(vorher / BONUS_ALLE)) toast('🎉 ' + n + ' Aufträge – eine neue Stunde Quality Time für André!');
    else toast('✓ Bezahlt · noch ' + (BONUS_ALLE - n % BONUS_ALLE) + ' bis zur nächsten Stunde');
  }
  $('pay-done').addEventListener('click', function () { if (current) markPaid(current); closePay(); });
  $('pay-later').addEventListener('click', function () { toast('Als offen gespeichert – im Auftragsbuch wieder aufrufbar.'); closePay(); });
  $('pay-cancel').addEventListener('click', function () {
    if (current && current.status === 'offen') { orders = orders.filter(function (x) { return x !== current; }); put(K_ORD, orders); }
    closePay();
  });

  // ══ Zähler ══
  function paidCount() { return orders.filter(function (o) { return o.status === 'bezahlt'; }).length; }
  function renderCounter() {
    var n = paidCount(), hours = Math.floor(n / BONUS_ALLE), rest = n % BONUS_ALLE;
    $('c-done').textContent = n; $('c-hours').textContent = hours; $('c-left').textContent = BONUS_ALLE - rest;
    $('c-used').textContent = used; $('c-open').textContent = Math.max(0, hours - used);
    $('c-bar').style.width = (rest / BONUS_ALLE * 100) + '%';
    var dots = ''; for (var i = 0; i < BONUS_ALLE; i++) dots += '<i' + (i < rest ? ' class="on"' : '') + '></i>';
    $('c-dots').innerHTML = dots;
    var text = 'Hausmeister-Service: ' + n + ' Aufträge bezahlt. Stunden Quality Time verdient: ' + hours + ' (offen: ' + Math.max(0, hours - used) + '). Noch ' + (BONUS_ALLE - rest) + ' Aufträge bis zur nächsten Stunde.';
    $('c-report').href = 'https://wa.me/' + (cfg.wa || ANDRE_WA) + '?text=' + encodeURIComponent(text);
    $('c-redeem').disabled = hours - used <= 0;
  }
  $('c-redeem').addEventListener('click', function () {
    if (paidCount() / BONUS_ALLE - used < 1) return;
    if (!confirm('Eine Stunde als eingelöst markieren?')) return;
    used++; put(K_USED, used); renderCounter(); toast('Stunde eingelöst. Viel Freude!');
  });

  // ══ Auftragsbuch ══
  function beleg(o) {
    return 'Beleg ' + o.id + ' vom ' + (o.bezahltAm || o.datum) + '\n' +
      'Leistung: ' + o.leistung + (o.kunde ? '\nObjekt: ' + o.kunde : '') + '\n' +
      'Betrag: ' + eur(o.betrag) + '\n' +
      (cfg.klein !== false ? 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.\n' : '') +
      'Zahlung per Überweisung an ' + cfg.name + '\n\nHausmeister-Service Frankfurt';
  }
  function renderList() {
    var f = (document.querySelector('input[name="flt"]:checked') || {}).value || 'alle';
    var list = orders.slice().reverse().filter(function (o) { return f === 'alle' || o.status === f; });
    $('list').innerHTML = list.length ? list.map(function (o) {
      return '<div class="order"><div class="t">' + esc(o.leistung) + '</div><div class="a">' + eur(o.betrag) + '</div>' +
        '<div class="m">' + esc(o.datum) + (o.kunde ? ' · ' + esc(o.kunde) : '') + (o.ticket ? ' · ' + esc(o.ticket) : '') + '</div>' +
        '<div class="m" style="grid-column:2;text-align:right"><span class="chip ' + (o.status === 'bezahlt' ? 'chip-done' : 'chip-offen') + '">' + esc(o.status) + '</span></div>' +
        '<div class="acts">' +
        (o.status === 'offen' ? '<button class="mini" data-qr="' + o.id + '">QR zeigen</button><button class="mini" data-paid="' + o.id + '">✓ bezahlt</button>' : '') +
        '<button class="mini" data-beleg="' + o.id + '">Beleg teilen</button></div></div>';
    }).join('') : '<p class="note">Noch keine Aufträge.</p>';
    var now = new Date(), mon = orders.filter(function (o) { var d = new Date(o.ts); return o.status === 'bezahlt' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    $('sum-month').textContent = eur(mon.reduce(function (s, o) { return s + o.betrag; }, 0));
  }
  document.querySelectorAll('input[name="flt"]').forEach(function (r) { r.addEventListener('change', renderList); });
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = b.getAttribute('data-qr') || b.getAttribute('data-paid') || b.getAttribute('data-beleg');
    var o = orders.find(function (x) { return x.id === id; }); if (!o) return;
    if (b.hasAttribute('data-qr')) { tab('kasse'); showPay(o); }
    if (b.hasAttribute('data-paid')) { markPaid(o); renderList(); renderCounter(); }
    if (b.hasAttribute('data-beleg')) {
      var t = beleg(o);
      if (navigator.share) navigator.share({ title: 'Beleg ' + o.id, text: t }).catch(function () {});
      else location.href = 'mailto:?subject=' + encodeURIComponent('Beleg ' + o.id) + '&body=' + encodeURIComponent(t);
    }
  });

  // ══ Export / Sicherung ══
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var stamp = function () { return new Date().toISOString().slice(0, 10); };
  $('exp-csv').addEventListener('click', function () {
    var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    var rows = [['Beleg', 'Datum', 'Bezahlt am', 'Leistung', 'Kunde/Objekt', 'Ticket', 'Betrag EUR', 'Status']].concat(orders.map(function (o) {
      return [o.id, o.datum, o.bezahltAm || '', o.leistung, o.kunde, o.ticket, o.betrag.toFixed(2).replace('.', ','), o.status];
    }));
    download('auftraege-' + stamp() + '.csv', '﻿' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n'), 'text/csv');
  });
  $('exp-json').addEventListener('click', function () {
    download('hausmeister-sicherung-' + stamp() + '.json', JSON.stringify({ version: 1, orders: orders, used: used }, null, 1), 'application/json');
  });
  $('imp-json').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    f.text().then(function (t) {
      var d = JSON.parse(t);
      if (!d || !Array.isArray(d.orders)) throw new Error('Format');
      var ids = {}; orders.forEach(function (o) { ids[o.id] = true; });
      var neu = d.orders.filter(function (o) { return o && o.id && !ids[o.id] && typeof o.betrag === 'number'; });
      orders = orders.concat(neu); used = Math.max(used, Number(d.used) || 0);
      put(K_ORD, orders); put(K_USED, used); updateAll(); renderList();
      toast(neu.length + ' Aufträge aus der Sicherung ergänzt.');
    }).catch(function () { toast('⚠ Diese Datei ist keine gültige Sicherung.'); });
    this.value = '';
  });

  function updateAll() { $('need-setup').hidden = !!setupOk(); renderCounter(); }
  fillSetup(); updateAll();
  if (!setupOk()) tab('setup');
})();
