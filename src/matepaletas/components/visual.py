"""Visuales paramétricos (documento 2.3 § 5): se arman con datos, sin ilustración propia.

Fases: 'shown' (normal), 'hint' (pista sutil), 'guided' (solución paso a paso, con números),
'solved' (resultado). Mismo tamaño de objeto en todo el ejercicio.
"""
from __future__ import annotations

import flet as ft

from ..theme import C, text
from .ui import obj

CELL = 40
OBJ = 30


def _cell(content: ft.Control | None = None, highlight: bool = False, number: int | None = None) -> ft.Container:
    inner: list[ft.Control] = [ft.Container(content, alignment=ft.Alignment.CENTER, width=CELL, height=CELL)]
    if number is not None:
        inner.append(ft.Container(ft.Text(str(number), size=11, font_family="NunitoExtraBold", color=C["brand_dark"]),
                                  bgcolor=C["surface"], border_radius=6, padding=ft.Padding.symmetric(horizontal=3),
                                  left=1, top=1))
    return ft.Container(ft.Stack(inner, width=CELL, height=CELL), width=CELL, height=CELL, border_radius=10,
                        bgcolor="#4DFFD166" if highlight else C["bg"],
                        border=ft.Border.all(3 if highlight else 1.5, C["tile_edge"] if highlight else C["border"]))


def ten_frame(filled: int, kind: str, *, highlight: list[int] | None = None, start: int | None = None) -> ft.Container:
    rows = []
    for r in range(2):
        cells = []
        for c in range(5):
            i = r * 5 + c
            cells.append(_cell(obj(kind, OBJ) if i < filled else None, bool(highlight and i in highlight),
                               (start + i) if start is not None and i < filled else None))
        rows.append(ft.Row(cells, spacing=6, tight=True))
    return ft.Container(ft.Column(rows, spacing=6, tight=True), padding=8, bgcolor=C["surface"], border_radius=16,
                        border=ft.Border.all(2, C["border"]))


def _rows(items: list[ft.Control], per_row: int = 5) -> ft.Column:
    rows = [ft.Row(items[i:i + per_row], spacing=8, tight=True, alignment=ft.MainAxisAlignment.CENTER)
            for i in range(0, len(items), per_row)]
    return ft.Column(rows, spacing=8, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)


def _plus(sym: str = "+") -> ft.Text:
    return text(sym, "title", "text2", ft.TextAlign.CENTER)


def _numbered(kind: str, n: int, start: int = 1, numbers: bool = False, highlight: bool = False) -> list[ft.Control]:
    return [_cell(obj(kind, OBJ), highlight, (start + i) if numbers else None) for i in range(n)]


def render(visual: dict, values: dict, phase: str = "shown", hint: str = "", wide: bool = False) -> ft.Control:
    """Devuelve el control del visual para un ejercicio o explicación."""
    layout, kind = visual.get("layout"), visual.get("object", "orange")
    a, b = int(values.get("a", 0)), int(values.get("b", 0))
    guided = phase == "guided"
    if layout == "ten_frame":
        f = max(0, 10 - a)
        if phase in ("guided", "solved") and a + b > 10:
            top, bottom = ten_frame(10, kind, start=1 if guided else None), ten_frame(b - f, kind, start=11 if guided else None)
        else:
            top = ten_frame(a, kind, highlight=list(range(a, 10)) if phase == "hint" and hint == "fill_ten" else None)
            bottom = ten_frame(b, kind)
        if wide:  # tableta: marcos lado a lado
            return ft.Row([top, _plus(), bottom], spacing=16, tight=True, vertical_alignment=ft.CrossAxisAlignment.CENTER)
        return ft.Column([top, _plus(), bottom], spacing=4, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "groups":
        groups = values.get("groups") or ([a, b] if b else [a])
        parts: list[ft.Control] = []
        start = 1
        for gi, n in enumerate(groups):
            if gi:
                parts.append(_plus())
            parts.append(_rows(_numbered(kind, n, start, numbers=guided, highlight=phase == "hint")))
            start += n
        return ft.Column(parts, spacing=6, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "remove":
        keep = a - b
        items = []
        for i in range(a):
            leaving = i >= keep
            cell = _cell(obj(kind, OBJ, 0.3 if leaving else 1.0),
                         highlight=(phase in ("hint", "guided") and not leaving),
                         number=(i + 1) if guided and not leaving else None)
            if leaving:
                cell.border = ft.Border.all(2, C["text2"])
            items.append(cell)
        caption = text(f"Se fueron {b}", "label", "text2", ft.TextAlign.CENTER) if b else None
        return ft.Column([_rows(items)] + ([caption] if caption else []), spacing=8, tight=True,
                         horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "share_between":
        total, people = a, max(1, b)
        each = total // people if people else 0
        given = 0 if phase == "shown" else (1 if phase == "hint" else each)
        tray_n = total - given * people
        tray = _rows([obj(kind, OBJ) for _ in range(tray_n)] or [text("¡Ya repartimos todo!", "label", "text2")], per_row=6)
        friends = []
        for p in range(people):
            plate_items = [obj(kind, 26) for _ in range(given)]
            numbers = [text(str(i + 1), "small", "brand_dark") for i in range(given)] if guided else []
            plate = ft.Container(ft.Column([ft.Row(plate_items, spacing=2, wrap=True, alignment=ft.MainAxisAlignment.CENTER,
                                                   width=110)] + ([ft.Row(numbers, spacing=10, alignment=ft.MainAxisAlignment.CENTER)] if numbers else []),
                                           spacing=2, tight=True),
                                 padding=8, bgcolor=C["surface"], border_radius=40, width=124,
                                 border=ft.Border.all(3 if phase == "hint" else 2, C["tile_edge"] if phase == "hint" else C["border"]))
            friends.append(ft.Column([obj("friend", 44), plate], spacing=4, tight=True,
                                     horizontal_alignment=ft.CrossAxisAlignment.CENTER))
        return ft.Column([ft.Container(tray, padding=10, border_radius=16, bgcolor=C["surface"],
                                       border=ft.Border.all(2, C["border"])),
                          ft.Row(friends, spacing=16, alignment=ft.MainAxisAlignment.CENTER, wrap=True)],
                         spacing=12, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    return text("", "small")


def values_for_visual(visual: dict) -> dict:
    """Para explicaciones y ejemplos: toma las cantidades de `visual.groups`."""
    groups = visual.get("groups", [])
    a = groups[0] if groups else 0
    b = groups[1] if len(groups) > 1 else 0
    return {"a": a, "b": b, "groups": groups}
