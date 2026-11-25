from matepaletas.logic.progression import (AUTONOMY, DISCOVER, EXPLORING, PRACTICING, ModuleProgress,
                                           continue_target, module_state, needs_review)
from matepaletas.logic.rewards import earned

P = ModuleProgress


def test_states():
    assert module_state(None) == DISCOVER
    assert module_state(P("m", next_exercise_index=3)) == EXPLORING
    assert module_state(P("m", status="completed", times_completed=1, best_first_try=6)) == PRACTICING
    assert module_state(P("m", status="completed", times_completed=1, best_first_try=8)) == AUTONOMY
    # un repaso en curso no baja el estado
    assert module_state(P("m", status="in_progress", times_completed=1, best_first_try=9)) == AUTONOMY


def test_review_rule():
    assert needs_review(6, 0) is True
    assert needs_review(6, 1) is False      # después de un repaso se avanza
    assert needs_review(7, 0) is False


PATH = ["a1", "b1", "a2", "b2"]
ALL = set(PATH)


def test_continue_order():
    assert continue_target("g1", PATH, {}, ALL, ["g1", "g2"]).module_id == "a1"
    prog = {"a1": P("a1", status="completed", times_completed=1, best_first_try=9, updated_at="1"),
            "b1": P("b1", status="in_progress", updated_at="2")}
    assert continue_target("g1", PATH, prog, ALL, []).module_id == "b1"
    prog["b1"] = P("b1", status="completed", times_completed=1, best_first_try=5, review_pending=True)
    t = continue_target("g1", PATH, prog, ALL, [])
    assert t.module_id == "b1" and t.review
    prog["b1"].review_pending = False
    assert continue_target("g1", PATH, prog, ALL, []).module_id == "a2"


def test_continue_skips_unavailable_and_grade_done():
    assert continue_target("g1", PATH, {}, {"b1"}, []).module_id == "b1"
    done = {m: P(m, status="completed", times_completed=1, best_first_try=8 if m != "b2" else 5) for m in PATH}
    t = continue_target("g1", PATH, done, ALL, ["g1", "g2"])
    assert t.kind == "grade_done" and t.next_grade == "g2" and t.suggest_review == "b2"


def test_rewards():
    def done(m, n=1):
        return P(m, status="completed", times_completed=n)
    assert earned({}, {}, {}) == set()
    prog = {"g1_addition_01": done("g1_addition_01")}
    assert earned(prog, {}, {}) == {"kindness"}
    prog["g1_multiplication_01"] = done("g1_multiplication_01")
    assert "solidarity" in earned(prog, {"g1_multiplication_01": ["sharing"]}, {})
    prog["g1_numbers_01"] = done("g1_numbers_01", 2)
    got = earned(prog, {}, {})
    assert {"respect", "patience"} <= got and "honesty" not in got
    four = {f"p3_numbers_0{i}": done(f"p3_numbers_0{i}") for i in range(1, 5)}
    assert "responsibility" in earned(four, {}, {"p3_numbers": 4})
    ten = {f"g2_x_{i:02d}": done(f"g2_x_{i:02d}") for i in range(10)}
    assert "honesty" in earned(ten, {}, {"g2_x": 99})
