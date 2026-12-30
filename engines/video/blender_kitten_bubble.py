"""Compatibility entry point. Use npm run blender -- kitten_bubble <episode-id>."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).resolve().parents[1] / "blender" / "scenes" / "kitten_bubble.py"), run_name="__main__")
