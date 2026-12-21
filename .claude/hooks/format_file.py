#!/usr/bin/env python3
"""
PostToolUse-Hook: formatiert eine Datei automatisch mit Prettier,
direkt nachdem Claude sie geschrieben oder geaendert hat.

- Nur .html, .css, .js
- Braucht Node.js (npx). Fehlt es, passiert nichts.
- Nur NEUE Dateien (noch nicht in Git). Bestehende Dateien bleiben, wie sie
  sind: sonst wuerde eine Ein-Zeilen-Aenderung die ganze Datei umformatieren.
- Gibt immer Exit-Code 0 zurueck: ein Formatierfehler stoppt nie die Arbeit.
ASCII only.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys

ENDUNGEN = (".html", ".htm", ".css", ".js")


def main() -> int:
    try:
        payload = json.loads(sys.stdin.read() or "{}")
    except Exception:
        return 0
    tool_input = payload.get("tool_input") or {}
    pfad = tool_input.get("file_path") or tool_input.get("filePath") or ""
    if not pfad.lower().endswith(ENDUNGEN):
        return 0
    try:
        bekannt = subprocess.run(
            ["git", "ls-files", "--error-unmatch", pfad],
            capture_output=True, timeout=10,
        ).returncode == 0
    except Exception:
        bekannt = True
    if bekannt:
        return 0
    npx = shutil.which("npx")
    if not npx:
        return 0
    try:
        subprocess.run(
            [npx, "--yes", "prettier@3", "--write", pfad],
            capture_output=True,
            timeout=60,
        )
    except Exception:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
