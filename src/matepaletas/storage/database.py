"""Conexión SQLite en el directorio privado de la app y migraciones (documento 2.2)."""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

from .migrations import MIGRATIONS

DB_NAME = "matepaletas.db"


def data_dir() -> Path:
    """Directorio privado de datos. En Android lo da Flet en FLET_APP_STORAGE_DATA."""
    base = os.environ.get("FLET_APP_STORAGE_DATA") or os.path.join(Path.home(), ".matepaletas")
    path = Path(base)
    path.mkdir(parents=True, exist_ok=True)
    return path


def open_db(path: Path | str | None = None) -> sqlite3.Connection:
    """Abre (o crea) la base y aplica las migraciones pendientes."""
    path = path or data_dir() / DB_NAME
    conn = sqlite3.connect(str(path), isolation_level=None, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    if str(path) != ":memory:":
        conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    migrate(conn)
    return conn


def schema_version(conn: sqlite3.Connection) -> int:
    return conn.execute("PRAGMA user_version").fetchone()[0]


def migrate(conn: sqlite3.Connection) -> int:
    """Aplica en orden los scripts pendientes; cada uno en su transacción."""
    current = schema_version(conn)
    for version, script in enumerate(MIGRATIONS, start=1):
        if version <= current:
            continue
        conn.execute("BEGIN")
        try:
            for statement in [s.strip() for s in script.split(";") if s.strip()]:
                conn.execute(statement)
            conn.execute(f"PRAGMA user_version = {version}")
            conn.execute("COMMIT")
        except Exception:
            conn.execute("ROLLBACK")
            raise
    return schema_version(conn)
