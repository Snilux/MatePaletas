# M1 — Validación en Android

> Hito del plan: `docs/PLAN_IMPLEMENTACION.md` §3, M1. Criterio de salida: sin permiso `INTERNET` ni `AD_ID`,
> abre en menos de 4 s, menos de 100 MB por ABI, audio encadenado sin huecos molestos.

## Estado (26-nov-2026): validación estática hecha, dispositivo real pendiente

Este entorno no tiene Android SDK/Docker disponibles para terminar `flet build apk` ni un teléfono/tableta para
medir. Lo que sí se pudo revisar sin dispositivo:

- **Permisos del manifiesto:** el `AndroidManifest.xml` generado por un build parcial anterior
  (`build/flutter/android/app/src/main/AndroidManifest.xml`, no versionado) tiene `android.permission.INTERNET`
  y `com.google.android.gms.permission.AD_ID` con `tools:node="remove"` — es decir, explícitamente **quitados**,
  no solo ausentes. `allowBackup="false"` y `fullBackupContent="false"` están presentes. Coincide con
  `pyproject.toml` (`[tool.flet.android.permission]`, `[tool.flet.android.manifest_application]`).
- **Tamaño de `src/assets`:** 12 MB (11 MB son los 623 clips de audio sintético). Esto no es el tamaño final del
  APK — falta el runtime de Python y el motor de Flutter por ABI —, pero descarta que el contenido propio sea el
  riesgo de tamaño.
- **No se generó ningún `.apk`** en este entorno: faltan arranque en frío, tamaño final por ABI y continuidad del
  audio encadenado. Estos tres solo se pueden medir en un dispositivo real.

**Pendiente antes de poder marcar M1 como cumplido de verdad:** instalar un APK en al menos un equipo de gama
baja y una tableta y llenar la tabla de abajo. Hasta entonces, el criterio de salida de M1 está **parcialmente**
verificado (permisos: sí; tamaño, arranque y audio: sin confirmar).

## Cómo generar los APK

```bash
docker compose run --rm apk
```

Genera un APK por arquitectura (`split_per_abi = true` en `pyproject.toml`) en `build/apk/`.
Para revisar el `AndroidManifest.xml` resultante antes de instalar:

```bash
unzip -p build/apk/app-arm64-v8a-release.apk AndroidManifest.xml | aapt2 dump xmltree --file AndroidManifest.xml -
# o, sin aapt2: busca "uses-permission" en build/<target>/android/app/src/main/AndroidManifest.xml
```

## Resultados por dispositivo

| Dispositivo | Versión de Android | RAM | APK (ABI) | Tamaño | Arranque en frío (3 mediciones) | Permisos del manifiesto | Audio encadenado: ¿cortes? ¿en qué frases? |
|---|---|---|---|---|---|---|---|
| | | | `arm64-v8a` | | 1: s · 2: s · 3: s | | |
| | | | `armeabi-v7a` | | 1: s · 2: s · 3: s | | |
| | | | `x86_64` | | 1: s · 2: s · 3: s | | |

> Agrega una fila por dispositivo probado (gama baja y tableta, mínimo). El "arranque en frío" se mide desde que se
> toca el ícono hasta que aparece la primera pantalla interactiva, cerrando la app de la lista de recientes antes de
> cada medición.

## Notas

- Permisos esperados: ninguno además de los que Android otorga por instalación (sin `INTERNET`, sin `AD_ID`).
  Cualquier permiso adicional en el manifiesto es un hallazgo a reportar aquí.
- Para el audio, prueba el flujo completo de un módulo (explicación → ejemplo → 10 ejercicios) y anota el id del
  módulo y la frase exacta donde se note un hueco o corte.
- Si el arranque pasa de 4 s o un APK pasa de 100 MB, anótalo como hallazgo y vuelve a `docs/PLAN_IMPLEMENTACION.md`
  §8 (Riesgos) para la respuesta sugerida.
