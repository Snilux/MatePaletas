import random

from matepaletas.logic.session import ModuleRun, review_order, shuffled_options


def test_review_order_puts_help_first():
    ids = [f"e{i}" for i in range(1, 6)]
    res = {"e2": "after_hint", "e4": "guided", "e1": "first_try"}
    assert review_order(ids, res) == ["e4", "e2", "e1", "e3", "e5"]


def test_shuffle_keeps_values():
    rng = random.Random(1)
    assert sorted(shuffled_options([12, 13, 14], rng)) == [12, 13, 14]


def test_parts_and_pause(content):
    m = content.load_module("g1_addition_02")
    run = ModuleRun(m, [e["id"] for e in m["exercises"]])
    nexts = [run.advance() for _ in range(10)]
    assert nexts[4] == "pause" and nexts[-1] == "summary" and nexts.count("exercise") == 8
