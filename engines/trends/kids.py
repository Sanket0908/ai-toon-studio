"""Research popular funny kids' videos on YouTube across several categories."""
import argparse
import json
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

import yt_dlp

ROOT = Path(__file__).resolve().parents[2]
QUERIES = {
    "cats": ["funny cat cartoon for kids", "funny cat animation"],
    "animals": ["funny animals cartoon for kids", "funny dog cartoon"],
    "silly-objects": ["funny food cartoon for kids", "funny cartoon for kids"],
    "hindi": ["बच्चों के लिए मजेदार कार्टून", "funny hindi cartoon for kids"],
}
FILTERS = {
    "week": "EgIIAw==",
    "month": "EgIIBA==",
    "year": "EgIIBQ==",
    "all": None,
}


def search(job):
    category, query, window = job
    params = {"search_query": query}
    if FILTERS[window]:
        params["sp"] = FILTERS[window]
    url = "https://www.youtube.com/results?" + urllib.parse.urlencode(params)
    options = {
        "quiet": True, "no_warnings": True, "skip_download": True,
        "ignoreerrors": True, "extract_flat": True, "playlistend": 15,
    }
    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=False) or {}
    except Exception as error:
        print(f"[kids trends] {query}: {type(error).__name__}")
        return []
    results = []
    for entry in info.get("entries") or []:
        if not entry or not entry.get("id"):
            continue
        results.append({
            "id": entry["id"],
            "url": f"https://www.youtube.com/watch?v={entry['id']}",
            "title": entry.get("title") or "",
            "channel": entry.get("channel") or entry.get("uploader") or "",
            "views": entry.get("view_count"),
            "duration": entry.get("duration"),
            "category": category,
            "query": query,
        })
    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--window", choices=list(FILTERS), default="month")
    args = parser.parse_args()
    jobs = [(category, query, args.window)
            for category, queries in QUERIES.items() for query in queries]
    unique = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for results in pool.map(search, jobs):
            for video in results:
                unique.setdefault(video["id"], video)
    videos = sorted(unique.values(), key=lambda v: v["views"] or 0, reverse=True)
    out = ROOT / "trends" / "reports" / str(date.today())
    out.mkdir(parents=True, exist_ok=True)
    stem = f"kids-{args.window}"
    (out / f"{stem}.json").write_text(json.dumps(videos, ensure_ascii=False, indent=2) + "\n")

    lines = [
        f"# Funny kids' video research — {date.today()}", "",
        f"YouTube search window: {args.window}. Ranked by views among the returned search results.",
        "This is a search sample, not a complete ranking of all YouTube videos.", "",
        "| Category | Views | Duration | Channel | Video |",
        "| --- | ---: | ---: | --- | --- |",
    ]
    for v in videos:
        views = f"{v['views']:,}" if isinstance(v["views"], (int, float)) else "unknown"
        duration = f"{int(v['duration'])}s" if v["duration"] else "unknown"
        title = v["title"].replace("|", "/").replace("[", "(").replace("]", ")")
        channel = v["channel"].replace("|", "/")
        lines.append(f"| {v['category']} | {views} | {duration} | {channel} | [{title}]({v['url']}) |")
    report = out / f"{stem}.md"
    report.write_text("\n".join(lines) + "\n")
    print(f"{len(videos)} videos: {report.relative_to(ROOT)}")
    for v in videos[:25]:
        print(v["category"], v["views"], v["duration"], v["channel"], "|", v["title"], "|", v["url"])


if __name__ == "__main__":
    main()
