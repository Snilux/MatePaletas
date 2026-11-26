# MatePaletas: una imagen, tres usos (ver docker-compose.yml).
#   dev      → pruebas, vista web y entorno de Claude Code (devcontainer)
#   android  → flet build apk/aab (Flutter, JDK 17 y Android SDK se instalan en volúmenes la primera vez)

FROM python:3.12-slim-bookworm AS dev

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

RUN apt-get update \
 && apt-get install -y --no-install-recommends git curl ca-certificates unzip xz-utils zip procps \
 && rm -rf /var/lib/apt/lists/*

# Usuario sin privilegios (Claude Code no acepta --dangerously-skip-permissions como root).
ARG UID=1000
RUN useradd -m -u "${UID}" -s /bin/bash dev \
 # Carpeta de Claude Code creada aquí para que el volumen del contenedor de VS Code herede el dueño «dev».
 && mkdir -p /home/dev/.claude && chown -R dev:dev /home/dev

WORKDIR /app
# Solo pyproject primero: las dependencias se reinstalan únicamente cuando cambia este archivo.
COPY pyproject.toml ./
RUN pip install --upgrade pip && pip install --group dev

COPY --chown=dev:dev . .
USER dev
EXPOSE 8550
CMD ["pytest", "-q"]


FROM dev AS android
# flet build descarga Flutter (~/flutter), JDK 17 (~/java) y Android SDK (~/Android) si no existen.
# Se crean aquí para que los volúmenes con nombre hereden el dueño correcto y se reutilicen entre compilaciones.
USER root
RUN mkdir -p /home/dev/flutter /home/dev/java /home/dev/Android /home/dev/.gradle /home/dev/.pub-cache /home/dev/.flet \
 && chown -R dev:dev /home/dev
USER dev
CMD ["flet", "build", "apk", "--yes", "--no-rich-output", "-o", "build/apk"]


FROM dev AS audio
# Voz sintética para el guion (herramienta de desarrollo): Piper + ffmpeg.
USER root
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/* \
 && pip install "piper-tts>=1.3"
USER dev
CMD ["sh", "-c", "python -m piper.download_voices es_MX-claude-high --download-dir voces && python tools/generar_audio.py"]
