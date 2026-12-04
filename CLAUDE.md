# MatePaletas

App Android de matemáticas para niñas y niños de 3.º de preescolar a 2.º de primaria (entrega 1.0), basada en el
Plan de estudios SEP 2022. **100 % offline**, sin cuentas ni datos personales. Python 3.12 + Flet 1.1.3 + SQLite.

- Especificación completa (fuente de verdad): `docs/Especificacion_MatePaletas.md` (v1.4). Léela por secciones
  cuando la tarea toque reglas pedagógicas (§5), paletas (§6), datos (§9), contenido (§11) o privacidad (§12).
- Guía de arranque: `docs/EMPEZAR.md`. Plan de implementación y estado: `docs/PLAN_IMPLEMENTACION.md` y la página de Notion
  «MatePaletas — App de matemáticas para niños».
- Idioma: la interfaz, el contenido, los comentarios y los commits van en **español de México**. Los identificadores
  de código, claves JSON e ids van en inglés (`g1_addition_02`, `first_try`).

## Comandos

Todo corre igual en local o en Docker (`docker compose run --rm <servicio>`; ver `docker-compose.yml`).

| Qué | Local | Docker |
|---|---|---|
| Pruebas (deben quedar en verde antes de terminar cualquier tarea) | `pytest -q` | `docker compose run --rm test` |
| Solo contenido | `pytest -q tests/test_content.py` | `docker compose run --rm test pytest -q tests/test_content.py` |
| Ver la app en el navegador (http://localhost:8550) | `flet run --web --port 8550 src/main.py` | `docker compose up web` |
| App de escritorio | `flet run src/main.py` | — |
| APK de prueba | `flet build apk` | `docker compose run --rm apk` |
| Nuevo módulo | `python tools/new_module.py g1_addition_01` | igual, dentro de `test` |
| Guion de audio (CSV) | `python tools/audio_script.py > guion_audio.csv` | igual |
| Guion de audio (Word) | `python tools/guion_json.py > g.json && node tools/guion_word.js g.json Guion.docx` | — (Node + `npm i docx`) |
| Generar voz sintética de lo que falte | `python tools/generar_audio.py` (Piper) | `docker compose run --rm audio` |
| Generar efectos de sonido (`fx/correct`, `fx/popsicle`) | `python tools/generar_efectos.py` | `docker compose run --rm audio python tools/generar_efectos.py` |
| Exportar ilustración a `src/assets` | `node tools/export_art.js` | — (requiere Node) |
| Regenerar y probar el plugin de Figma | `python design/figma-plugin/build.py && node design/figma-plugin/test/run.js` | — |

## Arquitectura (no romper estas fronteras)

```text
screens/  → components/  → services.py → logic/   (Python puro, sin Flet, 100 % probado)
                                       → storage/ (SQLite: open_db, migrations, repository)
content/*.json → logic/content_loader.py (valida y arma consignas/pistas/soluciones desde templates.json)
```

- `logic/` no importa `flet` ni `storage`. Toda regla de negocio nueva va aquí, con prueba.
- Las pantallas no tocan SQLite: llaman a `services.Services`.
- `app.App` maneja la pila de vistas (`page.views`); cada vista guarda en `view.data` cómo reconstruirse.
- El contenido es **datos**: un módulo nuevo es un JSON, no código. Un tipo de ejercicio o layout visual nuevo sí
  es código: `content_loader.TYPES`/`LAYOUTS` + `components/visual.py` + plantillas en `templates.json` + pruebas.
- Migraciones: agregar una función en `storage/migrations.py` y subir `PRAGMA user_version`; nunca editar una
  migración ya publicada.

## Reglas de negocio que las pruebas protegen

- Módulo = explicación → ejemplo guiado → 10 ejercicios en etapas 2-3-3-2 (`warmup`, `guided`, `practice`, `apply`).
- 1.er error: pista sutil (ficha atenuada, sin rojo ni sonido de error). 2.º error: solución guiada.
  Resultado por ejercicio: `first_try`, `after_hint` o `guided`.
- Pausa a los 5 ejercicios; resumen al terminar; «Continuar» según §5.8; umbral 7/10 al primer intento y un solo
  repaso como máximo; nada se bloquea nunca; el grado no cambia solo.
- 6 paletas con reglas deterministas (`logic/rewards.py`), alcanzables en cualquier grado.
- Fichas: 3 opciones (2 en sí/no o comparación); distractores = errores típicos, no al azar.
- Consignas de 10 palabras como máximo hasta 2.º. La explicación es por módulo; los ejercicios solo llevan datos.
- Audio: `logic/audio_catalog.py` es el guion completo (624 clips). La explicación y el ejemplo de cada módulo ya están
  escritos y grabados en `content/narration.json`: al crear un módulo se copian de ahí **sin cambiar el texto**
  (si cambia, hay que volver a grabar). Las frases concuerdan con el género del objeto (`MASCULINE`, `{g}`, `{a|obj}`).

## Privacidad y legal (LFPDPPP 2025, LGDNNA, Google Play Familias)

- **Ningún código abre conexiones de red.** No agregar dependencias de analítica, anuncios, reporte de fallos ni
  clientes HTTP. `tests/test_no_network.py` lo vigila.
- No se guardan nombres, edades, fotos ni identificadores. La base vive en el directorio privado de la app y está
  excluida del respaldo (`pyproject.toml`). No escribir datos del niño en logs.
- El APK no debe pedir `INTERNET` ni `AD_ID`: revisar el `AndroidManifest.xml` generado tras cada `flet build`.
- Decir «basado en el Plan de estudios SEP 2022», nunca «avalado por la SEP». Sin logotipos oficiales.

## Flet 1.x: diferencias con lo que quizá conoces

El código viejo de Flet (≤ 0.28) no sirve. En este proyecto:

- `ft.run(main, assets_dir="assets")` (no `ft.app`). Estilos: `ft.Padding.symmetric(...)`, `ft.Border.all(...)`,
  `ft.Alignment.CENTER`, `ft.BoxShadow(blur_radius=..., offset=ft.Offset(x, y))`.
- Diálogos: `page.show_dialog(d)` / `page.pop_dialog()`. Navegación: `page.views` + `page.on_view_pop`.
- Audio: `flet_audio.Audio` en `page.services`; `play()` es corrutina → `page.run_task(audio.play)`.
- Si dudas de una API, revisa el paquete instalado (`python -c "import flet, inspect; ..."`) antes de inventarla.

## Cómo trabajar aquí

- Antes de cambiar UI, mira la pantalla en el navegador (`docker compose up web`) en tamaño teléfono (390×844) y
  tableta (1024×768). Botones de al menos 64 px, nada de texto que se corte.
- No hay sobreingeniería: nada de backend, cuentas, sincronización, IA, analítica ni descargas (§14.1).
- Archivos de contenido: tras editarlos, el hook `.claude/hooks/validar_contenido.py` corre la validación y te
  devuelve los errores.
- Skills del proyecto: `/nuevo-modulo`, `/nuevo-visual`, `/verificar`, `/compilar-apk`.
  Agentes: `revisor-pedagogico` (contenido vs. SEP y reglas §5) y `revisor-privacidad` (antes de publicar).
- Commits pequeños, en español, con prueba incluida cuando cambia lógica.
- Ilustración: una sola fuente, `design/figma-plugin/src/05_art.js` (estilo §3: contorno #2B3A55, un tono de sombra).
  Un dibujo nuevo se agrega ahí, se exporta con `tools/export_art.js` y se agrega al plugin; nunca un SVG suelto.

## Pendiente de avisar al usuario

Cuando termine la programación de la app (los 48 módulos y los 9 diseños de ejercicio funcionando, hitos M2–M6 del
plan), **recuérdale al usuario las decisiones que dejó para el final**, antes de pasar a pruebas con niños y publicación:

1. Responsable y medio de contacto del aviso a las familias (hoy son marcadores en `screens/onboarding.py`).
2. Quiénes forman el equipo: docente asesor, ilustración y voz.
3. Fecha de inicio para convertir las semanas del plan en fechas reales.
