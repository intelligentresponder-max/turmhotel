# Skills

Wiederkehrende Workflows legen wir hier ab, pro Skill ein eigener Ordner mit
`SKILL.md` darin:

```
.claude/skills/
└── glossar-check/        # Fachbegriffe und Uebersetzungen pruefen
    ├── SKILL.md
    ├── glossar.csv
    └── scripts/glossar.py
```

## Struktur einer SKILL.md

```
# Skill: <Name>

## Ziel
Was soll am Ende rauskommen?

## Ausloeser
Welche Formulierung im Prompt startet den Skill?

## Ablauf
1. Welche Dateien werden gelesen?
2. Welche Vorlage wird verwendet?
3. Welche Platzhalter werden gefuellt?
4. Welche Pruefungen laufen?

## Verifikations-Kriterien (Definition of Done)
- Harte Kriterien, an denen der Agent selbst pruefen kann, ob fertig
```

## Warum hier

Claude Code laedt Skills aus `.claude/skills/` automatisch. Andere Tools
koennen sie als Markdown lesen. Nichts davon ist tool-spezifisch — es sind
Textdateien im Projektordner.
