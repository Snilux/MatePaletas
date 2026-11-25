"""P-01 Carga, P-02 Bienvenida, P-03 Aviso para las familias, P-04 Grado."""
from __future__ import annotations

import flet as ft

from ..components import ui
from ..theme import C, text

NOTICE = [
    ("MatePaletas es una aplicación para aprender matemáticas, pensada para niñas y niños de 3.º de preescolar "
     "a 2.º de primaria, con temas basados en el Plan de estudios de la SEP.", False),
    ("Funciona sin internet.", True),
    ("Las explicaciones, ilustraciones, voces y ejercicios vienen incluidos en la aplicación.", False),
    ("No recopilamos ni enviamos datos.", True),
    ("La aplicación no pide nombre, correo, edad, escuela, ubicación, fotografías, cámara, micrófono ni contactos. "
     "No tiene anuncios, compras, chat ni seguimiento.", False),
    ("Para que el niño pueda continuar donde se quedó, MatePaletas guarda solo en este dispositivo el grado elegido, "
     "su avance, las paletas obtenidas y los ajustes de sonido. Nadie más recibe esa información, tampoco nosotros.", False),
    ("Un avance por dispositivo.", True),
    ("Si varios niños usan el mismo teléfono o tableta, comparten el mismo avance. Si se instala en otro dispositivo, "
     "empieza desde cero. Si desinstala la aplicación o borra sus datos, el avance se pierde. También puede reiniciarlo "
     "desde el botón de información (i).", False),
    ("Le recomendamos acompañar el uso y ayudar al niño a hacer pausas. MatePaletas es un apoyo educativo y no "
     "sustituye el juego, la convivencia ni el acompañamiento docente o familiar.", False),
    ("Responsable: [Nombre del desarrollador o empresa] · Contacto: [correo] · Última actualización: [fecha]", False),
]


def splash_view() -> ft.View:
    dots = ft.Row([ft.Container(width=14, height=14, border_radius=7, bgcolor=C["surface"], opacity=o)
                   for o in (1, 0.6, 0.3)], spacing=10, alignment=ft.MainAxisAlignment.CENTER)
    col = ft.Column([ui.mascot("greeting", 200), text("MatePaletas", "display", "surface"), dots],
                    horizontal_alignment=ft.CrossAxisAlignment.CENTER, alignment=ft.MainAxisAlignment.CENTER,
                    spacing=20, expand=True)
    return ft.View(route="/carga", controls=[col], bgcolor=C["brand"], padding=0)


def welcome_view(app) -> ft.View:
    card = ft.Container(ft.Column([
        text("¡Hola! Soy Paletín", "title", align=ft.TextAlign.CENTER),
        text("Vamos a aprender matemáticas paso a paso, con dibujos y un poquito cada día.", "body", "text2",
             ft.TextAlign.CENTER),
        ui.primary_button("Comenzar", lambda e: app.push(notice_view(app, first_run=True))),
    ], spacing=14, tight=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH),
        bgcolor=C["surface"], border_radius=28, padding=24, shadow=ui.soft_shadow())
    content = ui.body([ft.Container(expand=True), ft.Row([ui.mascot("greeting", 190)], alignment=ft.MainAxisAlignment.CENTER),
                       ft.Container(height=40), card])
    return app.view("/bienvenida", ui.with_scene("plaza", content, 520, ui.is_wide(app.page)), can_pop=False)


def notice_view(app, first_run: bool) -> ft.View:
    paragraphs = [text(t, "strong" if bold else "body", "text" if bold else "text2") for t, bold in NOTICE]
    card = ft.Container(ft.Column(paragraphs, spacing=10, scroll=ft.ScrollMode.AUTO, expand=True),
                        bgcolor=C["surface"], border_radius=24, padding=22, shadow=ui.soft_shadow(), expand=True)

    def accept(e):
        app.s.mark_notice_read()
        if app.s.grade:
            app.go_home()
        else:
            app.root(grade_view(app, first_run=True))

    items: list[ft.Control] = []
    if not first_run:
        items.append(ui.header(app.back))
    items += [text("Información para las familias", "title"), card]
    footer = [ui.primary_button("He leído y entiendo. Empezar", accept)] if first_run else None
    # En el primer inicio no se puede salir del aviso sin confirmarlo (documento 2.5 § 3).
    return app.view("/aviso", ui.body(items, footer=footer), can_pop=not first_run)


def grade_view(app, first_run: bool) -> ft.View:
    current = app.s.grade

    def choose(gid):
        def handler(e):
            app.s.set_grade(gid)
            app.go_home()
        return handler

    cards = [ui.grade_card(g["title"], g.get("ages", ""), g["id"] == current, bool(g.get("available")), choose(g["id"]))
             for g in app.content.grades()]
    items: list[ft.Control] = [] if first_run else [ui.header(app.back)]
    items += [text("¿En qué grado está?", "title"),
              text("Elige el grado escolar. Se puede cambiar cuando quieras.", "body", "text2"), *cards]
    return app.view("/grado", ui.body(items, spacing=12, scroll=True), can_pop=not first_run)
