# Standards in diesem Projekt

> Dieses Projekt folgt offenen Standards aus der Agentic-Coding-Welt. Kein
> Cloud-Lock-in. Alles ist eine lokale Datei, die mit Git versioniert wird.

## Die Instruktionsdatei

Die einzige Quelle der Wahrheit ist `CLAUDE.md`. Alle anderen Tools-Dateien
(`AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`,
`.cursor/rules/project.mdc`) sind duenne Verweise auf `CLAUDE.md`.

Wenn du die Regeln aenderst: nur `CLAUDE.md` anfassen. Die Zwillinge
aktualisieren sich dadurch inhaltlich mit, weil sie darauf verweisen.

## Der Agenten-Trio

Fuer jede inhaltliche Aenderung durchlaeuft die Arbeit drei Rollen:

1. **Datenschutz-Waechter** (`datenschutz-waechter`) — prueft gegen `DATENREGELN.md` und die Rechtstexte
2. **Branding-Agent** — prueft gegen `docs/LAYOUT.md` (falls vorhanden)
3. **Review-Agent** — prueft Inhalt, Tests, Links

Die drei Rollen stehen als eigenstaendige Sub-Agenten unter
`.claude/agents/`.

## Skills

Wiederkehrende Workflows gehoeren nach `.claude/skills/<name>/SKILL.md`.
Siehe die README dort.

## Code-Pruefung

`check.sh` prueft nur neue und geaenderte Dateien: Formatierung neuer Dateien (Prettier)
und HTML (HTMLHint, inkl. Alt-Texte). Bestehende Dateien werden nie umformatiert.
Regeln: `.prettierrc.json`, `.prettierignore`, `.htmlhintrc`. Braucht Node.js.

## Secrets

Vollstaendige Liste: `DATENREGELN.md`, Abschnitt 1. Niemals committen, u. a.:

- `.env`, `.env.*`, `secrets.*`, `credentials.*`
- `*.pem`, `*.key`
- `*.sqlite`, `*.db` (Live-Datenbanken)

Durchgesetzt durch `.claude/settings.json` (deny-Liste) und die Hooks in
`.claude/hooks/`. Uebersicht: `BEFEHLE.md`, Abschnitt "Automatisch".

## Was NICHT in die Cloud geht

- Projekt-Konfiguration
- Instruktionsdateien
- Skills
- Agenten-Rollen
- Datenschutz- und Layout-Regeln

Alles davon lebt im Projektordner und wird mit Git versioniert.
