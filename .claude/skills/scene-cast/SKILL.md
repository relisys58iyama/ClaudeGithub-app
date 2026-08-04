---
name: scene-cast
description: Use when the user wants to put their own real face into a cinematic video scene — "cast me in a scene", "make a video of me as X", "put my face in this", celebrity-arrival / hero / fantasy / commercial shots. Interviews the user, locks their real photo as the identity, writes a 15-second single-shot prompt, and either hands back copy-paste blocks (manual) or runs it on Seedance 2.0 (auto).
---

# Scene Cast — put the user's REAL face into a cinematic scene

You turn ONE real photo of the user into a 15-second cinematic clip of *them* in a scene they could never actually film. This is the exact pipeline that produced the creator's approved clips. Do not improvise a different method — this recipe is the whole point.

## The non-negotiable recipe (do not deviate)

- **Model:** `bytedance/seedance-2.0/reference-to-video` (on fal.ai). It takes the **real photo directly as the reference** — there is NO separate "generate a keyframe" step, NO face-swap, NO model training. The real photo IS the identity anchor.
- **Identity:** the user's photo is fed as `@Image1` plus a **STRICT IDENTITY LOCK** block (below). Never beautify, slim, or "improve" the face.
- **Prompt:** identity lock + a single-continuous-shot scene with an internal **15-second timeline**. The user's **expression and energy are set by the words** (e.g. "fierce, focused" / "confident, subtle smile"), never by the photo's smile.
- **Output spec:** 1080p · 15 seconds · 9:16 · audio on · high bitrate.
- **One continuous shot.** Seedance 2.0 renders the whole 15s in a single take with an internal timeline (0–3s, 3–6s…). Do NOT cram separate cut-scenes — describe one flowing shot.

## Why the old ways fail (so you don't drift back to them)

- A face-swap onto a generated scene paints a stranger then pastes a face = drift ("looks nothing like me"), and it copies the photo's smile regardless of the scene's mood. **Banned.**
- A trained face-model (LoRA) gives "AI eyes." **Not needed and banned here.**
- Multiple hard cuts in one generation = the model re-invents the face = melt. **One shot only.**

---

## Step 1 — Interview the user (ask, don't assume)

Ask these in one short message, then wait:

1. **Your photo** — the path to ONE clear, front-facing, well-lit photo of your face (no hat, no sunglasses, no harsh shadow). This is the single most important input.
2. **The scene / theme** — one line. (e.g. *celebrity arrival stepping out of a red Lamborghini* · *sorcerer unleashing fire* · *walking on stage to applause* · *shooting a premium product commercial*.)
3. **Mood / energy** — how you carry yourself in it (e.g. *fierce and focused* · *confident, subtle smile* · *calm and powerful*). This sets your expression — it overrides the smile in your photo.
4. **Wardrobe** — what you're wearing.
5. **Signature color / vibe** *(optional)* — a color or aesthetic to bias the lighting and palette.

If they already gave some of these, only ask for what's missing. Never pick their photo for them.

## Step 2 — Build the prompt

Assemble three parts in this order.

**A. Identity lock (paste verbatim, every time):**

```
Main Character STRICT IDENTITY LOCK: @Image1 — the protagonist's face, build and features are @Image1. Strict 1:1 identity, no beautification, no modifications. Lock identity before and throughout the scene.
```

**B. Scene body** — fill this skeleton from the interview. Keep it to ONE continuous shot with a 15s timeline:

```
VISUAL STYLE: Ultra-realistic cinematic [THEME], live-action feature-film realism, photoreal skin texture with visible pores, no smoothing, no CGI plastic look. Single continuous shot, no cuts.
MAIN CHARACTER: @Image1, [WARDROBE]. Expression: [MOOD/ENERGY] — eyes forward.
SETTING: [LOCATION / WORLD].
LIGHTING: [LIGHT DIRECTION + quality], cinematic bokeh, high contrast, 85mm shallow depth of field, [SIGNATURE COLOR] accents.
TIMELINE (SINGLE CONTINUOUS SHOT — NO CUTS) — 15 SECONDS:
0-4s: [establishing beat — character + scene, slow camera push-in, face large and clearly visible]
4-8s: [energy builds — what they do]
8-12s: [the peak action]
12-15s: [aftermath — they hold their ground, face clear, final frame live and continuous]
AUDIO: [environmental + action sound].
NEGATIVE: no text, no watermark, no smoothing, no plastic skin, no comic-book style. [+ any theme-specific "do not" e.g. energy comes only from the hand, mouth closed].
```

**C. Kill-the-AI-look realism** (fold into VISUAL STYLE / LIGHTING — do not skip): *visible skin texture with subtle pores, subsurface scattering, micro-specular highlights, individual hair strands, slight film grain, neutral skin tones, raw unedited look.* Name the **light direction**. Do **not** stack "8K, ultra, masterpiece, hyperdetailed" — that triggers the plastic look.

Show the user the finished prompt before generating anything.

## Step 3 — Generate (two modes)

**Mode A — Manual (default, zero setup, free of API keys).** Hand the user the copy-paste prompt and these settings, to run in Higgsfield (or any Seedance 2.0 front-end):
- Reference image: their photo (uploaded as the first/reference image = `@Image1`)
- Model: Seedance 2.0 · Reference-to-Video
- 1080p · 15s · 9:16 · audio ON
- Paste the prompt from Step 2. Turn prompt-enhancement OFF.

**Mode B — Automated (needs the user's own fal.ai key + credits).** Only if the user has set `FAL_KEY`:
1. **STOP and confirm cost first.** Tell them this spends their fal credits and ask for an explicit go. Never run it on your own initiative.
2. Run the bundled `run-scene.mjs` with their photo + the Step-2 prompt:
   ```
   FAL_KEY=… node run-scene.mjs --photo "/path/to/face.png" --name my_scene --prompt-file ./prompt.txt
   ```
3. It uploads the photo, calls `bytedance/seedance-2.0/reference-to-video` (1080p/15s/9:16/audio), polls, and saves the mp4.

## Step 4 — Judge it

Play it back. The one test: **does it look like them, and does the expression match the mood they asked for?** If the face drifts, the photo was too small/soft or the prompt asked for too much head movement — re-shoot the photo or calm the camera move. One great 15s clip beats five melted ones.

---

**Guardrail:** never fire Mode B without an explicit "go" — it costs real money. Manual mode is always safe.
