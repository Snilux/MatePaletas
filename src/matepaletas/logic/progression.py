"""Continuar, repaso y estados de aprendizaje (D-09, RF-PRO-02). Funciones puras."""
from __future__ import annotations

from dataclasses import dataclass

AUTONOMY_THRESHOLD = 7


@dataclass
class ModuleProgress:
    module_id: str
    status: str = "in_progress"          # in_progress | completed
    next_exercise_index: int = 0
    run_first_try: int = 0
    times_completed: int = 0
    best_first_try: int | None = None
    review_pending: bool = False
    content_version: int = 1
    run_order: list[str] | None = None
    updated_at: str = ""


# Estados que ve el niño (se calculan; no se guardan)
DISCOVER, EXPLORING, PRACTICING, AUTONOMY = "Por descubrir", "Explorando", "Practicando", "Con más autonomía"


def module_state(p: ModuleProgress | None) -> str:
    if p is None:
        return DISCOVER
    if p.times_completed > 0:
        # Un repaso no baja el estado: se muestra el mejor resultado.
        return AUTONOMY if (p.best_first_try or 0) >= AUTONOMY_THRESHOLD else PRACTICING
    return EXPLORING


def needs_review(first_try: int, times_completed_before: int) -> bool:
    """Menos de 7 al primer intento la primera vez → repaso; después se avanza igual."""
    return first_try < AUTONOMY_THRESHOLD and times_completed_before == 0


@dataclass
class ContinueTarget:
    kind: str                 # 'module' | 'grade_done' | 'empty'
    module_id: str | None = None
    review: bool = False
    next_grade: str | None = None
    suggest_review: str | None = None


def continue_target(grade_id: str, path: list[str], progress: dict[str, ModuleProgress],
                    playable: set[str], grade_order: list[str]) -> ContinueTarget:
    """Qué abre el botón Continuar dentro del grado elegido.

    1) módulo en curso más reciente; 2) repaso pendiente; 3) primero sin terminar de la ruta;
    4) grado terminado → sugerir siguiente grado o repasar el de menor resultado.
    Solo se consideran módulos con contenido disponible (`playable`).
    """
    mods = [m for m in path if m in playable]
    if not mods:
        return ContinueTarget("empty")
    in_progress = [progress[m] for m in mods if m in progress and progress[m].status == "in_progress"]
    if in_progress:
        latest = max(in_progress, key=lambda p: p.updated_at)
        return ContinueTarget("module", latest.module_id, review=latest.times_completed > 0)
    pending = [m for m in mods if m in progress and progress[m].review_pending]
    if pending:
        return ContinueTarget("module", pending[0], review=True)
    for m in mods:
        if m not in progress or progress[m].times_completed == 0:
            return ContinueTarget("module", m)
    # Todo el grado (disponible) está terminado.
    complete_all = len(mods) == len(path)
    nxt = None
    if complete_all and grade_id in grade_order:
        i = grade_order.index(grade_id)
        nxt = grade_order[i + 1] if i + 1 < len(grade_order) else None
    weakest = min(mods, key=lambda m: (progress[m].best_first_try or 0, mods.index(m)))
    return ContinueTarget("grade_done", next_grade=nxt, suggest_review=weakest)


def recommended_module(path: list[str], progress: dict[str, ModuleProgress], playable: set[str]) -> str | None:
    """El ⭐ en la lista de módulos: el primero de la ruta sin terminar."""
    for m in path:
        if m in playable and (m not in progress or progress[m].times_completed == 0):
            return m
    return None
