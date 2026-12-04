"""Guion de grabación completo de la entrega 1.0.

Uso:
  python tools/audio_script.py > guion_audio.csv      (todas las claves, archivo, texto e indicación)
Las grabaciones van en src/assets/audio/<clave>.mp3 (mono, 64 kbps), con la misma voz y volumen.
El documento para la persona que graba se arma con tools/guion_word.js (Word).
"""
import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from matepaletas.logic.audio_catalog import build, effects  # noqa: E402


def main() -> None:
    w = csv.writer(sys.stdout)
    w.writerow(["sección", "clave", "archivo", "texto a grabar", "indicación"])
    for c in build():
        w.writerow([c.section, c.key, c.file, c.text, c.note])
    for k, v in effects().items():
        w.writerow(["14. Efectos (no se graban con voz)", k, f"src/assets/audio/{k}.mp3", "", v])


if __name__ == "__main__":
    main()
