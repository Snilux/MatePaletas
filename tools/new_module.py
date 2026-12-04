"""Crea el esqueleto JSON de un módulo del manifiesto para empezar a escribirlo.

Uso: python tools/new_module.py g1_addition_01
Después: completar datos, validar con `pytest tests/test_content.py` y pedir revisión docente.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from matepaletas.logic.content_loader import STAGES, Content  # noqa: E402


def main(module_id: str) -> None:
    c = Content()
    entry, area = c.module_entry(module_id), c.area_of(module_id)
    path = c.module_path(module_id)
    if path.exists():
        sys.exit(f"Ya existe: {path}")
    grade = module_id.split("_")[0]
    data = {
        "id": module_id, "grade": grade, "area": area["id"], "order": int(module_id[-2:]), "title": entry["title"],
        "sep_reference": "COMPLETAR: fase · contenido · grado", "tags": entry.get("tags", []), "version": 1,
        "explanation": {"text": "COMPLETAR", "audio": f"modules/{module_id}_explanation",
                        "visual": {"layout": "groups", "object": "orange", "groups": [3, 2]}, "mascot_pose": "pointing"},
        "guided_example": {"visual": {"layout": "groups", "object": "apple", "groups": [2, 2]},
                           "steps": [{"text": "COMPLETAR", "audio": f"modules/{module_id}_ex_{i}", "highlight": "count_all"}
                                     for i in (1, 2, 3)]},
        "exercises": [{"id": f"{module_id}_e{i + 1:02d}", "type": "count_objects", "stage": st, "input": "tiles",
                       "quantities": [3, 2], "visual": {"layout": "groups", "object": "orange"},
                       "options": [4, 5, 6], "answer": 5} for i, st in enumerate(STAGES)],
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Creado {path}")


if __name__ == "__main__":
    main(sys.argv[1])
