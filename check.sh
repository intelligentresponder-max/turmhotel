#!/usr/bin/env bash
# Prueft den Code automatisch (Linter + Formatter).
# Braucht Node.js (npx). Erster Lauf laedt die Tools, dauert etwas.
#
# Geprueft werden nur NEUE und GEAENDERTE Dateien (laut git), damit
# bestehende Dateien nicht komplett umformatiert werden.
#
# Aufruf im Projekt-Root (Git Bash oder Termux):
#   bash check.sh        -> nur pruefen, nichts aendern
#   bash check.sh fix    -> Formatierung NEUER Dateien reparieren

if ! command -v npx >/dev/null 2>&1; then
  echo "npx fehlt. Node.js installieren:"
  echo "  Termux:   pkg install nodejs"
  echo "  Windows:  https://nodejs.org (LTS)"
  exit 1
fi

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  neu=$(git ls-files --others --exclude-standard | grep -E '\.(html|css|js)$')
  geaendert=$( (git diff --name-only; git diff --cached --name-only) | sort -u | grep -E '\.(html|css|js)$')
else
  neu=$(find . -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' \) -not -path './node_modules/*')
  geaendert=""
fi
html=$(printf '%s\n%s\n' "$neu" "$geaendert" | grep -E '\.html$' | sort -u)

fehler=0

echo "=== Formatierung NEUER Dateien (Prettier) ==="
if [ -n "$neu" ]; then
  if [ "$1" = "fix" ]; then
    echo "$neu" | xargs npx --yes prettier@3 --write || fehler=1
  else
    echo "$neu" | xargs npx --yes prettier@3 --check || fehler=1
  fi
else
  echo "Keine neuen Dateien, uebersprungen."
fi

echo
echo "=== HTML pruefen (HTMLHint), neue + geaenderte Dateien ==="
if [ -n "$html" ]; then
  echo "$html" | xargs npx --yes htmlhint@1 || fehler=1
else
  echo "Keine neuen oder geaenderten HTML-Dateien, uebersprungen."
fi

echo
if [ "$fehler" -eq 0 ]; then
  echo "ALLES OK"
else
  echo "PROBLEME GEFUNDEN. Tipp: 'bash check.sh fix' repariert die Formatierung neuer Dateien."
  echo "HTML-Fehler bitte Claude zeigen."
fi
exit $fehler
