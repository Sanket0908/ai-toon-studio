"""Trends engine: search YouTube per niche, rank recent videos by views/day, write a report."""

import json
import statistics
import sys
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from pathlib import Path

import yt_dlp

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines"))

from audience import segments  # noqa: E402

CONFIG = json.loads((ROOT / "config" / "trend_queries.json").read_text())
UPLOAD_FILTER = {"week": "EgIIAw==", "month": "EgIIBA==", "year": "EgIIBQ=="}
SHORT_MAX_SECONDS = 180
QUIET = {"quiet": True, "no_warnings": True, "skip_download": True, "ignoreerrors": True}


def search(query: str) -> list[dict]:
    url = "https://www.youtube.com/results?" + urllib.parse.urlencode(
        {"search_query": query, "sp": UPLOAD_FILTER[CONFIG["window"]]}
    )
    with yt_dlp.YoutubeDL({**QUIET, "extract_flat": True, "playlistend": CONFIG["per_query"]}) as ydl:
        info = ydl.extract_info(url, download=False) or {}
    return [e for e in info.get("entries") or [] if e and e.get("id")]


def details(video_id: str) -> dict | None:
    with yt_dlp.YoutubeDL(QUIET) as ydl:
        info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)
    if not info or not info.get("upload_date"):
        return None
    age_days = max((date.today() - datetime.strptime(info["upload_date"], "%Y%m%d").date()).days, 1)
    views = info.get("view_count") or 0
    subs = info.get("channel_follower_count") or 0
    return {
        "id": video_id,
        "url": f"https://www.youtube.com/watch?v={video_id}",
        "title": info.get("title"),
        "channel": info.get("channel"),
        "channel_url": info.get("channel_url"),
        "subs": subs,
        "views": views,
        "likes": info.get("like_count") or 0,
        "comments": info.get("comment_count") or 0,
        "duration": info.get("duration") or 0,
        "is_short": (info.get("duration") or 0) <= SHORT_MAX_SECONDS,
        "language": info.get("language"),
        "upload_date": info["upload_date"],
        "age_days": age_days,
        "views_per_day": round(views / age_days),
        "outlier": round(views / max(subs, 1000), 2),
        "tags": (info.get("tags") or [])[:15],
    }


def summarize(videos: list[dict]) -> dict:
    if not videos:
        return {"count": 0}
    vpd = [v["views_per_day"] for v in videos]
    return {
        "count": len(videos),
        "median_views_per_day": round(statistics.median(vpd)),
        "top_views_per_day": max(vpd),
        "shorts_share": round(sum(v["is_short"] for v in videos) / len(videos), 2),
        "median_outlier": round(statistics.median(v["outlier"] for v in videos), 2),
    }


def fmt(n: float) -> str:
    for unit, size in (("M", 1e6), ("K", 1e3)):
        if n >= size:
            return f"{n / size:.1f}{unit}"
    return str(int(n))


def write_report(out_dir: Path, niches: dict[str, list[dict]]) -> Path:
    everything = {v["id"]: v for vids in niches.values() for v in vids}.values()
    top = sorted(everything, key=lambda v: v["views_per_day"], reverse=True)
    lines = [f"# Trends report — {date.today()} (uploads in last {CONFIG['window']})", "", "## Niches ranked by median views/day", "",
             "| Niche | Videos | Median views/day | Top views/day | Shorts share | Median views÷subs |", "|---|---|---|---|---|---|"]
    ranked = sorted(niches.items(), key=lambda kv: summarize(kv[1]).get("median_views_per_day", 0), reverse=True)
    for name, vids in ranked:
        s = summarize(vids)
        if s["count"]:
            lines.append(f"| {name} | {s['count']} | {fmt(s['median_views_per_day'])} | {fmt(s['top_views_per_day'])} | {int(s['shorts_share'] * 100)}% | {s['median_outlier']} |")
    lines += ["", "## Audiences ranked by median views/day", "",
              "| Audience | Videos | Median views/day | Top views/day | Shorts share |", "|---|---|---|---|---|"]
    by_audience: dict[str, list[dict]] = {}
    for v in everything:
        by_audience.setdefault(v.get("audience") or "untagged", []).append(v)
    for key, vids in sorted(by_audience.items(), key=lambda kv: summarize(kv[1])["median_views_per_day"], reverse=True):
        s = summarize(vids)
        label = segments.AUDIENCES.get(key, {}).get("label", key)
        lines.append(f"| {label} | {s['count']} | {fmt(s['median_views_per_day'])} | {fmt(s['top_views_per_day'])} | {int(s['shorts_share'] * 100)}% |")
    lines += ["", "## Top 30 videos by views/day", "", "| Views/day | Views | Age | Len | Subs | Channel | Title |", "|---|---|---|---|---|---|---|"]
    for v in top[:30]:
        title = (v["title"] or "").replace("|", "/")[:80]
        lines.append(f"| {fmt(v['views_per_day'])} | {fmt(v['views'])} | {v['age_days']}d | {v['duration']}s | {fmt(v['subs'])} | {v['channel']} | [{title}]({v['url']}) |")
    lines += ["", "## Breakout small channels (views ≥ 5× subs, <100K subs)", ""]
    for v in [v for v in top if v["outlier"] >= 5 and v["subs"] < 100_000][:15]:
        lines.append(f"- {fmt(v['views'])} views on {fmt(v['subs'])} subs — {v['channel']}: [{v['title']}]({v['url']})")
    path = out_dir / "report.md"
    path.write_text("\n".join(lines) + "\n")
    return path


def main() -> None:
    out_dir = ROOT / "trends" / "reports" / str(date.today())
    out_dir.mkdir(parents=True, exist_ok=True)

    niche_queries = dict(CONFIG["niches"])
    for key, seg in segments.active().items():
        niche_queries[f"aud:{key}"] = seg["queries"]

    niche_ids: dict[str, set[str]] = {}
    for niche, queries in niche_queries.items():
        ids: set[str] = set()
        for q in queries:
            ids.update(e["id"] for e in search(q))
        niche_ids[niche] = ids
        print(f"[trends] {niche}: {len(ids)} candidates")

    all_ids = sorted(set().union(*niche_ids.values()))
    with ThreadPoolExecutor(max_workers=12) as pool:
        info = {d["id"]: d for d in pool.map(details, all_ids) if d}
    for v in info.values():
        v["audience"] = segments.tag(v)
    print(f"[trends] fetched details for {len(info)}/{len(all_ids)} videos")

    niches = {n: [info[i] for i in ids if i in info] for n, ids in niche_ids.items()}
    (out_dir / "videos.json").write_text(json.dumps(niches, ensure_ascii=False, indent=2))
    print(f"[trends] report: {write_report(out_dir, niches).relative_to(ROOT)}")


if __name__ == "__main__":
    main()
