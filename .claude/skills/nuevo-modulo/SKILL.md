---
name: nuevo-modulo
description: Escribe el contenido de un módulo del manifiesto (explicación, ejemplo guiado y 10 ejercicios) y lo deja validado. Úsala cuando haya que producir uno de los 48 módulos de la entrega 1.0.
argument-hint: [module_id, p. ej. g1_addition_01]
allowed-tools: Read Edit Write Bash(python tools/*) Bash(pytest *)
---

Produce el módulo `$ARGUMENTS`.

1. Lee su entrada en `src/matepaletas/content/manifest.json` (título, área, tags) y, en
   `docs/Especificacion_MatePaletas.md`, §5.2–5.4 (estructura, pista, contenidos del grado) y §11 (formato).
2. Mira un módulo completo del mismo tipo como modelo (`content/g1/addition/g1_addition_02.json`,
   `content/p3/numbers/p3_numbers_01.json`, `content/p3/subtraction/p3_subtraction_01.json`,
   `content/g2/division/g2_division_01.json`).
3. Crea el esqueleto: `python tools/new_module.py $ARGUMENTS` y reemplaza todo lo que diga `COMPLETAR`.
4. Reglas que no se negocian:
   - 10 ejercicios en etapas 2-3-3-2; dificultad creciente; 9 y 10 con `story` (situación cotidiana).
   - Solo datos en los ejercicios: consigna, pista, solución e historia salen de `templates.json`, que ya tiene las
     plantillas de los 12 tipos. Usa las existentes: una plantilla nueva obliga a grabar audio nuevo.
   - 3 fichas (2 en sí/no o comparación). Distractores = errores típicos del tema (contar de más o de menos,
     no llevar, confundir decenas con unidades), nunca al azar. Respuesta dentro del rango del grado.
   - Sin repetir el mismo ejercicio; variar objetos solo entre los que existen en `OBJECTS` y `src/assets/objects/`.
   - Explicación y los 3 pasos del ejemplo guiado: cópialos tal cual de `content/narration.json` (ya están en el guion
     de grabación). Los datos del ejemplo visual deben coincidir con lo que dicen los pasos.
   - Si el módulo necesita un `layout` o `type` que aún no existe, detente y usa `/nuevo-visual` primero.
5. Valida: `pytest -q tests/test_content.py` (el hook también lo corre al guardar).
6. Pide al agente `revisor-pedagogico` que revise el archivo y corrige lo que señale.
7. Actualiza el guion: `python tools/audio_script.py > guion_audio.csv` y di cuántos clips nuevos requiere.
8. Resume: qué enseña el módulo, distractores usados y lo que queda para la revisión docente humana.
