#!/usr/bin/env python3
"""
Stop-Hook: Abschluss-Erinnerung am Ende einer Agenten-Sitzung.

Prueft weich:
- Liegt ein uncommittetes .env oder ein *.sqlite in der Working Tree?
- Gibt es Zeilen in zuletzt geaenderten Dateien, die auf Secrets riechen?

Bei Treffern: gibt eine Nachricht aus und beendet mit Exit-Code 2,
damit der Agent nicht vorschnell abschliesst. Bei sauberer Lage:
Exit-Code 0.

Lauft ohne Netzwerk, nur lokale Shell-Prueungen. Falls git nicht
verfuegbar ist, bleibt das Skript stumm und gibt 0 zurueck.
"""
from __future__ import annotations

import os
import re
import subprocess
import sys

# Schlaegt nur an, wenn ein WERT zugewiesen wird, nicht beim blossen Wort.
SUSPECT_LINE = re.compile(
    r"(api[_-]?key|secret|passw(or)?d|passwort|token)\w*[\"']?\s*[:=]\s*[\"'][^\"'\s]{8,}[\"']"
    r"|^\s*(export\s+)?[A-Z0-9_]*(KEY|SECRET|TOKEN|PASSWORD|PASSWORT)[A-Z0-9_]*=\S{6,}"
    r"|bearer\s+[a-z0-9._-]{20,}",
    re.IGNORECASE,
)
# Oeffentlicher Firebase-Web-API-Key (beginnt mit AIza) ist kein Secret.
HARMLOS = re.compile(r"[\"']AIza[0-9A-Za-z_-]{30,}[\"']")
# Diese Orte nicht durchsuchen (Hooks selbst, Zwischendateien, Archiv).
UEBERSPRINGEN = (".claude/", "__pycache__", "archiv/", "node_modules/")


def verdaechtig(zeile: str) -> bool:
    return bool(SUSPECT_LINE.search(zeile)) and not HARMLOS.search(zeile)


def run(cmd: list[str]) -> tuple[int, str]:
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        return out.returncode, (out.stdout or "") + (out.stderr or "")
    except Exception:
        return 1, ""


def already_blocked_once() -> bool:
    """True, wenn Claude Code meldet, dass dieser Stop-Hook schon einmal
    blockiert hat. Verhindert eine Endlosschleife."""
    try:
        if not sys.stdin.isatty():
            data = sys.stdin.read()
            if data.strip():
                import json
                return bool(json.loads(data).get("stop_hook_active"))
    except Exception:
        pass
    return False


def main() -> int:
    if already_blocked_once():
        return 0
    code, _ = run(["git", "rev-parse", "--is-inside-work-tree"])
    if code != 0:
        return 0

    # 1. Verdaechtige Dateien im Staging oder Working Tree
    _, status = run(["git", "status", "--porcelain"])
    forbidden = []
    for line in status.splitlines():
        path = line[3:].strip() if len(line) > 3 else ""
        if not path:
            continue
        low = path.lower()
        if (
            low.endswith(".env")
            or low.startswith(".env.")
            or "/secret" in low or low.startswith("secret")
            or "/credentials" in low or low.startswith("credentials")
            or low.endswith(".pem")
            or low.endswith(".key")
            or low.endswith(".p12")
            or low.endswith(".pfx")
            or low.endswith(".sqlite")
            or low.endswith(".sqlite3")
            or low.endswith(".db")
        ):
            forbidden.append(path)

    # 2. Verdaechtige Zeilen im Diff
    # vorgemerkte UND noch nicht vorgemerkte Aenderungen
    _, staged = run(["git", "diff", "--cached", "--unified=0"])
    _, unstaged = run(["git", "diff", "--unified=0"])
    hits = []
    for line in (staged + "\n" + unstaged).splitlines():
        if line.startswith("+") and not line.startswith("+++"):
            if verdaechtig(line[1:]):
                hits.append(line.strip())
    # neue Dateien, die Git noch gar nicht kennt (kleine Textdateien)
    _, neu = run(["git", "ls-files", "--others", "--exclude-standard"])
    for pfad in neu.splitlines():
        if any(x in pfad for x in UEBERSPRINGEN):
            continue
        try:
            if os.path.getsize(pfad) > 200_000:
                continue
            with open(pfad, "rb") as fb:
                if b"\0" in fb.read(4096):
                    continue  # Binaerdatei
            with open(pfad, encoding="utf-8", errors="ignore") as f:
                for zeile in f:
                    if verdaechtig(zeile):
                        hits.append(f"{pfad}: {zeile.strip()}")
        except Exception:
            continue

    if forbidden or hits:
        print("[SCHWARM-CHECK] Abschluss gestoppt.", file=sys.stderr)
        if forbidden:
            print(
                "Diese Dateien gehoeren nicht in den Commit:",
                file=sys.stderr,
            )
            for p in forbidden:
                print(f"  - {p}", file=sys.stderr)
        if hits:
            print(
                "Diese neuen Zeilen enthalten moegliche Geheimnisse:",
                file=sys.stderr,
            )
            for h in hits[:5]:
                print(f"  ! {h[:160]}", file=sys.stderr)
            if len(hits) > 5:
                print(f"  ... und {len(hits) - 5} weitere", file=sys.stderr)
        print(
            "\nBitte bereinigen, dann erneut abschliessen.\n"
            "Die 2-Schritte-voraus-Regel erinnert dich:\n"
            " +1 Direkte Auswirkung: Welche Folgedaten wuerden exponiert?\n"
            " +2 Folge-Architektur: Welcher Rotations- und Clean-Up-Schritt\n"
            "    waere danach noetig?",
            file=sys.stderr,
        )
        return 2

    return 0


if __name__ == "__main__":
    sys.exit(main())
