"""P-11 Ejercicio con pista sutil, solución guiada y acierto; P-12 Pausa; P-13 Resumen."""
from __future__ import annotations

import random

import flet as ft

from ..components import ui, visual
from ..logic.answer_checker import Attempt, Phase
from ..logic.rewards import BY_ID
from ..logic.session import ModuleRun, shuffled_options
from ..theme import C, text

POSE = {Phase.SHOWN: "greeting", Phase.HINT: "thinking", Phase.GUIDED: "pointing", Phase.SOLVED: "joy"}


class ExerciseScreen:
    def __init__(self, app, run: ModuleRun, rng: random.Random | None = None):
        self.app, self.run, self.rng = app, run, rng or random.Random()
        self.column = ft.Column(spacing=14, expand=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
                                scroll=ft.ScrollMode.AUTO)
        self.footer = ft.Column(spacing=8, tight=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH)
        self.area = app.content.area_of(run.module["id"])
        self._prev_order: list[int] | None = None
        self._load()

    # --- Estado -------------------------------------------------------------
    def _load(self) -> None:
        ex = self.run.current
        self.ex = ex
        self.r = self.app.content.render(ex, self.run.index)
        self.attempt = Attempt(ex["answer"], list(ex.get("options", [])))
        self.order = shuffled_options(self.attempt.options, self.rng, self._prev_order)
        self._prev_order = self.order
        if self.app.s.flag("auto_narration"):
            self.app.say(self.r.prompt_audio)

    def tap(self, value: int) -> None:
        before = self.attempt.phase
        phase = self.attempt.choose(value)
        if phase is before and phase is not Phase.SOLVED:
            return
        if phase is Phase.SOLVED:
            self.app.narrator.effect("correct", self.app.s.flag("sound_effects"))
        auto = self.app.s.flag("auto_narration")
        if auto and phase is Phase.HINT:
            self.app.say(self.r.hint_audio)
        elif auto and phase is Phase.GUIDED:
            self.app.say(self.r.solution_audio)
        elif auto and phase is Phase.SOLVED:
            self.app.say(self.r.praise_audio)
        self.render()

    def next(self, *_):
        outcome = self.app.s.record(self.run, self.attempt.result)
        if outcome.next == "exercise":
            self._load()
            self.render()
        elif outcome.next == "pause":
            self.app.replace(pause_view(self.app, self.run))
        else:
            self.app.replace(summary_view(self.app, self.run, outcome))

    # --- Vista --------------------------------------------------------------
    def _tile_state(self, value: int) -> str:
        a = self.attempt
        if a.phase is Phase.SOLVED and value == a.answer:
            return ui.TILE_CORRECT
        if a.phase is Phase.GUIDED and value == a.answer:
            return ui.TILE_MARKED
        if not a.is_active(value) and a.phase is not Phase.SOLVED:
            return ui.TILE_DIM
        return ui.TILE_NORMAL

    def render(self) -> None:
        a, r, run = self.attempt, self.r, self.run
        top = [ui.back_button(self.app.back), ft.Container(expand=True)]
        if not run.starts_fresh or run.review:
            from .lesson import lesson_view
            top.append(ft.TextButton("Recordar", on_click=lambda e: self.app.push(lesson_view(self.app, run, reminder=True)),
                                     tooltip="Recordar la explicación"))
        top.append(text(f"Parte {run.part} · {run.position_in_part} de 5", "label", "text2"))
        is_op = self.ex["type"] == "operation_result" and not self.ex.get("story")
        phase_name = {Phase.SHOWN: "shown", Phase.HINT: "hint", Phase.GUIDED: "guided", Phase.SOLVED: "solved"}[a.phase]
        wide = (getattr(self.app.page, "width", 0) or 0) >= 700
        vis = visual.render(self.ex["visual"], r.values, phase_name, r.hint_key, wide=wide)
        help_items: list[ft.Control] = [ui.mascot(POSE[a.phase], 80)]
        msg = {Phase.HINT: (r.hint, r.hint_audio), Phase.GUIDED: (f"{r.solution} Toca el {a.answer}.", r.solution_audio),
               Phase.SOLVED: (r.praise, r.praise_audio)}.get(a.phase)
        if msg:
            help_items.append(ui.bubble(msg[0], lambda e, k=msg[1]: self.app.say(k)))
        tiles = ft.Row([ui.answer_tile(v, self._tile_state(v), (lambda x: lambda e: self.tap(x))(v)) for v in self.order],
                       spacing=16, alignment=ft.MainAxisAlignment.CENTER)
        controls: list[ft.Control] = [
            ft.Row(top, spacing=8, vertical_alignment=ft.CrossAxisAlignment.CENTER),
            ui.exercise_card(r.prompt, is_op, lambda e: self.app.say(r.prompt_audio)),
            ft.Row([ui.progress_bar(run.position_in_part - 1 + (1 if a.phase is Phase.SOLVED else 0))],
                   alignment=ft.MainAxisAlignment.CENTER),
            ft.Container(vis, alignment=ft.Alignment.CENTER, padding=ft.Padding.symmetric(vertical=4)),
            ft.Row(help_items, spacing=8, vertical_alignment=ft.CrossAxisAlignment.CENTER),
        ]
        footer: list[ft.Control] = [tiles]
        if a.phase is Phase.SOLVED:
            footer.append(ui.primary_button("Siguiente", self.app.safe(self.next)))
        self.column.controls = controls
        self.footer.controls = footer
        try:
            self.app.page.update()
        except Exception:  # la vista aún no está en la página (construcción inicial)
            pass

    def view(self) -> ft.View:
        self.render()
        content = ui.body([self.column], footer=[self.footer])
        return self.app.view(f"/modulo/{self.run.module['id']}", content)


