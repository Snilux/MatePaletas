"""Validación del contenido (documento 2.3 § 7)."""
import json
import os
from pathlib import Path

import pytest

from matepaletas.logic.content_loader import (MAX_PROMPT_WORDS, Content, exercise_values, required_audio,
                                              validate_manifest, validate_module)

ASSETS = Path(__file__).resolve().parents[1] / "src" / "assets"


def test_manifest_is_valid(content):
    assert validate_manifest(content.manifest) == []


def all_module_files(content):
    return sorted(content.root.glob("*/*/*.json"))


def test_there_is_sample_content(content):
    assert len(all_module_files(content)) >= 4


@pytest.mark.parametrize("path", all_module_files(Content()), ids=lambda p: p.stem)
def test_module_file_is_valid(content, path):
    data = json.loads(path.read_text(encoding="utf-8"))
    assert data["id"] == path.stem
    assert validate_module(data, content) == []


def test_every_number_and_template_renders(content):
    for path in all_module_files(content):
        mod = content.load_module(path.stem)
        for i, ex in enumerate(mod["exercises"]):
            r = content.render(ex, i)
            assert r.prompt and r.hint and r.solution and r.praise
            assert len(r.prompt.split()) <= MAX_PROMPT_WORDS[mod["grade"]] + 3


def test_validator_catches_errors(content):
    data = json.loads((content.root / "g1/addition/g1_addition_02.json").read_text(encoding="utf-8"))
    data["exercises"][0]["answer"] = 99
    data["exercises"][1]["options"] = [10, 10, 11]
    data["exercises"].pop()
    errs = " | ".join(validate_module(data, content))
    assert "respuesta" in errs and "3 opciones" in errs and "10 ejercicios" in errs


@pytest.mark.skipif(os.environ.get("MP_REQUIRE_AUDIO") != "1", reason="El audio se graba en la Fase 3.3")
def test_all_audio_exists(content):
    missing = [k for k in sorted(required_audio(content)) if not (ASSETS / "audio" / f"{k}.mp3").exists()]
    assert missing == []


def test_missing_number_values():
    values = exercise_values({"type": "missing_number", "quantities": [5, 8], "visual": {"object": "balloon"}})
    assert values["a"] == 5 and values["c"] == 8 and values["ans"] == 3


def test_missing_number_without_solution_is_none():
    values = exercise_values({"type": "missing_number", "quantities": [8, 5], "visual": {"object": "balloon"}})
    assert values["ans"] is None


def test_how_many_groups_values():
    values = exercise_values({"type": "how_many_groups", "quantities": [12, 3], "visual": {"object": "strawberry"}})
    assert values["a"] == 12 and values["b"] == 3 and values["ans"] == 4
    assert values["groups"] == [3, 3, 3, 3]


def test_how_many_groups_without_even_split_is_none():
    values = exercise_values({"type": "how_many_groups", "quantities": [11, 3], "visual": {"object": "strawberry"}})
    assert values["ans"] is None
    assert "groups" not in values


def test_rows_columns_count_objects_multiplies():
    values = exercise_values({"type": "count_objects", "quantities": [3, 4],
                              "visual": {"layout": "rows_columns", "object": "corn"}})
    assert values["a"] == 3 and values["b"] == 4 and values["ans"] == 12


def test_place_value_read_two_digits():
    values = exercise_values({"type": "place_value_read", "quantities": [3, 7], "visual": {"object": "marble"}})
    assert values["h"] == 0 and values["t"] == 3 and values["u"] == 7 and values["ans"] == 37


def test_place_value_read_three_digits():
    values = exercise_values({"type": "place_value_read", "quantities": [2, 5, 8], "visual": {"object": "marble"}})
    assert values["h"] == 2 and values["t"] == 5 and values["u"] == 8 and values["ans"] == 258


def test_sequence_after_before_between_skip_count():
    after = exercise_values({"type": "sequence", "hint": "after", "quantities": [7], "visual": {"object": "star"}})
    assert after["ans"] == 8
    before = exercise_values({"type": "sequence", "hint": "before", "quantities": [7], "visual": {"object": "star"}})
    assert before["ans"] == 6
    between = exercise_values({"type": "sequence", "hint": "between", "quantities": [4, 6], "visual": {"object": "star"}})
    assert between["ans"] == 5
    skip = exercise_values({"type": "sequence", "hint": "skip_count", "quantities": [10, 20, 30], "visual": {"object": "star"}})
    assert skip["ans"] == 40


def test_skip_count_hint_uses_step_not_second_term(content):
    mod = content.load_module("g2_numbers_04")
    r = content.render(mod["exercises"][8], 8)  # e09: 600, 700, 800 -> 900, story garden_skip
    assert r.prompt == "Contamos zanahorias de 100 en 100. ¿Qué número sigue?"
    assert r.hint == "Cuenta de 100 en 100."
    assert r.solution == "De 100 en 100: después del 600 sigue el 900."


