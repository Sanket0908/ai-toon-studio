# Local cartoon engine

Creates original 2D cartoons locally in English and Hindi. ElevenLabs generates expressive narration within its free allowance, with local Kokoro as a fallback. The engine synthesizes music and sound effects, and Canvas and FFmpeg render 1080×1920 vertical videos or 1920×1080 landscape videos at 30 fps.

## Create an episode

Generate a bilingual draft from a topic using Gemini. The writer follows `config/story_rules.md`, opens on a moving face or body, plants a clue, and rejects lecture endings:

```sh
npm run cartoon:new -- --topic "Why is Mars red?" --category kids/cats
```

Or create an editable starter script completely offline:

```sh
npm run cartoon:new -- --template --slug my-story
npm run cartoon:new -- --template --slug my-long-story --aspect 16:9
```

Use `--lang en` or `--lang hi` to create a single-language episode. Each episode gets its own folder under `videos/`. Use `--category kids/cats` or another category to distribute episodes, for example `videos/kids/cats/<episode-id>/`. Pass that relative path, `kids/cats/<episode-id>`, to the cartoon command.

## Preview and render

```sh
npm run cartoon -- <episode-id> --check
npm run cartoon -- <episode-id> --preview
npm run cartoon -- <episode-id> --draft --lang=en
npm run cartoon -- <episode-id> --approve
```

- `--check` validates the script without generating audio.
- `--preview` creates a contact sheet and a cover.
- `--draft` creates a half-size `draft.mp4`.
- `--approve` approves a reviewed draft and renders the final video.

Add `--lang=en` or `--lang=hi` to render one language. By default, all languages in the script are rendered.

Final files are saved in `videos/<episode-id>/<lang>/`: `final.mp4`, `cover.png`, `captions.srt`, `contact-sheet.jpg`, and `upload.md`. Narration is cached and regenerated when its text or voice changes.

## Write scenes without code

Set `"film": "story"` in `script.json`. Each shot describes its own scene:

```json
{
  "narration": {
    "en": "Look! I can jump so high on the Moon!",
    "hi": "देखो! मैं चाँद पर कितना ऊँचा कूद सकता हूँ!"
  },
  "speaker": "kabir",
  "mood": "happy",
  "effect": "boing",
  "stage": {
    "background": "moon",
    "actors": [
      {"character": "kabir", "action": "jump", "emotion": "joy"}
    ],
    "props": [
      {"type": "earth"}
    ],
    "label": {"en": "THE MOON", "hi": "चाँद"},
    "fx": "sparkles"
  }
}
```

Use up to three actors and three props per scene. `speaker` can be `narrator` or a character; only the speaking character moves its mouth. Props accept an optional `position` (`top`, `bottom`, `left`, `center`, `right`) and `scale` (0.2–2).

Set `"animation": "enhanced"` for the current canvas format. Shot one uses a punch-in so frame one is already moving. Later shots drift left, right, or wide, and a new punch lands near each ten-second mark. The speaking character steps forward and the listeners look toward that speaker.

All available characters, voices, backgrounds, props, actions, and effects are listed in `config/cartoon.json`. Set `aspect` to `9:16` or `16:9`. The optional `thumbnail` object selects a `shot` and its cover `text`.

## Voices

The default `voiceProfile` in `config/cartoon.json` is `natural`, which uses the ElevenLabs voices listed under `naturalVoices` and `naturalCharacterVoices`. It checks that the account is on the free tier before generating speech. If the allowance runs out or the service is unavailable, the engine uses local Kokoro voices and retries the expressive voices on a later build.

Add `"delivery": "excited"` to a shot to direct the performance. Other examples are `curious`, `nervously`, `annoyed`, and `whispers`. Set the episode's `musicVolume` between 0 and 1 to adjust background audio. Set an episode's `"voiceProfile": "local"` to use offline Kokoro narration.

Set an episode's `"voiceProfile": "gemini"` for expressive Gemini speech, configured under `geminiVoices` in `config/cartoon.json`.

ElevenLabs' free plan is intended for non-commercial use and requires attribution.

## Files

- `create.py`: creates episodes from a template or generated story.
- `story_check.py`: rejects flat, preachy, or lecture-like generated scripts.
- `performance.cjs`: anticipation, emphasis, and settle for character acting.
- `template.json`: starter episode.
- `stage.cjs`: reusable scenes and script validation.
- `kit.cjs`: shared drawing functions, characters, planets, and props.
- `audio.py`: narration, word timings, captions, music, and sound effects.
- `render.cjs`: rendering, animated captions, covers, and encoding.
- `build.cjs`: runs the complete pipeline.
- `films/`: custom animations for the black-hole and Venus episodes.

For a fully custom episode, set `"film": "custom"` and create `videos/<episode-id>/film.cjs` exporting `draw(k, index, progress, time, voiceLevel)`. Existing films in `films/` are examples. Custom films use portrait coordinates; landscape exports center that portrait scene over a blurred background.

Fonts currently use macOS system fonts. The workflow was inspired by [PrajsRamteke/video-creator](https://github.com/PrajsRamteke/video-creator); this engine's code and artwork are original.

## Vehicle adventure scenes

The reusable `vehicle-adventure.cjs` module provides layered scenery, animated vehicle suspension, optional facial expressions, varied camera/action sequences, props and Hindi word-timed counting. The `little-tractor-school-bus` and `little-tractor-runaway-apples` episodes show the pattern. Use `strictVoice: true` in a script to prevent automatic voice fallback. Review each episode before publishing; free-tier ElevenLabs audio requires title attribution and non-commercial use.

### Offline KittenTTS

Use `voiceProfile: "kitten"` for the opt-in offline KittenTTS 2 Mini voice engine. Model and voice packs are Apache-2.0: https://huggingface.co/KittenML/kitten-tts-2-mini . The isolated runtime is in `engines/voice/runtime/kitten-local`; it uses the official KittenML Python library and CPU ONNX. Hindi voices are Priya, Ananya, Arjun and Vikram. No cloud speech credits or voice cloning. Existing episodes retain their existing voice profile.
