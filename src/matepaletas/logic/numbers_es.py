"""Números en español de México: texto y claves de audio para narrarlos.

La narración se compone con clips grabados una sola vez (D-17):
0–29 tienen palabra propia; 30–99 = decena + «y» + unidad; 100 = «cien»;
101–199 = «ciento» + resto; centenas con su propia palabra; 1000 = «mil».
"""

UNITS = [
    "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
    "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete",
    "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés",
    "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
]
TENS = {30: "treinta", 40: "cuarenta", 50: "cincuenta", 60: "sesenta",
        70: "setenta", 80: "ochenta", 90: "noventa"}
HUNDREDS = {100: "cien", 200: "doscientos", 300: "trescientos", 400: "cuatrocientos",
            500: "quinientos", 600: "seiscientos", 700: "setecientos",
            800: "ochocientos", 900: "novecientos"}
MAX_NUMBER = 1000


def _check(n: int) -> None:
    if not isinstance(n, int) or isinstance(n, bool) or n < 0 or n > MAX_NUMBER:
        raise ValueError(f"Solo se narran enteros de 0 a {MAX_NUMBER}: {n!r}")


def number_to_clips(n: int, gender: str | None = None) -> list[str]:
    """Claves de audio para decir `n`, por ejemplo 35 → ['num/30', 'word/y', 'num/5'].

    `gender` ('f' o 'm') se usa cuando el número va antes de un sustantivo: concuerda
    «un/una» (1, 21, 31…, 101) y las centenas femeninas («doscientas naranjas»).
    """
    _check(n)
    if n == MAX_NUMBER:
        return ["num/1000"]
    clips: list[str] = []
    hundreds, rest = divmod(n, 100)
    if hundreds:
        if hundreds == 1 and rest:
            clips.append("num/ciento")
        elif hundreds > 1 and gender == "f":
            clips.append(f"num/{hundreds * 100}_f")
        else:
            clips.append(f"num/{hundreds * 100}")
    if rest or not hundreds:
        if rest < 30:
            clips.append(f"num/{rest}")
        else:
            tens, unit = divmod(rest, 10)
            clips.append(f"num/{tens * 10}")
            if unit:
                clips += ["word/y", f"num/{unit}"]
    if gender in ("f", "m") and clips[-1] in ("num/1", "num/21"):
        clips[-1] = f"{clips[-1]}_{gender}"
    return clips


AGREEMENT = {"1_m": "un", "1_f": "una", "21_m": "veintiún", "21_f": "veintiuna",
             **{f"{h}_f": w[:-2] + "as" for h, w in HUNDREDS.items() if h > 100}}


def clip_word(key: str) -> str:
    """Texto que corresponde a una clave de número (para el guion de grabación)."""
    value = key.split("/", 1)[1]
    if value == "ciento":
        return "ciento"
    if value in AGREEMENT:
        return AGREEMENT[value]
    n = int(value)
    if n == MAX_NUMBER:
        return "mil"
    if n < 30:
        return UNITS[n]
    if n in TENS:
        return TENS[n]
    return HUNDREDS[n]


def number_to_words(n: int) -> str:
    """Texto completo: 35 → 'treinta y cinco', 115 → 'ciento quince'."""
    words = []
    for key in number_to_clips(n):
        words.append("y" if key == "word/y" else clip_word(key))
    return " ".join(words)


def all_number_clips() -> list[str]:
    """Todas las claves necesarias para narrar cualquier número de 0 a 1000."""
    keys = [f"num/{i}" for i in range(30)] + [f"num/{t}" for t in TENS]
    keys += ["num/ciento"] + [f"num/{h}" for h in HUNDREDS] + ["num/1000", "word/y"]
    keys += [f"num/{k}" for k in AGREEMENT]
    return keys
