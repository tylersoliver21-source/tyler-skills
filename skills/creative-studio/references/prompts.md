# Prompts

Templates to fill in, then what each model needs. Model facts were checked
2026-12-26 and change every few months: reopen the linked page before a paid run.

## Contents
Rules for every prompt · Image template · Video template · Worked example ·
Fixing a bad result · Per-model notes · Choosing a model

## Rules for every prompt

1. **Direct a scene, don't list keywords.** Write full sentences, as if briefing
   a photographer ([Google](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana-2026)).
2. **Name one light source you could point to**: "a window on the left, overcast
   day". Light from nowhere is a top giveaway.
3. **Say what you want, not what you don't.** Google warns "no cars" can
   backfire; write "an empty street". For blank objects, describe the surface:
   "bare brushed steel", not "no label". The one exception is a model's separate
   negative field, kept to quality words like "blur, distortion".
4. **Give each reference image a job**: "Image 1 is the wall and baseboard, keep
   its shape. Image 2 is the color mood only."
5. **Change one thing per retry**, and repeat what must stay the same.
6. **Leave out** "8K", "hyperrealistic", "flawless", "stunning", "cinematic
   masterpiece". They push toward the glossy look we're avoiding.
7. **Leave room for words** ("the top third is plain wall") and add the words
   later in the edit.
8. **Don't name brands, living artists or real people.**

## Image template

```
A real photograph. [Subject, with one ordinary imperfection] [doing one thing]
in [specific, lived-in place with two or three ordinary objects].
[Species: color, markings, number of legs.] [Size: "about half an inch long,
shorter than the paper clip beside it".]
[Framing: distance, camera height, which way it faces], [lens] look.
Lit only by [one nameable source and direction]; [what the shadows do].
Colors are neutral and slightly muted: [two or three actual colors].
[What is sharp, what is soft.] Light natural grain.
[Which part of the frame] is plain and empty.
Keep unchanged: [shape, markings, product details from Image 1].
```

Lens words: 24mm exaggerates space, 35-50mm looks like normal sight, 85mm
flattens and flatters, 100mm macro for tiny things. They steer the look; they
are not exact physics ([OpenAI](https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide)).

**Phone look**, when it should feel like a customer shot it: "taken on a phone
at standing height, slightly crooked, flat indoor light, a bit too bright near
the window".

**Same place, new angle.** "Use Image 1 as the same room, seen from a new
position: [camera height, distance, facing]. The [wall, floor, objects] keep
their shape, color and wear. The light still comes from [same source]."

**Write a reject list with every still**, three to five faults that would sink
this exact picture ("longer than the paper clip", "wings showing", "five legs").
It catches more than a general check.

