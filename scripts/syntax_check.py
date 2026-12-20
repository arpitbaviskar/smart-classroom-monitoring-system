from pathlib import Path
import ast

source = Path("backend/main.py").read_text(encoding="utf-8")
ast.parse(source)
print("Python syntax check passed")
