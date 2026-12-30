"""Local checks that catch flat or lecture-like cartoon scripts."""

BANNED = (
    "moral of the story",
    "kindness is not",
    "kindness finds",
    "and that is why",
    "the lesson is",
    "subscribe",
    "like and share",
    "have you ever wondered",
    "are you tired of",
    "once upon a time",
    "कहानी की सीख",
    "दयालुता कोई बिल",
    "यही सीख",
    "एक समय की बात",
)


def _text(value):
    if isinstance(value, dict):
        return " ".join(str(part) for part in value.values() if part)
    return str(value or "")


def _spoken(shots, fields):
    bits = []
    for shot in shots:
        for field in fields:
            bits.append(_text(shot.get(field)))
            nested = shot.get("narration")
            if field == "narration" and isinstance(nested, dict):
                bits.extend(_text(nested.get(lang)) for lang in ("en", "hi"))
    return " ".join(bits).lower()


def problems(script):
    shots = script.get("shots") or []
    issues = []
    if len(shots) < 6:
        issues.append("Use at least 6 shots so the story can turn twice.")
    if not shots:
        return issues

    first = ((shots[0].get("narration") or {}).get("en") or "").strip()
    last = ((shots[-1].get("narration") or {}).get("en") or "").strip()
    if len(first.split()) > 18:
        issues.append("The opening line is too long. Start inside the action.")
    if first.lower().startswith(("once", "hello", "today", "this is the story", "have you ever")):
        issues.append("The opening greets or explains instead of starting the problem.")

    spoken = _spoken(shots, ("narration", "action", "caption"))
    for phrase in BANNED:
        if phrase in spoken:
            issues.append(f"Remove the lecture or stock opener: {phrase}")

    english = [((shot.get("narration") or {}).get("en") or "").strip().lower() for shot in shots]
    if english and len(set(english)) < len(english):
        issues.append("Two shots repeat the same English line.")
    if last.lower() == first.lower():
        issues.append("The ending repeats the opening instead of resolving it.")
    if last.endswith("?") and "again" not in last and "फिर" not in ((shots[-1].get("narration") or {}).get("hi") or ""):
        issues.append("The last line asks a question but does not resolve the story.")

    stages = [shot.get("stage") or {} for shot in shots]
    if any(stages):
        backgrounds = [stage.get("background") for stage in stages if stage]
        if backgrounds and len(set(backgrounds)) < 2 and len(shots) >= 6:
            issues.append("Change the picture. A story that stays on one background feels stuck.")
        first_actors = (stages[0].get("actors") or []) if stages else []
        if stages and not first_actors:
            issues.append("Open on a face or body already in the scene.")
    return issues


def candidate_problems(story):
    shots = story.get("shots") or []
    issues = []
    if len(shots) < 6:
        issues.append("Use 6 to 8 shots so the clue can pay off late.")
    if not shots:
        return issues

    hook = (story.get("hook_text") or "").strip()
    first = (shots[0].get("action") or hook or "").strip()
    last = (shots[-1].get("action") or "").strip()
    if hook and len(hook.split()) > 8:
        issues.append("Keep the on-screen hook to a few words.")
    if first.lower().startswith(("once", "hello", "today", "have you ever")):
        issues.append("Open on the odd action, already happening.")

    blob = " ".join(
        _text(story.get(key)) for key in ("title", "logline", "hook_text")
    ).lower() + " " + _spoken(shots, ("action", "caption", "emotion", "sound"))
    for phrase in BANNED:
        if phrase in blob:
            issues.append(f"Remove the lecture or stock opener: {phrase}")

    actions = [(shot.get("action") or "").strip().lower() for shot in shots]
    if actions and len(set(actions)) < len(actions):
        issues.append("Two shots reuse the same action.")
    if last and first and last == first:
        issues.append("The ending repeats the opening instead of resolving it.")
    if not story.get("logline"):
        issues.append("Give the story a one-sentence want and obstacle.")
    return issues
