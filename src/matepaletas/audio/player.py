"""Narración a demanda y efectos (D-12). Encadena clips locales; si falta un clip, lo omite."""
from __future__ import annotations

import logging
from pathlib import Path

import flet as ft

try:  # flet-audio es una extensión; en pruebas puede no estar.
    import flet_audio as fa
except ImportError:  # pragma: no cover
    fa = None

log = logging.getLogger(__name__)
ASSETS = Path(__file__).resolve().parents[2] / "assets"


class Narrator:
    def __init__(self, page: ft.Page | None, assets_dir: Path = ASSETS):
        self.page = page
        self.assets = assets_dir
        self.queue: list[str] = []
        self.voice = None
        self.fx = None
        if page is not None and fa is not None:
            self.voice = fa.Audio(on_state_change=self._on_state)
            self.fx = fa.Audio()
            page.services.append(self.voice)
            page.services.append(self.fx)

    def _file(self, key: str) -> str | None:
        rel = f"audio/{key}.mp3"
        return rel if (self.assets / rel).exists() else None

    def available(self, keys: list[str]) -> list[str]:
        files = [self._file(k) for k in keys]
        missing = [k for k, f in zip(keys, files) if f is None]
        if missing:
            log.debug("Clips sin grabar: %s", missing)
        return [f for f in files if f]

    def say(self, keys: list[str]) -> bool:
        """Reproduce una frase compuesta. Devuelve False si no hay ningún clip grabado."""
        files = self.available(keys)
        if not files or self.voice is None:
            return False
        self.queue = files[1:]
        self._play(self.voice, files[0])
        return True

    def effect(self, key: str, enabled: bool) -> None:
        f = self._file(f"fx/{key}") if enabled else None
        if f and self.fx is not None:
            self._play(self.fx, f)

    def _play(self, player, src: str) -> None:
        player.src = src

        async def go():
            try:
                await player.play()
            except Exception as exc:  # nunca se muestra un error técnico al niño
                log.debug("audio: %s", exc)
        self.page.run_task(go)

    def _on_state(self, e) -> None:
        if fa is not None and getattr(e, "state", None) == fa.AudioState.COMPLETED and self.queue:
            nxt = self.queue.pop(0)
            self._play(self.voice, nxt)

    def stop(self) -> None:
        self.queue = []
        if self.voice is not None and self.page is not None:
            async def go():
                try:
                    await self.voice.pause()
                except Exception:
                    pass
            self.page.run_task(go)
