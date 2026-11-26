# MatePaletas

App de matemáticas para niñas y niños de 3.º de preescolar a 2.º de primaria, **100 % offline**, hecha con
[Flet](https://flet.dev) 1.1 (Python) y SQLite. Especificación y fases del proyecto en Notion
(«MatePaletas — App de matemáticas para niños»).

## Requisitos

- Python 3.12 o superior
- Para compilar Android: Flutter lo instala `flet build` la primera vez; Android SDK y JDK 17

## Empezar

```bash
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install --group dev                # pip 25.1 o superior
pytest                                  # 55 pruebas: lógica, base de datos, contenido e interfaz
flet run src/main.py                    # escritorio
flet run --android src/main.py          # en un teléfono con la app Flet de pruebas (misma red)
```

> **¿Primera vez?** Sigue [`docs/EMPEZAR.md`](docs/EMPEZAR.md): instalación, abrir con Claude Code y primeras tareas.

## Con Docker (sin instalar Python ni Android SDK)

```bash
docker compose run --rm test     # pruebas
docker compose up web            # la app en http://localhost:8550, se recarga al guardar
docker compose run --rm apk      # APK de prueba en build/apk/ (la 1.ª vez descarga Flutter, JDK y Android SDK)
docker compose run --rm audio    # voz sintética (Piper, es_MX) para los clips que falten en src/assets/audio
```

## Con Claude Code

- **VS Code:** abre la carpeta → *Dev Containers: Reopen in Container*. El contenedor trae Python, las dependencias
  y Claude Code; ejecuta `claude` en la terminal. La sesión se guarda en un volumen y no se pierde al reconstruir.
- **Terminal:** instala Claude Code en tu equipo y ejecuta `claude` en esta carpeta; usará Docker para pruebas y APK.
- `CLAUDE.md` tiene las reglas del proyecto. Skills: `/nuevo-modulo`, `/nuevo-visual`, `/verificar`,
  `/compilar-apk`. Agentes: `revisor-pedagogico`, `revisor-privacidad`. Un hook valida el contenido al editarlo.
- Plan y estado: `docs/PLAN_IMPLEMENTACION.md`. Especificación: `docs/Especificacion_MatePaletas.md`.

## Compilar para Android

```bash
flet build apk          # pruebas (split por ABI, ver pyproject.toml)
flet build aab          # Google Play (requiere firma: [tool.flet.android.signing])
```

`pyproject.toml` ya quita el permiso de internet y desactiva el respaldo automático en la nube.
Después de compilar, revisa el `AndroidManifest.xml` generado en `build/` (prototipo técnico, Fase 3.1).

## Estructura

```text
src/
├── main.py                      entrada (ft.run)
├── assets/                      fuentes Nunito (OFL), ilustraciones SVG, audio (por grabar), icon.png
└── matepaletas/
    ├── app.py                   navegación por pila de vistas y flujo de módulos
    ├── services.py              casos de uso: abrir módulo, guardar ejercicio, Continuar, paletas
    ├── theme.py                 tokens del sistema de diseño
    ├── logic/                   Python puro: contenido, respuestas, recorrido, Continuar, paletas, números
    ├── storage/                 SQLite: conexión, migraciones, repositorio
    ├── audio/player.py          narración encadenando clips (flet-audio)
    ├── components/              componentes de UI y visuales paramétricos
    ├── screens/                 pantallas P-01 a P-16
    └── content/                 manifest.json, templates.json y un JSON por módulo
tests/                           pytest
docs/                            especificación y plan de implementación
.claude/                         skills, agentes, hook y permisos de Claude Code
.devcontainer/, Dockerfile, docker-compose.yml   entorno reproducible
tools/                           exportar ilustración, guion de audio, esqueleto de módulo
design/figma-plugin/             plugin de Figma v2 y fuente única de la ilustración (src/05_art.js)
```

## Contenido

- `content/manifest.json` tiene los 48 módulos de la entrega 1.0. Hoy hay **4 módulos completos** de muestra
  (`p3_numbers_01`, `p3_subtraction_01`, `g1_addition_02`, `g2_division_01`); los demás aparecen como
  «Próximamente» hasta que exista su archivo.
- Nuevo módulo: `python tools/new_module.py g1_addition_01`, completarlo, `pytest tests/test_content.py`
  y revisión docente antes de ilustrar y grabar.
- Guion de grabación: `python tools/audio_script.py > guion_audio.csv`. Los clips van en
  `src/assets/audio/<clave>.mp3`. Mientras falten, el botón 🔊 no hace nada (sin errores).
  Para exigir que estén todos: `MP_REQUIRE_AUDIO=1 pytest`.
- Ilustración: la fuente única es `design/figma-plugin/src/05_art.js` (la usa el plugin de Figma y la app).
  Tras cambiarla: `node tools/export_art.js` regenera los SVG de `src/assets`, y `python design/figma-plugin/build.py`
  regenera el plugin. Probar el plugin sin Figma: `node design/figma-plugin/test/run.js`.

## Datos y privacidad

- Base `matepaletas.db` en el directorio privado de la app (`FLET_APP_STORAGE_DATA`); en escritorio,
  `~/.matepaletas/`.
- No hay red, analítica, anuncios ni cuentas. `tests/test_no_network.py` falla si se importa un cliente de red.
