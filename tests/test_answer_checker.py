from matepaletas.logic.answer_checker import AFTER_HINT, FIRST_TRY, GUIDED, Attempt, Phase


def test_first_try():
    a = Attempt(13, [12, 13, 14])
    assert a.choose(13) is Phase.SOLVED and a.result == FIRST_TRY


def test_hint_after_first_error_and_disabled_tile():
    a = Attempt(13, [12, 13, 14])
    assert a.choose(12) is Phase.HINT
    assert not a.is_active(12) and a.is_active(14)
    assert a.choose(12) is Phase.HINT and a.errors == 1        # tocar la atenuada no cuenta
    assert a.choose(13) is Phase.SOLVED and a.result == AFTER_HINT


def test_guided_after_second_error():
    a = Attempt(13, [12, 13, 14])
    a.choose(12)
    assert a.choose(14) is Phase.GUIDED
    assert [o for o in a.options if a.is_active(o)] == [13]
    assert a.choose(13) is Phase.SOLVED and a.result == GUIDED


def test_keypad_has_hint_before_guided():
    a = Attempt(125, [])
    assert a.choose(115) is Phase.HINT
    assert a.choose(135) is Phase.GUIDED
    assert a.choose(125) is Phase.SOLVED and a.result == GUIDED


def test_no_input_after_solved():
    a = Attempt(3, [2, 3, 4])
    a.choose(3)
    assert a.choose(2) is Phase.SOLVED and a.errors == 0
