"""P-05 Inicio, P-06 Áreas, P-07 Módulos, P-08 Mis paletas y diálogos de Continuar."""
from __future__ import annotations

import flet as ft

from ..components import ui
from ..logic.progression import module_state, recommended_module
from ..logic.rewards import POPSICLES
from ..theme import C, text


def _grade_label(app) -> str:
    title = app.content.grade(app.s.grade)["title"]
    return title.replace(" de primaria", " primaria")


def _continue_detail(app) -> str:
    t = app.s.continue_target()
    if t.kind == "module":
        area = app.content.area_of(t.module_id)
        title = app.content.module_entry(t.module_id)["title"]
        return f"{area['title']} · {'Repaso: ' if t.review else ''}{title}"
    if t.kind == "grade_done":
        return "¡Terminaste este grado!"
    return "Pronto habrá más módulos"


def home_view(app) -> ft.View:
    from .info import info_view
    from .onboarding import grade_view
    top = ft.Row([ui.grade_chip(_grade_label(app), lambda e: app.push(grade_view(app, first_run=False))),
                  ft.Container(expand=True), ui.info_button(lambda e: app.push(info_view(app)))],
                 vertical_alignment=ft.CrossAxisAlignment.CENTER)
    hello = ft.Column([ft.Container(height=150), ui.mascot("greeting", 170), ft.Container(height=36),
                       text("¡Hola!", "display", align=ft.TextAlign.CENTER),
                       text("¿Aprendemos un poquito?", "body", "text2", ft.TextAlign.CENTER)],
                      horizontal_alignment=ft.CrossAxisAlignment.CENTER, spacing=4, tight=True)
    actions = ft.Row([ui.secondary_button("Aprender", lambda e: app.push(areas_view(app)), expand=True),
                      ui.secondary_button("Mis paletas", lambda e: app.push(popsicles_view(app)), expand=True)],
                     spacing=12)
    content = ui.body([top, hello], footer=[ui.continue_button(_continue_detail(app), app.safe(app.continue_)), actions])
    v = app.view("/", ui.with_scene("plaza", content, 400, ui.is_wide(app.page)))
    v.data = lambda: home_view(app)
    return v


def areas_view(app) -> ft.View:
    grade = app.s.grade
    cards = [ui.area_card(a["id"], a["title"], (lambda aid: lambda e: app.push(modules_view(app, aid)))(a["id"]))
             for a in app.content.areas(grade)]
    v = app.view("/aprender", ui.body([ui.header(app.back, "Aprender"), text("Elige un tema", "body", "text2"), *cards],
                                      spacing=14, scroll=True))
    v.data = lambda: areas_view(app)
    return v


def modules_view(app, area_id: str) -> ft.View:
    grade = app.s.grade
    area = next(a for a in app.content.areas(grade) if a["id"] == area_id)
    progress = app.s.repo.all_progress()
    playable = app.s.playable(grade)
    star = recommended_module(app.content.recommended_path(grade), progress, playable)
    cards = []
    for i, m in enumerate(area["modules"], start=1):
        mid = m["id"]
        cards.append(ui.module_card(f"{i:02d}", m["title"], module_state(progress.get(mid)), mid == star,
                                    mid in playable, app.safe((lambda x: lambda e: app.open_module(x))(mid))))
    items = [ui.header(app.back, area["title"]), text(f"{app.content.grade(grade)['title']} · 4 módulos", "body", "text2"),
             *cards, text("La estrella marca el módulo recomendado. Ningún módulo está bloqueado.", "small", "text2")]
    v = app.view(f"/aprender/{area_id}", ui.body(items, spacing=12, scroll=True))
    v.data = lambda: modules_view(app, area_id)
    return v


def popsicles_view(app) -> ft.View:
    have = set(app.s.repo.earned_popsicles())
    detail = ft.Container()

    def show(p):
        def handler(e):
            got = p.id in have
            msg = f"{p.name}: {p.message}" if got else p.how
            detail.content = ft.Row([ui.mascot("pointing" if not got else "joy", 80),
                                     ui.bubble(msg, lambda e: app.say([f"pop/{p.id}" if got else f"pop/{p.id}_how"]))],
                                    spacing=8, vertical_alignment=ft.CrossAxisAlignment.CENTER)
            app.page.update()
        return handler

    tiles = [ft.Container(ft.Column([ui.popsicle_image(p.id, p.id in have, 120),
                                     text(p.name, "small", "text" if p.id in have else "text2", ft.TextAlign.CENTER, no_wrap=True)],
                                    horizontal_alignment=ft.CrossAxisAlignment.CENTER, spacing=6, tight=True),
                          on_click=show(p), width=112, padding=2, border_radius=16, ink=True,
                          tooltip=p.name)
             for p in POPSICLES]
    grid = ft.Row(tiles, wrap=True, spacing=4, run_spacing=16, alignment=ft.MainAxisAlignment.CENTER)
    v = app.view("/paletas", ui.body([ui.header(app.back, "Mis paletas"), grid, ft.Container(expand=True), detail],
                                     scroll=True))
    v.data = lambda: popsicles_view(app)
    return v


def grade_done_dialog(app, target) -> None:
    from .onboarding import grade_view
    actions = []
    if target.next_grade and app.content.grade(target.next_grade).get("available"):
        nxt = app.content.grade(target.next_grade)["title"]

        def go_next(e):
            app.page.pop_dialog()
            app.s.set_grade(target.next_grade)
            app.go_home()
        actions.append(ft.TextButton(f"Pasar a {nxt}", on_click=go_next))
    if target.suggest_review:
        def review(e):
            app.page.pop_dialog()
            app.open_module(target.suggest_review)
        actions.append(ft.TextButton("Repasar un módulo", on_click=review))
    actions.append(ft.TextButton("Elegir otro grado", on_click=lambda e: (app.page.pop_dialog(),
                                                                         app.push(grade_view(app, first_run=False)))))
    app.page.show_dialog(ft.AlertDialog(title=text("¡Terminaste este grado!", "title"),
                                        content=text("¿Qué quieres hacer ahora?", "body", "text2"), actions=actions))


def nothing_yet_dialog(app) -> None:
    app.page.show_dialog(ft.AlertDialog(title=text("Pronto habrá más", "title"),
                                        content=text("Los módulos de este grado llegan en una actualización.", "body", "text2"),
                                        actions=[ft.TextButton("Entendido", on_click=lambda e: app.page.pop_dialog())]))


def error_view(app) -> ft.View:
    return app.view("/error", ui.body([ft.Container(expand=True), ft.Row([ui.mascot("thinking", 160)],
                                                                         alignment=ft.MainAxisAlignment.CENTER),
                                       text("Algo no salió bien. Volvamos al inicio.", "prompt", align=ft.TextAlign.CENTER),
                                       ft.Container(expand=True), ui.primary_button("Volver al inicio", app.go_home)]))
