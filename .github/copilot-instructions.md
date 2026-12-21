# Copilot-Anweisungen

> Kompatibilitaets-Datei fuer GitHub Copilot.
>
> **Die eigentlichen Projekt-Regeln stehen in `CLAUDE.md` im Projekt-Root.**
> Diese Datei hier fasst die wichtigsten Punkte fuer Copilot zusammen.

## Lies zuerst

- `CLAUDE.md` — Projektkontext, Regeln (Sprache: Deutsch)
- `STANDARDS.md` — welche Standards in diesem Projekt gelten
- `DATENREGELN.md` — was darf in den Code und ins Repo, was nicht
- `docs/LAYOUT.md` — Farben, Schriften, Logo
- `.claude/agents/` — Agenten-Trio `datenschutz-waechter`, `branding-agent`,
  `review-agent`, das jede Aenderung prueft

## Harte Regeln

- Keine neuen Abhaengigkeiten ohne Rueckfrage.
- Keine echten Personendaten oder Secrets in Tests, Beispielen oder Commits.
- `.env`, `*.pem`, `*.key`, `*.sqlite` niemals committen.
- Jede Aenderung mit 2-Schritte-voraus-Prinzip pruefen.
- Keine Mitarbeiter- oder Gaestenamen, keine Tuer-PINs (siehe `DATENREGELN.md` Abschnitt 4).
- Nie direkt auf `main` pushen: Branch + Draft-PR.
