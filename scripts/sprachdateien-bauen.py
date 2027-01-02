"""Macht aus Aufnahmen fertige Sprachdateien für den Wegweiser und das Turm Magazin.

Aufruf im Ordner turmhotel:  python3 scripts/sprachdateien-bauen.py ORDNER_MIT_AUFNAHMEN
Die Aufnahmen heißen wie auf der Aufnahmeseite (audio/wege/aufnahme.html): <sprache>_<teil>.webm
(auch .m4a, .wav, .mp3), z. B. de_hinterhaus.webm. Je Datei: Stille am Anfang und Ende weg,
gleiche Lautstärke, MP3 in audio/wege/<sprache>/<teil>.mp3, Eintrag in audio/wege/manifest.json.
Beiträge aus dem Magazin (magazin/*/index.html, data-teil) landen ebenso in magazin/ton/.
Braucht ffmpeg.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
TEILE = ("start", "vorderhaus", "hinterhaus", "weiteres")
MAGAZIN = sorted({t for h in WURZEL.glob("magazin/*/index.html") for t in re.findall(r'data-teil="([a-z]+)"', h.read_text(encoding="utf-8"))})
for name in MAGAZIN:
    hefte = [h.parent.name for h in WURZEL.glob("magazin/*/index.html") if f'data-teil="{name}"' in h.read_text(encoding="utf-8")]
    if len(hefte) > 1:
        sys.exit(f"Der Name {name} kommt in mehreren Heften vor ({', '.join(hefte)}). Bitte je Heft eigene Namen.")
ORTE = {WURZEL / "audio" / "wege": TEILE, WURZEL / "magazin" / "ton": MAGAZIN}
SPRACHEN = re.findall(r'"([^"]+)"', re.search(r"const order = \[(.*?)\]", (WURZEL / "wegweiser.html").read_text(encoding="utf-8"), re.S).group(1))
STILLE = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.25"
# Kurze Stille davor und dahinter, sonst bleibt ffmpeg bei Aufnahmen ohne Pause am Rand hängen
FILTER = f"highpass=f=80,adelay=500:all=1,apad=pad_dur=0.5,{STILLE},areverse,{STILLE},areverse,loudnorm=I=-16:TP=-1.5:LRA=11"

if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
    sys.exit(__doc__)


def reihenfolge(p):
    """Neueste zuletzt: Browser nennen die zweite Aufnahme „name (1)“, sie ersetzt die erste."""
    nr = re.search(r"\((\d+)\)$", p.stem)
    return re.sub(r" ?\(\d+\)$", "", p.stem), int(nr.group(1)) if nr else 0


manifeste = {ort: json.loads((ort / "manifest.json").read_text(encoding="utf-8")) for ort in ORTE}
fehler = 0
for quelle in sorted(Path(sys.argv[1]).iterdir(), key=reihenfolge):
    if quelle.suffix.lower() not in (".webm", ".m4a", ".mp4", ".wav", ".mp3", ".ogg"):
        continue
    # Browser hängen bei doppelten Namen „ (1)“ an
    m = re.fullmatch(r"([A-Za-z-]+)_([a-z]+)(?: ?\(\d+\))?", quelle.stem)
    if not m or m.group(1) not in SPRACHEN or not any(m.group(2) in teile for teile in ORTE.values()):
        print("übersprungen, Name passt nicht:", quelle.name)
        fehler += 1
        continue
    sprache, teil = m.groups()
    ort = next(o for o, teile in ORTE.items() if teil in teile)
    ziel = ort / sprache / f"{teil}.mp3"
    ziel.parent.mkdir(parents=True, exist_ok=True)
    # Erst messen und auf vollen Pegel heben, sonst gilt eine leise Aufnahme als Stille
    mess = subprocess.run(["ffmpeg", "-i", str(quelle), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=180)
    spitze = re.search(r"max_volume: (-?[\d.]+) dB", mess.stderr)
    heben = f"volume={-float(spitze.group(1)) - 1:.1f}dB," if spitze else ""
    neu = ziel.with_name(teil + ".neu.mp3")  # erst fertig bauen, dann die alte Datei ersetzen
    try:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(quelle), "-af", heben + FILTER, "-ac", "1", "-ar", "44100",
                        "-b:a", "80k", "-map_metadata", "-1", str(neu)], check=True, stdin=subprocess.DEVNULL, timeout=180)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
        neu.unlink(missing_ok=True)
        print("FEHLER, Datei nicht lesbar:", quelle.name)
        fehler += 1
        continue
    if neu.stat().st_size < 8000:  # unter einer Sekunde
        neu.unlink()
        print("FEHLER, fast nur Stille:", quelle.name)
        fehler += 1
        continue
    neu.replace(ziel)
    manifeste[ort].setdefault(sprache, {})[teil] = f"{sprache}/{teil}.mp3"
    print("fertig:", ziel.relative_to(WURZEL), f"{ziel.stat().st_size // 1024} KB")
for ort, teile in ORTE.items():
    manifest = manifeste[ort]
    (ort / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    offen = [f"{s}_{t}" for s in manifest for t in teile if t not in manifest[s]]
    print(f"{ort.relative_to(WURZEL)}, noch offen:", ", ".join(offen) or "nichts in den begonnenen Sprachen")
sys.exit(bool(fehler))
