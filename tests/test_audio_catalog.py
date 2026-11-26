import copy
import json

from matepaletas.logic.audio_catalog import SILENCE, build
from matepaletas.logic.content_loader import CONTENT_DIR, MASCULINE, OBJECTS, Content
from matepaletas.logic.numbers_es import number_to_clips


def _keys():
    return {c.key for c in build()}


def test_catalog_has_unique_keys_and_text():
    clips = build()
    assert len({c.key for c in clips}) == len(clips)
    assert all(c.text.strip() for c in clips)


def test_every_clip_used_by_written_modules_is_in_catalog():
    content, keys = Content(), _keys()
    for g in content.available_grades():
        for mid in content.module_ids(g["id"]):
            mod = content.load_module(mid)
            if not mod:
                continue
            assert mod["explanation"]["audio"] in keys
            for i, ex in enumerate(mod["exercises"]):
                r = content.render(ex, i)
                used = set(r.prompt_audio + r.hint_audio + r.solution_audio + r.praise_audio) - {SILENCE}
                assert used <= keys, used - keys


def test_masculine_objects_render_with_masculine_clips():
    content, keys = Content(), _keys()
    mod = content.load_module("p3_subtraction_01")
    for obj in OBJECTS:
        for i, ex in enumerate(mod["exercises"]):
            e = copy.deepcopy(ex)
            e["visual"]["object"] = obj
            r = content.render(e, i)
            assert (set(r.prompt_audio + r.hint_audio + r.solution_audio) - {SILENCE}) <= keys
            if obj in MASCULINE:
                assert "¿Cuántos" in r.prompt or "¿Cuántas" not in r.prompt
                assert not any(k.endswith("_f") for k in r.prompt_audio)


def test_narration_covers_manifest_and_matches_written_modules():
    nar = json.loads((CONTENT_DIR / "narration.json").read_text(encoding="utf-8"))["modules"]
    content = Content()
    ids = [m for g in content.available_grades() for m in content.module_ids(g["id"])]
    assert sorted(ids) == sorted(nar)
    for mid in ids:
        assert len(nar[mid]["steps"]) == 3
        mod = content.load_module(mid)
        if mod:
            assert mod["explanation"]["text"] == nar[mid]["explanation"]
            assert [s["text"] for s in mod["guided_example"]["steps"]] == nar[mid]["steps"]


def test_number_agreement():
    assert number_to_clips(21, "f") == ["num/21_f"]
    assert number_to_clips(31, "m") == ["num/30", "word/y", "num/1_m"]
    assert number_to_clips(251, "f") == ["num/200_f", "num/50", "word/y", "num/1_f"]
    assert number_to_clips(11, "f") == ["num/11"]
    assert number_to_clips(21) == ["num/21"]


def test_no_bare_one_before_a_noun():
    """«1 placa» se leería «uno placa»: hay que escribir «una»/«un» con letra."""
    import re
    for c in build():
        for m in re.finditer(r"(?<![\d.])(\d*1) ([a-záéíóúñ]+)", c.text):
            assert m.group(1).endswith("11"), (c.key, c.text)
