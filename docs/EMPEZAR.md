# Empezar a programar MatePaletas con Claude Code

Guía paso a paso para abrir el proyecto por primera vez y las primeras tareas en orden.

## 1. Lo que necesitas instalar (una sola vez)

| Programa | Para qué | Dónde |
|---|---|---|
| **Docker Desktop** | Corre la app, las pruebas, el APK y la voz sin instalar Python ni Android | docker.com → Docker Desktop |
| **Visual Studio Code** | Editor; abre el proyecto dentro del contenedor | code.visualstudio.com |
| Extensión **Dev Containers** de VS Code | «Reopen in Container» | Pestaña Extensiones de VS Code |
| **Git** | Guardar versiones (ya viene en Mac y en el contenedor; en Windows: git-scm.com) | — |
| Cuenta de **Claude** con acceso a Claude Code | El agente que programa contigo | claude.ai |

> En Windows, Docker Desktop pide activar WSL 2: acepta y reinicia. Guarda el proyecto dentro de tu carpeta de usuario
> (por ejemplo `C:\Users\tu-nombre\proyectos\matepaletas`), no en OneDrive ni en una ruta con muchos acentos.

## 2. Abrir el proyecto

1. Descomprime `MatePaletas-app.zip`. Queda una carpeta `matepaletas` que ya es un repositorio de git con su historial.
2. Abre **Docker Desktop** y espera a que diga *Engine running*.
3. Abre **VS Code** → *File → Open Folder…* → elige la carpeta `matepaletas`.
4. VS Code muestra «Folder contains a Dev Container configuration file». Pulsa **Reopen in Container**
   (o `F1` → *Dev Containers: Reopen in Container*). La primera vez tarda unos minutos: arma la imagen con Python 3.12,
   Flet 1.1.3, Node y Claude Code.
5. Abre una terminal en VS Code (*Terminal → New Terminal*). Ya estás dentro del contenedor, en `/app`.

## 3. Comprobar que todo funciona

```bash
pytest -q                                   # debe decir: 61 passed, 1 skipped
flet run --web --host 0.0.0.0 --port 8550 src/main.py
```

Abre http://localhost:8550 en tu navegador (con F12 → modo dispositivo puedes verla como teléfono). `Ctrl+C` la detiene.

## 4. Abrir Claude Code

En la misma terminal:

```bash
claude
```

La primera vez te pide iniciar sesión con tu cuenta de Claude. Claude Code lee `CLAUDE.md` solo: ya conoce la
arquitectura, las reglas pedagógicas, la privacidad, los comandos y las diferencias de Flet 1.x.

**Sin VS Code:** con Claude Code instalado en tu equipo, abre una terminal en la carpeta y ejecuta `claude`. Las pruebas
corren con `docker compose run --rm test` y la vista con `docker compose up web`.

## 5. Primeras tareas, en orden (copia y pega en Claude Code)

1. **Ubicarse.**
   «Lee CLAUDE.md, docs/PLAN_IMPLEMENTACION.md y la sección «Dónde estamos». Dime en 5 líneas el estado y la siguiente tarea.»
2. **Voz provisional para probar.** En una terminal aparte, fuera de Claude Code: `docker compose run --rm audio`
   (genera los 622 clips con Piper). Luego: «Abre la app web y confirma que el botón 🔊 reproduce consigna, pista y solución.»
3. **M1 · Android.** `/compilar-apk`. Instala el APK en un teléfono o en un emulador (`flet emulators`) y anota arranque,
   tamaño, permisos y si se oyen cortes entre clips.
4. **Ola A de contenido (16 módulos con los dibujos actuales).** Uno por uno:
   «/nuevo-modulo p3_addition_01». Al terminar cada uno: `/verificar` y commit. Marca su estado en Notion (base «Módulos 1.0»).
5. **M3 · Dibujos nuevos.** «/nuevo-visual place_value», luego `number_line` y `rows_columns`. El diseño de referencia
   está en Figma (componente «Dibujo de ejercicio») y en `design/figma-plugin/src/15_visuals.js`.
6. **Antes de cada entrega:** «Usa el agente revisor-privacidad» y `/compilar-apk`.

## 6. Reglas de trabajo con Claude Code

- Una tarea por conversación y una rama corta por tarea (`git switch -c ola-a/p3-addition-01`).
- Pide siempre `/verificar` antes del commit. Las pruebas deben quedar en verde.
- Si Claude Code propone cambiar un texto de `narration.json` o `templates.json`, recuerda que ese clip ya está en el
  guion de grabación: se vuelve a generar (`python tools/generar_audio.py --forzar --solo <clave>`) o a grabar.
- Para subir a GitHub: crea un repositorio privado y `git remote add origin …` y `git push -u origin main`
  (Claude Code te pedirá confirmación para el push). GitHub Actions correrá las pruebas solo.

## 7. Pendiente de decidir (al terminar la programación)

Claude Code te lo recordará al cerrar los hitos M2–M6: responsable y contacto del aviso a las familias, equipo
(docente, ilustración y voz) y fecha de inicio del plan.
