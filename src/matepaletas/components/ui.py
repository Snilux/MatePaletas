"""Componentes del sistema de diseño (documento 2.4), en Flet."""
from __future__ import annotations

from typing import Callable

import flet as ft

from ..logic.progression import AUTONOMY, DISCOVER, EXPLORING, PRACTICING
from ..theme import AREA, C, MAX_WIDTH, PAD, edge_shadow, soft_shadow, text

Click = Callable | None
CENTER = ft.Alignment.CENTER


def _box(content, *, bg, radius, on_click=None, padding=None, border=None, shadow=None, width=None,
         height=None, expand=None, tooltip=None, opacity=1.0, alignment=CENTER) -> ft.Container:
    return ft.Container(content=content, bgcolor=bg, border_radius=radius, on_click=on_click, padding=padding,
                        border=border, shadow=shadow, width=width, height=height, expand=expand,
                        alignment=alignment, tooltip=tooltip, opacity=opacity, ink=on_click is not None)


# --- Botones ----------------------------------------------------------------
def primary_button(label: str, on_click: Click, expand: bool | None = None) -> ft.Container:
    return _box(text(label, "button", "surface", ft.TextAlign.CENTER), bg=C["brand"], radius=20,
                on_click=on_click, padding=ft.Padding.symmetric(vertical=16, horizontal=20),
                shadow=edge_shadow(C["brand_dark"]), expand=expand, height=60)


def secondary_button(label: str, on_click: Click, expand: bool | None = None) -> ft.Container:
    return _box(text(label, "button", "text", ft.TextAlign.CENTER), bg=C["surface"], radius=20,
                on_click=on_click, padding=ft.Padding.symmetric(vertical=14, horizontal=18),
                border=ft.Border.all(2, C["border"]), expand=expand, height=60)


def continue_button(detail: str, on_click: Click) -> ft.Container:
    play = _box(ft.Icon(ft.Icons.PLAY_ARROW_ROUNDED, color=C["surface"], size=34), bg=C["brand_dark"],
                radius=28, width=56, height=56)
    col = ft.Column([text("CONTINUAR", "title", "surface"), text(detail, "label", "surface")], spacing=2, tight=True,
                    expand=True)
    return _box(ft.Row([play, col], spacing=16, vertical_alignment=ft.CrossAxisAlignment.CENTER),
                bg=C["brand"], radius=24, on_click=on_click, padding=ft.Padding.symmetric(vertical=16, horizontal=20),
                shadow=edge_shadow(C["brand_dark"]), alignment=ft.Alignment.CENTER_LEFT)


