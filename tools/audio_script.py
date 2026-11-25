"""Genera el guion de grabación: cada clip de audio que usa el contenido, con su texto.

Uso: python tools/audio_script.py > guion_audio.csv
Las grabaciones van en src/assets/audio/<clave>.mp3 (mono, 64 kbps), con la misma voz y volumen.
"""
import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from matepaletas.logic.content_loader import Content, required_audio  # noqa: E402
from matepaletas.logic.numbers_es import all_number_clips, clip_word  # noqa: E402
from matepaletas.logic.rewards import POPSICLES  # noqa: E402

WORDS = {"word/y": "y", "word/mas": "más", "word/menos": "menos", "word/por": "por", "word/entre": "entre",
         "word/igual_a": "igual a", "word/son": "son", "word/pausa": "(silencio de 0.3 s)"}


def texts(content: Content) -> dict[str, str]:
    out: dict[str, str] = {}
    t = content.templates
    for group in ("prompts", "hints", "solutions", "stories", "results"):
        for item in t[group].values():
            tokens = [x for x in item.get("audio", []) if x.startswith("tpl/")]
            if len(tokens) == 1:
                out.setdefault(tokens[0], item["text"])
    out.update(t.get("fragments", {}))
    for i, p in enumerate(t["praise"]):
        out[p["audio"][0]] = p["text"]
    for g in content.available_grades():
        for mid in content.module_ids(g["id"]):
            mod = content.load_module(mid)
            if mod:
                out[mod["explanation"]["audio"]] = mod["explanation"]["text"]
                for s in mod["guided_example"]["steps"]:
                    out[s["audio"]] = s["text"]
    return out


def main() -> None:
    content = Content()
    keys = set(required_audio(content)) | set(all_number_clips()) | set(WORDS)
    keys |= {f"pop/{p.id}" for p in POPSICLES} | {f"pop/{p.id}_how" for p in POPSICLES}
    keys |= {"fx/correct", "fx/popsicle"}
    known = texts(content)
    w = csv.writer(sys.stdout)
    w.writerow(["clave", "archivo", "texto a grabar"])
    for k in sorted(keys):
        if k.startswith("num/"):
            txt = clip_word(k)
        elif k in WORDS:
            txt = WORDS[k]
        elif k.startswith("obj/"):
            txt = {"orange": "naranjas", "strawberry": "fresas", "apple": "manzanas", "cookie": "galletas",
                   "popsicle": "paletas"}.get(k[4:].replace("_pl", ""), k)
        elif k.startswith("pop/"):
            p = next(p for p in POPSICLES if k[4:].startswith(p.id))
            txt = p.how if k.endswith("_how") else f"{p.name}. {p.message}"
        elif k.startswith("fx/"):
            txt = "(efecto de sonido suave)"
        else:
            txt = known.get(k, "(falta texto: agregarlo a templates.json → fragments)")
        w.writerow([k, f"src/assets/audio/{k}.mp3", txt])


if __name__ == "__main__":
    main()
