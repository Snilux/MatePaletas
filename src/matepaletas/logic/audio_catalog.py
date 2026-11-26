"""Catálogo completo de clips de audio de la entrega 1.0 (guion de grabación).

Una sola fuente: números (numbers_es), objetos y plantillas (content_loader / templates.json),
narración de módulos y pantallas (narration.json) y paletas (rewards). Cada fila: sección, clave,
archivo, texto a grabar e indicación de entonación.
"""
from __future__ import annotations

import json
from dataclasses import dataclass

from .content_loader import CONTENT_DIR, OBJECTS, Content
from .numbers_es import all_number_clips, clip_word
from .rewards import POPSICLES

WORDS = {"word/y": "y", "word/mas": "más", "word/menos": "menos", "word/por": "por", "word/entre": "entre",
         "word/igual_a": "igual a", "word/son": "son"}
SILENCE = "word/pausa"  # 0.3 s de silencio: se genera, no se graba
EFFECTS = {"fx/correct": "Sonido corto y alegre al acertar (opcional, apagado por defecto).",
           "fx/popsicle": "Sonido corto al ganar una paleta."}
GROUP_NAMES = {"prompts": "consigna", "stories": "historia", "hints": "pista", "solutions": "solución", "results": "resultado"}


@dataclass(frozen=True)
class Clip:
    section: str
    key: str
    text: str
    note: str = ""

    @property
    def file(self) -> str:
        return f"src/assets/audio/{self.key}.mp3"


def tone(text: str) -> str:
    """Indicación de entonación para que los fragmentos encajen al unirse."""
    t = text.strip()
    if t.startswith("¿") and not t.endswith("?"):
        return "Inicio de pregunta: entonación de pregunta, sin cerrar."
    if t.endswith("?") and not t.startswith("¿"):
        return "Final de pregunta: cierra subiendo."
    if t.endswith(":") or t.endswith(","):
        return "Va seguido de un número: sin bajar el tono al final."
    if t[:1].islower() and not t.endswith((".", "!", "?")):
        return "Fragmento a mitad de frase: tono neutro y parejo."
    if t[:1].isupper() and not t.endswith((".", "!", "?")):
        return "Inicio de frase: sigue un número u objeto; sin bajar al final."
    return ""


def _load_narration() -> dict:
    return json.loads((CONTENT_DIR / "narration.json").read_text(encoding="utf-8"))


def build(content: Content | None = None) -> list[Clip]:
    content = content or Content()
    nar = _load_narration()
    clips: list[Clip] = []
    add = lambda sec, key, text, note="": clips.append(Clip(sec, key, text, note))  # noqa: E731

    num_note = "Tono neutro."
    for k in sorted(all_number_clips(), key=lambda x: (not x.startswith("num/"), _num_order(x))):
        if k.startswith("num/"):
            agree = "_" in k
            add("1. Números", k, clip_word(k), "Va antes de un sustantivo («una naranja», «doscientas fresas»)." if agree else num_note)
    for k, v in WORDS.items():
        add("2. Palabras de unión", k, v, "Palabra suelta, tono neutro.")
    for k, v in nar["ordinals"].items():
        add("3. Ordinales y personajes", k, v, "Tono neutro.")
    for k, v in nar["characters"].items():
        add("3. Ordinales y personajes", k, v, "Nombre con artículo; tono neutro.")
    for oid, (sg, pl) in OBJECTS.items():
        add("4. Objetos", f"obj/{oid}", sg, "Singular, tono neutro.")
        add("4. Objetos", f"obj/{oid}_pl", pl, "Plural, tono neutro.")
    for k, v in nar["nouns"].items():
        add("5. Palabras para contar", k, v, "Va después de un número; tono neutro.")

    # Fragmentos de plantillas, ordenados por el primer uso (consigna, historia, pista, solución, resultado)
    t = content.templates
    first_use: dict[str, str] = {}
    for grp in ("prompts", "stories", "hints", "solutions", "results"):
        for name, tpl in t[grp].items():
            for tok in tpl["audio"]:
                if tok.startswith("tpl/"):
                    for g in ("f", "m"):
                        first_use.setdefault(tok.replace("{g}", g), f"{GROUP_NAMES[grp]} «{name}»")
    sec_of = {"consigna": "6. Consignas", "historia": "7. Historias", "pista": "8. Pistas", "solución": "9. Soluciones",
              "resultado": "10. Resultados y felicitaciones"}
    frag = t["fragments"]
    for k in frag:
        if k.startswith("tpl/praise_"):
            continue
        use = first_use.get(k, "ficha especial (mayor/menor, ¿alcanza?)")
        sec = sec_of.get(use.split(" ")[0], "10. Resultados y felicitaciones")
        gender = " Versión para objetos en femenino." if k.endswith("_f") else " Versión para objetos en masculino." if k.endswith("_m") else ""
        add(sec, k, frag[k], (tone(frag[k]) + gender).strip())
    for p in t["praise"]:
        add("10. Resultados y felicitaciones", p["audio"][0], p["text"], "Felicitación: alegre y cálida, sin exagerar.")

    # Módulos: título, explicación y ejemplo guiado (los módulos ya escritos mandan)
    for g in content.available_grades():
        for area in g["areas"]:
            for m in area["modules"]:
                mid = m["id"]
                sec = f"11. Módulos · {g['title']}"
                mod = content.load_module(mid)
                if mod:
                    exp, steps = mod["explanation"]["text"], [s["text"] for s in mod["guided_example"]["steps"]]
                else:
                    exp, steps = nar["modules"][mid]["explanation"], nar["modules"][mid]["steps"]
                add(sec, f"title/{mid}", m["title"], f"Título del módulo ({area['title']}).")
                add(sec, f"modules/{mid}_explanation", exp, "Explicación: despacio y con calma.")
                for i, s in enumerate(steps, start=1):
                    add(sec, f"modules/{mid}_ex_{i}", s, f"Ejemplo guiado, paso {i}.")
    for k, v in nar["areas"].items():
        add("12. Temas y pantallas", k, v, "Nombre del tema.")
    for k, v in nar["ui"].items():
        add("12. Temas y pantallas", k, v, "Mensaje de pantalla: cálido y claro.")
    for p in POPSICLES:
        add("13. Paletas de valores", f"pop/{p.id}", f"{p.name}. {p.message}", "Al ganar la paleta: alegre.")
        add("13. Paletas de valores", f"pop/{p.id}_how", p.how, "Pista amable de cómo conseguirla.")
    return clips


def _num_order(key: str) -> tuple:
    v = key.split("/", 1)[1]
    base = v.split("_")[0]
    return (0, int(base), v) if base.isdigit() else (0, 100.5, v)


def effects() -> dict[str, str]:
    return dict(EFFECTS)
