"""Ciclo de un ejercicio: pista automática y sutil al 1.er error, solución guiada al 2.º (D-07)."""
from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum

FIRST_TRY, AFTER_HINT, GUIDED = "first_try", "after_hint", "guided"


class Phase(str, Enum):
    SHOWN = "shown"        # consigna, visual y fichas
    HINT = "hint"          # tras el primer error: pista sutil
    GUIDED = "guided"      # tras el segundo error: solución guiada
    SOLVED = "solved"      # respuesta correcta; se espera «Siguiente»


@dataclass
class Attempt:
    answer: int
    options: list[int]
    phase: Phase = Phase.SHOWN
    errors: int = 0
    disabled: set[int] = field(default_factory=set)
    result: str | None = None

    def is_active(self, value: int) -> bool:
        """¿Se puede tocar esta ficha?"""
        if self.phase is Phase.SOLVED:
            return False
        if self.phase is Phase.GUIDED:
            return value == self.answer
        return value not in self.disabled

    def choose(self, value: int) -> Phase:
        """Registra un toque y devuelve la nueva fase. Los toques inactivos se ignoran."""
        if not self.is_active(value):
            return self.phase
        if value == self.answer:
            if self.phase is Phase.GUIDED:
                self.result = GUIDED
            else:
                self.result = FIRST_TRY if self.errors == 0 else AFTER_HINT
            self.phase = Phase.SOLVED
            return self.phase
        self.errors += 1
        self.disabled.add(value)
        remaining = len([o for o in self.options if o not in self.disabled]) if self.options else 2  # teclado
        if self.errors == 1 and remaining > 1:
            self.phase = Phase.HINT
        else:
            # Segundo error (o ya solo queda la correcta): se muestra la solución.
            self.phase = Phase.GUIDED
            self.disabled.update(o for o in self.options if o != self.answer)
        return self.phase
