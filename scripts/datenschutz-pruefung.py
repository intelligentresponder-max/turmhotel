#!/usr/bin/env python3
"""Datenschutz-Prüfung für alle Seiten. Ändert nichts.

Aufruf im Hauptordner des Repos:  python3 scripts/datenschutz-pruefung.py
Ende mit Fehlercode 1, wenn etwas geändert werden muss.
"""
import re
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
AUSNAHMEN = ('archiv/', 'scripts/', '.git/', '.claude/', '.github/')
# Bewusst erlaubte Verbindungen: (Anfang der Adresse, Grund)
ERLAUBT = [
    # gilt nur für die Werkzeuge des Hotels, nicht für hausmeister/ (siehe CLAUDE.md)
    ('https://turmhotel-hsk-default-rtdb.europe-west1.firebasedatabase.app', 'Datenbank der Personal-Werkzeuge'),
    ('https://identitytoolkit.googleapis.com', 'Anmeldung an der Datenbank'),
    ('https://securetoken.googleapis.com', 'Anmeldung an der Datenbank'),
    ('https://script.google.com/macros/', 'Google-Skript des Hotels für Fotos und Push (erst aktiv, wenn dienst.js keine Platzhalter-Adresse mehr hat)'),
    ('https://api.github.com', 'Editoren für das Team'),
]
# Bekannt, aber noch nicht gelöst: nur Hinweis
OFFEN = [
    ('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js', 'Texterkennung kommt noch von einem fremden Server'),
    ('https://cdnjs.cloudflare.com/ajax/libs/pdf.js', 'PDF-Programm kommt noch von einem fremden Server'),
    ('https://cdnjs.cloudflare.com/ajax/libs/heic2any', 'Bildumwandlung kommt noch von einem fremden Server'),
    ('https://cdnjs.cloudflare.com/ajax/libs/jspdf', 'PDF-Erstellung kommt noch von einem fremden Server'),
]
LADEN = [
    r'<(?:script|img|iframe|source|video|audio|embed)\b[^>]*?\ssrc\s*=\s*["\']?((?:https?:)?//[^"\'\s>]+)',
    r'\ssrcset\s*=\s*["\']((?:https?:)?//[^"\'\s]+)',
    r'<object\b[^>]*?\sdata\s*=\s*["\']?((?:https?:)?//[^"\'\s>]+)',
    r'<form\b[^>]*?\saction\s*=\s*["\']?((?:https?:)?//[^"\'\s>]+)',
    r'\bfrom\s+["\'](https?://[^"\']+)',
    # Adressen in Variablen, zum Beispiel später nachgeladene Programme
    r'["\'`](https?://[^"\'`\s]+\.(?:m?js|css|woff2?|wasm))["\'`]',
    r'@import\s+(?:url\()?["\']?(https?://[^"\')\s]+)',
    r'url\(\s*["\']?(https?://[^"\')\s]+)',
    r'fetch\(\s*["\'`](https?://[^"\'`]+)',
    r'import\(\s*["\'](https?://[^"\']+)',
]
LINK = re.compile(r'<link\b[^>]*>', re.I)
PFLICHT = {
    'Verantwortlicher': r'Verantwortliche', 'Empfänger': r'Empfänger', 'Übertragung in die USA': r'Privacy Framework|Standardvertragsklauseln',
    'Speicherdauer': r'(?i)speicherdauer|wie lange', 'Beschwerderecht': r'Aufsichtsbehörde',
    'Widerspruchsrecht als eigener Abschnitt': r'<h[23][^>]*>[^<]*Widerspruch',
}
fehler, hinweise, gesehen = [], [], set()


def pruefe_adresse(datei, zeile, url):
    url = 'https:' + url if url.startswith('//') else url
    if (datei, zeile, url) in gesehen:
        return
    gesehen.add((datei, zeile, url))
    if 'fonts.googleapis.com' in url or 'fonts.gstatic.com' in url:
        fehler.append(f'{datei}:{zeile} lädt Google-Schriften. Stattdessen schriften/schriften.css einbinden.')
    elif not datei.startswith('hausmeister/') and any(url.startswith(a) for a, _ in ERLAUBT):
        return
    elif any(url.startswith(a) for a, _ in OFFEN):
        hinweise.append(f'{datei}:{zeile} ' + next(g for a, g in OFFEN if url.startswith(a)))
    else:
        fehler.append(f'{datei}:{zeile} lädt von fremdem Server: {url[:90]}')


