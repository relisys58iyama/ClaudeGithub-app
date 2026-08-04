# 🎭 Scene Cast — Kit

Put your **real face** into a cinematic 15-second scene. Same method that produced the approved demo clips: your photo is the identity anchor, dropped straight into Seedance 2.0 — no face-swap, no model training.

## What's in here

- `SKILL.md` — the Claude skill. Install it, then just say *"cast me in a scene."* Claude interviews you, writes the prompt, and hands you the result.
- `run-scene.mjs` — optional auto-mode runner (only if you have your own fal.ai key).
- `prompt.txt` — *(you create this)* the prompt Claude writes for you, if you want to run auto mode.

## Install the skill (2 minutes)

1. Copy the `scene-cast` folder into `~/.claude/skills/` so the path is `~/.claude/skills/scene-cast/SKILL.md`.
2. Restart Claude Code.
3. Say: **"cast me in a scene."**

## Two ways to make the video

**Manual (default — no API key, works for everyone).** The skill writes you a copy-paste prompt + the exact settings. Paste it into **Higgsfield** (or any Seedance 2.0 front-end): upload your photo as the reference image, pick *Seedance 2.0 · Reference-to-Video*, set **1080p / 15s / 9:16 / audio ON**, turn prompt-enhancement OFF, generate.

**Automated (optional — needs your own fal.ai key + credits).** Get a key at fal.ai, then:

```bash
FAL_KEY=your_key node run-scene.mjs --photo "/path/to/your/face.png" --name my_scene --prompt-file ./prompt.txt
```

⚠️ Auto mode **spends your own credits**. Confirm your photo and prompt before you run it.

## The one rule

Your photo is everything. ONE clear, front-facing, well-lit shot — no hat, no sunglasses, no harsh shadow. Garbage in, garbage out. Your *expression in the video* is set by the prompt's mood line, not by the smile in the photo.

---

Want fresh themes every week, scene libraries, and feedback on your clips? That's the **Viral Video Club** *(opening soon)*.
