---
name: compilar-apk
description: Compila el APK de prueba en Docker y comprueba que cumple las reglas de privacidad y tamaño.
disable-model-invocation: true
allowed-tools: Bash(docker compose *) Bash(find *) Bash(grep *) Bash(du *) Bash(unzip *) Read
---

1. `docker compose run --rm test` debe pasar primero.
2. `docker compose run --rm apk`. La primera vez descarga Flutter, JDK 17 y el Android SDK en volúmenes de Docker
   (tarda; las siguientes son rápidas). Los APK quedan en `build/apk/`.
3. Revisa el manifiesto final: `find build -name AndroidManifest.xml -path "*merged*"` y confirma que **no** aparecen
   `android.permission.INTERNET` ni `com.google.android.gms.permission.AD_ID`, y que `allowBackup="false"`.
4. Tamaño por ABI con `du -h build/apk/*.apk` (objetivo < 100 MB).
5. Anota resultados (permisos, tamaños, versión de Flet y Flutter) en `docs/PLAN_IMPLEMENTACION.md`, hito M1.
6. Recuerda al usuario: instalar en un teléfono de gama baja y medir tiempo de arranque y huecos de audio.