for pfad in sorted(WURZEL.rglob('*')):
    datei = pfad.relative_to(WURZEL).as_posix()
    if pfad.suffix not in ('.html', '.css', '.js') or datei.startswith(AUSNAHMEN):
        continue
    text = pfad.read_text(encoding='utf-8', errors='replace')
    for muster in LADEN:
        for m in re.finditer(muster, text, re.I):
            pruefe_adresse(datei, text.count('\n', 0, m.start()) + 1, m[1])
    for m in LINK.finditer(text):
        rel = re.search(r'rel\s*=\s*["\']([^"\']+)', m[0], re.I)
        url = re.search(r'href\s*=\s*["\']?((?:https?:)?//[^"\'\s>]+)', m[0], re.I)
        if url and rel and re.search(r'stylesheet|preconnect|preload|icon|dns-prefetch', rel[1], re.I):
            pruefe_adresse(datei, text.count('\n', 0, m.start()) + 1, url[1])
    if pfad.name == 'datenschutz.html':
        for name, muster in PFLICHT.items():
            if not re.search(muster, text):
                fehler.append(f'{datei}: In der Datenschutzerklärung fehlt: {name}')
        if re.search(r'Musterstra|muster-|ihre-domain|@example', text):
            fehler.append(f'{datei}: Platzhalter statt echter Angaben')
    if pfad.name == 'impressum.html' and re.search(r'§\s*5\s*TMG|ec\.europa\.eu/consumers/odr', text):
        fehler.append(f'{datei}: veraltete Angabe (TMG oder EU-Streitplattform)')

# Paket S: Jede Seite braucht im <head> eine Content-Security-Policy und eine Referrer-Policy.
# Sonst vergisst man sie bei neuen Seiten. Nur Hinweis, kein Fehler.
for pfad in sorted(WURZEL.rglob('*.html')):
    datei = pfad.relative_to(WURZEL).as_posix()
    if datei.startswith(AUSNAHMEN):
        continue
    kopf = pfad.read_text(encoding='utf-8', errors='replace').split('</head>', 1)[0]
    if 'http-equiv="Content-Security-Policy"' not in kopf:
        hinweise.append(f'{datei}: Content-Security-Policy fehlt im <head> (Vorlage: docs/SICHERHEIT.md)')
    if 'name="referrer"' not in kopf:
        hinweise.append(f'{datei}: Referrer-Policy fehlt im <head> (Vorlage: docs/SICHERHEIT.md)')

# Paket 2: Personal-Seeds dürfen nur Rollen-Platzhalter enthalten (DATENREGELN.md Abschnitt 4).
# Ein Objekt { ... } mit den Schlüsseln name und abb (beliebige Reihenfolge, auch JSON mit "name":)
OBJEKT = re.compile(r'\{[^{}]*\}')
NAME = re.compile(r"""['"]?\bname['"]?\s*:\s*['"]([^'"]*)['"]""")
ABB = re.compile(r"""['"]?\babb['"]?\s*:""")
PLATZHALTER = re.compile(r'^(Hausdame|Reinigung|Zimmerservice|Aushilfe|Technik|Rezeption|Kollegin|Kollege'
                         r'|Testperson|Gast)( [0-9A-Z]{1,2})?$')
for pfad in sorted(WURZEL.rglob('*')):
    datei = pfad.relative_to(WURZEL).as_posix()
    if pfad.suffix not in ('.html', '.js', '.py', '.json') or datei.startswith(AUSNAHMEN) or '/.git/' in f'/{datei}':
        continue
    text = pfad.read_text(encoding='utf-8', errors='replace')
    for o in OBJEKT.finditer(text):
        m = NAME.search(o[0])
        if not (m and ABB.search(o[0])):
            continue
        if not PLATZHALTER.match(m[1].strip()):
            hinweise.append(f'{datei}:{text.count(chr(10), 0, o.start()) + 1} Personal-Eintrag ohne Rollen-Platzhalter '
                            '(z. B. „Hausdame 1“). Echte Namen nur aus Firebase.')

for h in hinweise:
    print('HINWEIS ', h)
for f in fehler:
    print('FEHLER  ', f)
print(f'\n{len(fehler)} Fehler, {len(hinweise)} Hinweise.')
sys.exit(1 if fehler else 0)
