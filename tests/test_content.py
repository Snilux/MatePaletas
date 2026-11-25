"""Validación del contenido (documento 2.3 § 7)."""
import json
import os
from pathlib import Path

import pytest

from matepaletas.logic.content_loader import (MAX_PROMPT_WORDS, Content, required_audio, validate_manifest,
                                              validate_module)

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
