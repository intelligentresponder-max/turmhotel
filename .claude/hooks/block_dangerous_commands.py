#!/usr/bin/env python3
"""
PreToolUse-Hook fuer Bash.

Bricht gefaehrliche Shell-Aufrufe mit Exit-Code 2 ab, bevor sie laufen:
- rm -rf auf /, / , ~, $HOME
- git push --force (jede Variante)
- git push auf main oder master
- git reset --hard  (nur ohne klare Begruendung in der Umgebung)
- curl / wget mit Pipe in sh oder bash
- chmod 777 irgendwo in einem Repo
- dd of=/dev/...

Alles rein lesend, kein Netzwerk, ASCII only.
"""
from __future__ import annotations

import json
import os
import re
import sys

PATTERNS = [
    (r"\brm\s+-rf?\s+(/|~|\$HOME)(\s|$)", "rm -rf auf Wurzel/Home ist verboten."),
    (r"\bgit\s+push\b.*(\s-f\b|\s--force\b|\s--force-with-lease\b|\s\+\S)", "git push --force / -f ist verboten."),
    (r"\bgit\s+push\b.*(\s|:)(refs/heads/)?(main|master)(\s|$)", "direkter push auf main/master ist verboten (Branch + PR nutzen)."),
    (r"\bgit\s+reset\s+--hard\b", "git reset --hard braucht Bestaetigung ausserhalb des Agenten."),
    (r"(curl|wget)\s+[^\|]+\|\s*(bash|sh)\b", "Pipe in sh/bash aus dem Netz ist verboten."),
    (r"\bchmod\s+(-R\s+)?0?777\b", "chmod 777 ist verboten."),
    (r"\bdd\s+.*of=/dev/", "dd auf /dev/... ist verboten."),
    (r":\(\)\{\s*:\|\:&\s*\};:", "Forkbomb-Muster ist verboten."),
]

COMPILED = [(re.compile(p, re.IGNORECASE), msg) for p, msg in PATTERNS]


def get_command() -> str:
    try:
        if not sys.stdin.isatty():
            data = sys.stdin.read()
            if data.strip():
                payload = json.loads(data)
                tool_input = payload.get("tool_input") or {}
                for key in ("command", "cmd"):
                    val = tool_input.get(key)
                    if isinstance(val, str) and val:
                        return val
    except Exception:
        pass
    return os.environ.get("CLAUDE_TOOL_INPUT_COMMAND", "") or ""


def main() -> int:
    cmd = get_command()
    if not cmd.strip():
        return 0

    for pattern, msg in COMPILED:
        if pattern.search(cmd):
            print(
                f"[GUARDRAIL] Kritischer Befehl blockiert.\n"
                f"Befehl: {cmd}\n"
                f"Grund: {msg}",
                file=sys.stderr,
            )
            return 2

    return 0


if __name__ == "__main__":
    sys.exit(main())
