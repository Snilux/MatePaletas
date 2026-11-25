"""Prueba de humo de la interfaz: construye todas las pantallas y recorre un módulo completo
con una página simulada (sin cliente Flutter). Detecta errores de API de Flet y de flujo."""
import random

import flet as ft
import pytest

from matepaletas.app import App
from matepaletas.audio.player import Narrator
from matepaletas.screens import exercise as ex_screen
from matepaletas.screens import home, info, lesson, onboarding


class FakePage:
    def __init__(self):
        self.views, self.services, self.dialogs = [], [], []
        self.updates = 0
        self.on_view_pop = None
        self.width, self.height = 390, 844

    def update(self):
        self.updates += 1
        for v in self.views:
            walk(v)

    def run_task(self, fn, *a):
        pass

    def show_dialog(self, d):
        walk(d)
        self.dialogs.append(d)

    def pop_dialog(self):
        self.dialogs.pop()


def walk(c, depth=0):
    """Recorre el árbol y ejecuta las validaciones de cada control (before_update)."""
    assert depth < 60
    if hasattr(c, "before_update"):
        try:
            c.before_update()
        except AttributeError:
            pass
    for attr in ("controls", "content", "actions", "title"):
        child = getattr(c, attr, None)
        if isinstance(child, list):
            for x in child:
                walk(x, depth + 1)
        elif isinstance(child, ft.BaseControl):
            walk(child, depth + 1)


@pytest.fixture
def app(services):
    page = FakePage()
    a = App(page, services, narrator=Narrator(None))
    return a


def top(app):
    return app.page.views[-1]


def test_first_run_flow(repo, content):
    from matepaletas.services import Services
    page = FakePage()
    a = App(page, Services(repo, content), narrator=Narrator(None))
    a.start()
    assert top(a).route == "/bienvenida"
    a.push(onboarding.notice_view(a, first_run=True))
    assert top(a).can_pop is False
    a.s.mark_notice_read()
    a.start()
    assert top(a).route == "/grado"
    a.s.set_grade("p3")
    a.start()
    assert top(a).route == "/"


def test_all_screens_build(app):
    app.start()
    for build in (lambda: home.areas_view(app), lambda: home.modules_view(app, "addition"),
                  lambda: home.popsicles_view(app), lambda: info.info_view(app),
                  lambda: info.adult_gate_view(app, random.Random(3)),
                  lambda: onboarding.notice_view(app, first_run=False), lambda: onboarding.grade_view(app, first_run=False),
                  lambda: home.error_view(app)):
        app.push(build())
    home.nothing_yet_dialog(app)
    info.confirm_reset(app)
    assert len(app.page.dialogs) == 2
    for _ in range(9):
        app.back()
    assert top(app).route == "/"


@pytest.mark.parametrize("module_id,grade", [("g1_addition_02", "g1"), ("p3_numbers_01", "p3"),
                                             ("p3_subtraction_01", "p3"), ("g2_division_01", "g2")])
def test_play_whole_module(app, module_id, grade):
    app.s.set_grade(grade)
    app.start()
    app.open_module(module_id)
    assert top(app).route.endswith("/explicacion")
    run = app.s.open_run(module_id)
    lv = lesson.lesson_view(app, run)
    walk(lv)
    scr = ex_screen.ExerciseScreen(app, run, random.Random(1))
    app.replace(scr.view())
    for i in range(10):
        wrong = [o for o in scr.attempt.options if o != scr.attempt.answer]
        if i % 3 == 1:
            scr.tap(wrong[0])
        if i % 3 == 2:
            scr.tap(wrong[0])
            scr.tap(wrong[1])
        scr.tap(scr.attempt.answer)
        assert scr.attempt.result is not None
        scr.next()
        if i == 4:
            assert top(app).route == "/pausa"
            scr = ex_screen.ExerciseScreen(app, run, random.Random(2))
            app.replace(scr.view())
    assert top(app).route == "/resumen"
    assert "kindness" in app.s.repo.earned_popsicles()
    assert app.s.continue_target().module_id == module_id      # menos de 7 al primer intento → repaso
