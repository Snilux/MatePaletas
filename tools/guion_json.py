"""Exporta el catálogo de audio a JSON para el documento Word (tools/guion_word.js)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from matepaletas.logic.audio_catalog import build, effects  # noqa: E402

clips = [{"section": c.section, "key": c.key, "file": c.file, "text": c.text, "note": c.note} for c in build()]
json.dump({"clips": clips, "effects": effects()}, sys.stdout, ensure_ascii=False)
