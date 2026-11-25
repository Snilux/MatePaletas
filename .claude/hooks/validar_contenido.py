"""Hook PostToolUse: si se editó un JSON de contenido, valida el contenido y devuelve los errores a Claude.

Claude Code envía por stdin un JSON con tool_input.file_path. Código de salida 2 = los errores van a Claude.
"""
import json
import os
import subprocess
import sys

data = json.load(sys.stdin)
path = (data.get("tool_input") or {}).get("file_path", "")
if "/content/" not in path.replace("\\", "/") or not path.endswith(".json"):
    sys.exit(0)

root = os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd())
r = subprocess.run([sys.executable, "-m", "pytest", "-q", "-x", "tests/test_content.py"],
                   cwd=root, capture_output=True, text=True)
if r.returncode != 0:
    print("La validación del contenido falló (tests/test_content.py):\n" + r.stdout[-3000:], file=sys.stderr)
    sys.exit(2)
