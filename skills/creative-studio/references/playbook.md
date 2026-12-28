# Playbook: the questions, and our current answers

Read this before planning any ad, realistic video, realistic image or website
visual. Each answer is short here and full in the linked file. Researched
2026-12-26. Edit an answer when a test teaches us something, and log it at the
bottom.

**How sure we are:** **A** = primary source or large study read directly.
**B** = several practitioners or a vendor's own docs agree. **C** = our best
judgment; test it.

## Status: paid generation is on hold

Tyler has not approved a paid test. Don't sign up, connect a service or spend
until Tyler says so in that conversation. Until then use this playbook to plan,
write prompts and shot lists, and build the free parts. The ready-to-run test
is in [paid-test.md](paid-test.md).

**Realistic photos don't need it:** a free model on the Mac makes them. See
[free-photos.md](free-photos.md).

## What to read

| Job | Files |
|---|---|
| Plan or prompts only | This, `sales.md`, `prompts.md`, `rules.md`; the sequence and frame check in `production.md` |
| Image ad | The same, plus `clicks.md` and Build in `SKILL.md` |
| Video ad | The same, plus all of `production.md` |
| Website | This and `websites.md` |

## What to make

| Question | Answer | Sure |
|---|---|---|
| What makes work by top creators look good? | Dedicated image and video models, with Claude for ideas and scripts, then a normal edit. Code-drawn art alone looks basic. In a [survey of 11 AI filmmakers](https://vibedex.ai/blog/the-ai-filmmaking-report), 10 named Nano Banana, 10 Seedance, 9 Claude, 8 Kling. They were festival winners picked by the publisher, some with ties to the tools | B |
| Real footage or AI? | Real first. Use AI for what a camera can't get: inside a wall, a mouse at a gap, a season that has passed. A mix beats either alone | C |
| What should never be AI? | Customers, reviews, employees, before-and-after results, proof of any kind | A |
| Image or video first? | Image. It's cheap, and a winning image tells you which video to make | B |
| How many ideas at once? | Plan 3 to 5 that differ in *argument*, not color or wording. Build the best two first. Near-copies count as one idea | B |
| What order do we work in? | Buyer, offer, idea, script, stills, motion, edit, check, launch. [production.md](production.md) | B |

## How to prompt

| Question | Answer | Sure |
|---|---|---|
| What does a good image prompt contain? | Subject, action, place, framing, one named light source, real-camera look, what must stay the same. Full sentences. [prompts.md](prompts.md) | A |
| What does a good video prompt contain? | Start from an approved still. Then one action, one camera instruction, what stays still. Don't describe the still again | B |
| Say what to avoid, or what you want? | What you want ("an empty street", not "no cars"). Naming a thing can summon it | A |
| Do words and logos go in the prompt? | No. Add them in the edit, exact every time | A |

## How to not look AI-made

| Question | Answer | Sure |
|---|---|---|
| Does it matter? | Yes. In a [large study of real ads](https://www.columbia.edu/~on2110/Papers/AI_in_disguise.pdf), AI images got 0.79% clicks when they didn't look like AI and 0.62% when they did. Human-made: 0.67% and 0.55%. These are raw averages; the paper's controlled tests point the same way | A |
| What gives it away? | In that study: strong color, warm tint, and showing text at all. In video: plastic skin, floating camera, melting physics, hum | A for images, B for video |
| What helps? | Muted, neutral color; good composition; few words; short clips; a still camera; one shared grain. [production.md](production.md#the-realism-pass) | A/B |
| Is hiding it honest? | Making it look good is fine. Faking evidence isn't. Keep built-in AI markers, and follow [rules.md](rules.md) | A |

## How to get more purchases

| Question | Answer | Sure |
|---|---|---|
| Do clicks predict purchases? | Don't assume so. That study saw no significant change in conversion rate, but its authors call that test limited. Judge ads on booked jobs. [sales.md](sales.md) | B |
| **Does the offer cover this exact pest?** | Check first. Plans often leave out or charge extra for some species, such as German roaches or termites. An ad that attracts uncovered jobs loses money and trust. [sales.md](sales.md#check-the-offer-and-page-first) | B |
| What matters most? | Offer, then argument, then the first second, then polish. After the click: matching page and fast reply | C |
| Do button color, shape and shadow matter? | Barely. Across 6,700 website tests, color averaged 0.0% and buttons -0.2%. Offer, clear words and real proof come first. [clicks.md](clicks.md) | A for websites, C for ads |
| When is a winner real? | Roughly 25 against 50 leads shows a 2x difference. 80 against 120 shows 1.5x. Fewer is a hint | A (math) |
| What must we fix before spending? | Tracking from ad to booked job, and who answers a lead within 5 minutes | B |

## Websites

| Question | Answer | Sure |
|---|---|---|
| Why do AI sites look the same? | No reference and no real pictures, so the model falls back on its habits. [websites.md](websites.md) | B |

## Answers only Tyler or the business has

Don't block on these. Assume the default, say so, and ask when it matters.

| Question | Why it matters | Default until known |
|---|---|---|
| What is a new customer worth in the first year? | Sets the most we can pay for one | Report cost per booked job, no verdict |
| What share of leads book, and of bookings sell? | Turns a lead price into a sale price | Track it from day one |
| What offer can we make, and where? | The biggest lever on response | The offer on the page the ad links to |
| Which services and areas have room? | No use selling a full route | Ask before launch |
| Which species does each plan cover, at what price and contract length? | A mismatch turns good leads into complaints | Only promise the inspection |
| What photos and footage do we own, with permission? | Real material is the best cure for "looks AI" | Request the shot list in [production.md](production.md#ask-for-real-footage-first) |
| What do customers say, word for word? | Best source of headlines | Public reviews, themes only |
| What ads ran before, and what won? | Beats any outside benchmark | Treat it as a new account |
| Who approves claims and spending? | Pesticide claims carry legal risk | Tyler |
| Does the company allow outside AI services? | Paid tools see what we upload | Public brand material only; have Tyler check company policy |

## What we learned

Add one line per test: date, what ran, the result, what we changed here.

- 2026-12-26: Code-drawn mouse ad and video. Clear idea, but Tyler said it
  "gets the job done" next to the beautiful work others make. Led to this file.
- 2026-12-26: A fresh agent planned a realistic roach ad from one line. The
  biggest find wasn't creative: the pest people would call about may not be in
  the plan. Added the offer check, and size and species lines in prompts.
- 2026-12-27: First realistic ad, a two-photo ant ad, made free on the Mac in 12
  tries. Rooms and light looked real at once; insects took prompt fixes. Editing
  a good photo beat starting over. Added `photo.py` and free-photos.md.
- 2026-12-27: Tyler asked what the source line at the bottom of the ant ad was.
  Sources now stay in the plan, off the ad.
- 2026-12-27: Tyler asked what makes ads clickable. Tests say button color and
  shape barely matter. Added clicks.md, dropped drawn buttons, made the offer
  bigger and added a real rating. No results from live ads yet.
