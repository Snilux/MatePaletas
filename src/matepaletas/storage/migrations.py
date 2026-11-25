"""Scripts de migración numerados. Solo se agregan al final; nunca se editan los ya publicados."""

MIGRATIONS = [
    # 1 · Esquema inicial (documento 2.2)
    """
    CREATE TABLE app_settings (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
    CREATE TABLE module_progress (
        module_id           TEXT PRIMARY KEY,
        status              TEXT NOT NULL DEFAULT 'in_progress'
                            CHECK (status IN ('in_progress', 'completed')),
        next_exercise_index INTEGER NOT NULL DEFAULT 0 CHECK (next_exercise_index BETWEEN 0 AND 10),
        run_first_try       INTEGER NOT NULL DEFAULT 0 CHECK (run_first_try BETWEEN 0 AND 10),
        times_completed     INTEGER NOT NULL DEFAULT 0,
        best_first_try      INTEGER CHECK (best_first_try BETWEEN 0 AND 10),
        review_pending      INTEGER NOT NULL DEFAULT 0 CHECK (review_pending IN (0, 1)),
        content_version     INTEGER NOT NULL,
        run_order           TEXT,
        updated_at          TEXT NOT NULL
    );
    CREATE TABLE exercise_results (
        module_id   TEXT NOT NULL,
        exercise_id TEXT NOT NULL,
        last_result TEXT NOT NULL CHECK (last_result IN ('first_try', 'after_hint', 'guided')),
        updated_at  TEXT NOT NULL,
        PRIMARY KEY (module_id, exercise_id)
    );
    CREATE TABLE earned_popsicles (
        popsicle_id TEXT PRIMARY KEY,
        earned_at   TEXT NOT NULL
    )
    """,
]
