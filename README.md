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
pip install "flet[all]==1.1.3" "flet-audio==1.1.3" pytest
pytest                                  # 55 pruebas: lógica, base de datos, contenido e interfaz
flet run src/main.py                    # escritorio
flet run --android src/main.py          # en un teléfono con la app Flet de pruebas (misma red)
```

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
tools/                           ilustraciones provisionales, guion de audio, esqueleto de módulo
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
- Ilustraciones provisionales: `python tools/make_placeholder_assets.py`. La ilustración final se coloca
  con los mismos nombres de archivo.

## Datos y privacidad

- Base `matepaletas.db` en el directorio privado de la app (`FLET_APP_STORAGE_DATA`); en escritorio,
  `~/.matepaletas/`.
- No hay red, analítica, anuncios ni cuentas. `tests/test_no_network.py` falla si se importa un cliente de red.
