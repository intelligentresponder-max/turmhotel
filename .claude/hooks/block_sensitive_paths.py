#!/usr/bin/env python3
"""
PreToolUse-Hook fuer Edit/Write/MultiEdit.

Bricht den Werkzeugaufruf mit Exit-Code 2 ab, wenn der Zielpfad
Geheimnisse oder Nutzdaten beruehrt, die nie ueber den Agenten
bearbeitet werden duerfen.

Portable Umsetzung: liest JSON von stdin (so wie Claude Code Hook-Daten
uebergibt), prueft 'tool_input.file_path' und faellt zurueck auf die
Umgebungsvariable CLAUDE_TOOL_INPUT_PATH, wenn kein Stdin-JSON kommt.

Dieses Skript trifft keine Netzwerkaufrufe und schreibt nichts.
"""
from __future__ import annotations

import json
import os
import re
import sys

# Muster, die nie bearbeitet werden sollen. ASCII only.
BLOCKED_PATTERNS = [
    r"(^|/)\.env($|\.)",        # .env, .env.local, .env.production
    r"(^|/)secrets?(/|\.)",     # secrets/, secrets.json, secret.yaml
    r"(^|/)credentials(/|\.)",  # credentials.json, credentials/
    r"\.pem$",
    r"\.key$",
    r"\.p12$",
    r"\.pfx$",
    r"(^|/)config/local\.",     # config/local.*
    r"(^|/)id_rsa($|\.)",       # SSH-Private-Keys
    r"(^|/)id_ed25519($|\.)",
    r"\.sqlite3?$",             # Live-Datenbanken
    r"\.db$",
]

COMPILED = [re.compile(p, re.IGNORECASE) for p in BLOCKED_PATTERNS]


def get_target_path() -> str:
    """Liefert den Zielpfad aus Stdin-JSON oder ENV, sonst leer."""
    try:
        if not sys.stdin.isatty():
            data = sys.stdin.read()
            if data.strip():
                payload = json.loads(data)
                tool_input = payload.get("tool_input") or {}
                for key in ("file_path", "path", "filePath"):
                    val = tool_input.get(key)
                    if isinstance(val, str) and val:
                        return val
    except Exception:
        pass
    return os.environ.get("CLAUDE_TOOL_INPUT_PATH", "") or ""


def main() -> int:
    target = get_target_path().replace("\\", "/")
    if not target:
        # Kein Pfad erkennbar: Zugriff zulassen, da Nichts zu pruefen ist.
        return 0

    for pattern in COMPILED:
        if pattern.search(target):
            print(
                f"[GUARDRAIL] Schreibzugriff abgelehnt: {target}\n"
                f"Grund: Pfad passt auf Regel {pattern.pattern!r}.\n"
                f"Nutze .env.example / Platzhalter / separaten Speicher.",
                file=sys.stderr,
            )
            return 2

    return 0


if __name__ == "__main__":
    sys.exit(main())
