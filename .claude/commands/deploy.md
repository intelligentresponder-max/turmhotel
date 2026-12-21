---
description: Pruefen, auf Branch committen, Draft-PR oeffnen. Merge erst nach "merge" (SUPER-REGEL)
---

Ablauf nach der SUPER-REGEL: Branch + Draft-PR, Merge nur auf mein Wort.

1. Fuehre zuerst alle Schritte aus `/trio` aus. Wenn ein Agent nicht OK
   meldet: hier stoppen und mir den Fund zeigen.
2. Wenn wir auf `main` sind: neuen Branch anlegen, Name kurz und
   sprechend, z. B. `git switch -c neue-startseite`.
3. Zeig mir die geaenderten Dateien und schlag eine Commit-Nachricht vor
   (Deutsch, mit Freigabenotiz des Trios). Warte auf mein "ok".
4. Nach "ok": `git add` nur fuer die genannten Dateien, `git commit`,
   dann den Branch pushen: `git push -u origin BRANCHNAME`.
5. Draft-PR oeffnen:
   `gh pr create --draft --fill`
   Wenn `gh` fehlt oder nicht angemeldet ist: gib mir stattdessen den Link
   zum PR-Formular auf github.com.
6. Fasse zusammen: was geaendert wurde, was getestet wurde, PR-Link.
7. STOPP. Erst wenn ich "merge" schreibe:
   `gh pr ready` und `gh pr merge --squash --delete-branch`,
   danach `git switch main && git pull`.
   Sag mir, wo ich das Ergebnis sehe (GitHub Pages, ca. 1-2 Minuten).

Nie direkt auf `main` pushen. Nie ohne mein "merge" mergen.
$ARGUMENTS
