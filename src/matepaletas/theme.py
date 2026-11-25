"""Tokens del sistema de diseño (documento 2.4)."""
import flet as ft

C = {
    "brand": "#2F80ED", "brand_dark": "#1E5FB8", "brand_soft": "#E4F0FF",
    "sky": "#EAF6FF", "bg": "#F5F9FF", "surface": "#FFFFFF",
    "text": "#20344D", "text2": "#5D7087", "outline": "#2B3A55", "border": "#D9E5F2",
    "tile": "#FFD166", "tile_edge": "#E5A93B", "disabled": "#C9D3DE",
}
AREA = {
    "numbers": ("#E9F7EF", "#3FAF7A", "123"), "addition": ("#E4F0FF", "#2F80ED", "+"),
    "subtraction": ("#FFE8E2", "#E98270", "−"), "multiplication": ("#EEE8FF", "#8C70D6", "×"),
    "division": ("#DFF6F3", "#35AFA3", "÷"), "fractions": ("#FFF3D5", "#D99B25", "½"),
}
# Familias por peso (los TTF van en assets/fonts).
FONTS = {
    "Nunito": "fonts/Nunito-Regular.ttf", "NunitoSemiBold": "fonts/Nunito-SemiBold.ttf",
    "NunitoBold": "fonts/Nunito-Bold.ttf", "NunitoExtraBold": "fonts/Nunito-ExtraBold.ttf",
    "NunitoBlack": "fonts/Nunito-Black.ttf",
}
# estilo → (tamaño, familia)
TS = {
    "display": (34, "NunitoBlack"), "title": (28, "NunitoExtraBold"), "op": (44, "NunitoBlack"),
    "tile": (40, "NunitoExtraBold"), "prompt": (24, "NunitoBold"), "body": (18, "NunitoSemiBold"), "strong": (18, "NunitoExtraBold"),
    "button": (20, "NunitoExtraBold"), "label": (16, "NunitoBold"), "small": (14, "NunitoSemiBold"),
}
MAX_WIDTH = 720
PAD = 20
SCENE_HEIGHT = 330


def text(value: str, style: str = "body", color: str = "text", align: ft.TextAlign | None = None, **kw) -> ft.Text:
    size, family = TS[style]
    return ft.Text(value, size=size, font_family=family, color=C.get(color, color),
                   text_align=align or ft.TextAlign.START, **kw)


def soft_shadow() -> ft.BoxShadow:
    return ft.BoxShadow(blur_radius=18, color="#1A20344D", offset=ft.Offset(0, 6))


def edge_shadow(color: str) -> ft.BoxShadow:
    """Relieve inferior de botones y fichas."""
    return ft.BoxShadow(blur_radius=0, color=color, offset=ft.Offset(0, 6))


def apply_theme(page: ft.Page) -> None:
    page.fonts = FONTS
    page.theme = ft.Theme(font_family="NunitoSemiBold", color_scheme_seed=C["brand"])
    page.theme_mode = ft.ThemeMode.LIGHT
    page.bgcolor = C["bg"]
    page.title = "MatePaletas"
