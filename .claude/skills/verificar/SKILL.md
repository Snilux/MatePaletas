---
name: verificar
description: Revisión completa antes de dar una tarea por terminada o hacer commit: pruebas, contenido, privacidad y vista de la app.
allowed-tools: Bash(pytest *) Bash(docker compose *) Bash(git status *) Bash(git diff *) Read Grep Glob
---

1. `pytest -q` (o `docker compose run --rm test`). Todo en verde; si algo falla, arréglalo antes de seguir.
2. `git diff --stat` y revisa el diff completo: ¿alguna importación de red, analítica o logs con datos del niño?
   ¿`logic/` importa `flet` o `storage`? ¿Pantallas que tocan SQLite directo? Corrige lo que encuentres.
3. Si cambió algo de UI, abre la app web y revisa las pantallas tocadas en 390×844 y 1024×768.
4. Si cambió el esquema de la base, confirma que hay migración nueva y prueba de migración.
5. Reporta en 3–5 líneas: qué se verificó, qué se corrigió y qué queda abierto.