def exercise_view(app, run: ModuleRun) -> ft.View:
    return ExerciseScreen(app, run).view()


def pause_view(app, run: ModuleRun) -> ft.View:
    items = [ft.Container(expand=True),
             ft.Row([ui.mascot("joy", 170)], alignment=ft.MainAxisAlignment.CENTER),
             text("¡Buen trabajo!", "display", align=ft.TextAlign.CENTER),
             text("Ya terminaste esta parte. Puedes descansar, estirarte, tomar agua o jugar fuera de la pantalla.",
                  "body", "text2", ft.TextAlign.CENTER),
             text("Tu avance quedó guardado.", "label", "brand_dark", ft.TextAlign.CENTER),
             ft.Container(expand=True)]
    footer = [ui.primary_button("Terminar por ahora", app.go_home),
              ui.secondary_button("Seguir con la parte 2", lambda e: app.replace(exercise_view(app, run)))]
    return app.view("/pausa", ui.body(items, footer=footer))


def summary_view(app, run: ModuleRun, outcome) -> ft.View:
    module = run.module
    items: list[ft.Control] = [
        text("¡Terminaste el módulo!", "title", align=ft.TextAlign.CENTER),
        ft.Container(ft.Column([text("Practicaste", "small", "text2"), text(module["title"], "prompt")], spacing=4, tight=True),
                     bgcolor=C["surface"], border_radius=22, padding=18, shadow=ui.soft_shadow()),
    ]
    for pid in outcome.new_popsicles:
        p = BY_ID[pid]
        items += [text("¡Paleta nueva!", "prompt", "brand_dark", ft.TextAlign.CENTER),
                  ft.Row([ui.popsicle_image(pid, True, 150)], alignment=ft.MainAxisAlignment.CENTER),
                  ft.Row([text(f"{p.name}: {p.message}", "body", "text2", expand=True),
                          ui.listen_button(lambda e, k=pid: app.say([f"pop/{k}"]))], spacing=8)]
    if not outcome.new_popsicles:
        items += [ft.Row([ui.mascot("cheer", 160)], alignment=ft.MainAxisAlignment.CENTER),
                  text("Cada intento nos enseña algo.", "body", "text2", ft.TextAlign.CENTER)]
    if outcome.review_pending:
        items.append(text("La próxima vez repasaremos este módulo juntos.", "label", "brand_dark", ft.TextAlign.CENTER))
    if app.s.flag("sound_effects") and outcome.new_popsicles:
        app.narrator.effect("popsicle", True)
    return app.view("/resumen", ui.body(items, scroll=True, footer=[ui.primary_button("Volver al inicio", app.go_home)]))
