"""Genera los efectos de sonido cortos de la app (src/assets/audio/fx/*.mp3).

No son voz, así que no usan Piper: son tonos sintetizados con matemáticas simples (seno + un
armónico, con un sobre de amplitud), igual que un timbre o campanita. No se descarga ni se
grababa nada; por eso corren sin internet y sin micrófono (especificación §12).

Uso:
  python tools/generar_efectos.py                # genera lo que falte
  python tools/generar_efectos.py --forzar        # rehace aunque ya existan
  docker compose run --rm audio python tools/generar_efectos.py   # igual, con ffmpeg ya instalado

Requiere ffmpeg (para convertir a MP3 mono). No necesita Piper ni la voz descargada.
"""
from __future__ import annotations

import argparse
import math
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "assets" / "audio" / "fx"
RATE = 44100

# Cada efecto es una secuencia de notas (frecuencia en Hz, duración en segundos, volumen 0-1).
# Las notas se traslapan un poco (OVERLAP) para que la campanita suene corrida, no como golpes
# sueltos: es el mismo criterio de fluidez que tools/generar_audio.py aplica a la voz.
OVERLAP = 0.025
CHIMES: dict[str, list[tuple[float, float, float]]] = {
    # Acierto: "ding-ding" breve y alegre (sube de tono).
    "correct": [(880.00, 0.09, 1.0), (1318.51, 0.16, 0.9)],
    # Paleta ganada: fanfarria corta de 4 notas ascendentes (do-mi-sol-do).
    "popsicle": [(523.25, 0.11, 0.75), (659.25, 0.11, 0.85), (784.00, 0.11, 0.95), (1046.50, 0.24, 1.0)],
}


def _note(freq: float, dur: float) -> list[float]:
    n = int(dur * RATE)
    samples = []
    for i in range(n):
        t = i / RATE
        attack = min(1.0, t / 0.008)
        decay = math.exp(-3.5 * t / dur)
        env = attack * decay
        s = 0.85 * math.sin(2 * math.pi * freq * t) + 0.15 * math.sin(2 * math.pi * 2 * freq * t)
        samples.append(s * env)
    return samples


def chime(notes: list[tuple[float, float, float]]) -> list[float]:
    offset = 0.0
    segments = []
    end = 0.0
    for freq, dur, amp in notes:
        segments.append((offset, amp, _note(freq, dur)))
        end = max(end, offset + dur)
        offset += dur - OVERLAP
    buf = [0.0] * (int(end * RATE) + 1)
    for offset, amp, seg in segments:
        start = int(offset * RATE)
        for i, s in enumerate(seg):
            if start + i < len(buf):
                buf[start + i] += s * amp
    peak = max(abs(x) for x in buf) or 1.0
    return [x / peak * 0.7 for x in buf]


def write_wav(samples: list[float], dest: Path) -> None:
    with wave.open(str(dest), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", max(-32768, min(32767, int(s * 32767)))) for s in samples))


def to_mp3(src: Path, dest: Path, duration: float) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    fade_out_start = max(0.0, duration - 0.02)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af",
                    f"afade=t=out:st={fade_out_start:.3f}:d=0.02", "-ac", "1", "-ar", str(RATE),
                    "-b:a", "64k", str(dest)], check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--forzar", action="store_true", help="rehace aunque el archivo ya exista")
    ap.add_argument("--salida", default=str(OUT))
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg (apt install ffmpeg, o usa docker compose run --rm audio).")
    out = Path(a.salida)
    out.mkdir(parents=True, exist_ok=True)
    done = skipped = 0
    with tempfile.TemporaryDirectory() as tmp:
        for key, notes in CHIMES.items():
            dest = out / f"{key}.mp3"
            if dest.exists() and not a.forzar:
                skipped += 1
                continue
            raw = Path(tmp) / f"{key}.wav"
            samples = chime(notes)
            write_wav(samples, raw)
            to_mp3(raw, dest, len(samples) / RATE)
            done += 1
            print(f"fx/{key}: listo ({dest})")
    print(f"Listo: {done} generados, {skipped} ya existían. Pruébalos en Ajustes → Efectos de sonido.")


if __name__ == "__main__":
    main()
