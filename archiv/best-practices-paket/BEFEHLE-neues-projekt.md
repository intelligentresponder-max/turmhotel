# Archiv: Ablauf fuer ein neues Projekt (aus BEFEHLE.md des Best-Practices-Pakets)

> Betrifft nicht das Turmhotel-Repo. Original im Paket-Ordner auf dem Desktop.

## Ablauf: funkelnagelneues Projekt

**Einmalig (nur beim allerersten Mal), Git Bash am PC:**

```
mkdir -p ~/.claude && cp ~/Desktop/Claude-Code-Masterclass-Lernmaterialien/best-practices-paket/global/CLAUDE.md ~/.claude/CLAUDE.md
```

**Jedes neue Projekt:**

1. Git Bash am PC: Ordner anlegen und hineingehen
   `mkdir -p ~/Desktop/PROJEKTNAME && cd ~/Desktop/PROJEKTNAME`
2. Git Bash: Git starten
   `git init`
3. Git Bash: Paket einspielen
   `bash ~/Desktop/Claude-Code-Masterclass-Lernmaterialien/best-practices-paket/install.sh`
4. Git Bash: Claude starten
   `claude`
5. claude-Fenster: `Shift + Tab` (Plan-Modus), dann:
   `Fuell mit mir die CLAUDE.md aus. Frag mich nacheinander: Ziel, Zielgruppe, Ton, Farben. Eine Frage pro Runde.`
6. claude-Fenster: `/clear`
7. claude-Fenster: `Shift + Tab`, erste Aufgabe genau beschreiben
   (z. B. "Startseite mit Titel, drei Abschnitten, Kontakt"). Plan lesen,
   nachfragen, erst dann freigeben.
8. claude-Fenster: `/trio` (pruefen)
9. github.com: neues Repo PROJEKTNAME anlegen (leer, ohne README)
10. Git Bash (einmalig pro Projekt), danach den ersten Stand hochladen:
    `git remote add origin https://github.com/intelligentresponder-max/PROJEKTNAME.git && git branch -M main`
    `git add . && git commit -m "Start" && git push -u origin main`
    (Nur dieses eine Mal direkt auf main, weil es noch nichts gibt.)
11. claude-Fenster: `/deploy` -> Branch, Commit nach deinem "ok", Draft-PR
12. Auf github.com den PR ansehen. Passt alles: im claude-Fenster `merge` schreiben
13. Naechste Aufgabe: zurueck zu Schritt 6 (`/clear`)
