"""Reglas de las 6 paletas de valores (RF-PAL-01). Funciones puras y deterministas."""
from __future__ import annotations

from dataclasses import dataclass

from .progression import ModuleProgress


@dataclass(frozen=True)
class Popsicle:
    id: str
    name: str
    color: str
    message: str
    how: str           # pista amable de cómo conseguirla


POPSICLES = [
    Popsicle("kindness", "Amabilidad", "#FF8E7A", "Podemos tratar a los demás con cariño.", "Llega cuando termines tu primer módulo."),
    Popsicle("solidarity", "Solidaridad", "#65CDBB", "Podemos ayudar y compartir.", "Llega cuando termines un módulo de repartir."),
    Popsicle("respect", "Respeto", "#FFD166", "Escuchamos y esperamos nuestro turno.", "Llega cuando practiques en tres temas distintos."),
    Popsicle("patience", "Paciencia", "#BBA7F2", "Podemos ir paso a paso.", "Llega cuando repases un módulo que ya terminaste."),
    Popsicle("honesty", "Honestidad", "#59B9F2", "Decimos la verdad.", "Llega cuando termines 10 módulos."),
    Popsicle("responsibility", "Responsabilidad", "#FFB36B", "Cuidamos nuestras cosas.", "Llega cuando termines los 4 módulos de un tema."),
]
BY_ID = {p.id: p for p in POPSICLES}


def area_key(module_id: str) -> str:
    """'g1_addition_02' → 'g1_addition' (área dentro de un grado)."""
    return module_id.rsplit("_", 1)[0]


def earned(progress: dict[str, ModuleProgress], tags: dict[str, list[str]],
           area_sizes: dict[str, int]) -> set[str]:
    """Paletas que corresponden con el progreso actual (incluye las ya obtenidas)."""
    done = [m for m, p in progress.items() if p.times_completed >= 1]
    out: set[str] = set()
    if done:
        out.add("kindness")
    if any("sharing" in tags.get(m, []) for m in done):
        out.add("solidarity")
    if len({m.split("_")[1] for m in done}) >= 3:
        out.add("respect")
    if any(p.times_completed >= 2 for p in progress.values()):
        out.add("patience")
    if len(done) >= 10:
        out.add("honesty")
    per_area: dict[str, int] = {}
    for m in done:
        per_area[area_key(m)] = per_area.get(area_key(m), 0) + 1
    if any(n >= area_sizes.get(a, 4) for a, n in per_area.items()):
        out.add("responsibility")
    return out
