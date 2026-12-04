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
UNIT = 16
OP_SYMBOLS = {"+": "+", "-": "−", "−": "−", "×": "×", "÷": "÷"}
REL_SYMBOLS = {0: "<", 1: "=", 2: ">"}
DEFAULT_ROW = ["turtle", "rabbit", "opossum", "hummingbird", "axolotl"]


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


def _ten_bar(highlight: bool = False) -> ft.Container:
    """Barra de 10: una columna de 10 unidades juntas."""
    segs = [ft.Container(width=UNIT, height=UNIT - 2, bgcolor=C["tile"], border_radius=2,
                         border=ft.Border.all(1, C["tile_edge"])) for _ in range(10)]
    return ft.Container(ft.Column(segs, spacing=1, tight=True), padding=3, bgcolor=C["surface"], border_radius=6,
                        border=ft.Border.all(2.5 if highlight else 1.5, C["tile_edge"] if highlight else C["border"]))


def _hundred_plate(highlight: bool = False) -> ft.Container:
    """Placa de 100: una cuadrícula de 10×10 unidades."""
    rows = [ft.Row([ft.Container(width=UNIT - 4, height=UNIT - 4, bgcolor=C["tile"], border_radius=2,
                                 border=ft.Border.all(1, C["tile_edge"])) for _ in range(10)], spacing=1, tight=True)
            for _ in range(10)]
    return ft.Container(ft.Column(rows, spacing=1, tight=True), padding=3, bgcolor=C["surface"], border_radius=8,
                        border=ft.Border.all(2.5 if highlight else 1.5, C["tile_edge"] if highlight else C["border"]))


def _pv_group(h: int, t: int, u: int, kind: str, highlight: bool = False) -> ft.Control:
    """Un número como placas de 100, barras de 10 y unidades sueltas."""
    chunks: list[ft.Control] = []
    if h:
        chunks.append(ft.Row([_hundred_plate(highlight) for _ in range(h)], spacing=6, wrap=True))
    if t:
        chunks.append(ft.Row([_ten_bar(highlight) for _ in range(t)], spacing=6, wrap=True))
    if u or not chunks:
        chunks.append(_rows([_cell(obj(kind, OBJ), highlight) for _ in range(u)] or [text("0", "small", "text2")]))
    return ft.Row(chunks, spacing=10, alignment=ft.MainAxisAlignment.CENTER,
                  vertical_alignment=ft.CrossAxisAlignment.END, wrap=True)


def _decompose(n: int) -> tuple[int, int, int]:
    h, rem = divmod(max(0, n), 100)
    t, u = divmod(rem, 10)
    return h, t, u


def _nl_box(label: str, state: str = "normal") -> ft.Container:
    """Una casilla de la recta numérica: normal, punto de partida o incógnita."""
    is_mark = state in ("start", "question")
    bg = C["brand_soft"] if state == "question" else (C["tile"] if state == "start" else C["surface"])
    border_color = C["tile_edge"] if state == "start" else (C["brand"] if state == "question" else C["border"])
    return ft.Container(ft.Text(label, size=18, font_family="NunitoExtraBold",
                                color=C["brand_dark"] if is_mark else C["text"]),
                        width=44, height=44, alignment=ft.Alignment.CENTER, border_radius=10, bgcolor=bg,
                        border=ft.Border.all(2.5 if is_mark else 1.5, border_color))


def _sequence_ans(hint: str, a: int, b: int, c: int) -> int:
    """Respalda el cálculo cuando `values` no trae `ans` precalculado (explicación/ejemplo guiado)."""
    if hint == "after":
        return a + 1
    if hint == "before":
        return a - 1
    if hint == "between":
        return (a + b) // 2
    if hint == "skip_count":
        return c + (b - a)
    if hint == "number_line_back":
        return a - b
    if hint == "missing_line":
        return c - a
    return a + b  # number_line


def _coin(value: int, size: int = 44) -> ft.Image:
    return ft.Image(src=f"money/coin{value}.svg", width=size, height=size)


def _character(name: str, size: int = 56) -> ft.Image:
    return ft.Image(src=f"characters/{name}_normal.svg", width=size, height=size)


