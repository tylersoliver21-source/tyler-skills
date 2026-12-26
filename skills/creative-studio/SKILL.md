---
name: creative-studio
description: Make finished creative work from a one-line request - a video, explainer, animation, Facebook or Instagram ad, social post, poster or graphic. Use first whenever Tyler asks to "make a video about X", "create an ad for X", "make a graphic/reel/flyer", or names a topic and a format with little detail. Researches the facts and the brand, picks the idea, builds, checks and hands over MP4 and PNG files without asking for a brief. Not for websites (use frontend-design, impeccable) or for cutting real footage (use video-use).
---

# Creative studio

One line in, finished files out. Tyler wants very little prompting: decide,
make it, show it. Everything runs on installed Chrome, Node 22+ and ffmpeg,
with no accounts, downloads or npm packages.

`<S>` below is this skill's folder.

## Don't ask, decide

Ask only if a wrong guess would waste the whole job (which of two brands, a
legal claim). Otherwise use these and state them in one line at the end:

| Request | Default |
|---|---|
| Video on a topic | 45-60 s, 1920x1080, narrated, captions, music |
| Facebook or Instagram ad | Two concepts as images at 1080x1080, 1080x1350, 1080x1920; the stronger one as a 10-15 s video at 1080x1350 and 1080x1920; ad copy |
| Reel, Short, TikTok | 15-30 s, 1080x1920 |
| Poster, flyer, post | One PNG, plus the other common sizes |

"An ad for mice" from a pest control company means mouse *control*. Read the
request the way the business would.

## Steps

1. **Facts.** Search, then open the primary source. Keep a claim only if a
   source says it. Look up which popular stories are myths and drop them.
   Where sources conflict, word around the conflict or say it's disputed.
2. **Brand** (ads and company work). Open the brand's own site in the browser
   and take the logo SVG, colors, fonts, button style, offer wording, phone
   number and guarantee terms. Use only claims the site makes, with their
   conditions in small print. If the site contradicts itself on a number,
   leave the number out. Read an inline logo with page JavaScript
   (`outerHTML`). Prefer the phone number and button label on the page the ad
   links to. **A claim being on the site isn't enough for pesticide safety,
   health or "guaranteed gone" claims**: leave those out ("safe", "non-toxic",
   "less toxic than ..."), and don't let the picture promise more than the words.
3. **Idea.** Write five one-line ideas and pick the one a stranger could
   retell. A good idea is a picture, not a slogan: *a mouse squeezing through
   a pencil-sized gap*; *one scoop hopping through 2,500 years in a single
   shot*. For an ad, use only these parts of the
   `ad-creative` skill: Define Your Angles, No AI Tells, Test Hypotheses. Skip
   its questions and its need for past ads and reviews. For a story over 20 s,
   read `hyperframes/references/story.md`. Check the season: if the subject is
   out of season today, still make it, and say when to run it.
4. **Build** one HTML page (below).
5. **Look at it.** Run `--check` for each size, then render a contact sheet,
   the stills, and the frames around each text change (`--at`), and read them.
   Fix and repeat until nothing on the checklist fails. Never skip this.
6. **Deliver** (below).

## Build

Work in `~/Movies/creative-studio/<project>/` with `wip/` and `final/`. Never
inside this repo: it is public, so brand files must not land here.

Copy `<S>/assets/film.js` next to the page. The page sets `window.DURATION`
and `window.seek(t)`, which draws the whole frame for time `t`. No timers, CSS
animations, or `Math.random()`: frames render out of order. A page used only
for `--still` doesn't need `DURATION`. Draw in SVG; Google Fonts load by
`<link>`.

`film.js` gives you `seg(t, start, end, "out|in|io|back|spring")` for eased
0-1 progress, plus `clamp`, `mix`, `ease`, `blend` (two hex colors), `$`, `at`
and `css`. They are globals: don't declare the same names.

Start from the closest example and replace its idea, not just its words:

- `<S>/examples/ad/ad.html`: images and video in three sizes. `L` is the
  layout table, with a row per height for headline, ground line, footer and
  small print.
- `<S>/examples/ice-cream/film.html`: a narrated one-shot film.

```bash
node <S>/scripts/render.mjs page.html --size 1920x1080 --sheet 16 --out wip/sheet.png
```
```bash
node <S>/scripts/render.mjs page.html --size 1080x1350 --check
```
```bash
node <S>/scripts/render.mjs page.html --size 1080x1350 --at 4.8,5,5.2 --out wip/cut.png
```
```bash
node <S>/scripts/render.mjs page.html --size 1080x1350 --still 3 --query "concept=a" --out final/a.png
```
```bash
node <S>/scripts/render.mjs page.html --size 1080x1350 --audio wip/mix.wav --out final/video.mp4
```

**Sound.** `audio.mjs mix` writes original music (moods: playful, warm,
sneaky, bright) with sound effects placed by time, so there is nothing to
license. Put an effect on every visible action. `sfx.json` is a list like
`[{"t": 1.2, "type": "pop", "gain": 0.8}]`; types are pop, ding, whoosh, thud,
tick, squeak, scratch, spray and buzz.

```bash
node <S>/scripts/audio.mjs mix --duration 12 --mood sneaky --sfx sfx.json --out wip/mix.wav
```

**Narration.** Write the lines first (up to about 20 words a scene), record
them, then time the scenes from `voice/timing.js`:

```bash
node <S>/scripts/audio.mjs voice script.json --out voice
```

This uses the Mac's built-in voice. **Apple's license allows it only for
personal, non-commercial work, so never put it in an ad or anything for a
company.** Ads run on on-screen words and music, which also suits feeds
watched on mute. For a commercial voice, use Tyler's own recording or a
service Tyler has a key for (`ELEVENLABS_API_KEY` and similar).

## Drawing well

- One hero object, large, moving with a cause. Few flat colors per scene.
- Characters need smooth outlines (Catmull-Rom through points, not straight
  or stepped segments), an eye with a highlight, a blink and some squash.
- Would a stranger name the animal or object? Exaggerate what sets it apart
  (a mosquito: thin legs, long needle, slim body; not a wasp).
- Something moves in the first second of an ad, and the brand is visible
  from the start.
- Move the camera or carry the hero between scenes instead of cutting.
- The first second shows the subject. Reveal each thing when it is named.
- Photos and AI images: only with a licensed source or an image service Tyler
  has set up. Otherwise illustrate, and don't imitate a photo.

## Checklist

Look for each of these in the rendered frames:

- [ ] No headline wraps by surprise, overlaps the art or leaves the frame
- [ ] Nothing covers the hero's face; objects rest on the ground
- [ ] The action makes sense as a story, start to finish
- [ ] On 1080x1920, all text, the logo and the button sit within x=60-1020 and
      y=270-1250. This rule wins over other skills. Art may run past it
- [ ] `--check` reports nothing that stays on screen
- [ ] Every claim has a source; conditions are in the small print
- [ ] Ad copy fits: primary text 125, headline 40, description 30 characters
- [ ] No line accuses the reader ("You have mice"): Meta rejects personal attributes
- [ ] `ffprobe` shows the right size and length, with an audio track

## Deliver

Send the finals with `SendUserFile` (`display: render`). For ads, also write
`final/ad-copy.md`: copy per concept, a test to run, a source for every claim,
and what to confirm before spending. Say in one line what you assumed.
Making an ad never includes posting it or spending money.

## Limits

Flat illustration, type and motion graphics are what this does well. It does
not make photorealistic images, live-action footage or a human-sounding voice;
those need a paid service. Say so when a request needs one.
