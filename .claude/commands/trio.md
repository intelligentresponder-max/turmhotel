---
description: Agenten-Trio und Code-Pruefung fuer die aktuellen Aenderungen
---

Pruefe alle noch nicht committeten Aenderungen (`git status`, `git diff`).

1. Fuehre `python scripts/datenschutz-pruefung.py` aus (sonst `python3`) (muss ohne Fehler enden).
   Dann `bash check.sh` (nur pruefen). Bewerte nur Funde in Dateien, die
   diese Aenderung beruehrt; Altbestand nennen, nicht reparieren.
   Nie `bash check.sh fix` auf das ganze Repo (riesige Diffs, `e-rechnung/`
   wird nie automatisch formatiert). Formatieren nur gezielt pro Datei und nur
   nach Rueckfrage.
2. Lass nacheinander die drei Sub-Agenten pruefen:
   - datenschutz-waechter (gegen DATENREGELN.md und Rechtstexte)
   - branding-agent (gegen docs/LAYOUT.md, falls vorhanden)
   - review-agent
3. Zeig mir am Ende:
   - pro Agent: OK oder Fund (Datei, Zeile, Vorschlag)
   - die fertige Freigabenotiz fuer den Commit (Format aus CLAUDE.md)

Nichts committen und nichts pushen. Nur pruefen und berichten.
$ARGUMENTS
