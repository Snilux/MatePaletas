import pytest

from matepaletas.logic.numbers_es import all_number_clips, number_to_clips, number_to_words


@pytest.mark.parametrize("n,words", [
    (0, "cero"), (7, "siete"), (16, "dieciséis"), (22, "veintidós"), (30, "treinta"),
    (35, "treinta y cinco"), (99, "noventa y nueve"), (100, "cien"), (101, "ciento uno"),
    (115, "ciento quince"), (200, "doscientos"), (345, "trescientos cuarenta y cinco"),
    (500, "quinientos"), (999, "novecientos noventa y nueve"), (1000, "mil"),
])
def test_words(n, words):
    assert number_to_words(n) == words


def test_every_number_uses_known_clips():
    known = set(all_number_clips())
    for n in range(0, 1001):
        assert set(number_to_clips(n)) <= known


@pytest.mark.parametrize("bad", [-1, 1001, 2.5, True])
def test_out_of_range(bad):
    with pytest.raises(ValueError):
        number_to_clips(bad)
