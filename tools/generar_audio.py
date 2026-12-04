"""Genera con voz sintética todos los clips del guion (src/assets/audio/<clave>.mp3).

Uso en tu computadora (una vez):
  pip install piper-tts
  python -m piper.download_voices es_MX-claude-high --download-dir voces     # ~63 MB, licencia Apache-2.0
y luego:
  python tools/generar_audio.py                       # todo lo que falte, con Piper
  python tools/generar_audio.py --solo num/ obj/      # solo esas claves
  python tools/generar_audio.py --forzar --solo tpl/  # rehacer aunque ya existan
  python tools/generar_audio.py --motor espeak        # voz robótica provisional (sin descargar nada)

No sobrescribe archivos que ya existan (salvo --forzar), así que puedes reemplazar clips por grabaciones
humanas cuando quieras. Cada clip generado queda anotado en src/assets/audio/ORIGEN.csv.
Requiere ffmpeg. Corre sin internet una vez descargada la voz. Es una herramienta de desarrollo:
la app nunca sintetiza voz en tiempo real (especificación §3.9).
"""
from __future__ import annotations

import argparse
import csv
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from matepaletas.logic.audio_catalog import build  # noqa: E402
from matepaletas.logic.numbers_es import number_to_words  # noqa: E402

OUT = ROOT / "src" / "assets" / "audio"
ORD = {"1.º": "primero", "2.º": "segundo", "3.º": "tercero", "4.º": "cuarto", "5.º": "quinto"}


def to_speech(text: str) -> str:
    """Texto escrito → texto para leer en voz alta: cifras, signos y ordinales en palabras."""
    t = text
    for k, v in ORD.items():
        t = t.replace(k, v)
    t = re.sub(r"\$(\d+)", lambda m: f"{m.group(1)} pesos", t)
    t = re.sub(r"(?<=\d)\s*\+\s*(?=[\d?])", " más ", t)
    t = re.sub(r"(?<=\d)\s*[−-]\s*(?=\d)", " menos ", t)
    t = re.sub(r"(?<=\d)\s*×\s*(?=\d)", " por ", t)
    t = re.sub(r"\s*=\s*", " es igual a ", t)
    t = t.replace(" ? ", " cuánto ").replace("¿?", "")
    t = re.sub(r"\d+", lambda m: number_to_words(int(m.group())) if int(m.group()) <= 1000 else m.group(), t)
    return re.sub(r"\s+", " ", t).strip()


class Piper:
    def __init__(self, voice: str, speed: float):
        from piper import PiperVoice, SynthesisConfig  # pip install piper-tts
        path = Path(voice)
        if not path.suffix:
            path = ROOT / "voces" / f"{voice}.onnx"
        if not path.exists():
            sys.exit(f"No encuentro la voz {path}. Descárgala con:\n  python -m piper.download_voices "
                     f"{path.stem} --download-dir {path.parent}")
        self.voice = PiperVoice.load(path)
        # noise_w_scale por encima del valor del modelo (0.8): más variación natural de ritmo entre
        # sílabas, para que la voz suene corrida en vez de leída palabra por palabra.
        self.cfg = SynthesisConfig(length_scale=speed, noise_scale=0.667, noise_w_scale=0.95)
        self.name = f"piper:{path.stem}"

    def wav(self, text: str, dest: Path) -> None:
        with wave.open(str(dest), "wb") as w:
            self.voice.synthesize_wav(text, w, syn_config=self.cfg)


class Espeak:
    name = "espeak-ng:es-419"

    def __init__(self, speed: float):
        if not shutil.which("espeak-ng"):
            sys.exit("Instala espeak-ng (apt install espeak-ng) o usa --motor piper.")
        self.rate = str(int(160 / speed))

    def wav(self, text: str, dest: Path) -> None:
        subprocess.run(["espeak-ng", "-v", "es-419", "-s", self.rate, "-w", str(dest), text], check=True)


def finish(src: Path, dest: Path) -> None:
    """Recorta silencios, iguala volumen (−16 LUFS), suaviza los bordes y guarda MP3 mono de 64 kbps.

    Los clips se concatenan en la app sin pausa entre ellos (consignas, números, plantillas), así que
    un borde abrupto suena como un clic o un corte entre palabras. Los microfundidos (12-20 ms, inaudibles
    como pausa) evitan ese corte y hacen que la voz suene corrida al unir varios clips.
    """
    dest.parent.mkdir(parents=True, exist_ok=True)
    trim = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,"
            "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,"
            "loudnorm=I=-16:TP=-1.5:LRA=11,"
            "afade=t=in:st=0:d=0.012,areverse,afade=t=in:st=0:d=0.02,areverse")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af", trim, "-ac", "1", "-ar", "44100",
                    "-b:a", "64k", str(dest)], check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--motor", choices=["piper", "espeak"], default="piper")
    ap.add_argument("--voz", default="es_MX-claude-high", help="nombre de la voz en ./voces o ruta a un .onnx")
    ap.add_argument("--velocidad", type=float, default=1.1, help="1.0 normal; mayor = más despacio (para niños 1.1)")
    ap.add_argument("--solo", nargs="*", default=[], help="prefijos de clave, por ejemplo num/ tpl/ modules/")
    ap.add_argument("--forzar", action="store_true", help="rehacer aunque el archivo ya exista")
    ap.add_argument("--salida", default=str(OUT))
    a = ap.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg.")
    out = Path(a.salida)
    engine = Piper(a.voz, a.velocidad) if a.motor == "piper" else Espeak(a.velocidad)
    clips = [c for c in build() if not a.solo or c.key.startswith(tuple(a.solo))]
    log = out / "ORIGEN.csv"
    out.mkdir(parents=True, exist_ok=True)
    new = not log.exists()
    done = skipped = 0
    with open(log, "a", newline="", encoding="utf-8") as f, tempfile.TemporaryDirectory() as tmp:
        w = csv.writer(f)
        if new:
            w.writerow(["clave", "motor", "texto leído"])
        for i, c in enumerate(clips, 1):
            dest = out / f"{c.key}.mp3"
            if dest.exists() and not a.forzar:
                skipped += 1
                continue
            spoken = to_speech(c.text)
            raw = Path(tmp) / "clip.wav"
            engine.wav(spoken, raw)
            finish(raw, dest)
            w.writerow([c.key, engine.name, spoken])
            done += 1
            print(f"[{i}/{len(clips)}] {c.key}: {spoken}")
    print(f"Listo: {done} generados, {skipped} ya existían. Revisa en la app con «Leer en voz alta».")


if __name__ == "__main__":
    main()
