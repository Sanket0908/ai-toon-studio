---
name: branded-video-stories
description: Creates suspenseful, emotional, attention-grabbing Hindi and English animated YouTube stories for teens and adults, with natural voices, expressive animation, and natural, disclosed brand integrations. Use when planning, writing, or producing monetizable video stories, brand promotions, or product-placement episodes for Tooniverse.
---

# Branded Video Stories

Create original faceless animated stories that earn views, shares, and returning viewers, and that brands would want to sponsor. The story comes first: viewers should remember the characters and the feeling, and remember the product as a natural part of that memory.

Project root: `/Users/sanket/personal/ai-toon-studio`. Run commands there. Read `engines/canvas/README.md`, `config/story_rules.md`, and `config/cartoon.json` before producing an episode. Real brands may appear only with the disclosure rules in this skill.

## Audience and production defaults

- Target teens aged 13–17 and adults, mainly 18–40. Write for young adults and adults by default: work, money, friendships, relationships, ambition, living away from home, and adult family life. Keep it advertiser-friendly. Avoid nursery-style content, child protagonists, and anything directed at children.
- Hindi for India; English for the US, UK, and international viewers. Write both versions as natural spoken dialogue with the same story. Adapt cultural references where needed.
- Default to a vertical 9:16 YouTube Short, also usable as an Instagram Reel, lasting 30–45 seconds.
- Use free tools and stay within free quotas. Fit production into roughly 2–3 hours per day by reusing characters and sets.
- Keep each episode self-contained and distribute episodes by category, for example `videos/teens-adults/emotional-stories/YYYY-MM-DD-short-slug/`. Use `videos/teens-adults/comedy/` for comedy and `videos/science/` for science. Pass the path relative to `videos/` to the cartoon commands.

## 1. Choose a topic

If the user has not chosen a topic, develop three original concepts and select the strongest. Check existing `videos/` folders to avoid repeating a plot. When relevant, check current trends with `npm run trends` or web search, and record sources and dates. Label evergreen ideas as evergreen; never invent trend data.

Useful story pillars:

| Pillar | Example situations | Suitable brand categories |
| --- | --- | --- |
| Everyday mysteries | A message from an unknown number, a missing package, a locked drawer | Phones, messaging, delivery, travel |
| Work and ambition | Layoffs, a first salary, a rejected interview, a side business | Learning, laptops, coffee, clothing |
| Relationships | Friends drifting apart, long-distance couples, roommates | Food, gifts, headphones, photo services |
| Adult family life | A parent hiding a sacrifice, siblings reconciling | Home products, insurance, banking, food |
| Moral choices | Finding lost money, returning a wallet, admitting a mistake | Payments, retail, everyday consumer goods |

Score each concept from 1 to 5 on: immediate curiosity, emotional relevance, shareability, originality, brand fit, and ease of animation. Choose the highest total. Treat scores as editorial judgments, not predictions of views.

Build recurring series with recognizable adult characters so viewers return and brands can sponsor multiple episodes.

## 2. Write the story

Create a new episode folder containing:

```text
videos/<category>/<episode-id>/
├── brief.md          Topic rationale, audience, synopsis, scoring
├── script.json       Hindi and English dialogue, delivery, scenes
├── brand-plan.md     Product integration, disclosure, pitch for brands
├── film.cjs          Custom animation, when needed
├── hi/               Hindi video, cover, captions, upload details
└── en/               English video, cover, captions, upload details
```

Follow `config/story_rules.md`. Write 6–8 connected shots in the character-story format:

1. **Hook, first 0–2 seconds:** Open on a face already doing one odd, unfinished action. State that action as a plain fact. Skip greetings and introductions.
2. **Emotional stake:** Show who the protagonist is, what they want, and whom they care about.
3. **Wrong turn:** The obvious guess fails. Plant a visible clue.
4. **Low point:** The cost becomes personal. Something is lost, late, hidden, or about to be taken.
5. **Turn:** The protagonist makes a choice. The reveal must use the earlier clue, and it should land late.
6. **Payoff:** Resolve the want in a picture. The last image should make the opening look different, so a replay is rewarding. End on the action. Skip the moral.

Use one main character, one goal, and at most three speaking characters. Make every shot follow from the previous one. Keep dialogue short and conversational. Give the ending enough time to land. Avoid generic kindness plots where a stranger simply hands over help and everyone smiles.

Set `status` to `draft_awaiting_approval` and show the user the synopsis and bilingual script. Render after approval. If the user explicitly asks for a complete video in the same request, proceed through rendering.

## 3. Integrate the product naturally

Use one product or service per story. If a brand has supplied a brief, use its verified product details. Otherwise, propose a suitable product category and list potential brand partners as prospects. For a demo, use a clearly labeled fictional brand or a generic product.

- Introduce the product as an ordinary object after the opening hook.
- Give it a small, believable role: a character uses it, shares it, or keeps it because it holds a memory.
- Show it two or three times across the story, with consistent appearance. One casual spoken mention is enough; a purely visual integration also works.
- Associate it with warmth, trust, courage, or reconnection.
- Let the characters' choices resolve the story. The product supports those choices.
- Keep the emotional ending focused on the characters.
- Use only truthful product claims. Exclude alcohol, tobacco, gambling, weapons, and other age-restricted products from content that reaches teens.

