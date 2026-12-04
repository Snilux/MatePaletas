import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from matepaletas.logic.content_loader import Content  # noqa: E402
from matepaletas.services import Services  # noqa: E402
from matepaletas.storage.database import open_db  # noqa: E402
from matepaletas.storage.repository import Repository  # noqa: E402


@pytest.fixture
def content():
    return Content()


@pytest.fixture
def repo(tmp_path):
    return Repository(open_db(tmp_path / "t.db"))


@pytest.fixture
def services(repo, content):
    s = Services(repo, content)
    s.mark_notice_read()
    s.set_grade("g1")
    return s
