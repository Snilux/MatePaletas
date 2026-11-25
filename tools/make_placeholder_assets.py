"""Genera las ilustraciones provisionales (SVG) en src/assets.

Son marcadores de posición con el estilo acordado (contorno #2B3A55, un tono de sombra).
Se reemplazan por la ilustración final con los mismos nombres de archivo.
Uso: python tools/make_placeholder_assets.py
"""
from pathlib import Path

A = Path(__file__).resolve().parents[1] / "src" / "assets"
O = "#2B3A55"


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'


def mascot(mouth, extra):
    return svg(120, 150,
               f'<rect x="50" y="104" width="20" height="40" rx="8" fill="#F2C48D" stroke="{O}" stroke-width="4"/>'
               f'<rect x="18" y="6" width="84" height="106" rx="40" fill="#2F80ED" stroke="{O}" stroke-width="4"/>'
               '<path d="M34 32 Q38 20 52 16" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.6"/>'
               f'<ellipse cx="46" cy="56" rx="6" ry="8" fill="{O}"/><ellipse cx="74" cy="56" rx="6" ry="8" fill="{O}"/>'
               '<circle cx="47.5" cy="53" r="2" fill="#FFFFFF"/><circle cx="75.5" cy="53" r="2" fill="#FFFFFF"/>'
               '<ellipse cx="35" cy="72" rx="7" ry="4" fill="#FF8E7A" opacity="0.7"/><ellipse cx="85" cy="72" rx="7" ry="4" fill="#FF8E7A" opacity="0.7"/>'
               + mouth + extra)


SMILE = f'<path d="M48 74 Q60 86 72 74" stroke="{O}" stroke-width="4" fill="none" stroke-linecap="round"/>'
JOY = f'<path d="M46 72 Q60 94 74 72 Z" fill="{O}"/><path d="M52 80 Q60 86 68 80" fill="#FF8E7A"/>'
HMM = f'<path d="M52 80 Q60 76 68 80" stroke="{O}" stroke-width="4" fill="none" stroke-linecap="round"/>'


def arm(d, cx, cy):
    return (f'<path d="{d}" stroke="{O}" stroke-width="5" fill="none" stroke-linecap="round"/>'
            f'<circle cx="{cx}" cy="{cy}" r="7" fill="#2F80ED" stroke="{O}" stroke-width="4"/>')


