"""P-09 Explicación del módulo y P-10 Ejemplo guiado (la explicación es por módulo, D-06)."""
from __future__ import annotations

import flet as ft

from ..components import ui, visual
from ..logic.session import ModuleRun
from ..theme import C, text


def lesson_view(app, run: ModuleRun, reminder: bool = False) -> ft.View:
    module = run.module
    area = app.content.area_of(module["id"])
    exp, example = module["explanation"], module["guided_example"]
    steps = example["steps"]
    state = {"step": -1}            # -1 = explicación; 0..n-1 = pasos del ejemplo
    column = ft.Column(spacing=14, expand=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
                       scroll=ft.ScrollMode.AUTO)
    footer = ft.Column(spacing=8, tight=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH)

    def finish(e=None):
        if reminder:
            app.back()
        else:
            from .exercise import exercise_view
            app.replace(exercise_view(app, run))

    def advance(e=None):
        state["step"] += 1
        render()

    def render():
        i = state["step"]
        if i < 0:
            layout = exp["visual"]["layout"]
            vis = visual.render(exp["visual"], visual.values_for_visual(exp["visual"]),
                                "hint" if layout == "ten_frame" else "shown", "fill_ten")
            card = ft.Container(ft.Column([
                ft.Row([text(module["title"], "title", expand=True), ui.listen_button(lambda e: app.say([exp["audio"]]))],
                       vertical_alignment=ft.CrossAxisAlignment.CENTER),
                text(exp["text"], "body", "text2"),
                ft.Container(vis, alignment=ft.Alignment.CENTER),
            ], spacing=14, tight=True), bgcolor=C["surface"], border_radius=24, padding=20, shadow=ui.soft_shadow())
            controls = [ui.header(app.back), ft.Container(height=60), card,
                        ft.Row([ui.mascot(exp.get("mascot_pose", "pointing"), 90)], alignment=ft.MainAxisAlignment.END)]
            buttons = [ui.primary_button("Ver ejemplo", advance)]
            if app.s.flag("auto_narration"):
                app.say([exp["audio"]])
        else:
            step = steps[i]
            last = i == len(steps) - 1
            phase = "shown" if i == 0 else ("guided" if last else "hint")
            vis = visual.render(example["visual"], visual.values_for_visual(example["visual"]), phase,
                                step.get("highlight", ""))
            controls = [ui.header(app.back, trailing=ft.Container(text(f"Ejemplo · {i + 1} de {len(steps)}", "label", "text"),
                                                                  bgcolor=C["surface"], border_radius=16,
                                                                  padding=ft.Padding.symmetric(vertical=8, horizontal=12))),
                        ft.Container(height=40),
                        ft.Container(vis, alignment=ft.Alignment.CENTER, padding=16, bgcolor=C["surface"],
                                     border_radius=24, shadow=ui.soft_shadow()),
                        ft.Row([ui.mascot("pointing", 80), ui.bubble(step["text"], lambda e, k=step["audio"]: app.say([k]))],
                               spacing=8, vertical_alignment=ft.CrossAxisAlignment.CENTER)]
            buttons = [ui.primary_button("Volver al ejercicio" if (last and reminder) else
                                         ("¡A intentarlo!" if last else "Siguiente paso"),
                                         finish if last else advance)]
            if app.s.flag("auto_narration"):
                app.say([step["audio"]])
        column.controls = controls
        footer.controls = buttons
        try:
            app.page.update()
        except Exception:
            pass

    render()
    content = ui.with_scene(area["scene"], ui.body([column], footer=[footer]), 330, ui.is_wide(app.page))
    return app.view(f"/modulo/{module['id']}/explicacion", content)
