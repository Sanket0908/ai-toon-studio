import shutil
import subprocess
import sys
import time
from pathlib import Path

from gradio_client import Client, handle_file

V2 = Path(__file__).resolve().parent
sys.path.insert(0, str(V2.parents[2] / "engines" / "ai_video"))
from hf_space import token  # noqa: E402

PROMPTS = {
    1: "The huge dragon lands and spreads its wings as lightning flashes. The frightened kitten ducks behind the fountain, clutching his lantern. Snow blows across the square.",
    2: "The kitten slowly peeks out from behind the fountain. The dragon lowers its head sadly and gently opens its claws, revealing the glowing golden egg. Slow camera movement.",
    3: "The dragon exhales only a weak puff of cold smoke toward the egg. Frost spreads over the egg and its golden light flickers. A tear falls from the dragon's eye.",
    4: "The shivering kitten looks down at his lantern, then bravely walks forward out from behind the fountain toward the dragon. Gentle tracking camera.",
    5: "The dragon lowers its head protectively over the egg. The kitten stops and slowly offers his lantern. The dragon's expression softens, and the kitten places the lantern beside the egg.",
    6: "A violent gust of wind and snow knocks the lantern over. The lantern flame goes out and the golden egg becomes dark. The kitten and dragon freeze in shock.",
    7: "The kitten unwraps his red scarf and wraps it around the golden egg, then hugs the egg. The dragon gently closes its wings around the kitten and the egg.",
    8: "The golden egg cracks open and a tiny golden baby dragon emerges and hugs the kitten. The baby sneezes a tiny flame that lights the lantern. Warm golden light fills the scene.",
    9: "In the calm morning, the kitten walks a few steps away carrying his lantern. The tiny golden baby dragon runs after him and gently tugs the kitten's tail.",
    10: "The big dragon gently lowers its wing toward the kitten. The baby dragon waves happily. The kitten smiles with happy tears and steps toward the dragon's wing.",
    11: "The sleeping kitten and baby dragon breathe peacefully together under the big dragon's wing. The big dragon closes its eyes contentedly. The camera slowly pulls back. Warm peaceful sunset.",
}


def main():
    failures = {}
    deadline = time.time() + 1800
    while time.time() < deadline:
        pending = [n for n in PROMPTS if not (V2 / "raw" / f"clip{n:02d}.mp4").exists()]
        if not pending:
            print("[animate] all clips done", flush=True)
            return
        ready = [
            n for n in pending
            if (p := V2 / "art" / f"shot{n:02d}.png").exists() and time.time() - p.stat().st_mtime > 3
        ]
        if not ready:
            time.sleep(5)
            continue
        n = ready[0]
        source = Path(f"/tmp/dragon_v2_{n:02d}.jpg")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(V2 / "art" / f"shot{n:02d}.png"),
             "-vf", "scale=720:-2", "-q:v", "2", str(source)],
            check=True,
        )
        try:
            client = Client("https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space", token=token(), verbose=False)
            result = client.predict(
                input_image=handle_file(str(source)),
                prompt="Pixar style 3D animation, consistent characters, smooth gentle cinematic motion. " + PROMPTS[n],
                duration_seconds=4,
                steps=4,
                api_name="/generate_video",
            )
            media = result[0] if isinstance(result, (list, tuple)) else result
            if isinstance(media, dict):
                media = media.get("video") or media.get("path")
            shutil.copy(media, V2 / "raw" / f"clip{n:02d}.mp4")
            print(f"[animate] saved clip{n:02d}", flush=True)
        except Exception as e:
            print(f"[animate] clip{n:02d} failed: {type(e).__name__}: {e}", flush=True)
            failures[n] = failures.get(n, 0) + 1
            if failures[n] >= 3 or "quota" in str(e).lower():
                return
            time.sleep(4)
    print("[animate] timed out", flush=True)


if __name__ == "__main__":
    main()
