"""Assemble the dragon story into English and Hindi vertical videos."""

import json
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, features

VIDEO = Path(__file__).resolve().parent
FONTS = {
    "en": "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf",
    "hi": "/System/Library/Fonts/Kohinoor.ttc",
}
# Seconds kept from each generated clip, avoiding later visual drift.
CUTS = [3.6, 3.8, 4.5, 2.8, 3.0, 3.6, 3.6, 3.6]
SPEED = [1.0, 1.0, 1.0, 1.0, 0.68, 0.85, 0.85, 0.85]


def run(args):
    subprocess.run([str(a) for a in args], check=True)


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout)


def caption(text, lang, out):
    text = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]", "", text).strip()
    font_path = FONTS[lang]
    if not Path(font_path).exists():
        font_path = "/System/Library/Fonts/Supplemental/Devanagari Sangam MN.ttc"
    font = ImageFont.truetype(font_path, 76)
    image = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    lines, current = [], ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=font) > 900 and current:
            lines.append(current)
            current = word
        else:
            current = trial
    if current:
        lines.append(current)
    if len(lines) == 2:
        words = text.split()
        options = [(" ".join(words[:i]), " ".join(words[i:])) for i in range(1, len(words))]
        lines = list(min(options, key=lambda pair: max(draw.textlength(s, font=font) for s in pair)))
    y = 210
    for line in lines:
        draw.text((540, y), line, font=font, fill="white", anchor="mt",
                  stroke_width=7, stroke_fill=(15, 15, 25, 255))
        y += 108
    image.save(out)


def main():
    script = json.loads((VIDEO / "script.json").read_text())
    clips = [VIDEO / "raw" / f"clip{i:02d}.mp4" for i in range(1, 9)]
    missing = [str(c) for c in clips if not c.exists()]
    if missing:
        raise SystemExit(f"Missing clips: {missing}")
    lengths = [min(cut, duration(c) / speed) for c, cut, speed in zip(clips, CUTS, SPEED)]
    starts = [sum(lengths[:i]) for i in range(len(lengths))]
    total = sum(lengths)

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        parts = []
        for i, (clip, length) in enumerate(zip(clips, lengths)):
            part = tmp / f"part{i}.mp4"
            run(["ffmpeg", "-v", "error", "-y", "-i", clip, "-t", f"{length:.3f}", "-an",
                 "-vf", f"setpts=PTS/{SPEED[i]},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.5,fps=30,setsar=1",
                 "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", part])
            parts.append(part)
        listing = tmp / "list.txt"
        listing.write_text("".join(f"file '{p}'\n" for p in parts))
        joined = tmp / "joined.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-c", "copy", joined])

        # Music sections follow the story: arrival and sadness, suspense, hopeful ending.
        sections = [
            ("music1.mp3", 0, starts[3]),
            ("music2.mp3", starts[3], starts[6]),
            ("music3.mp3", starts[6], total),
        ]
        inputs, filters, labels = [], [], []

        def add(path, start, length, volume, fade_in=0.15, fade_out=0.4):
            idx = len(inputs) // 2
            inputs.extend(["-i", str(path)])
            label = f"a{idx}"
            delay = round(start * 1000)
            filters.append(
                f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,"
                f"loudnorm=I=-20:TP=-2:LRA=11,apad,atrim=0:{length:.3f},"
                f"afade=t=in:st=0:d={fade_in},afade=t=out:st={max(0, length-fade_out):.3f}:d={fade_out},"
                f"volume={volume},adelay={delay}|{delay}[{label}]"
            )
            labels.append(f"[{label}]")

        for name, start, end in sections:
            add(VIDEO / "audio" / name, start, end - start, 0.65, 0.3, 0.6)
        for i, length in enumerate(lengths):
            add(VIDEO / "audio" / f"sfx{i+1:02d}.mp3", starts[i], length, 0.8 if i == 0 else 0.6)
        filters.append(
            "".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,"
            f"atrim=0:{total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]"
        )
        audio = VIDEO / "audio" / "mix.wav"
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters),
             "-map", "[out]", "-ar", "48000", audio])

        for lang in script["languages"]:
            out_dir = VIDEO / lang
            out_dir.mkdir(exist_ok=True)
            args = ["ffmpeg", "-v", "error", "-y", "-i", joined, "-i", audio]
            chain, last, idx = [], "0:v", 2
            for i, shot in enumerate(script["shots"]):
                text = shot["caption"].get(lang, "")
                if not text:
                    continue
                png = tmp / f"{lang}_{i}.png"
                caption(text, lang, png)
                args += ["-i", png]
                end = starts[i] + lengths[i]
                chain.append(f"[{last}][{idx}:v]overlay=0:0:enable='between(t,{starts[i]:.3f},{end:.3f})'[v{idx}]")
                last = f"v{idx}"
                idx += 1
            args += ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-map", "1:a",
                     "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                     "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", "-movflags", "+faststart",
                     out_dir / "final.mp4"]
            run(args)
            print(f"[assemble] {out_dir / 'final.mp4'} ({total:.1f}s)")

    (VIDEO / "timeline.json").write_text(json.dumps(
        {"duration": round(total, 3), "shots": [
            {"n": i + 1, "start": round(s, 3), "duration": round(l, 3)}
            for i, (s, l) in enumerate(zip(starts, lengths))
        ]}, indent=2))


if __name__ == "__main__":
    main()
