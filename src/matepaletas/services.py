"""Casos de uso que combinan contenido, lógica y persistencia (sin interfaz)."""
from __future__ import annotations

from dataclasses import dataclass, field

from .logic.content_loader import Content
from .logic.progression import ContinueTarget, continue_target, needs_review
from .logic.rewards import BY_ID, earned
from .logic.session import TOTAL, ModuleRun, review_order
from .storage.repository import Repository

NOTICE_VERSION = "1"
GRADE_ORDER = ["p3", "g1", "g2", "g3", "g4"]


@dataclass
class Outcome:
    next: str                                   # 'exercise' | 'pause' | 'summary'
    new_popsicles: list[str] = field(default_factory=list)
    first_try: int = 0
    review_pending: bool = False


class Services:
    def __init__(self, repo: Repository, content: Content):
        self.repo = repo
        self.content = content

    # --- Ajustes ----------------------------------------------------------
    def notice_read(self) -> bool:
        return self.repo.get_setting("notice_version") == NOTICE_VERSION

    def mark_notice_read(self) -> None:
        self.repo.set_setting("notice_version", NOTICE_VERSION)

    @property
    def grade(self) -> str | None:
        return self.repo.get_setting("current_grade")

    def set_grade(self, grade_id: str) -> None:
        if not self.content.grade(grade_id).get("available"):
            raise ValueError("Grado no disponible")
        self.repo.set_setting("current_grade", grade_id)

    def flag(self, key: str) -> bool:
        return self.repo.get_setting(key, "0") == "1"

    def set_flag(self, key: str, value: bool) -> None:
        self.repo.set_setting(key, "1" if value else "0")

    # --- Progreso ---------------------------------------------------------
    def playable(self, grade_id: str) -> set[str]:
        return {m for m in self.content.module_ids(grade_id) if self.content.is_playable(m)}

    def continue_target(self) -> ContinueTarget:
        g = self.grade
        return continue_target(g, self.content.recommended_path(g), self.repo.all_progress(),
                               self.playable(g), [x["id"] for x in self.content.grades()])

    def open_run(self, module_id: str, force_new: bool = False) -> ModuleRun:
        """Abre un módulo: retoma el recorrido en curso o empieza uno nuevo (o un repaso)."""
        module = self.content.load_module(module_id)
        if module is None:
            raise ValueError(f"Módulo no disponible: {module_id}")
        natural = [e["id"] for e in module["exercises"]]
        with self.repo.transaction():
            p = self.repo.get_progress(module_id)
            resumable = (p is not None and p.status == "in_progress" and not force_new
                         and p.content_version == module["version"])
            if resumable:
                order = p.run_order or natural
                if sorted(order) != sorted(natural):
                    order = natural
                run = ModuleRun(module, order, p.next_exercise_index, review=p.times_completed > 0)
                self.repo.touch(module_id)
            else:
                review = p is not None and p.times_completed > 0
                order = review_order(natural, self.repo.last_results(module_id)) if review else natural
                self.repo.start_run(module_id, module["version"], order if review else None)
                run = ModuleRun(module, order, 0, review=review)
            self.repo.set_setting("last_module_id", module_id)
        return run

    def record(self, run: ModuleRun, result: str) -> Outcome:
        """Guarda un ejercicio terminado; si es el 10.º, cierra el recorrido y entrega paletas."""
        mid = run.module["id"]
        exercise_id = run.current["id"]
        with self.repo.transaction():
            before = self.repo.get_progress(mid)
            self.repo.save_result(mid, exercise_id, result)
            outcome = Outcome(next="exercise")
            if run.index + 1 >= TOTAL:
                after = self.repo.get_progress(mid)
                review = needs_review(after.run_first_try, before.times_completed)
                closed = self.repo.close_run(mid, review)
                progress = self.repo.all_progress()
                tags = {m: self.content.module_tags(m) for m in progress}
                sizes = {}
                for m in progress:
                    a = self.content.area_of(m)
                    sizes[m.rsplit("_", 1)[0]] = len(a["modules"])
                have = set(self.repo.earned_popsicles())
                new = [p for p in BY_ID if p in earned(progress, tags, sizes) - have]
                for p in new:
                    self.repo.add_popsicle(p)
                outcome = Outcome("summary", new, closed.run_first_try, review)
        nxt = run.advance()
        outcome.next = nxt
        return outcome

    def reset(self) -> None:
        self.repo.reset_progress()