def _number_line(boxes: list[tuple[str, str]], jump_label: str | None = None) -> ft.Control:
    row = ft.Row([_nl_box(lbl, st) for lbl, st in boxes], spacing=10, tight=True,
                 alignment=ft.MainAxisAlignment.CENTER)
    line = ft.Container(height=3, bgcolor=C["border"], border_radius=2, margin=ft.Margin.symmetric(horizontal=20))
    parts: list[ft.Control] = []
    if jump_label:
        parts.append(text(jump_label, "small", "text2", ft.TextAlign.CENTER))
    parts += [row, line]
    return ft.Column(parts, spacing=6, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)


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
    if layout == "place_value":
        if "h" in values:  # place_value_read: un solo número a leer
            parts = [_pv_group(values["h"], values["t"], values["u"], kind, highlight=phase == "hint")]
        elif "op" in values:  # operation_result: dos números, uno por operando
            ha, ta, ua = _decompose(a)
            hb, tb, ub = _decompose(b)
            sym = OP_SYMBOLS.get(values["op"], values["op"])
            parts = [_pv_group(ha, ta, ua, kind, highlight=phase == "hint"), _plus(sym),
                     _pv_group(hb, tb, ub, kind)]
        else:  # share_equally: el total a repartir
            ha, ta, ua = _decompose(a)
            parts = [_pv_group(ha, ta, ua, kind, highlight=phase == "hint")]
        if wide:
            return ft.Row(parts, spacing=12, tight=True, alignment=ft.MainAxisAlignment.CENTER,
                         vertical_alignment=ft.CrossAxisAlignment.END)
        return ft.Column(parts, spacing=12, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "number_line":
        reveal = phase in ("guided", "solved")
        c = int(values.get("c", 0))
        ans = values.get("ans")
        if ans is None:  # explicación/ejemplo guiado: no viene precalculado
            ans = _sequence_ans(hint, a, b, c)
        if hint == "after":
            boxes = [(str(a), "start"), (str(ans) if reveal else "?", "start" if reveal else "question")]
        elif hint == "before":
            boxes = [(str(ans) if reveal else "?", "start" if reveal else "question"), (str(a), "start")]
        elif hint == "between":
            mid = str(ans) if reveal else "?"
            boxes = [(str(a), "start"), (mid, "start" if reveal else "question"), (str(b), "start")]
        elif hint == "skip_count":
            nxt = str(ans) if reveal else "?"
            boxes = [(str(a), "start"), (str(b), "start"), (str(c), "start"), (nxt, "start" if reveal else "question")]
        elif hint == "missing_line":
            jump = str(ans) if reveal else "?"
            return _number_line([(str(a), "start"), (str(c), "start")], f"{jump} saltos")
        else:  # number_line / number_line_back
            end = str(ans) if reveal else "?"
            sign = "−" if hint == "number_line_back" else "+"
            boxes = [(str(a), "start"), (end, "start" if reveal else "question")]
            return _number_line(boxes, f"{sign}{b}")
        return _number_line(boxes)
    if layout == "rows_columns":
        grid = []
        for r in range(a):
            label = text(str(r + 1), "small", "brand_dark") if guided else None
            cells = [_cell(obj(kind, OBJ), highlight=phase == "hint" and r == 0) for _ in range(b)]
            grid.append(ft.Row(([label] if label else []) + cells, spacing=6, tight=True,
                               vertical_alignment=ft.CrossAxisAlignment.CENTER))
        return ft.Column(grid, spacing=6, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "compare":
        reveal = phase in ("guided", "solved")
        if hint == "compare_digits":  # mayor, menor o igual: compara por decenas y centenas
            ha, ta, ua = _decompose(a)
            hb, tb, ub = _decompose(b)
            left = _pv_group(ha, ta, ua, kind, highlight=phase == "hint")
            right = _pv_group(hb, tb, ub, kind)
            sym = REL_SYMBOLS.get(values.get("ans"), "☐") if reveal else "☐"
            return ft.Row([left, _plus(sym), right], spacing=12, tight=True, wrap=True,
                         vertical_alignment=ft.CrossAxisAlignment.END)
        # pairs / pairs_diff / pairs_equal: correspondencia uno a uno entre dos grupos
        lo = min(a, b)

        def pair_row(n: int, is_bigger: bool) -> ft.Row:
            cells = [_cell(obj(kind, OBJ), highlight=is_bigger and i >= lo and phase in ("hint", "guided"))
                     for i in range(n)]
            return ft.Row(cells, spacing=8, tight=True, wrap=True)
        top, bottom = pair_row(a, a > b), pair_row(b, b > a)
        if reveal:
            top = ft.Row([top, text(str(a), "label", "brand_dark")], spacing=10, tight=True,
                        vertical_alignment=ft.CrossAxisAlignment.CENTER)
            bottom = ft.Row([bottom, text(str(b), "label", "brand_dark")], spacing=10, tight=True,
                           vertical_alignment=ft.CrossAxisAlignment.CENTER)
        return ft.Column([top, bottom], spacing=10, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "plain":
        op = values.get("op", "+")
        sym = OP_SYMBOLS.get(op, op)
        board = [ft.Row([text(str(a), "op"), text(f"{sym} {b}", "op")], spacing=12, tight=True)]
        if phase == "hint":
            if op == "+":
                board.append(text(f"{a} es {values.get('at', 0)} y {values.get('au', 0)}", "prompt", "text2"))
            else:
                board.append(text(f"{b} es {values.get('bt', 0)} y {values.get('bu', 0)}", "prompt", "text2"))
        elif phase in ("guided", "solved"):
            s1, ans = values.get("s1", 0), values.get("ans", 0)
            if op == "+":
                board.append(text(f"{values.get('at', 0)} + {b} = {s1}", "prompt", "brand_dark"))
                board.append(text(f"{s1} + {values.get('au', 0)} = {ans}", "prompt", "brand_dark"))
            else:
                board.append(text(f"{a} − {values.get('bt', 0)} = {s1}", "prompt", "brand_dark"))
                board.append(text(f"{s1} − {values.get('bu', 0)} = {ans}", "prompt", "brand_dark"))
        return ft.Container(ft.Column(board, spacing=10, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER),
                            padding=18, bgcolor=C["surface"], border_radius=20,
                            border=ft.Border.all(2.5 if phase == "hint" else 1.5,
                                                 C["tile_edge"] if phase == "hint" else C["border"]))
    if layout == "column":
        ta, ua = divmod(a, 10)
        tb, ub = divmod(b, 10)
        ans = values.get("ans", a + b)
        tans, uans = divmod(ans, 10)
        carry = 1 if ua + ub >= 10 else 0
        reveal = phase in ("guided", "solved")

        def cell(val: str, highlight: bool = False, bold: bool = False) -> ft.Container:
            return ft.Container(text(val, "op", "brand_dark" if bold else "text") if val else None,
                                width=CELL + 10, height=CELL + 10, alignment=ft.Alignment.CENTER, border_radius=10,
                                bgcolor="#4DFFD166" if highlight else None,
                                border=ft.Border.all(2.5, C["tile_edge"]) if highlight else None)
        rows = [
            ft.Row([cell(""), text("D", "small", "text2"), text("U", "small", "text2")], spacing=4, tight=True),
            ft.Row([cell(""), cell(str(carry) if reveal and carry else "", bold=True), cell("")], spacing=4, tight=True),
            ft.Row([cell(""), cell(str(ta)), cell(str(ua), highlight=phase == "hint")], spacing=4, tight=True),
            ft.Row([cell("+"), cell(str(tb)), cell(str(ub), highlight=phase == "hint")], spacing=4, tight=True),
            ft.Container(height=3, bgcolor=C["text"], border_radius=2, margin=ft.Margin.symmetric(vertical=2)),
            ft.Row([cell(""), cell(str(tans) if reveal else "", bold=True), cell(str(uans) if reveal else "", bold=True)],
                  spacing=4, tight=True),
        ]
        return ft.Column(rows, spacing=4, tight=True, horizontal_alignment=ft.CrossAxisAlignment.END)
    if layout == "number_grid":
        ans = values.get("ans", a + 1)
        row_start = ((ans - 1) // 10) * 10 + 1
        hint_col = (ans - 2) % 10  # columna de "p" (el número justo antes del hueco)
        grid_rows = []
        for r in (row_start - 10, row_start, row_start + 10):
            if not (1 <= r <= 91):
                continue
            cells = []
            for i in range(10):
                n = r + i
                is_hole = n == ans
                reveal = phase in ("guided", "solved")
                label = str(n) if not is_hole or reveal else "?"
                highlight = is_hole or (phase == "hint" and i == hint_col)
                cells.append(ft.Container(text(label, "small", "brand_dark" if is_hole else "text"),
                                          width=32, height=32, alignment=ft.Alignment.CENTER, border_radius=8,
                                          bgcolor="#4DFFD166" if highlight else C["surface"],
                                          border=ft.Border.all(2.5 if is_hole else 1, C["tile_edge"] if is_hole else C["border"])))
            grid_rows.append(ft.Row(cells, spacing=3, tight=True))
        return ft.Column(grid_rows, spacing=3, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "coins":
        reveal = phase in ("guided", "solved")
        coin_cols = [ft.Column([_coin(v), text(f"${v}", "small", "text2") if reveal else ft.Container()], spacing=2,
                               tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
                    for v in values.get("coins", [])]
        purse = ft.Container(ft.Row(coin_cols, spacing=8, tight=True, wrap=True), padding=10, bgcolor=C["surface"],
                             border_radius=16, border=ft.Border.all(2.5 if phase == "hint" else 1.5,
                                                                    C["tile_edge"] if phase == "hint" else C["border"]))
        parts = [purse]
        if "price" in values:
            tag = ft.Container(text(f"${values['price']}", "prompt"),
                               padding=ft.Padding.symmetric(horizontal=12, vertical=4), bgcolor=C["surface"],
                               border_radius=12, border=ft.Border.all(2.5, C["border"]))
            parts.append(ft.Column([obj(kind, OBJ + 20), tag], spacing=6, tight=True,
                                   horizontal_alignment=ft.CrossAxisAlignment.CENTER))
        return ft.Row(parts, spacing=20, tight=True, alignment=ft.MainAxisAlignment.CENTER, wrap=True,
                     vertical_alignment=ft.CrossAxisAlignment.CENTER)
    if layout == "ordinal_row":
        row = values.get("row") or DEFAULT_ROW
        n = len(row)
        reveal = phase in ("guided", "solved")
        cols = []
        for i, friend in enumerate(row):
            parts: list[ft.Control] = [_character(friend, 56 if wide else 44)]
            if reveal:
                parts.append(text(f"{n - i}.º", "small", "brand_dark"))
            col: ft.Control = ft.Column(parts, spacing=4, tight=True, horizontal_alignment=ft.CrossAxisAlignment.CENTER)
            if phase == "hint" and i == n - 1:
                col = ft.Container(col, padding=4, border_radius=14, bgcolor="#4DFFD166",
                                   border=ft.Border.all(2.5, C["tile_edge"]))
            cols.append(col)
        return ft.Row(cols, spacing=10 if not wide else 20, tight=True, alignment=ft.MainAxisAlignment.CENTER,
                     vertical_alignment=ft.CrossAxisAlignment.END)
    return text("", "small")


def values_for_visual(visual: dict) -> dict:
    """Para explicaciones y ejemplos: toma las cantidades de `visual.groups`.

    En `place_value`, `plain` y `column`: con `visual.op`, `groups` son los dos números completos (se
    descomponen al dibujar). En `place_value` sin `op`, `groups` son los dígitos de un solo número: `[t, u]`
    o `[h, t, u]`. En `coins`, `groups` son las monedas y `visual.price` el precio (si lo hay). En
    `ordinal_row`, `visual.row` es la fila de amigos (si no viene, se usa el orden por defecto).
    """
    groups = visual.get("groups", [])
    a = groups[0] if groups else 0
    b = groups[1] if len(groups) > 1 else 0
    values = {"a": a, "b": b, "groups": groups}
    if visual.get("op"):
        values["op"] = visual["op"]
    if visual.get("layout") == "place_value":
        if not visual.get("op") and groups:
            h, t, u = (0, groups[0], groups[1]) if len(groups) == 2 else tuple(groups[:3])
            values.update(h=h, t=t, u=u)
    elif visual.get("layout") == "number_line":
        values["c"] = groups[2] if len(groups) > 2 else b
    elif visual.get("layout") == "coins":
        values["coins"] = groups
        if visual.get("price") is not None:
            values["price"] = visual["price"]
    elif visual.get("layout") == "ordinal_row":
        values["row"] = visual.get("row") or DEFAULT_ROW
    return values
