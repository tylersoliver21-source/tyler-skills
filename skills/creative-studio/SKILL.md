---
name: creative-studio
description: Make finished creative work from a one-line request - a video, explainer, animation, Facebook or Instagram ad, social post, poster or graphic. Use first whenever Tyler asks to "make a video about X", "create an ad for X", "make a graphic/reel/flyer", or names a topic and a format with little detail. Also use when Tyler asks what prompts, sequence or tools to use, how to make AI images or video look real, or how to make creative that sells. Researches the facts and the brand, picks the idea, builds, checks and hands over MP4 and PNG files without asking for a brief. For a website, read references/websites.md here first, then build with frontend-design and impeccable. For long talking footage use video-use.
---

# Creative studio

One line in, finished files out. Tyler wants very little prompting: decide,
make it, show it. Everything runs on installed Chrome, Node 22+ and ffmpeg,
with no accounts, downloads or npm packages.

`<S>` below is this skill's folder.

## Read first

`references/playbook.md` holds the questions behind good creative and our
current answers. **Read it for every ad, and for anything meant to look real.**
Then read only what the job needs:

| File | Read it for |
|---|---|
| `references/prompts.md` | Writing image or video prompts |
| `references/production.md` | Order of work, realism, real or generated footage, editing |
| `references/sales.md` | Ads: offers, arguments, pages, testing, what to measure |
| `references/clicks.md` | **Every ad:** what tests say about color, buttons, words and proof, plus a 10-point score |
| `references/rules.md` | Any ad: claims, AI people, labels, ownership |
| `references/websites.md` | Pictures and design direction for a website |
| `references/free-photos.md` | **Realistic photos, free, on Tyler's Mac.** Setup, steps, what works |
| `references/paid-test.md` | Paid AI services. **On hold: don't sign up or spend until Tyler approves** |

These files win over `ads`, `ad-creative` and `cro` where they disagree.

## Don't ask, decide

Ask only if a wrong guess would waste the whole job (which of two brands, a
legal claim). Otherwise use these and state them in one line at the end:

| Request | Default |
|---|---|
| Video on a topic | 45-60 s, 1920x1080, narrated, captions, music |
| Facebook or Instagram ad | Two concepts as images at 1080x1080, 1080x1350, 1080x1920; the stronger one as a 10-15 s video at 1080x1350 and 1080x1920; ad copy |
| Reel, Short, TikTok | 15-30 s, 1080x1920 |
| A realistic image | Make it with `scripts/photo.py` on the Mac (`references/free-photos.md`), then add words and logo with `render.mjs` |
| Realistic video, or no Mac available, while paid tools are on hold | `plan.md`, prompts ready to run, and one drawn 1080x1350 layout draft. Open with: "This is a layout and idea draft, not the realistic ad" |
| A plan or strategy only | `plan.md`: buyer, offer, arguments, idea, shot list, prompts, page and follow-up, how to judge it |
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
3. **Idea.** For an ad, choose the buyer, offer and argument first
   (`references/sales.md`): 3 to 5 arguments, one picture each, then build the
   best two. Otherwise write five one-line ideas and pick the one a stranger could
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
for `--still` doesn't need `DURATION`, but check it with `--check --still 0`. Draw in SVG; Google Fonts load by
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
- In drawn work, move the camera or carry the hero between scenes instead of
  cutting. Realistic work is the opposite: still camera, clean cuts.
- The first second shows the subject. Reveal each thing when it is named.
- Photos and AI images: only with a licensed source or an image service Tyler
  has set up. Otherwise illustrate, and don't imitate a photo.

## Working with footage or photos

When there are real clips, photos or generated clips, follow
`references/production.md`. `finish.mjs` cuts and matches them, adds grain and
lays exact words and logos on top:

```bash
node <S>/scripts/finish.mjs build edit.json --out final/ad.mp4
```

## Checklist

Look for each of these in the rendered frames:

- [ ] No headline wraps by surprise (put `data-lines="2"` on it and `--check` will tell you), overlaps the art or leaves the frame
- [ ] Nothing covers the hero's face; objects rest on the ground
- [ ] The action makes sense as a story, start to finish
- [ ] On 1080x1920, all text, the logo and the offer line sit within x=60-1020 and
      y=270-1250. This rule wins over other skills. Art may run past it, but
      not words drawn in the art (a list, a sign, a label) or the picture's punchline:
      Facebook's buttons cover them
- [ ] `--check` reports nothing that stays on screen
- [ ] Ads: scored 8 or more in `references/clicks.md`. The offer is plain words,
      with no drawn button
- [ ] Every claim has a source in `ad-copy.md` or `plan.md`, **not on the ad**
      (exceptions in `references/rules.md`); offer conditions are in the ad's
      small print
- [ ] Ad copy fits: primary text 125, headline 40, description 30 characters
- [ ] No line accuses the reader ("You have mice") or touches health or money
- [ ] Nothing in `references/rules.md` is broken
- [ ] `ffprobe` shows the right size and length, with an audio track

## Deliver

Send the finals with `SendUserFile` (`display: render`). For ads, also write
`final/ad-copy.md`: copy per concept, a test to run, a source for every claim,
the landing page it needs, and what to confirm before spending. Say in one line what you assumed.
Making an ad never includes posting it or spending money.

## Limits

Flat illustration, type and motion graphics are what this does well. It does
not make photorealistic images, live-action footage or a human-sounding voice;
those need real footage, `scripts/photo.py` for still photos, or a paid service. Say so when a request needs one.
