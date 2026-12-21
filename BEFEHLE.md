# Befehle-Glossar

> Alle Befehle an einem Ort. Immer mit Ort: wo tippst du das ein?
> Eingebaute Claude-Code-Befehle aendern sich mit Versionen.
> Aktuelle Liste immer mit `/help` im claude-Fenster pruefen.

---

## Tasten im claude-Fenster

| Taste | Was passiert |
|---|---|
| `Shift + Tab` | Modus wechseln. Zweimal = **Plan-Modus** (erst Plan, dann Code) |
| `Esc` | Claude anhalten, ohne die Sitzung zu beenden |
| `Strg + C` (zweimal) | claude beenden |

---

## Eingebaute Befehle (im claude-Fenster)

| Befehl | Wofuer |
|---|---|
| `/help` | Zeigt alle Befehle der installierten Version |
| `/init` | Erstellt eine erste `CLAUDE.md` aus dem Projekt |
| `/memory` | `CLAUDE.md` oeffnen und bearbeiten |
| `/clear` | **Vor jeder neuen Aufgabe.** Leert das Gespraech, CLAUDE.md bleibt geladen |
| `/compact` | Statt `/clear`, wenn die naechste Aufgabe auf der letzten aufbaut |
| `/context` | Zeigt, wie voll der Kontext ist. Ab und zu reinschauen |
| `/permissions` | Erlaubte und verbotene Befehle ansehen |
| `/agents` | Sub-Agenten ansehen (dein Trio) |
| `/hooks` | Hooks ansehen |
| `/model` | Modell wechseln |
| `/resume` | Fruehere Sitzung fortsetzen |

---

## Eigene Befehle (aus diesem Paket, im claude-Fenster)

Liegen in `.claude/commands/`. Neue Befehle = neue `.md`-Datei dort.

| Befehl | Wofuer |
|---|---|
| `/trio` | `check.sh` + Datenschutz + Branding + Review. Nur pruefen, nichts committen |
| `/deploy` | `/trio` → Branch → Commit nach "ok" → Draft-PR. Gemergt wird erst, wenn du "merge" schreibst |

---

## Paket-Befehle (Git Bash am PC, im Projektordner)

| Befehl | Wofuer |
|---|---|
| `bash ~/Desktop/Claude-Code-Masterclass-Lernmaterialien/best-practices-paket/install.sh` | Paket ins Projekt einspielen (ueberschreibt nichts) |
| `bash check.sh` | Neue und geaenderte Dateien pruefen (Formatierung neuer Dateien + HTML + Alt-Texte) |
| `bash check.sh fix` | Formatierung **nur neuer Dateien** reparieren; bestehende Dateien bleiben unangetastet. Claude fragt vorher |
| `claude` | Claude Code im Projekt starten |

---

## Git-Grundbefehle (Git Bash am PC, im Projektordner)

| Befehl | Wofuer |
|---|---|
| `git status` | Was hat sich geaendert? |
| `git pull` | Neuesten Stand von GitHub holen |
| `git add DATEI` | Datei fuer den Commit vormerken |
| `git commit -m "Text"` | Aenderung speichern (lokal) |
| `git push` | Zu GitHub hochladen |
| `git switch main && git pull` | Nach einem Merge: neuesten Stand holen |
| `git log --oneline -5` | Die letzten 5 Commits |

---

## Automatisch (ohne Befehl)

Diese Dinge laufen von selbst, eingestellt in `.claude/settings.json`:

| Wann | Was |
|---|---|
| Vor jedem Schreiben | Sperrt `.env`, Schluessel, Datenbanken |
| Vor jedem Shell-Befehl | Sperrt `rm -rf`, `git push --force`, Push auf main, `git reset --hard` |
| Nach jedem Schreiben | Formatiert nur **neue** HTML/CSS/JS-Dateien (Prettier); bestehende bleiben, wie sie sind |
| Am Ende jeder Antwort | Prueft vorgemerkte Aenderungen auf Geheimnisse und verbotene Dateien |

Freigegeben ohne Rueckfrage: `git status/diff/log/show/branch`, `ls`, `pwd`,
`bash check.sh`, `npx --yes htmlhint@1`. Alles andere fragt Claude vorher.

---

## Voraussetzungen

- **Node.js** (fuer `check.sh`): `node -v` zeigt die Version
- **GitHub CLI `gh`** (fuer Draft-PRs): `gh --version`. Einmalig anmelden in
  Git Bash: `gh auth login`. Ohne `gh` gibt Claude dir den PR-Link.
- **Python 3** (fuer die Hooks): `python3 --version` oder `python --version`.
  Die Hooks finden selbst, welcher Name funktioniert. Nichts anpassen.
