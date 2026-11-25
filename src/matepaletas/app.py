"""Aplicación: navegación por pila de vistas y flujo de módulos (documento 2.5)."""
from __future__ import annotations

import logging

import flet as ft

from .audio.player import Narrator
from .logic.content_loader import Content
from .services import Services
from .storage.database import open_db
from .storage.repository import Repository
from .theme import C, apply_theme

log = logging.getLogger(__name__)


class App:
    def __init__(self, page: ft.Page, services: Services | None = None, narrator: Narrator | None = None):
        self.page = page
        if services is None:
            services = Services(Repository(open_db()), Content())
        self.s = services
        self.content = services.content
        self.narrator = narrator if narrator is not None else Narrator(page)
        page.on_view_pop = self._on_view_pop

    # --- Navegación --------------------------------------------------------
    def view(self, route: str, content: ft.Control, bg: str = "bg", can_pop: bool = True) -> ft.View:
        return ft.View(route=route, controls=[ft.SafeArea(content, expand=True)], padding=0, bgcolor=C.get(bg, bg), can_pop=can_pop,
                       spacing=0)

    def push(self, view: ft.View) -> None:
        self.narrator.stop()
        self.page.views.append(view)
        self.page.update()

    def replace(self, view: ft.View) -> None:
        self.narrator.stop()
        if self.page.views:
            self.page.views.pop()
        self.page.views.append(view)
        self.page.update()

    def root(self, view: ft.View) -> None:
        self.narrator.stop()
        self.page.views.clear()
        self.page.views.append(view)
        self.page.update()

    def back(self, *_):
        if len(self.page.views) > 1:
            self.narrator.stop()
            self.page.views.pop()
            # La vista anterior se reconstruye para reflejar el progreso nuevo.
            top = self.page.views[-1]
            rebuild = getattr(top, "data", None)
            if callable(rebuild):
                self.page.views[-1] = rebuild()
            self.page.update()

    def _on_view_pop(self, e) -> None:
        self.back()

    def say(self, keys: list[str]) -> None:
        self.narrator.say(keys)

    def safe(self, fn):
        """Ningún error técnico llega al niño (documento 2.1 § 6)."""
        def wrapper(*a, **kw):
            try:
                return fn(*a, **kw)
            except Exception:  # pragma: no cover - ruta defensiva
                log.exception("Error en la interfaz")
                from .screens.home import error_view
                self.root(error_view(self))
        return wrapper

    # --- Arranque ------------------------------------------------------------
    def start(self) -> None:
        from .screens.home import home_view
        from .screens.onboarding import grade_view, welcome_view
        if not self.s.notice_read():
            self.root(welcome_view(self))
        elif not self.s.grade:
            self.root(grade_view(self, first_run=True))
        else:
            self.root(home_view(self))

    def go_home(self, *_):
        from .screens.home import home_view
        self.root(home_view(self))

    # --- Módulos ---------------------------------------------------------------
    def open_module(self, module_id: str, force_new: bool = False) -> None:
        from .screens.exercise import exercise_view
        from .screens.lesson import lesson_view
        run = self.s.open_run(module_id, force_new=force_new)
        if run.starts_fresh and not run.review:
            self.push(lesson_view(self, run))
        else:
            self.push(exercise_view(self, run))

    def continue_(self, *_):
        from .screens.home import grade_done_dialog, nothing_yet_dialog
        t = self.s.continue_target()
        if t.kind == "module":
            self.open_module(t.module_id)
        elif t.kind == "grade_done":
            grade_done_dialog(self, t)
        else:
            nothing_yet_dialog(self)


def main(page: ft.Page) -> None:
    from .screens.onboarding import splash_view
    apply_theme(page)
    page.views.append(splash_view())
    page.update()
    app = App(page)
    app.start()
