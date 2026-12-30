# AI Toon Studio — Plan

## Goal
Earn **$30,000 in 2027** from animated, funny, multi-language Shorts/Reels on YouTube + Instagram, built on a **₹0 tool budget**.

## Decisions so far
| Topic | Decision |
|---|---|
| Budget | Zero — free tiers + local code only |
| Time | 2–3 hrs/day (review, post, reply) |
| Markets | Hindi channel (volume) + English channel targeting US/UK (high RPM). Kannada/Tamil etc. added later as dubs |
| Format | Shorts/Reels first → long-form (3–8 min) once something takes off |
| Content | Trend-driven topics, **reusable character pool** (not one fixed cast); hits become **series** |
| Art | Free AI image tools → characters rigged into parts (head, eyes, mouth, arms) |
| Cadence | 1 Short/day per channel, cross-posted as Reels |
| Hardware | M1 Pro, 16 GB RAM, ~25 GB free disk (keep renders lean, clean up often) |
| Video stack | Remotion (React/TypeScript) + ffmpeg |
| Identity | Fully faceless brand channels |
| Audience | Teens + adults; no "made for kids" content |

## The 5 engines
Pipeline order: **Strategy → Trends → Ideas → Voice → Video → Review → Publish**

### 5. Strategy engine ("the PM")
- Input: trend data + RPM benchmarks per country/language/niche.
- Output: weekly brief — which niche, which language, which audience, which formats to push or kill.
- Tracks our own channel analytics (YouTube Analytics API) and doubles down on winners.
- Tools: Gemini free tier + a scoring sheet (views/hr × RPM × competition).

### 6. Audience engine
- Segments in `config/audiences.json`: women family-drama (long Hindi kahani), teens desi comedy (Shorts), all-ages visual (animals/slapstick, no dialogue), men action/horror/satire. Seniors devotional parked.
- Kids: family-friendly content for everyone, never marked "made for kids" and not child-directed.
- Trends engine tags every scanned video with a segment; strategy picks the weekly mix; ideas/voice/video adapt tone, length and dialogue per segment.

### 4. Trends engine
- YouTube Data API (free 10k units/day): trending Shorts by region (IN, US, GB), fast-rising videos in comedy/animation, views-per-hour.
- Google Trends (pytrends) for topic spikes; festivals/cricket/exams calendar for India.
- Output: ranked list of topics + hooks that are working *this week*.

### 1. Ideas engine
- Turns top trends into 10 candidate ideas/day → scores them → picks the best 2.
- Writes script (≤45 s), hook in first 2 s, scene list, character picks from the pool, Hindi + English versions (localized jokes, not literal translation).
- Tools: Gemini free tier, structured JSON output.

### 3. Voice engine
- Edge TTS (free): hi-IN, en-US/en-GB, kn-IN, ta-IN, te-IN… multiple voices per character.
- Per-character voice profile (voice, pitch, speed) so characters sound consistent.
- Outputs audio + word timings (used for lip sync and captions).

### 2. Video engine
- Code-driven 2D animation (Python or Remotion + ffmpeg), 1080×1920.
- Character pool: each character = layered PNG parts + mouth shapes; poses and expressions.
- Lip sync from audio, camera pans/zooms, background library, sound effects, burned-in captions.
- New characters/backgrounds generated with free AI image tools when a topic needs them.

### Review + publish
- You watch each video before it goes out (protects against "repetitive AI content" demonetization).
- Phase 1: manual upload. Phase 2: YouTube API upload + Instagram scheduling.

## Money reality
- YouTube Partner Program needs 1,000 subs + 10M Shorts views/90 days (or 4,000 watch hours). Expect 2–6 months.
- Hindi RPM ≈ $0.10–0.50; English US/UK ≈ $3–10+. Ads alone in Hindi won't hit $30k → English channel + other streams matter.
- Income streams: YT ads, Insta bonuses, brand sponsorships (Indian D2C brands pay well for funny integrations), affiliate links, later selling the pipeline/content-as-a-service.

## Milestones
| When | Milestone |
|---|---|
| Week 1 | Voice + video engine produce 1 good Short end-to-end from a hand-written script |
| Week 2 | Trends + ideas engines feed scripts automatically; first character pool (6–8 chars) |
| Week 3 | Both channels live, posting daily; strategy engine weekly brief |
| Month 2–3 | Find 1–2 formats that work; turn them into series; add long-form |
| Month 3–6 | Monetization on at least one channel; first sponsors; add regional dubs |
| Month 6–12 | Scale winners, more channels/languages; track toward $30k |

## Open questions (next grilling round)
- Channel names + branding.
- Gemini API key (free) + YouTube Data API key — needed from Week 2.
