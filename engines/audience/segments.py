"""Audience engine: load audience segments and tag videos with the segment they most likely target."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AUDIENCES = json.loads((ROOT / "config" / "audiences.json").read_text())


def active() -> dict[str, dict]:
    return {k: v for k, v in AUDIENCES.items() if v.get("active")}


def tag(video: dict) -> str | None:
    """Best-matching segment by keyword hits in title + tags; ties broken by format fit."""
    haystack = " ".join([video.get("title") or "", *video.get("tags", [])]).lower()
    fmt = "short" if video.get("is_short") else "long"
    best, best_score = None, 0.0
    for key, seg in AUDIENCES.items():
        hits = sum(kw.lower() in haystack for kw in seg["trend_keywords"])
        if not hits:
            continue
        score = hits + (0.5 if fmt in seg["formats"] else 0)
        if score > best_score:
            best, best_score = key, score
    return best