POSES = {
    "greeting": mascot(SMILE, arm("M102 62 Q114 46 110 32", 110, 27)),
    "thinking": mascot(HMM, f'<circle cx="74" cy="96" r="7" fill="#2F80ED" stroke="{O}" stroke-width="4"/>'),
    "cheer": mascot(SMILE, arm("M102 62 Q114 46 110 32", 110, 27) + arm("M18 62 Q6 46 10 32", 10, 27)),
    "joy": mascot(JOY, arm("M102 62 Q116 52 114 38", 114, 34) + arm("M18 62 Q4 52 6 38", 6, 34)),
    "pointing": mascot(SMILE, arm("M102 70 L114 64", 115, 63)),
}
OBJECTS = {
    "orange": f'<circle cx="24" cy="26" r="18" fill="#FFA94D" stroke="{O}" stroke-width="3"/><path d="M24 9c2-4 7-5 10-3-2 4-6 5-10 3z" fill="#78C9A8" stroke="{O}" stroke-width="2"/>',
    "strawberry": f'<path d="M24 43C12 35 8 25 10 19c2-5 8-6 14-4 6-2 12-1 14 4 2 6-2 16-14 24z" fill="#FF6B6B" stroke="{O}" stroke-width="3"/><path d="M16 12l8 4 8-4-4 6h-8z" fill="#78C9A8" stroke="{O}" stroke-width="2"/><circle cx="19" cy="24" r="1.6" fill="#FFD166"/><circle cx="28" cy="27" r="1.6" fill="#FFD166"/><circle cx="23" cy="33" r="1.6" fill="#FFD166"/>',
    "apple": f'<circle cx="24" cy="27" r="17" fill="#F25C54" stroke="{O}" stroke-width="3"/><path d="M24 10v6" stroke="{O}" stroke-width="3" stroke-linecap="round"/><path d="M25 12c3-4 8-4 10-2-3 4-7 4-10 2z" fill="#78C9A8" stroke="{O}" stroke-width="2"/>',
    "cookie": f'<circle cx="24" cy="24" r="19" fill="#E5A93B" stroke="{O}" stroke-width="3"/><circle cx="17" cy="18" r="3" fill="#8B5E3C"/><circle cx="29" cy="21" r="3" fill="#8B5E3C"/><circle cx="21" cy="30" r="3" fill="#8B5E3C"/><circle cx="31" cy="31" r="2.5" fill="#8B5E3C"/>',
    "popsicle": f'<rect x="20" y="32" width="8" height="14" rx="3" fill="#F2C48D" stroke="{O}" stroke-width="2.5"/><rect x="11" y="3" width="26" height="33" rx="12" fill="#FF8E7A" stroke="{O}" stroke-width="3"/>',
    "plate": f'<ellipse cx="24" cy="30" rx="21" ry="10" fill="#FFFFFF" stroke="{O}" stroke-width="3"/><ellipse cx="24" cy="28" rx="13" ry="5" fill="#EDF4FC"/>',
    "friend": f'<circle cx="24" cy="16" r="10" fill="#FFD9B8" stroke="{O}" stroke-width="3"/><path d="M8 46c0-12 7-20 16-20s16 8 16 20z" fill="#65CDBB" stroke="{O}" stroke-width="3"/><circle cx="20" cy="15" r="1.8" fill="{O}"/><circle cx="28" cy="15" r="1.8" fill="{O}"/>',
}
SYM = {
    "heart": '<path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="C"/>',
    "hands": '<path d="M3 15c0-3 2-5 4-6l5 3 5-3c2 1 4 3 4 6v5H3z" fill="C"/><circle cx="8" cy="5" r="3" fill="C"/><circle cx="16" cy="5" r="3" fill="C"/>',
    "star": '<path d="M12 2l3 6.5 7 .8-5.2 4.7 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="C"/>',
    "backpack": '<path d="M7 7a5 5 0 0 1 10 0h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm2 0h6a3 3 0 0 0-6 0z" fill="C"/>',
    "snail": '<path d="M12 5a7 7 0 1 1-7 7 5 5 0 1 1 5 5 3 3 0 1 1 3-3" stroke="C" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    "gift": '<path d="M4 11h16v10H4zM3 7h18v4H3z" fill="C"/>',
}
VALUES = {"kindness": ("#FF8E7A", "heart"), "respect": ("#FFD166", "hands"), "honesty": ("#59B9F2", "star"),
          "responsibility": ("#FFB36B", "backpack"), "patience": ("#BBA7F2", "snail"), "solidarity": ("#65CDBB", "gift")}


def popsicle(col, sym, pending):
    body, line, sc = ("#EDF2F8", "#C9D3DE", "#C9D3DE") if pending else (col, O, "#FFFFFF")
    dash = ' stroke-dasharray="8 6"' if pending else ""
    stick = "#E6EDF5" if pending else "#F2C48D"
    return svg(90, 140,
               f'<rect x="36" y="96" width="18" height="40" rx="7" fill="{stick}" stroke="{line}" stroke-width="4"/>'
               f'<rect x="8" y="6" width="74" height="100" rx="34" fill="{body}" stroke="{line}" stroke-width="4"{dash}/>'
               f'<g transform="translate(25 34) scale(1.67)">{SYM[sym].replace(chr(34) + "C" + chr(34), chr(34) + sc + chr(34))}</g>')


def r(x, y, w, h, c, rx=0, st=0):
    s = f' stroke="{O}" stroke-width="{st}"' if st else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}"{s}/>'


def e(cx, cy, rx, ry, c, st=0):
    s = f' stroke="{O}" stroke-width="{st}"' if st else ""
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}"{s}/>'


def tree(x, y, s):
    return r(x + s * .42, y + s * .8, s * .16, s * .55, "#C99A6B", 0, 3) + e(x + s / 2, y + s / 2, s / 2, s / 2, "#78C9A8", 3)


