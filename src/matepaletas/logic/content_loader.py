"""Carga y validación del contenido educativo (JSON de solo lectura).

Documento 2.3: la explicación y el ejemplo guiado son por módulo; los ejercicios
solo tienen datos y sus textos y audio se arman con `templates.json`.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path

from .numbers_es import MAX_NUMBER, number_to_clips

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content"

GRADES = ("p3", "g1", "g2", "g3", "g4")
SCENES = {"plaza", "park", "market", "ice_cream_shop", "garden", "picnic", "bakery"}
LAYOUTS = {"ten_frame", "groups", "remove", "share_between"}
STAGES = ["warmup"] * 2 + ["guided"] * 3 + ["practice"] * 3 + ["apply"] * 2
OBJECTS = {  # 30 objetos contables; arte en src/assets/objects (tools/export_art.js)
    "orange": ("naranja", "naranjas"), "strawberry": ("fresa", "fresas"), "apple": ("manzana", "manzanas"),
    "cookie": ("galleta", "galletas"), "popsicle": ("paleta", "paletas"), "concha": ("concha", "conchas"),
    "corn": ("elote", "elotes"), "mango": ("mango", "mangos"), "banana": ("plátano", "plátanos"),
    "watermelon": ("sandía", "sandías"), "lemon": ("limón", "limones"), "avocado": ("aguacate", "aguacates"),
    "carrot": ("zanahoria", "zanahorias"), "tomato": ("jitomate", "jitomates"), "flower": ("flor de cempasúchil", "flores de cempasúchil"),
    "balloon": ("globo", "globos"), "marble": ("canica", "canicas"), "ball": ("pelota", "pelotas"),
    "pencil": ("lápiz", "lápices"), "crayon": ("crayola", "crayolas"), "book": ("libro", "libros"),
    "star": ("estrella", "estrellas"), "chick": ("pollito", "pollitos"), "fish": ("pez", "peces"),
    "butterfly": ("mariposa", "mariposas"), "leaf": ("hoja", "hojas"), "egg": ("huevo", "huevos"),
    "tortilla": ("tortilla", "tortillas"), "tamal": ("tamal", "tamales"), "toy_car": ("carrito", "carritos"),
}
# Género gramatical de cada objeto: decide «¿Cuántas/¿Cuántos», «una/uno», «veintiuna/veintiún».
MASCULINE = {"corn", "mango", "banana", "lemon", "avocado", "tomato", "balloon", "pencil", "book", "chick",
             "fish", "egg", "tamal", "toy_car"}
GENDER_WORDS = {  # valores de texto según el género del objeto
    "f": {"Cuantas": "Cuántas", "cuantas": "cuántas", "las": "las", "Las": "Las", "una": "una", "todas": "todas",
          "contarlas": "contarlas"},
    "m": {"Cuantas": "Cuántos", "cuantas": "cuántos", "las": "los", "Las": "Los", "una": "uno", "todas": "todos",
          "contarlas": "contarlos"},
}
# Sustantivos que se dicen con número delante: (género, clip singular, clip plural, texto singular, texto plural)
NOUNS = {
    "peso": ("m", "pesos"), "grupo": ("m", "grupos"), "salto": ("m", "saltos"), "amigo": ("m", "amigos"),
    "decena": ("f", "decenas"), "centena": ("f", "centenas"), "unidad": ("f", "unidades"), "fila": ("f", "filas"),
    "vez": ("f", "veces"), "canasta": ("f", "canastas"),
}
OPS = {"+": ("+", "word/mas"), "-": ("−", "word/menos"), "−": ("−", "word/menos"),
       "×": ("×", "word/por"), "÷": ("÷", "word/entre")}
# tipo → (pista por defecto, campos numéricos)
TYPES = {
    "count_objects": ("count_all", "quantities"),
    "operation_result": ("count_all", "operation"),
    "share_equally": ("share_one_by_one", "quantities"),
    "take_away": ("remove", "quantities"),
}
MAX_PROMPT_WORDS = {"p3": 10, "g1": 10, "g2": 10, "g3": 15, "g4": 15}
MODULE_ID = re.compile(r"^(p3|g[1-4])_([a-z]+)_(\d{2})$")


class ContentError(ValueError):
    pass


@dataclass
class Rendered:
    """Textos y audio listos para mostrar un ejercicio."""
    prompt: str
    prompt_audio: list[str]
    hint: str
    hint_audio: list[str]
    hint_key: str
    solution: str
    solution_audio: list[str]
    praise: str
    praise_audio: list[str]
    values: dict = field(default_factory=dict)


def _compute(op: str, a: int, b: int) -> int | None:
    if op == "+":
        return a + b
    if op in ("-", "−"):
        return a - b
    if op == "×":
        return a * b
    if op == "÷":
        return a // b if b and a % b == 0 else None
    return None


def exercise_values(ex: dict) -> dict:
    """Valores para las plantillas: a, b, ans, f (lo que falta para 10), r (lo que sobra)."""
    kind = ex.get("type")
    values: dict = {}
    if kind == "operation_result":
        a, op, b = ex["operation"]
        values.update(a=a, b=b, op=op, ans=_compute(op, a, b))
    elif kind == "count_objects":
        q = list(ex["quantities"])
        values.update(a=q[0], b=q[1] if len(q) > 1 else 0, ans=sum(q))
    elif kind == "take_away":
        a, b = ex["quantities"]
        values.update(a=a, b=b, ans=a - b if a >= b else None)
    elif kind == "share_equally":
        total, people = ex["quantities"]
        values.update(a=total, b=people, ans=total // people if people and total % people == 0 else None)
    a, b = values.get("a", 0), values.get("b", 0)
    values["f"] = max(0, 10 - a)
    values["r"] = b - values["f"]
    obj = ex.get("visual", {}).get("object", "orange")
    values["obj"] = OBJECTS.get(obj, ("objeto", "objetos"))[1]
    values["obj_sg"] = OBJECTS.get(obj, ("objeto", "objetos"))[0]
    values["obj_key"] = obj
    values["g"] = "m" if obj in MASCULINE else "f"
    values.update(GENDER_WORDS[values["g"]])
    return values


class Content:
    """Acceso al manifiesto, plantillas y módulos."""

    def __init__(self, root: Path | str = CONTENT_DIR):
        self.root = Path(root)
        self.manifest = json.loads((self.root / "manifest.json").read_text(encoding="utf-8"))
        self.templates = json.loads((self.root / "templates.json").read_text(encoding="utf-8"))
        self._modules: dict[str, dict | None] = {}
        self.errors: dict[str, list[str]] = {}

    # --- Manifiesto -------------------------------------------------------
    @property
    def version(self) -> int:
        return int(self.manifest["content_version"])

    def grades(self) -> list[dict]:
        return self.manifest["grades"]

    def grade(self, grade_id: str) -> dict:
        for g in self.grades():
            if g["id"] == grade_id:
                return g
        raise KeyError(grade_id)

    def available_grades(self) -> list[dict]:
        return [g for g in self.grades() if g.get("available")]

    def areas(self, grade_id: str) -> list[dict]:
        return self.grade(grade_id)["areas"]

    def area_of(self, module_id: str) -> dict:
        grade_id = module_id.split("_")[0]
        for area in self.areas(grade_id):
            if module_id in [m["id"] for m in area["modules"]]:
                return area
        raise KeyError(module_id)

    def module_entry(self, module_id: str) -> dict:
        for m in self.area_of(module_id)["modules"]:
            if m["id"] == module_id:
                return m
        raise KeyError(module_id)

    def module_ids(self, grade_id: str) -> list[str]:
        return [m["id"] for a in self.areas(grade_id) for m in a["modules"]]

    def recommended_path(self, grade_id: str) -> list[str]:
        return list(self.grade(grade_id)["recommended_path"])

    def module_path(self, module_id: str) -> Path:
        m = MODULE_ID.match(module_id)
        if not m:
            raise KeyError(module_id)
        return self.root / m.group(1) / m.group(2) / f"{module_id}.json"

    def module_exists(self, module_id: str) -> bool:
        return self.module_path(module_id).exists()

    # --- Módulos ----------------------------------------------------------
    def load_module(self, module_id: str) -> dict | None:
        """Devuelve el módulo validado o None si falta o es inválido (RF-CON-04)."""
        if module_id in self._modules:
            return self._modules[module_id]
        module = None
        try:
            data = json.loads(self.module_path(module_id).read_text(encoding="utf-8"))
            errs = validate_module(data, self)
            if errs:
                self.errors[module_id] = errs
            else:
                module = data
        except FileNotFoundError:
            self.errors[module_id] = ["no existe el archivo"]
        except (json.JSONDecodeError, KeyError, TypeError, ValueError) as exc:
            self.errors[module_id] = [f"archivo ilegible: {exc}"]
        self._modules[module_id] = module
        return module

    def is_playable(self, module_id: str) -> bool:
        return self.load_module(module_id) is not None

    def module_tags(self, module_id: str) -> list[str]:
        entry = self.module_entry(module_id)
        return list(entry.get("tags", []))

    # --- Plantillas -------------------------------------------------------
    def _expand_audio(self, tokens: list[str], values: dict) -> list[str]:
        """Convierte la lista de la plantilla en claves de clips.

        {a} número · {op} operación · {obj} objeto en plural · {a|obj} número + objeto con concordancia ·
        {a|peso} número + sustantivo de NOUNS · {g} dentro de una clave = f/m según el objeto ·
        {ord} ordinal (ord/1–5) · {friend} personaje (char/…) · {rel} mayor/menor/igual · {enough} sí/no alcanza.
        """
        out: list[str] = []
        for tok in tokens:
            if "{g}" in tok:
                tok = tok.replace("{g}", values.get("g", "f"))
            m = re.fullmatch(r"\{(\w+)\|(\w+)\}", tok)
            if tok == "{op}":
                out += number_to_clips(values["a"]) + [OPS[values["op"]][1]] + number_to_clips(values["b"])
            elif tok == "{obj}":
                out.append(f"obj/{values['obj_key']}_pl")
            elif m:
                n, noun = int(values[m.group(1)]), m.group(2)
                if noun == "obj":
                    out += number_to_clips(n, values.get("g", "f"))
                    out.append(f"obj/{values['obj_key']}" + ("" if n == 1 else "_pl"))
                else:
                    gender, plural = NOUNS[noun]
                    out += number_to_clips(n, gender) + [f"noun/{noun if n == 1 else plural}"]
            elif tok in ("{ord}", "{friend}", "{rel}", "{enough}"):
                out.append(values[tok[1:-1] + "_clip"])
            elif tok.startswith("{") and tok.endswith("}"):
                out += number_to_clips(int(values[tok[1:-1]]))
            else:
                out.append(tok)
        return out

    @staticmethod
    def _fill_text(text: str, values: dict) -> str:
        def counted(m: re.Match) -> str:
            n, noun = int(values[m.group(1)]), m.group(2)
            if noun == "obj":
                return f"{n} {values['obj_sg'] if n == 1 else values['obj']}"
            return f"{n} {noun if n == 1 else NOUNS[noun][1]}"
        return re.sub(r"\{(\w+)\|(\w+)\}", counted, text).format(**values)

    def _fill(self, tpl: dict, values: dict) -> tuple[str, list[str]]:
        return self._fill_text(tpl["text"], values), self._expand_audio(tpl.get("audio", []), values)

    def render(self, ex: dict, index: int = 0) -> Rendered:
        values = exercise_values(ex)
        if ex.get("type") == "operation_result":
            values["op_text"] = f"{values['a']} {OPS[values['op']][0]} {values['b']}"
        t = self.templates
        if ex.get("story"):
            prompt_tpl = t["stories"][ex["story"]]
        else:
            prompt_tpl = t["prompts"][ex["type"]]
        prompt, prompt_audio = self._fill(prompt_tpl, values)
        hint_key = ex.get("hint") or TYPES[ex["type"]][0]
        hint, hint_audio = self._fill(t["hints"][hint_key], values)
        solution, solution_audio = self._fill(t["solutions"][hint_key], values)
        praise_tpl = t["praise"][index % len(t["praise"])]
        result_tpl = t["results"][ex["type"]]
        p_text, p_audio = self._fill(praise_tpl, values)
        r_text, r_audio = self._fill(result_tpl, values)
        return Rendered(prompt, prompt_audio, hint, hint_audio, hint_key, solution, solution_audio,
                        f"{p_text} {r_text}", p_audio + r_audio, values)


# --- Validación -----------------------------------------------------------
def _words(text: str) -> int:
    return len([w for w in re.split(r"\s+", text.strip()) if w and w not in "+−×÷="])


def validate_manifest(manifest: dict) -> list[str]:
    errs: list[str] = []
    seen_grades = set()
    for g in manifest.get("grades", []):
        gid = g.get("id")
        if gid not in GRADES:
            errs.append(f"grado inválido {gid!r}")
            continue
        seen_grades.add(gid)
        if not g.get("available"):
            continue
        all_ids = []
        for area in g.get("areas", []):
            if area.get("scene") not in SCENES:
                errs.append(f"{gid}/{area.get('id')}: escenario inválido {area.get('scene')!r}")
            mods = area.get("modules", [])
            if len(mods) != 4:
                errs.append(f"{gid}/{area.get('id')}: debe tener 4 módulos, tiene {len(mods)}")
            for i, m in enumerate(mods, start=1):
                expected = f"{gid}_{area['id']}_{i:02d}"
                if m.get("id") != expected:
                    errs.append(f"{gid}/{area['id']}: se esperaba {expected}, hay {m.get('id')}")
                if not m.get("title"):
                    errs.append(f"{m.get('id')}: falta título")
                all_ids.append(m.get("id"))
        path = g.get("recommended_path", [])
        if sorted(path) != sorted(all_ids) or len(set(path)) != len(path):
            errs.append(f"{gid}: la ruta recomendada debe incluir cada módulo una sola vez")
        if not any("sharing" in m.get("tags", []) for a in g.get("areas", []) for m in a.get("modules", [])):
            errs.append(f"{gid}: falta un módulo de reparto (sharing)")
    if len(seen_grades) != len(manifest.get("grades", [])):
        errs.append("grados repetidos")
    return errs


def validate_module(data: dict, content: Content) -> list[str]:
    errs: list[str] = []
    mid = data.get("id", "?")
    try:
        entry = content.module_entry(mid)
    except KeyError:
        return [f"{mid}: no está en el manifiesto"]
    grade, area = mid.split("_")[0], content.area_of(mid)["id"]
    if data.get("grade") != grade or data.get("area") != area:
        errs.append(f"{mid}: grado o área no coinciden con el manifiesto")
    if data.get("title") != entry["title"]:
        errs.append(f"{mid}: el título no coincide con el manifiesto")
    if sorted(data.get("tags", [])) != sorted(entry.get("tags", [])):
        errs.append(f"{mid}: las etiquetas no coinciden con el manifiesto")
    if not isinstance(data.get("version"), int):
        errs.append(f"{mid}: falta version entera")
    exp = data.get("explanation", {})
    if not exp.get("text") or not exp.get("audio") or exp.get("visual", {}).get("layout") not in LAYOUTS:
        errs.append(f"{mid}: explicación incompleta (texto, audio y visual)")
    steps = data.get("guided_example", {}).get("steps", [])
    if not steps or any(not s.get("text") or not s.get("audio") for s in steps):
        errs.append(f"{mid}: ejemplo guiado sin pasos completos")
    exercises = data.get("exercises", [])
    if len(exercises) != 10:
        errs.append(f"{mid}: debe tener 10 ejercicios, tiene {len(exercises)}")
    ids = [e.get("id") for e in exercises]
    if len(set(ids)) != len(ids):
        errs.append(f"{mid}: identificadores de ejercicio repetidos")
    t = content.templates
    for i, ex in enumerate(exercises):
        eid = ex.get("id", f"#{i}")
        where = f"{mid}/{eid}"
        if eid != f"{mid}_e{i + 1:02d}":
            errs.append(f"{where}: el id debe ser {mid}_e{i + 1:02d}")
        if i < 10 and ex.get("stage") != STAGES[i]:
            errs.append(f"{where}: etapa {ex.get('stage')!r}, se esperaba {STAGES[i]!r}")
        kind = ex.get("type")
        if kind not in TYPES:
            errs.append(f"{where}: tipo desconocido {kind!r}")
            continue
        if TYPES[kind][1] not in ex:
            errs.append(f"{where}: falta {TYPES[kind][1]}")
            continue
        vis = ex.get("visual", {})
        if vis.get("layout") not in LAYOUTS or vis.get("object") not in OBJECTS:
            errs.append(f"{where}: visual inválido")
        values = exercise_values(ex)
        ans = values.get("ans")
        if ans is None or ex.get("answer") != ans:
            errs.append(f"{where}: la respuesta {ex.get('answer')!r} no corresponde a los datos ({ans!r})")
        nums = [v for v in (values.get("a"), values.get("b"), ans) if isinstance(v, int)]
        if any(n < 0 or n > MAX_NUMBER for n in nums):
            errs.append(f"{where}: números fuera del rango narrable")
        if ex.get("input") == "tiles":
            opts = ex.get("options", [])
            if len(opts) != 3 or len(set(opts)) != 3 or ex.get("answer") not in opts:
                errs.append(f"{where}: se requieren 3 opciones distintas que incluyan la respuesta")
            if any(not isinstance(o, int) or o < 0 or o > MAX_NUMBER for o in opts):
                errs.append(f"{where}: opciones fuera de rango")
        elif ex.get("input") == "keypad":
            if grade in ("p3", "g1", "g2"):
                errs.append(f"{where}: el teclado solo se usa desde 3.º")
        else:
            errs.append(f"{where}: input inválido")
        hint = ex.get("hint") or TYPES[kind][0]
        if hint not in t["hints"] or hint not in t["solutions"]:
            errs.append(f"{where}: pista sin plantilla {hint!r}")
        if hint == "fill_ten" and not (values.get("a", 0) < 10 < ans if ans else False):
            errs.append(f"{where}: la pista fill_ten requiere pasar por el 10")
        if ex.get("story"):
            if ex["story"] not in t["stories"]:
                errs.append(f"{where}: historia sin plantilla {ex['story']!r}")
            if ex.get("stage") != "apply":
                errs.append(f"{where}: las historias van solo en la etapa apply")
        if not errs or not any(e.startswith(where) for e in errs):
            r = content.render(ex, i)
            if _words(r.prompt) > MAX_PROMPT_WORDS[grade]:
                errs.append(f"{where}: consigna demasiado larga ({_words(r.prompt)} palabras)")
    return errs


def required_audio(content: Content) -> set[str]:
    """Todas las claves de audio que usa el contenido disponible (guion de grabación)."""
    keys: set[str] = set()
    for g in content.available_grades():
        for mid in content.module_ids(g["id"]):
            mod = content.load_module(mid)
            if not mod:
                continue
            keys.add(mod["explanation"]["audio"])
            keys.update(s["audio"] for s in mod["guided_example"]["steps"])
            for i, ex in enumerate(mod["exercises"]):
                r = content.render(ex, i)
                keys.update(r.prompt_audio + r.hint_audio + r.solution_audio + r.praise_audio)
    return keys
