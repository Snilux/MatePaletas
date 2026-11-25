"""Punto de entrada de MatePaletas (flet run / flet build)."""
import flet as ft

from matepaletas.app import main

ft.run(main, assets_dir="assets")