**Disclosure:** Natural integration means the product fits the scene. Always disclose paid partnerships, free products, and affiliate links clearly. Add a readable on-screen disclosure near the product's first appearance, put the disclosure at the start of the description, enable Instagram's paid partnership label, and select YouTube's paid promotion option. Use `#ad` or "Sponsored by …" (Hindi: "प्रायोजित" / `#विज्ञापन`). Mark affiliate links as affiliate links. Avoid subliminal frames, hidden audio, fake testimonials, and any attempt to conceal a commercial relationship.

In `brand-plan.md`, record:

- Product, category, and partnership status: demo, proposed, confirmed sponsor, or affiliate.
- Each appearance by shot number, with visual and dialogue details.
- The emotion associated with the product.
- Disclosure text in both languages.
- A short pitch the creator could send to a brand, using only actual channel metrics.
- Metrics to report after publishing: views, viewed vs. swiped away, average percentage viewed, shares, comments, and link clicks when available.

Mix sponsored episodes with unsponsored stories to keep the channel trustworthy. Other income options are YouTube ads, affiliate links, and recurring brand series.

## 4. Produce natural voices

Write conversational lines with contractions, short sentences, and punctuation that creates natural pauses. Write numbers as spoken words. Add a `delivery` value to each shot, such as `curious`, `nervously`, `sad`, `relieved`, or `warmly`.

Direct Gemini with descriptive phrases such as "restrained regret, speaking clearly and naturally". Prefer subtle acting; overly dramatic directions can produce whispering or exaggerated crying.

Give each character a distinct, consistent voice matching the character. Check `config/cartoon.json` for available voices; use episode-level `characterVoices` for overrides.

Choose voices according to licensing:

- **ElevenLabs free tier:** Expressive and already integrated as the default `natural` profile. It is limited to non-commercial use and requires attribution. Use it for non-commercial demos, or when the user accepts that limitation for a preview.
- **Gemini TTS:** Expressive speech with a free tier. Set the episode's `"voiceProfile": "gemini"`. Voices are configured under `geminiVoices` in `config/cartoon.json`. Google states that it does not claim ownership of generated content; check current terms before a paid campaign. Use a free-tier API key, since a billing-enabled key may incur charges. Check the remaining quota first: the free tier has a small daily request limit, which may be insufficient for a full bilingual episode.
- **Kokoro:** Free, local, Apache 2.0 model that permits commercial use. Set `"voiceProfile": "local"`. It generally sounds less expressive, so direct the pacing carefully.
- If a brand pays for a video, the brand budget can cover a commercially licensed voice plan. Never spend money without the user's approval.

Record the actual voice provider and its licensing status in `brief.md`. Keep music below the dialogue with `musicVolume` around 0.35–0.5. Use pauses before reveals.

## 5. Animate

Match the colorful 2D style of `videos/2026-12-26-exam-result-cartoon/film.cjs`: bold outlines, detailed sets, expressive faces, and characters that move with the dialogue.

- Use `"film": "story"` with `stage` data for straightforward scenes.
- Use `"film": "custom"` and an episode `film.cjs` when the story needs specific locations, adult character designs, or a branded product. Draw with `engines/canvas/kit.cjs`.
- Use adult characters such as `arjun` and `kabir` (casual), `papa`, and `nani`, or draw new adult characters. Calling `k.person` with a custom rig name such as `'woman'` draws a generic adult woman.
- Animate entrances, gestures, reactions, and listener expressions. Only the current speaker's mouth should move.
- Open shot one on a moving face with a punch-in. Keep the camera drifting, and punch in again near each ten-second mark.
- Change lighting and color with the emotional arc.
- Keep faces and products clear of captions. In portrait custom films, put the title badge around y=540, key props around y=650–900, and characters with feet around y=1550. Check actual frames for overlap.
- Keep important content away from the bottom and right edges, where YouTube and Instagram place controls.

## 6. Render and review

```sh
npm run cartoon -- <episode-id> --check
npm run cartoon -- <episode-id> --preview --approve
npm run cartoon -- <episode-id> --lang=hi --lang=en
```

`--approve` changes a draft's status to approved, so use it only after approval. For a preview before approval, run `--preview` alone; note that preview generation also creates audio.

Review both languages:

- Open `contact-sheet.jpg` and `cover.png`; check framing, expressions, product visibility, and caption overlap.
- Check audio for correct words, language, pronunciation, character consistency, and unwanted fallback voices. Each `<lang>/lines/*.json` records the provider.
- Verify `final.mp4` has video and audio and is within the intended duration.
- Confirm the story is complete and understandable.

Prepare each language's `upload.md` with a curiosity-driven title that does not spoil the ending, a description, relevant hashtags, a pinned-comment question, disclosures, and upload settings. Set the audience to not made for kids when the content is genuinely for teens and adults. Answer YouTube's altered or synthetic content questions accurately. Do not publish or contact brands unless the user asks.

## Example

See `videos/2026-12-26-last-train-home/` for a complete bilingual episode with a fictional product integration.
