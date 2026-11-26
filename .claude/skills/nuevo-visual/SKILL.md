---
name: nuevo-visual
description: Agrega un layout visual paramétrico (recta numérica, monedas, comparar, filas y columnas, bloques de valor posicional, columnas) o un tipo de ejercicio nuevo, de punta a punta con pruebas.
argument-hint: [nombre del layout o tipo, p. ej. number_line]
---

Implementa el layout o tipo `$ARGUMENTS`.

1. Lee §3 (identidad visual) y §11 (formato del contenido) de `docs/Especificacion_MatePaletas.md`, y
   `src/matepaletas/components/visual.py` para ver cómo están hechos `ten_frame`, `groups`, `remove` y `share_between`.
2. Contenido: agrega el nombre a `LAYOUTS` o `TYPES` en `logic/content_loader.py`, con sus campos obligatorios en
   la validación y la pista por defecto. Las plantillas ya existen en `content/templates.json` (y están grabadas):
   calcula en `exercise_values` las variables que piden ({c}, {t}, {u}, {s1}, {ord_clip}, {rel_clip}…).
3. Dibujo: una función en `components/visual.py` que reciba `values`, `phase` (`shown`/`hint`/`guided`) y `wide`
   (tableta). Reutiliza objetos, colores y radios de `theme.py`; nada de imágenes nuevas si se puede dibujar con
   contenedores. La pista resalta (números, agrupación, columna a revisar) sin usar rojo.
4. Pruebas: casos válidos e inválidos en `tests/test_content.py` y un render en `tests/test_ui_smoke.py`.
5. Míralo en el navegador (`docker compose up web` o `flet run --web --port 8550 src/main.py`) en teléfono y
   tableta, con un módulo de ejemplo que lo use, en las tres fases.
6. El diseño de referencia está en Figma (componente «Dibujo de ejercicio», sus 3 estados) y en
   `design/figma-plugin/src/15_visuals.js`. Si necesita ilustraciones nuevas, agrégalas a
   `design/figma-plugin/src/05_art.js` y ejecuta `node tools/export_art.js`.