def scene(kind):
    b = r(0, 0, 390, 360, "#EAF6FF") + r(0, 0, 390, 150, "#BFE3FF") + e(324, 54, 28, 28, "#FFD166")
    b += e(82, 63, 46, 15, "#FFFFFF") + e(96, 51, 30, 15, "#FFFFFF") + e(238, 87, 42, 13, "#FFFFFF")
    if kind != "garden":
        b += e(195, 287, 255, 65, "#A8DDA0", 3) + r(0, 290, 390, 70, "#A8DDA0")
    if kind == "plaza":
        b += tree(24, 140, 70) + tree(296, 140, 70) + r(150, 178, 90, 74, "#FFF3D5", 0, 3)
        b += f'<path d="M125 182 L195 126 L265 182 Z" fill="#FF8E7A" stroke="{O}" stroke-width="3"/>' + r(182, 206, 26, 46, "#E4F0FF", 4, 3)
    elif kind == "market":
        for x in (16, 140, 264):
            b += r(x + 6, 150, 6, 100, "#C99A6B", 0, 2) + r(x + 98, 150, 6, 100, "#C99A6B", 0, 2)
            b += "".join(r(x + i * 27.5, 144, 27.5, 30, "#FFFFFF" if i % 2 else "#FF8E7A", 0, 2) for i in range(4))
            b += r(x, 204, 110, 48, "#FFF3D5", 6, 3)
            b += "".join(e(x + 20 + i * 22, 200, 8, 8, c, 2) for i, c in enumerate(("#FFA94D", "#F25C54", "#FFD166", "#78C9A8")))
    elif kind == "ice_cream_shop":
        b += r(60, 120, 270, 132, "#FFFFFF", 8, 3) + "".join(r(60 + i * 27, 120, 27, 34, "#FFFFFF" if i % 2 else "#59B9F2", 0, 2) for i in range(10))
        b += r(176, 184, 40, 68, "#E4F0FF", 6, 3) + r(86, 176, 64, 44, "#BFE3FF", 6, 3) + r(242, 176, 64, 44, "#BFE3FF", 6, 3)
        b += r(188, 112, 14, 22, "#F2C48D", 4, 3) + r(174, 54, 42, 64, "#FF8E7A", 20, 3)
    elif kind == "park":
        b += tree(18, 130, 80) + tree(300, 140, 70) + e(195, 297, 165, 35, "#F3E2C3", 3)
        b += "".join(e(87 + i * 52, 295, 17, 15, "#FFFFFF", 3) for i in range(5))
        b += r(150, 214, 90, 14, "#C99A6B", 4, 3) + r(158, 228, 8, 20, "#C99A6B", 0, 2) + r(224, 228, 8, 20, "#C99A6B", 0, 2)
    elif kind == "garden":
        b += r(0, 200, 390, 160, "#A8DDA0") + "".join(r(x + 4, 186, 8, 44, "#FFFFFF", 2, 2) for x in range(0, 390, 40))
        b += r(0, 198, 390, 8, "#FFFFFF", 0, 2) + r(0, 236, 390, 124, "#C99A6B")
        b += "".join(e(30 + i * 41, 258 + k * 36, 12, 12, "#78C9A8", 2) for k in range(3) for i in range(9))
    elif kind == "picnic":
        b += tree(14, 130, 84) + tree(300, 136, 74)
        b += "".join(r(105 + i * 30, 252 + k * 26, 30, 26, "#FFFFFF" if (k + i) % 2 else "#FF8E7A", 0, 1.5) for k in range(3) for i in range(6))
        b += r(160, 214, 72, 42, "#E5A93B", 8, 3) + f'<path d="M171 216 A25 20 0 0 1 221 216" fill="none" stroke="{O}" stroke-width="4"/>'
    return svg(390, 360, b)


def main():
    for d in ("mascot", "objects", "popsicles", "scenes"):
        (A / d).mkdir(parents=True, exist_ok=True)
    for k, v in POSES.items():
        (A / "mascot" / f"{k}.svg").write_text(v, encoding="utf-8")
    for k, v in OBJECTS.items():
        (A / "objects" / f"{k}.svg").write_text(svg(48, 48, v), encoding="utf-8")
    for k, (c, s) in VALUES.items():
        (A / "popsicles" / f"{k}.svg").write_text(popsicle(c, s, False), encoding="utf-8")
        (A / "popsicles" / f"{k}_pending.svg").write_text(popsicle(c, s, True), encoding="utf-8")
    for k in ("plaza", "park", "market", "ice_cream_shop", "garden", "picnic"):
        (A / "scenes" / f"{k}.svg").write_text(scene(k), encoding="utf-8")
    (A / "icon.svg").write_text(svg(1024, 1024, f'<rect width="1024" height="1024" fill="#2F80ED"/><g transform="translate(272 152) scale(4)">{POSES["greeting"][POSES["greeting"].index(">") + 1:-6]}</g>'), encoding="utf-8")
    print("Ilustraciones provisionales generadas en", A)


if __name__ == "__main__":
    main()