def listen_button(on_click: Click, size: int = 56) -> ft.Container:
    return _box(ft.Icon(ft.Icons.VOLUME_UP_ROUNDED, color=C["brand"], size=size // 2), bg=C["surface"],
                radius=size // 2, width=size, height=size, on_click=on_click,
                border=ft.Border.all(3, C["brand_soft"]), tooltip="Escuchar")


def back_button(on_click: Click) -> ft.Container:
    return _box(ft.Row([ft.Icon(ft.Icons.ARROW_BACK_ROUNDED, color=C["text"], size=26), text("Volver", "label")],
                       spacing=6, tight=True),
                bg=C["surface"], radius=28, on_click=on_click, padding=ft.Padding.only(left=10, right=18, top=10, bottom=10),
                border=ft.Border.all(2, C["border"]), tooltip="Volver")


def info_button(on_click: Click) -> ft.Container:
    return _box(text("i", "prompt", "brand"), bg=C["surface"], radius=24, width=48, height=48, on_click=on_click,
                border=ft.Border.all(2, C["border"]), tooltip="Información para personas adultas")


def grade_chip(label: str, on_click: Click) -> ft.Container:
    return _box(ft.Row([text(label, "label"), ft.Icon(ft.Icons.EXPAND_MORE_ROUNDED, color=C["text"], size=22)],
                       spacing=4, tight=True),
                bg=C["surface"], radius=24, on_click=on_click, padding=ft.Padding.only(left=16, right=10, top=10, bottom=10),
                border=ft.Border.all(2, C["border"]), tooltip="Cambiar de grado")


# --- Fichas, avance y tarjetas ----------------------------------------------
TILE_NORMAL, TILE_DIM, TILE_CORRECT, TILE_MARKED = "normal", "dim", "correct", "marked"


def answer_tile(value, state: str, on_click: Click, size: int = 96) -> ft.Container:
    dim = state == TILE_DIM
    border = None
    if state == TILE_CORRECT:
        border = ft.Border.all(4, C["brand_dark"])
    elif state == TILE_MARKED:
        border = ft.Border.all(4, C["brand_dark"])
    label = text(str(value), "tile", "text2" if dim else "text", ft.TextAlign.CENTER)
    content: ft.Control = label
    if state == TILE_CORRECT:
        badge = _box(ft.Icon(ft.Icons.CHECK_ROUNDED, color=C["surface"], size=20), bg=C["brand_dark"], radius=15,
                     width=30, height=30)
        content = ft.Stack([ft.Container(label, alignment=CENTER, width=size, height=size),
                            ft.Container(badge, right=4, top=4)], width=size, height=size)
    tile = _box(content, bg=C["disabled"] if dim else C["tile"], radius=18, width=size, height=size,
                on_click=None if dim else on_click, border=border,
                shadow=None if dim else edge_shadow(C["tile_edge"]),
                tooltip=None)
    tile.animate_scale = ft.Animation(150)
    tile.scale = 1.06 if state == TILE_CORRECT else 1.0
    return tile


def progress_bar(done: int, total: int = 5) -> ft.Row:
    return ft.Row([ft.Container(width=44, height=10, border_radius=5,
                                bgcolor=C["brand"] if i < done else C["border"]) for i in range(total)],
                  spacing=6, tight=True)


def exercise_card(prompt: str, is_operation: bool, on_listen: Click) -> ft.Container:
    t = text(prompt, "op" if is_operation else "prompt", expand=True)
    return _box(ft.Row([t, listen_button(on_listen)], spacing=12, vertical_alignment=ft.CrossAxisAlignment.CENTER),
                bg=C["surface"], radius=24, padding=ft.Padding.only(left=24, right=16, top=16, bottom=16),
                shadow=soft_shadow())


def bubble(message: str, on_listen: Click) -> ft.Container:
    return _box(ft.Row([text(message, "body", expand=True), listen_button(on_listen, 48)], spacing=10,
                       vertical_alignment=ft.CrossAxisAlignment.CENTER),
                bg=C["surface"], radius=20, padding=ft.Padding.only(left=18, right=12, top=12, bottom=12),
                border=ft.Border.all(3, C["brand_soft"]), shadow=soft_shadow(), expand=True)


def area_card(area_id: str, title: str, on_click: Click) -> ft.Container:
    bg, accent, glyph = AREA[area_id]
    icon = _box(text(glyph, "prompt" if len(glyph) > 1 else "op", "surface", ft.TextAlign.CENTER), bg=accent,
                radius=18, width=68, height=68)
    return _box(ft.Row([icon, text(title, "prompt", expand=True),
                        ft.Icon(ft.Icons.CHEVRON_RIGHT_ROUNDED, color=C["text2"], size=30)],
                       spacing=16, vertical_alignment=ft.CrossAxisAlignment.CENTER),
                bg=bg, radius=24, on_click=on_click, padding=ft.Padding.only(left=14, right=14, top=14, bottom=14),
                alignment=ft.Alignment.CENTER_LEFT)


STATE_ICON = {DISCOVER: (ft.Icons.RADIO_BUTTON_UNCHECKED, C["text2"]),
              EXPLORING: (ft.Icons.CONTRAST, C["brand"]),
              PRACTICING: (ft.Icons.RADIO_BUTTON_CHECKED, C["brand"]),
              AUTONOMY: (ft.Icons.CHECK_CIRCLE_ROUNDED, C["brand_dark"])}


def module_card(number: str, title: str, state: str, recommended: bool, enabled: bool, on_click: Click) -> ft.Container:
    icon, color = STATE_ICON[state]
    status = text(state if enabled else "Próximamente", "small", "text2")
    row = [_box(text(number, "label", "brand_dark"), bg=C["brand_soft"], radius=24, width=48, height=48),
           ft.Column([text(title, "label"), ft.Row([ft.Icon(icon, color=color, size=20), status], spacing=6, tight=True)],
                     spacing=4, tight=True, expand=True)]
    if recommended:
        row.append(ft.Icon(ft.Icons.STAR_ROUNDED, color=C["tile"], size=30, tooltip="Recomendado"))
    if enabled:
        row.append(ft.Icon(ft.Icons.CHEVRON_RIGHT_ROUNDED, color=C["text2"], size=28))
    return _box(ft.Row(row, spacing=14, vertical_alignment=ft.CrossAxisAlignment.CENTER), bg=C["surface"], radius=22,
                on_click=on_click if enabled else None, padding=14, border=ft.Border.all(2, C["border"]),
                opacity=1.0 if enabled else 0.6, alignment=ft.Alignment.CENTER_LEFT)


def grade_card(title: str, detail: str, selected: bool, available: bool, on_click: Click) -> ft.Container:
    row = [ft.Column([text(title, "prompt", "text" if available else "text2"),
                      text(detail if available else "Próximamente", "small", "text2")], spacing=2, tight=True, expand=True)]
    if selected:
        row.append(_box(ft.Icon(ft.Icons.CHECK_ROUNDED, color=C["surface"], size=20), bg=C["brand"], radius=15,
                        width=30, height=30))
    return _box(ft.Row(row, vertical_alignment=ft.CrossAxisAlignment.CENTER),
                bg=C["brand_soft"] if selected else C["surface"], radius=22, padding=ft.Padding.symmetric(vertical=16, horizontal=18),
                border=ft.Border.all(3 if selected else 2, C["brand"] if selected else C["border"]),
                on_click=on_click if available else None, opacity=1.0 if available else 0.7,
                alignment=ft.Alignment.CENTER_LEFT)


# --- Ilustración -------------------------------------------------------------
def mascot(pose: str = "greeting", height: int = 150) -> ft.Image:
    return ft.Image(src=f"mascot/{pose}.svg", height=height, width=height * 0.8, semantics_label="Paletín")


def is_wide(page) -> bool:
    """Tableta u otra pantalla ancha (≥ 700 dp)."""
    return (getattr(page, "width", 0) or 0) >= 700


def scene(name: str, height: int, width: int | None = None, wide: bool = False) -> ft.Image:
    return ft.Image(src=f"scenes/{name}{'_tablet' if wide else ''}.svg", height=height, width=width, fit=ft.BoxFit.COVER,
                    exclude_from_semantics=True)


def obj(name: str, size: int = 34, opacity: float = 1.0) -> ft.Image:
    return ft.Image(src=f"objects/{name}.svg", width=size, height=size, opacity=opacity)


def popsicle_image(pid: str, earned: bool, height: int = 120) -> ft.Image:
    return ft.Image(src=f"popsicles/{pid}{'' if earned else '_pending'}.svg", height=height, width=height * 0.64)


# --- Estructura de pantalla --------------------------------------------------
def body(controls: list[ft.Control], *, spacing: int = 16, scroll: bool = False,
         center: bool = False, footer: list[ft.Control] | None = None) -> ft.Container:
    """Columna centrada con ancho máximo (tableta) y márgenes de 20 dp.

    `footer` queda fijo abajo (acciones principales al alcance del pulgar) aunque el contenido se desplace.
    """
    col = ft.Column(controls, spacing=spacing, expand=True,
                    horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
                    alignment=ft.MainAxisAlignment.CENTER if center else ft.MainAxisAlignment.START,
                    scroll=ft.ScrollMode.AUTO if scroll else None)
    inner: ft.Control = col
    if footer:
        inner = ft.Column([col, *footer], spacing=12, expand=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH)
    return ft.Container(ft.Container(inner, max_width=MAX_WIDTH, expand=True), expand=True, alignment=ft.Alignment.TOP_CENTER,
                        padding=ft.Padding.only(left=PAD, right=PAD, top=12, bottom=24))


def header(on_back: Click, title: str | None = None, trailing: ft.Control | None = None) -> ft.Row:
    items: list[ft.Control] = [back_button(on_back)]
    items.append(text(title, "prompt", expand=True) if title else ft.Container(expand=True))
    if trailing is not None:
        items.append(trailing)
    return ft.Row(items, spacing=12, vertical_alignment=ft.CrossAxisAlignment.CENTER)


def with_scene(name: str, content: ft.Control, height: int, wide: bool = False) -> ft.Stack:
    """Escenario estático detrás del contenido (parte superior). En pantallas anchas usa la versión de tableta."""
    return ft.Stack([ft.Container(scene(name, height, wide=wide), left=0, right=0, top=0, height=height),
                     ft.Container(content, left=0, right=0, top=0, bottom=0)], expand=True)
