"""Toda lectura y escritura de SQLite pasa por aquí."""
from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone

from ..logic.progression import ModuleProgress


def now() -> str:
    # Microsegundos para que el orden sea estable aun con escrituras seguidas.
    return datetime.now(timezone.utc).isoformat(timespec="microseconds")


class Repository:
    def __init__(self, conn: sqlite3.Connection):
        self.conn = conn
        self._depth = 0

    @contextmanager
    def transaction(self):
        """Transacción (anidable). Todo o nada (RF-PRO-01)."""
        outer = self._depth == 0
        if outer:
            self.conn.execute("BEGIN IMMEDIATE")
        self._depth += 1
        try:
            yield self
            self._depth -= 1
            if outer:
                self.conn.execute("COMMIT")
        except BaseException:
            self._depth -= 1
            if outer:
                self.conn.execute("ROLLBACK")
            raise

    # --- Ajustes ----------------------------------------------------------
    def get_setting(self, key: str, default: str | None = None) -> str | None:
        row = self.conn.execute("SELECT value FROM app_settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else default

    def set_setting(self, key: str, value: str) -> None:
        self.conn.execute(
            "INSERT INTO app_settings(key, value) VALUES (?, ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value", (key, str(value)))

    # --- Progreso ---------------------------------------------------------
    @staticmethod
    def _row(r: sqlite3.Row) -> ModuleProgress:
        return ModuleProgress(
            module_id=r["module_id"], status=r["status"], next_exercise_index=r["next_exercise_index"],
            run_first_try=r["run_first_try"], times_completed=r["times_completed"],
            best_first_try=r["best_first_try"], review_pending=bool(r["review_pending"]),
            content_version=r["content_version"],
            run_order=r["run_order"].split(",") if r["run_order"] else None, updated_at=r["updated_at"])

    def get_progress(self, module_id: str) -> ModuleProgress | None:
        r = self.conn.execute("SELECT * FROM module_progress WHERE module_id = ?", (module_id,)).fetchone()
        return self._row(r) if r else None

    def all_progress(self) -> dict[str, ModuleProgress]:
        return {r["module_id"]: self._row(r) for r in self.conn.execute("SELECT * FROM module_progress")}

    def start_run(self, module_id: str, version: int, run_order: list[str] | None) -> None:
        """Empieza un recorrido nuevo; conserva recorridos anteriores y mejor resultado."""
        order = ",".join(run_order) if run_order else None
        self.conn.execute(
            "INSERT INTO module_progress(module_id, status, next_exercise_index, run_first_try, "
            "content_version, run_order, updated_at) VALUES (?, 'in_progress', 0, 0, ?, ?, ?) "
            "ON CONFLICT(module_id) DO UPDATE SET status = 'in_progress', next_exercise_index = 0, "
            "run_first_try = 0, content_version = excluded.content_version, "
            "run_order = excluded.run_order, updated_at = excluded.updated_at",
            (module_id, version, order, now()))

    def touch(self, module_id: str) -> None:
        self.conn.execute("UPDATE module_progress SET updated_at = ? WHERE module_id = ?", (now(), module_id))

    def save_result(self, module_id: str, exercise_id: str, result: str) -> None:
        ts = now()
        self.conn.execute(
            "INSERT INTO exercise_results(module_id, exercise_id, last_result, updated_at) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(module_id, exercise_id) DO UPDATE SET last_result = excluded.last_result, "
            "updated_at = excluded.updated_at", (module_id, exercise_id, result, ts))
        self.conn.execute(
            "UPDATE module_progress SET next_exercise_index = next_exercise_index + 1, "
            "run_first_try = run_first_try + ?, updated_at = ? WHERE module_id = ?",
            (1 if result == "first_try" else 0, ts, module_id))

    def close_run(self, module_id: str, review_pending: bool) -> ModuleProgress:
        self.conn.execute(
            "UPDATE module_progress SET status = 'completed', times_completed = times_completed + 1, "
            "best_first_try = MAX(COALESCE(best_first_try, 0), run_first_try), review_pending = ?, "
            "run_order = NULL, updated_at = ? WHERE module_id = ?", (1 if review_pending else 0, now(), module_id))
        return self.get_progress(module_id)

    def last_results(self, module_id: str) -> dict[str, str]:
        return {r["exercise_id"]: r["last_result"] for r in self.conn.execute(
            "SELECT exercise_id, last_result FROM exercise_results WHERE module_id = ?", (module_id,))}

    # --- Paletas ----------------------------------------------------------
    def earned_popsicles(self) -> list[str]:
        return [r["popsicle_id"] for r in self.conn.execute(
            "SELECT popsicle_id FROM earned_popsicles ORDER BY earned_at, popsicle_id")]

    def add_popsicle(self, popsicle_id: str) -> bool:
        cur = self.conn.execute("INSERT OR IGNORE INTO earned_popsicles(popsicle_id, earned_at) VALUES (?, ?)",
                                (popsicle_id, now()))
        return cur.rowcount == 1

    # --- Reinicio ---------------------------------------------------------
    def reset_progress(self) -> None:
        """Borra avance, resultados y paletas; conserva ajustes, grado y aviso leído (D-14)."""
        with self.transaction():
            for table in ("module_progress", "exercise_results", "earned_popsicles"):
                self.conn.execute(f"DELETE FROM {table}")
            self.conn.execute("DELETE FROM app_settings WHERE key = 'last_module_id'")
