from matepaletas.logic.answer_checker import AFTER_HINT, FIRST_TRY, GUIDED
from matepaletas.storage.database import open_db, schema_version
from matepaletas.storage.migrations import MIGRATIONS
from matepaletas.storage.repository import Repository


def test_migrations_from_empty_and_idempotent(tmp_path):
    conn = open_db(tmp_path / "a.db")
    assert schema_version(conn) == len(MIGRATIONS)
    conn.close()
    assert schema_version(open_db(tmp_path / "a.db")) == len(MIGRATIONS)


def play(services, run, results):
    out = None
    for r in results:
        out = services.record(run, r)
    return out


def test_full_module_and_popsicle(services):
    run = services.open_run("g1_addition_02")
    assert run.index == 0 and not run.review
    out = play(services, run, [FIRST_TRY] * 4)
    assert out.next == "exercise"
    out = services.record(run, FIRST_TRY)
    assert out.next == "pause"
    out = play(services, run, [FIRST_TRY] * 5)
    assert out.next == "summary" and out.first_try == 10 and out.new_popsicles == ["kindness"]
    assert not out.review_pending
    p = services.repo.get_progress("g1_addition_02")
    assert p.status == "completed" and p.best_first_try == 10


def test_resume_after_close(tmp_path, content):
    from matepaletas.services import Services
    path = tmp_path / "r.db"
    s = Services(Repository(open_db(path)), content)
    s.set_grade("g1")
    run = s.open_run("g1_addition_02")
    play(s, run, [FIRST_TRY] * 6)
    s.repo.conn.close()
    s2 = Services(Repository(open_db(path)), content)
    run2 = s2.open_run("g1_addition_02")
    assert run2.index == 6 and run2.part == 2 and run2.position_in_part == 2
    assert s2.continue_target().module_id == "g1_addition_02"


def test_low_score_review_then_advance(services):
    run = services.open_run("g1_addition_02")
    out = play(services, run, [GUIDED] * 5 + [AFTER_HINT] * 2 + [FIRST_TRY] * 3)
    assert out.review_pending and out.first_try == 3
    t = services.continue_target()
    assert t.module_id == "g1_addition_02" and t.review
    run = services.open_run("g1_addition_02")
    assert run.review and run.order[:5] == [f"g1_addition_02_e0{i}" for i in range(1, 6)]
    out = play(services, run, [AFTER_HINT] * 10)
    assert not out.review_pending and "patience" in out.new_popsicles
    assert services.continue_target().module_id != "g1_addition_02"


def test_content_version_change_restarts(services):
    run = services.open_run("g1_addition_02")
    play(services, run, [FIRST_TRY] * 3)
    services.repo.conn.execute("UPDATE module_progress SET content_version = 0")
    assert services.open_run("g1_addition_02").index == 0


def test_reset_keeps_settings(services):
    run = services.open_run("g1_addition_02")
    play(services, run, [FIRST_TRY] * 10)
    services.set_flag("sound_effects", True)
    services.reset()
    assert services.repo.all_progress() == {} and services.repo.earned_popsicles() == []
    assert services.grade == "g1" and services.notice_read() and services.flag("sound_effects")


def test_transaction_rolls_back(repo):
    try:
        with repo.transaction():
            repo.set_setting("x", "1")
            raise RuntimeError
    except RuntimeError:
        pass
    assert repo.get_setting("x") is None
