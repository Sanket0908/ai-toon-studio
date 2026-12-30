---
name: funny-kids-videos
description: Researches popular and trending YouTube videos for kids, such as funny cats, animals, and talking food, and creates original funny Hindi and English animated videos organized into category folders. Use when planning or making funny children's cartoons or researching kids' video trends for Tooniverse.
---

# Funny Kids' Videos

Create original, safe, funny animated Shorts for children aged about 4–10. Use popular YouTube videos to learn which formats attract viewers.

Project root: `/Users/sanket/personal/ai-toon-studio`. Run commands from there and read `engines/canvas/README.md`.

## 1. Research YouTube

```sh
.venv/bin/python engines/trends/kids.py --window month
.venv/bin/python engines/trends/kids.py --window all
```

The script searches cats, other animals, funny food and objects, and Hindi cartoons. It saves reports to `trends/reports/YYYY-MM-DD/kids-<window>.md` and `.json`. Add `--window week` for very recent uploads. Edit its `QUERIES` to explore other random topics.

- Compare recent high-view videos with all-time popular ones. Verify upload dates for the main references when freshness matters.
- Record the video links, view counts, and research date in each episode's `brief.md`.
- Identify reusable patterns: the opening visual, repetition, surprise, animal sounds, counting, disguise, or a final twist.
- Create original stories, dialogue, characters, and artwork inspired by those patterns. Do not reupload footage or copy another creator's characters, scripts, or music.
- Skip references involving bullying, danger, or inappropriate humor.

## 2. Organize every episode

Rotate themes across episodes:

- **Vehicles:** cars, trucks, tractors, bikes, buses, and rescue vehicles. Use races, teamwork, and funny mishaps.
- **Dolls and toys:** original dolls, dollhouses, tea parties, dress-up, and friendship stories.
- **Animals:** cats, dogs, farm animals, and wild animals.
- **Nursery rhymes:** original rhyming verses with a repeated chorus, counting, colors, and actions children can copy.
- **Silly food and objects:** everyday things with funny personalities.

These are suggested themes for all children; any child can enjoy any category. Use original doll designs rather than copying branded characters such as Barbie.

Distribute episodes by audience and category:

```text
videos/
├── kids/
│   ├── cats/<YYYY-MM-DD-slug>/
│   ├── dogs/<YYYY-MM-DD-slug>/
│   ├── animals/<YYYY-MM-DD-slug>/
│   ├── vehicles/<YYYY-MM-DD-slug>/
│   ├── dolls/<YYYY-MM-DD-slug>/
│   ├── nursery-rhymes/<YYYY-MM-DD-slug>/
│   └── silly-food/<YYYY-MM-DD-slug>/
├── teens-adults/
│   ├── comedy/
│   └── emotional-stories/
└── science/
```

Create another category when a new topic needs one. Give every video its own episode folder containing `brief.md`, `script.json`, optional `film.cjs`, and separate `hi/` and `en/` outputs. Never place a batch of videos directly in `videos/` or combine several episodes in one folder.

Pass the path relative to `videos/` to the cartoon command, for example:

```sh
npm run cartoon -- kids/cats/2026-12-26-cat-lion --lang=hi --lang=en
npm run cartoon:new -- --template --category kids/cats --slug my-cat-story
```

## 3. Write funny stories

Follow `config/story_rules.md`. Make 16–32 second vertical videos with 6–8 short scenes.

1. **Instant hook:** Open on a face or body already moving. Show the funniest or most surprising action in the first second.
2. **Simple goal:** A character wants to find something, help a friend, win a race, or reach a party.
3. **Wrong guess:** The first hiding place or plan fails. Plant one visible clue.
4. **Participation:** Invite children to count, point, guess, clap, or make an animal sound. Leave a short pause for them to respond.
5. **Reveal and payoff:** Use the clue. End on a happy action that can lead naturally back to the beginning.

Keep the story understandable with the sound off. Avoid long introductions, repeated explanations, lecture endings, and endings that leave the main question unresolved. A lost-object story needs a wrong hiding place and a surprising true place.

For nursery rhymes, write original short rhymes in both languages, using natural rhymes rather than literal translations. Repeat a simple chorus, synchronize character movements to the beat, and set `"musicStyle": "nursery"` for an original melodic background.

Use simple words, natural Hindi and English, playful repetition, and animal sounds. Keep humor kind: no dangerous imitation, scary threats, cruelty, or humiliation. Keep children's videos free of hidden product placement and purchase prompts.

Write the story first and wait for approval unless the user has already asked to make the videos.

## 4. Voices and animation

- Use the expressive default voices in `config/cartoon.json`, with distinct voices for each character. Add `delivery` to each shot.
- Stay within free quotas. Check `engines/canvas/README.md` for voice options and licensing. ElevenLabs free-tier audio is for non-commercial use and requires attribution.
- Set `musicVolume` around 0.4–0.55 and use a few cartoon sound effects.
- Use bright colors, large characters, exaggerated expressions, bouncing, and clear visual jokes. Follow the style of `videos/2026-12-26-exam-result-cartoon/film.cjs`.
- Use `"film": "story"` for built-in scenes or `"film": "custom"` with a local `film.cjs` for custom characters.
- Keep props away from faces and captions. Review preview frames before final rendering.
- Set `"animation": "enhanced"` and give each shot a `camera` value: `wide`, `punch`, `left`, `right`, or `shake`. Use `shake` sparingly. Shot one should punch in so frame one is already moving.
- Use `engines/canvas/enhanced-art.cjs` for expressive animals, squash and stretch, and particle bursts. Use `engines/canvas/kids-themes.cjs` for cars, trucks, tractors, bikes, buses, and dolls.
- Give characters anticipation before jumps, different reactions for listeners, and movement that matches the action. Add a few animated background details without distracting from the main action.

## 5. Render and prepare uploads

```sh
npm run cartoon -- <category>/<episode-id> --check
npm run cartoon -- <category>/<episode-id> --preview
npm run cartoon -- <category>/<episode-id> --lang=hi --lang=en
```

Check both languages' contact sheets, covers, audio providers, captions, and final video files.

In each `upload.md`, include a fun title, description, hashtags, and YouTube settings: **Yes, made for kids**. Keep kids' content separate from the teen and adult channel when planning publication. Do not publish without the user's request.

## Examples

- `videos/kids/vehicles/2026-12-26-tractor-big-race/`
- `videos/kids/dolls/2026-12-26-dollhouse-missing-crown/`
- `videos/kids/nursery-rhymes/2026-12-26-round-round-wheels/`
- `videos/kids/cats/2026-12-26-cat-king-of-the-jungle/`
- `videos/kids/animals/2026-12-26-bunny-hiccups/`
- `videos/kids/silly-food/2026-12-26-dancing-banana/`