def test_missing_line_prompt_and_result_differ_from_plain_missing_number(content):
    sub04 = content.load_module("g1_subtraction_04")
    r = content.render(sub04["exercises"][0], 0)
    assert r.prompt == "Del 5 al 9, ¿cuánto falta?"
    assert "Faltan" in r.praise

    add03 = content.load_module("g1_addition_03")
    r2 = content.render(add03["exercises"][0], 0)
    assert r2.prompt == "3 + ? = 5"
    assert "Es el" in r2.praise


def test_compare_sign_mayor_menor_igual():
    assert exercise_values({"type": "compare", "quantities": [47, 32]})["ans"] == 2
    assert exercise_values({"type": "compare", "quantities": [5, 5]})["ans"] == 1
    assert exercise_values({"type": "compare", "quantities": [3, 9]})["ans"] == 0


def test_compare_ask_more_or_less_answers_with_the_count():
    assert exercise_values({"type": "compare", "ask": "more", "quantities": [4, 6]})["ans"] == 6
    assert exercise_values({"type": "compare", "ask": "less", "quantities": [4, 6]})["ans"] == 4


def test_difference_is_absolute():
    assert exercise_values({"type": "difference", "quantities": [5, 7]})["ans"] == 2
    assert exercise_values({"type": "difference", "quantities": [7, 5]})["ans"] == 2


def test_coins_total_sums_denominations():
    values = exercise_values({"type": "coins_total", "quantities": [5, 2, 1]})
    assert values["ans"] == 8 and values["s"] == 8


def test_coins_enough_compares_against_price():
    si = exercise_values({"type": "coins_enough", "quantities": [7, 5, 2, 1]})
    assert si["ans"] == 1 and si["s"] == 8
    no = exercise_values({"type": "coins_enough", "quantities": [9, 5, 2]})
    assert no["ans"] == 0 and no["s"] == 7


def test_ordinal_position_counts_from_the_right():
    row = ["turtle", "rabbit", "opossum", "hummingbird", "axolotl"]
    first = exercise_values({"type": "ordinal_position", "quantities": [1], "visual": {"row": row}})
    assert first["friend_key"] == "axolotl" and first["ans"] == 1
    last = exercise_values({"type": "ordinal_position", "quantities": [5], "visual": {"row": row}})
    assert last["friend_key"] == "turtle" and last["ans"] == 5


def test_operation_result_regroup_and_mental_split_values():
    regroup = exercise_values({"type": "operation_result", "operation": [47, "+", 35]})
    assert regroup["u1"] == 7 and regroup["u2"] == 5 and regroup["us"] == 12 and regroup["uw"] == 2
    split = exercise_values({"type": "operation_result", "operation": [36, "+", 20]})
    assert split["at"] == 30 and split["au"] == 6 and split["s1"] == 50
    split_sub = exercise_values({"type": "operation_result", "operation": [58, "-", 23]})
    assert split_sub["bt"] == 20 and split_sub["bu"] == 3 and split_sub["s1"] == 38


def test_sequence_grid_variant():
    values = exercise_values({"type": "sequence", "hint": "grid", "quantities": [44]})
    assert values["p"] == 44 and values["ans"] == 45


def test_grid_hint_rejects_hole_at_start_of_row(content):
    mid = "g1_numbers_04"
    ex = {"id": f"{mid}_e01", "stage": "warmup", "input": "tiles", "type": "sequence", "hint": "grid",
          "quantities": [40], "visual": {"layout": "number_grid", "object": "orange"},
          "options": [40, 41, 51], "answer": 41}
    data = {"id": mid, "grade": "g1", "area": "numbers", "title": "Antes, después y en medio", "tags": [],
            "version": 1, "explanation": {}, "guided_example": {}, "exercises": [ex] * 10}
    errs = " | ".join(validate_module(data, content))
    assert "inicio de una fila" in errs


def test_compare_ask_more_and_less_use_their_own_prompt_and_result(content):
    more = content.render({"type": "compare", "hint": "pairs", "ask": "more", "quantities": [7, 4],
                           "visual": {"object": "balloon"}}, 0)
    assert more.prompt == "¿Dónde hay más globos?" and more.praise.endswith("¡Ahí hay más!")
    less = content.render({"type": "compare", "hint": "pairs", "ask": "less", "quantities": [4, 7],
                           "visual": {"object": "balloon"}}, 0)
    assert less.prompt == "¿Dónde hay menos globos?" and less.praise.endswith("¡Ahí hay menos!")


def test_difference_equal_prompt_and_result(content):
    r = content.render({"type": "difference", "hint": "pairs_equal", "ask": "equal", "quantities": [5, 7],
                        "visual": {"object": "balloon"}}, 0)
    assert r.prompt == "¿Cuántos faltan para que sean iguales?"
    assert r.solution == "Faltan 2 para que sean iguales."


def test_only_coins_enough_is_a_binary_yes_no_type():
    from matepaletas.logic.content_loader import BINARY_TYPES
    assert BINARY_TYPES == {"coins_enough"}
