"""Macht aus Aufnahmen fertige Sprachdateien für den Wegweiser.

Aufruf im Ordner turmhotel:  python3 scripts/sprachdateien-bauen.py ORDNER_MIT_AUFNAHMEN
Die Aufnahmen heißen wie auf der Aufnahmeseite (audio/wege/aufnahme.html): <sprache>_<teil>.webm
(auch .m4a, .wav, .mp3), z. B. de_hinterhaus.webm. Je Datei: Stille am Anfang und Ende weg,
gleiche Lautstärke, MP3 in audio/wege/<sprache>/<teil>.mp3, Eintrag in audio/wege/manifest.json.
Braucht ffmpeg.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
ZIEL = WURZEL / "audio" / "wege"
TEILE = ("start", "vorderhaus", "hinterhaus", "weiteres")
SPRACHEN = re.findall(r'"([^"]+)"', re.search(r"const order = \[(.*?)\]", (WURZEL / "wegweiser.html").read_text(encoding="utf-8"), re.S).group(1))
STILLE = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.25"
FILTER = f"highpass=f=80,{STILLE},areverse,{STILLE},areverse,loudnorm=I=-16:TP=-1.5:LRA=11"

if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
    sys.exit(__doc__)
manifest_datei = ZIEL / "manifest.json"
manifest = json.loads(manifest_datei.read_text(encoding="utf-8"))
fehler = 0
for quelle in sorted(Path(sys.argv[1]).iterdir()):
    if quelle.suffix.lower() not in (".webm", ".m4a", ".mp4", ".wav", ".mp3", ".ogg"):
        continue
    # Browser hängen bei doppelten Namen „ (1)“ an
    m = re.fullmatch(r"([A-Za-z-]+)_([a-z]+)(?: ?\(\d+\))?", quelle.stem)
    if not m or m.group(1) not in SPRACHEN or m.group(2) not in TEILE:
        print("übersprungen, Name passt nicht:", quelle.name)
        fehler += 1
        continue
    sprache, teil = m.groups()
    ziel = ZIEL / sprache / f"{teil}.mp3"
    ziel.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(quelle), "-af", FILTER, "-ac", "1", "-ar", "44100",
                    "-b:a", "80k", "-map_metadata", "-1", str(ziel)], check=True)
    manifest.setdefault(sprache, {})[teil] = f"{sprache}/{teil}.mp3"
    print("fertig:", ziel.relative_to(WURZEL), f"{ziel.stat().st_size // 1024} KB")
manifest_datei.write_text(json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
offen = [f"{s}_{t}" for s in manifest for t in TEILE if t not in manifest[s]]
print("Noch offen:", ", ".join(offen) or "nichts in den begonnenen Sprachen")
sys.exit(bool(fehler))
