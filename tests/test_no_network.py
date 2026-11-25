"""RNF-PRI-02: ningún módulo de la app abre conexiones de red."""
import re
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "src"
FORBIDDEN = re.compile(r"^\s*(import|from)\s+(urllib|requests|http|socket|httpx|aiohttp|ftplib|smtplib)\b", re.M)


def test_no_network_imports():
    offenders = [str(p.relative_to(SRC)) for p in SRC.rglob("*.py") if FORBIDDEN.search(p.read_text(encoding="utf-8"))]
    assert offenders == []
