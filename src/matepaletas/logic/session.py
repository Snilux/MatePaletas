"""Recorrido de un módulo: orden de ejercicios, partes de 5 y mezcla de fichas."""
from __future__ import annotations

import random
from dataclasses import dataclass

from .answer_checker import AFTER_HINT, GUIDED

PART_SIZE = 5
TOTAL = 10


def review_order(exercise_ids: list[str], last_results: dict[str, str]) -> list[str]:
    """Repaso: primero los que necesitaron solución guiada, luego los de pista, luego el resto.

    El orden se calcula una vez al empezar el repaso y se guarda (`run_order`) para
    que al retomar el mismo índice apunte al mismo ejercicio.
    """
    rank = {GUIDED: 0, AFTER_HINT: 1}
    return sorted(exercise_ids, key=lambda e: (rank.get(last_results.get(e, ""), 2), exercise_ids.index(e)))


def shuffled_options(options: list[int], rng: random.Random | None = None, avoid: list[int] | None = None) -> list[int]:
    """Mezcla las fichas al mostrar el ejercicio; evita repetir el orden anterior si se puede."""
    rng = rng or random.Random()
    opts = list(options)
    for _ in range(6):
        rng.shuffle(opts)
        if avoid is None or opts != avoid or len(set(options)) < 2:
            break
    return opts


@dataclass
class ModuleRun:
    module: dict
    order: list[str]          # identificadores en el orden del recorrido
    index: int = 0            # siguiente ejercicio (0–10)
    review: bool = False

    @property
    def exercises_by_id(self) -> dict[str, dict]:
        return {e["id"]: e for e in self.module["exercises"]}

    @property
    def done(self) -> bool:
        return self.index >= TOTAL

    @property
    def current(self) -> dict:
        return self.exercises_by_id[self.order[self.index]]

    @property
    def part(self) -> int:
        """Parte 1 (ejercicios 1–5) o 2 (6–10)."""
        return 1 if self.index < PART_SIZE else 2

    @property
    def position_in_part(self) -> int:
        """1–5 dentro de la parte."""
        return self.index % PART_SIZE + 1

    @property
    def starts_fresh(self) -> bool:
        """La explicación y el ejemplo solo se muestran al empezar en el ejercicio 1."""
        return self.index == 0

    def advance(self) -> str:
        """Avanza tras guardar y dice qué sigue: 'exercise', 'pause' o 'summary'."""
        self.index += 1
        if self.index >= TOTAL:
            return "summary"
        if self.index == PART_SIZE:
            return "pause"
        return "exercise"
