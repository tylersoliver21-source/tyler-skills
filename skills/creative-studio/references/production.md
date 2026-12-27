# Production: the sequence, realism and finishing

## The sequence

Each step has a gate. Don't pass it with a "probably": a late fix costs far more
than an early one.

| # | Step | Gate |
|---|---|---|
| 1 | **Buyer and moment.** Who, what just happened, what they fear | One sentence a customer would recognize |
| 2 | **Offer and page.** What they get, the conditions, where the tap lands | The page says the same thing as the ad |
| 3 | **Argument.** 3-5 different reasons to act ([sales.md](sales.md)) | Each could be true on its own |
| 4 | **Picture idea.** Works with the sound and words off | A stranger can retell it |
| 5 | **References.** Two or three real ads or photos for look, light and pace | We take the approach, never the ad |
| 6 | **Shot list.** For each shot: what we learn, framing, seconds, real or AI | Every shot adds something new |
| 7 | **Free draft.** Boxes or drawings with the real words and timing | The story works before a cent is spent |
| 8 | **Stills.** 4 per shot. The first approved one is the reference for the rest | Passes the frame check, at full size |
| 9 | **Motion.** Lowest quality that shows the action, then the winner at full | 2 clean seconds |
| 10 | **Edit.** Cut, match, grain, words, logo, sound | Passes the checklist |
| 11 | **Two viewings.** Once as a customer, once hunting for faults | Nothing you'd have to explain |
| 12 | **Launch, read, learn** ([sales.md](sales.md)) | A line in the playbook's log |

For free work, decide everything and show the finished piece. For paid work,
stop once: Tyler approves the stills at step 8, before any motion spend.

## Ask for real footage first

Phone video from the job beats generated video for trust, and costs nothing.
Ask for these, held steady, 10 seconds each, in daylight:

- A technician finding and pointing at an entry point (hands and boots are enough)
- The same spot before and after it's sealed
- Close-ups: gnaw marks, a gap with a
  pencil in it, the tool in use
- The truck arriving, a knock on the door, a walk around the house
- A real customer talking, with written permission

One agency reports a [technician-finds-damage video](https://www.pavadotech.com/blog/pest-control-meta-ads-that-actually-work)
among its best pest ads and stock bug footage among its worst. Agency claim, no
method shown.

Frames from this footage also make the best reference images: real walls, real
light, the real uniform.

## Shots

- **Hold 1.5 to 4 seconds.** Hook 1 to 2. End card 2 to 3.
- **Two angles per place**, one wide and one close.
- **Eyes or subject about 35-40% down** in a tall frame.
- **Camera still by default.** One reason for every move.
- 24 fps feels like film, 30 fps like a phone or feed. Pick one for the whole ad.
- The first frame must work as a still picture: many people see only that.

## Frame check

Look at each still at full size, next to a real photo of the same thing. Any
"no" means reject it, not explain it.

- [ ] One light source, and every shadow agrees with it
- [ ] Sizes are right against something familiar
- [ ] The place looks used: scuffs, dust, uneven gaps
- [ ] The animal is the right species, with the right number of legs
- [ ] No writing, logos or almost-letters anywhere
- [ ] Color looks like a phone photo, not a poster
- [ ] A technician wouldn't laugh at it

For clips, make a grid and keep only the clean stretch:

```bash
node <S>/scripts/finish.mjs review clip.mp4 --out wip/tile.png
```

Then check: weight and contact with the ground, nothing melting, background
still, no new objects. Look hardest at the last 2 seconds.

## What gives AI away

| Giveaway | Fix |
|---|---|
| Strong, warm color | `saturation` 0.8-0.9, `warmth` slightly below 0 |
| Garbled or too many words | Few words, laid on in the edit so every letter is right |
| Light from nowhere | Name one source in the prompt |
| Too clean, too symmetrical | One flaw; camera slightly off center |
| Plastic skin | Avoid close faces, or film a real person |
| Floating or orbiting camera | Locked off, or real handheld footage |
| Dreamy slow motion | Normal speed, shorter cut |
| Melting or morphing | Keep 1.5-4 s; cut before it starts |
| Every shot a different "camera" | Match color per shot, then one grain over all |
| Low hum or odd ambience | Drop the clip's audio; add real effects |
| Oversharp edges | Never sharpen. Upscale first if you must |

Strong, warm color and the presence of text come from the [ad study](https://www.columbia.edu/~on2110/Papers/AI_in_disguise.pdf)
(1,751 images rated by people, one ad platform and one image model). The same
study measured whether an image shows text at all, so laid-on words may count
too: keep them few. It also found well-composed images and visible faces read as human-made. We still
avoid AI faces, because of [rules.md](rules.md). The rest is practitioner advice
([1](https://github.com/anshul09-hub/ai-video-skill),
[2](https://www.therankmasters.com/insights/ai-video/how-to-create-realistic-ai-videos-that-dont-look-fake)).

## The realism pass

`finish.mjs build` cuts the clips, matches them, adds one layer of grain, then
puts exact words and logos on top, clean.

Make each overlay as a page holding only words and logo, then:

```bash
node <S>/scripts/render.mjs words.html --size 1080x1350 --still 0 --query "part=hook" --transparent --out wip/hook.png
```

Write `edit.json` (every field is explained at the top of `finish.mjs`):

```json
{ "size": "1080x1350", "fps": 30, "saturation": 0.88, "warmth": -0.02, "grain": 5,
  "shots": [{ "file": "gap.mp4", "in": 0.5, "out": 2.5 },
            { "file": "mouse.mp4", "in": 1, "out": 3.4, "saturation": 0.8 }],
  "overlays": [{ "file": "hook.png", "start": 0, "end": 2 }],
  "audio": "mix.wav" }
```

```bash
node <S>/scripts/finish.mjs build edit.json --out final/ad.mp4
```

No source gives tested numbers for grain or color. Start at saturation 0.88 and
grain 5, look on a phone, and adjust. Grain above about 12 looks like a filter.
Real footage usually needs less of everything.

## Sound

- Most people start muted: the ad must work silent. Sound is a bonus that makes
  footage feel real.
- Three layers: quiet room tone, close effects on every visible contact, music
  under both. Room tone hides the "vacuum" that generated clips have.
- Effects in `audio.mjs` are synthetic and suit drawn work. For realistic
  footage, record real ones on a phone, or use a library whose license covers ads.
- Voice: a real employee or a licensed voice service. Never the Mac's voice.
