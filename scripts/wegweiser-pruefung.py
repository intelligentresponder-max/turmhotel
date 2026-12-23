"""Prüft, ob im Wegweiser alle Sprachen vollständig sind.

Aufruf im Ordner turmhotel:  python3 scripts/wegweiser-pruefung.py   (Windows: python)
Prüft je Sprache: gleiche Felder, gleich viele Schritte, gleiche Zahlen (Zimmer, Uhrzeiten,
Stufen) wie im Deutschen und keine unübersetzt kopierten deutschen Sätze.
"""
import re
import sys
from pathlib import Path

text = (Path(__file__).resolve().parent.parent / "wegweiser.html").read_text(encoding="utf-8")
reihenfolge = re.findall(r'"([^"]+)"', re.search(r"const order = \[(.*?)\]", text, re.S).group(1))
starts = list(re.finditer(r'^  "?([a-zA-Z-]{2,5})"?:\{name:', text, re.M))
enden = [m.start() for m in starts[1:]] + [text.index("const order")]
ZIFFERN = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


def zerlegen(block):
    """Feldname -> Liste der Texte in diesem Feld."""
    felder, feld = {}, None
    for name, wert in re.findall(r'(\w+):(?=["\[])|"([^"]*)"', re.sub(r'"[^"]*"', lambda m: m.group(0).replace(":", "\0"), block)):
        if name:
            feld = name
            felder[feld] = []
        elif feld:
            felder[feld].append(wert.replace("\0", ":"))
    return felder


def zahlen(satz):
    satz = satz.translate(ZIFFERN).replace("h", ":").replace(".", ":")
    return sorted(set(re.findall(r"\d+(?::\d\d)?", satz)))


sprachen = {m.group(1): zerlegen(text[m.start():e]) for m, e in zip(starts, enden)}
fehler = []
if sorted(sprachen) != sorted(reihenfolge):
    fehler.append("Sprachknöpfe und Texte passen nicht zusammen")
de = sprachen["de"]
for code, felder in sprachen.items():
    if felder.keys() != de.keys():
        fehler.append(f"{code}: Felder fehlen oder sind zu viel: {sorted(felder.keys() ^ de.keys())}")
    for feld in felder.keys() & de.keys():
        if len(felder[feld]) != len(de[feld]):
            fehler.append(f"{code}.{feld}: {len(felder[feld])} statt {len(de[feld])} Texte")
        for nr, (a, b) in enumerate(zip(de[feld], felder[feld]), 1):
            if not b.strip():
                fehler.append(f"{code}.{feld} {nr}: leer")
            if code != "de" and a == b and len(a) > 14:
                fehler.append(f"{code}.{feld} {nr}: noch deutsch: {b}")
            if zahlen(a) != zahlen(b):
                fehler.append(f"{code}.{feld} {nr}: Zahlen {zahlen(b)} statt {zahlen(a)}: {b}")
print("\n".join(fehler))
print(f"{len(sprachen)} Sprachen, {sum(map(len, de.values()))} Texte je Sprache, {len(fehler)} Fehler.")
sys.exit(bool(fehler))
