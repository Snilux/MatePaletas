"""P-14 Información, P-15 Control para personas adultas y P-16 Confirmar reinicio."""
from __future__ import annotations

import random

import flet as ft

from ..components import ui
from ..logic.numbers_es import number_to_words
from ..theme import C, text


def _row(label: str, trailing: ft.Control, on_click=None) -> ft.Container:
    return ft.Container(ft.Row([text(label, "label", expand=True), trailing], spacing=12,
                               vertical_alignment=ft.CrossAxisAlignment.CENTER),
                        padding=ft.Padding.symmetric(vertical=14), on_click=on_click, ink=on_click is not None)


def info_view(app) -> ft.View:
    from .onboarding import grade_view, notice_view
    chevron = ft.Icon(ft.Icons.CHEVRON_RIGHT_ROUNDED, color=C["text2"], size=28)

    def switch(key: str) -> ft.Switch:
        return ft.Switch(value=app.s.flag(key), active_color=C["brand"],
                         on_change=lambda e: app.s.set_flag(key, bool(e.control.value)))

    grade_title = app.content.grade(app.s.grade)["title"] if app.s.grade else "—"
    rows = [_row("Aviso para las familias", chevron, lambda e: app.push(notice_view(app, first_run=False))),
            _row(f"Grado · {grade_title}", chevron, lambda e: app.push(grade_view(app, first_run=False))),
            _row("Efectos de sonido", switch("sound_effects")),
            _row("Leer en voz alta automáticamente", switch("auto_narration"))]
    divided: list[ft.Control] = []
    for i, r in enumerate(rows):
        divided.append(r)
        if i < len(rows) - 1:
            divided.append(ft.Container(height=2, bgcolor=C["border"]))
    settings = ft.Container(ft.Column(divided, spacing=0, tight=True), bgcolor=C["surface"], border_radius=24,
                            padding=ft.Padding.symmetric(horizontal=18, vertical=4), shadow=ui.soft_shadow())
    reset = ft.Container(ft.Column([text("Reiniciar progreso", "label", "text2"),
                                    text("Para personas adultas. Borra avance y paletas de este dispositivo.", "small", "text2")],
                                   spacing=4, tight=True),
                         bgcolor=C["surface"], border_radius=24, padding=18, border=ft.Border.all(2, C["border"]),
                         on_click=lambda e: app.push(adult_gate_view(app)), ink=True)
    v = app.view("/informacion", ui.body([ui.header(app.back, "Información"), settings, reset], scroll=True))
    v.data = lambda: info_view(app)
    return v


def adult_gate_view(app, rng: random.Random | None = None) -> ft.View:
    rng = rng or random.Random()
    target = {"n": rng.randint(20, 99)}
    typed = {"v": ""}
    word = text(number_to_words(target["n"]), "title", "brand_dark", ft.TextAlign.CENTER)
    display = text("", "title", align=ft.TextAlign.CENTER)
    box = ft.Container(display, height=64, alignment=ft.Alignment.CENTER, bgcolor=C["surface"], border_radius=16,
                       border=ft.Border.all(3, C["brand"]))
    note = text("", "small", "text2", ft.TextAlign.CENTER)

    def refresh():
        display.value = typed["v"]
        app.page.update()

    def key(k):
        def handler(e):
            if k == "⌫":
                typed["v"] = typed["v"][:-1]
            elif len(typed["v"]) < 2:
                typed["v"] += k
            refresh()
        return handler

    def check(e):
        if typed["v"] == str(target["n"]):
            confirm_reset(app)
        else:
            target["n"] = rng.randint(20, 99)
            word.value = number_to_words(target["n"])
            typed["v"] = ""
            note.value = "No coincide. Intenta con este número."
            refresh()

    def k(label):
        return ft.Container(text(label, "title", align=ft.TextAlign.CENTER), width=88, height=64, bgcolor=C["surface"],
                            border_radius=16, border=ft.Border.all(2, C["border"]), on_click=key(label),
                            alignment=ft.Alignment.CENTER, ink=True)

    pad = ft.Column([ft.Row([k(x) for x in row], spacing=8, alignment=ft.MainAxisAlignment.CENTER)
                     for row in (("1", "2", "3"), ("4", "5", "6"), ("7", "8", "9"), ("⌫", "0"))], spacing=8, tight=True)
    items = [ui.header(app.back, "Para personas adultas"),
             text("Para reiniciar el progreso, escribe con números:", "body", "text2"), word, box, note, pad,
             ft.Row([ui.secondary_button("Cancelar", app.back, expand=True), ui.primary_button("Continuar", check, expand=True)],
                    spacing=12)]
    return app.view("/informacion/adulto", ui.body(items, spacing=12, scroll=True))


def confirm_reset(app) -> None:
    def do_reset(e):
        app.page.pop_dialog()
        app.s.reset()
        app.go_home()

    app.page.show_dialog(ft.AlertDialog(
        modal=True,
        title=text("¿Borrar todo el avance?", "title"),
        content=text("Se borrará todo el avance y las paletas de este dispositivo. No se puede deshacer.", "body", "text2"),
        actions=[ft.FilledButton("Cancelar", on_click=lambda e: app.page.pop_dialog()),
                 ft.TextButton("Borrar avance", on_click=do_reset)]))
