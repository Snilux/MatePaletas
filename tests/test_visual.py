"""Pruebas de humo de los dibujos de las Olas B1 (`place_value`, `number_line`, `rows_columns`) y
B2 (`compare`, `plain`, `column`, `number_grid`, `coins`, `ordinal_row`)."""
import flet as ft
import pytest

from matepaletas.components import visual


def _walk(c, depth=0):
    assert depth < 40
    if hasattr(c, "before_update"):
        try:
            c.before_update()
        except AttributeError:
            pass
    for attr in ("controls", "content"):
        child = getattr(c, attr, None)
        if isinstance(child, list):
            for x in child:
                _walk(x, depth + 1)
        elif isinstance(child, ft.BaseControl):
            _walk(child, depth + 1)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided", "solved"])
@pytest.mark.parametrize("wide", [False, True])
def test_place_value_operation_result(phase, wide):
    values = {"a": 23, "b": 15, "op": "+", "ans": 38}
    c = visual.render({"layout": "place_value", "object": "marble"}, values, phase, "tens_then_ones", wide)
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_place_value_read_single_number(phase):
    values = {"h": 2, "t": 5, "u": 8, "ans": 258}
    c = visual.render({"layout": "place_value", "object": "marble"}, values, phase, "hundreds_tens_ones")
    _walk(c)


def test_place_value_share_equally():
    values = {"a": 42, "b": 3, "ans": 14}
    c = visual.render({"layout": "place_value", "object": "cookie"}, values, "shown", "share_tens")
    _walk(c)


@pytest.mark.parametrize("hint", ["after", "before", "between", "skip_count", "number_line",
                                  "number_line_back", "missing_line"])
@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_number_line_variants(hint, phase):
    values = {"a": 10, "b": 5, "c": 20, "ans": 15}
    c = visual.render({"layout": "number_line", "object": "star"}, values, phase, hint)
    _walk(c)


@pytest.mark.parametrize("hint", ["after", "before", "between", "skip_count", "number_line",
                                  "number_line_back", "missing_line"])
@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_number_line_without_precomputed_ans(hint, phase):
    """Explicación/ejemplo guiado: `values_for_visual` no calcula `ans`, debe derivarse en el dibujo."""
    values = {"a": 24, "b": 26, "c": 22, "groups": [24, 26]}
    c = visual.render({"layout": "number_line", "object": "star"}, values, phase, hint)
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
@pytest.mark.parametrize("wide", [False, True])
def test_rows_columns(phase, wide):
    values = {"a": 3, "b": 4, "ans": 12}
    c = visual.render({"layout": "rows_columns", "object": "corn"}, values, phase, "rows", wide)
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided", "solved"])
def test_compare_sign(phase):
    values = {"a": 47, "b": 32, "ans": 2}
    c = visual.render({"layout": "compare", "object": "marble"}, values, phase, "compare_digits")
    _walk(c)


@pytest.mark.parametrize("hint", ["pairs", "pairs_diff", "pairs_equal"])
@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_compare_pairs(hint, phase):
    for a, b in ((5, 7), (7, 5), (5, 5)):
        c = visual.render({"layout": "compare", "object": "balloon"}, {"a": a, "b": b, "ans": abs(a - b)}, phase, hint)
        _walk(c)


@pytest.mark.parametrize("op", ["+", "-"])
@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_plain(op, phase):
    values = {"a": 36, "b": 20, "op": op, "ans": 56, "at": 30, "au": 6, "bt": 20, "bu": 0, "s1": 50}
    c = visual.render({"layout": "plain"}, values, phase, "mental_split" if op == "+" else "mental_split_sub")
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_column_regroup(phase):
    values = {"a": 47, "b": 35, "ans": 82}
    c = visual.render({"layout": "column", "object": "marble"}, values, phase, "regroup")
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_number_grid(phase):
    values = {"a": 44, "p": 44, "ans": 45}
    c = visual.render({"layout": "number_grid", "object": "orange"}, values, phase, "grid")
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_coins_total(phase):
    values = {"coins": [5, 2, 1], "ans": 8}
    c = visual.render({"layout": "coins", "object": "popsicle"}, values, phase, "coins_total")
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
def test_coins_enough(phase):
    values = {"coins": [5, 2, 1], "price": 7, "s": 8, "ans": 1}
    c = visual.render({"layout": "coins", "object": "popsicle"}, values, phase, "coins")
    _walk(c)


@pytest.mark.parametrize("phase", ["shown", "hint", "guided"])
@pytest.mark.parametrize("wide", [False, True])
def test_ordinal_row(phase, wide):
    values = {"row": ["turtle", "rabbit", "opossum", "hummingbird", "axolotl"], "ans": 1}
    c = visual.render({"layout": "ordinal_row", "object": "popsicle"}, values, phase, "ordinal", wide)
    _walk(c)


def test_values_for_visual_new_layouts():
    assert visual.values_for_visual({"layout": "plain", "op": "+", "groups": [36, 20]})["op"] == "+"
    assert visual.values_for_visual({"layout": "coins", "groups": [5, 2, 1]})["coins"] == [5, 2, 1]
    assert visual.values_for_visual({"layout": "coins", "groups": [5, 2], "price": 7})["price"] == 7
    assert visual.values_for_visual({"layout": "ordinal_row"})["row"] == visual.DEFAULT_ROW
    row = ["axolotl", "turtle", "rabbit", "opossum", "hummingbird"]
    assert visual.values_for_visual({"layout": "ordinal_row", "row": row})["row"] == row