**Pests.** One calm animal, side-on or from above, on a clean surface, at true
size. Look up the species first and name its look-alike to reject. [German
roach](https://ipm.ucanr.edu/PMG/PESTNOTES/pni7467-2.html): light brown, about half
an inch, two dark stripes behind the head. House
mouse: small, large ears, thin tail; not a young rat.

## Video template

Start from an approved still. The still already sets subject, place, light and
framing, so the prompt covers only change over time. Aim for 40 to 80 words.

```
[Subject] [one action with a clear start and end], [speed], because [reason].
[Weight or contact detail: whiskers brush the wood, dust shifts under a foot.]
[Camera: "The camera is locked off on a tripod" OR one slow move.]
[What stays still: the wall, baseboard and light do not change.]
[One small background motion, or "The rest of the frame holds still".]
```

- Pick a still from the moment **just before** the action.
- One action and one camera instruction. Two of either is where melting starts.
- Ask whether the shot needs motion at all. A held still with grain is free.
- Plan 2 good seconds out of every 5 generated.
- Avoid as subjects: pouring liquid, splashes, breaking things, crowds, hands
  doing fine work, faces turning. Suggest them with sound or a cut instead.
- Turn the model's audio off. We add sound in the edit.

## Worked example: the pencil-gap mouse ad

The idea: *if a pencil fits, a mouse fits.* Realistic, 12 seconds, no people.

**Still 1, the gap** (approve this first; it becomes Image 1 for the rest)
```
A real photograph. A small dark gap, about as wide as a pencil, where a painted
white baseboard meets a worn oak floor in an older home. The paint has a few
scuffs, and there is a little dust in the corner. Very low camera at floor
height, facing the wall straight on, 50mm look. Lit only by a window out of
frame to the left on an overcast day; soft shadows fall to the right. Colors are
neutral and slightly muted: off-white, pale oak, gray. The gap is sharp and the
far floor is soft. Light natural grain. The top half is plain painted wall.
```
**Still 2, the pencil**: "Use Image 1. Keep the wall, floor, light and camera
exactly the same. A plain yellow wooden pencil, slightly used, lies on the floor
with its tip just inside the gap."

**Still 3, the mouse**: "Use Image 1. Keep the wall, floor, light and camera
exactly the same. The head of a common house mouse shows in the gap: brown-gray
fur with uneven texture, small dark eyes, thin whiskers touching the wood. It is
about as tall as the pencil was thick, and looks out into the room."

**Motion 3**: "The mouse pushes its head through the gap, pauses, sniffs twice,
then squeezes its shoulders through and stops, because it is checking the room.
Its whiskers bend against the wood. The camera is locked off on a tripod. The
wall, floor and light stay the same, and the rest of the frame holds still."

**Still 4, sealed**: "Use Image 1. Keep everything the same. The gap is now
closed with a neat, flat metal cover plate, slightly dull."

**Check before animating:** is the mouse the right size against the pencil? Is
it a house mouse, not a rat or a pet? Is the seal how a technician would do it?

Words, logo, button and small print go on top with `finish.mjs`.

## Fixing a bad result

| You see | Change |
|---|---|
| Glossy, plastic, too perfect | Remove praise words. Add one flaw and a duller light. Then lower color in the edit |
| Everything golden or orange | "Overcast daylight, neutral white balance" |
| Subject changes between shots | Pass the approved still as Image 1 every time; restate what stays |
| Something extra appears | Describe the filled space ("bare floor to the wall"). Don't name the intruder |
| Melting after 2 or 3 seconds | Keep the clean part, or ask for a smaller action |
| Camera drifts | "Locked off on a tripod" as its own sentence |
| Motion looks like slow motion | "At normal speed", and give the action a reason |
| Same fault three times | Stop. Change the shot, not the wording |

## Per-model notes

| Model | Prompt habits | Limits |
|---|---|---|
| **Nano Banana** (Google, images) | Subject, action, place, composition, style. For edits, start with the verb. Up to 14 reference images | Every image carries a hidden SynthID mark; leave it in |
| **GPT Image** (OpenAI, images) | Labeled sections work: scene, subject, details, constraints. Say "real photograph". Number the references | Fine text needs higher quality settings |
| **Kling 3.0** (video) | Start image, then subject, action, camera as separate sentences. Has a `negative_prompt` field: keep it short ("blur, distortion, morphing"). Elements hold a character steady | [3-15 s; shape comes from the start image; audio is on unless `generate_audio` is false](https://fal.ai/models/fal-ai/kling-video/v3/pro/image-to-video) |
| **Seedance 2.0 / 2.5** (video) | Map references first, then a one-line summary, then shot by shot, then what stays constant. Handles several shots at once | [Faces and known characters may need separate approval](https://fal.ai/seedance-2.5). ByteDance's own guide wouldn't load, so this comes from [a third-party summary](https://aliteq.com/seedance-prompts) |
| **Gemini Omni Flash** (video) | Style, subject and action, setting and light, sound, then exclusions | [3-15 s](https://aistudio.google.com/docs/omni) |

Veo 3.1 appears in older guides, but Google's page says its preview closed on
October 22, 2026. Some resellers still list it.

## Choosing a model

- **Stills:** Nano Banana. Cheap, follows references, and what most of the
  surveyed filmmakers use.
- **Motion:** Kling for one simple controlled action, at about a quarter of
  Seedance 2.5's 720p price. Seedance for several linked shots.
- **Rankings change monthly.** Check the
  [blind-vote leaderboard](https://artificialanalysis.ai/video/leaderboard/text-to-video)
  before a big purchase. A high rank means people liked the clip, not that it sells.
