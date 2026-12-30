import shutil
import subprocess
import sys
import time
from pathlib import Path

from gradio_client import Client, handle_file

VIDEO = Path(__file__).resolve().parent
sys.path.insert(0, str(VIDEO.parents[1] / "engines" / "ai_video"))
from hf_space import token  # noqa: E402

PROMPTS = {
    2: "The dragon stumbles slightly and slowly opens its claws to reveal the glowing golden egg. The egg's light flickers. The kitten peeks from behind the fountain, ears twitching. Slow camera push-in.",
    3: "The dragon exhales toward the golden egg, but only a weak puff of cold smoke comes out. Frost spreads over the egg and its light dims. A tear rolls from the dragon's sad eye. The kitten watches with concern.",
    4: "The kitten looks down at his glowing lantern, then looks up toward the dragon. He takes a brave breath and starts walking forward through the snow. Gentle tracking camera.",
    5: "The dragon lowers its huge head close to the kitten and bares its teeth. The kitten freezes, trembling. Then the kitten slowly places his lantern in the snow beside the golden egg.",
    6: "A strong gust of wind blows snow across the scene and opens the lantern door. The lantern flame shrinks to a tiny ember. The golden egg's light fades. The kitten and dragon react with wide-eyed panic.",
    7: "The kitten cups his paws around the lantern and blows gently. The dragon curls its wings around the kitten and the egg. The flame grows into a warm golden glow, and the egg begins to crack with light.",
    8: "The tiny golden baby dragon happily hugs the kitten's face. The big dragon gently nuzzles them. The baby dragon sneezes a tiny harmless puff of flame, and the kitten laughs and lifts the baby onto his shoulders. Warm sunrise, camera slowly pulls back.",
}


def main():
    host = "https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space"
    client = Client(host, token=token(), verbose=False)
    (VIDEO / "raw").mkdir(exist_ok=True)
    deadline = time.time() + 1500
    failures = {}
    while time.time() < deadline:
        pending = [n for n in PROMPTS if not (VIDEO / "raw" / f"clip{n:02d}.mp4").exists()]
        if not pending:
            print("[animate] all clips done", flush=True)
            return
        ready = [
            n for n in pending
            if (p := VIDEO / "art" / f"shot{n:02d}.png").exists() and time.time() - p.stat().st_mtime > 3
        ]
        if not ready:
            time.sleep(5)
            continue
        n = ready[0]
        try:
            source = Path("/tmp") / f"dragon_shot{n:02d}.jpg"
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(VIDEO / "art" / f"shot{n:02d}.png"),
                 "-vf", "scale=720:-2", "-q:v", "2", str(source)], check=True,
            )
            result = client.predict(
                input_image=handle_file(str(source)),
                prompt="Pixar style 3D animation, consistent characters, smooth cinematic motion. " + PROMPTS[n],
                duration_seconds=5,
                api_name="/generate_video",
            )
            media = result[0] if isinstance(result, (list, tuple)) else result
            if isinstance(media, dict):
                media = media.get("video") or media.get("path")
            shutil.copy(media, VIDEO / "raw" / f"clip{n:02d}.mp4")
            print(f"[animate] saved clip{n:02d}", flush=True)
        except Exception as e:
            print(f"[animate] clip{n:02d} failed: {type(e).__name__}: {e}", flush=True)
            failures[n] = failures.get(n, 0) + 1
            if failures[n] >= 3 or "quota" in str(e).lower():
                return
            time.sleep(5)
    print("[animate] timed out", flush=True)


if __name__ == "__main__":
    main()
