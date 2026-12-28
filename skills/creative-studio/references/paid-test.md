# The first paid test (on hold)

**Not approved.** Tyler wanted this planned, not bought (2026-12-26). Start only
when Tyler says so. Try [free-photos.md](free-photos.md) first for stills: the
paid test may only need to cover motion. Tyler creates the account, enters payment and signs in.

## What it should answer

1. Does a realistic version look good enough to run, by Tyler's eye?
2. What does a finished ad really cost, with retries?
3. Which of our prompt rules helped?

It can't show whether realistic ads *sell* better. That takes an ad test
([sales.md](sales.md)).

## Plan

Remake the pencil-gap mouse ad with the prompts in
[prompts.md](prompts.md#worked-example-the-pencil-gap-mouse-ad). Same words and
offer as the drawn version, so only the look changes.

| Stage | Amount | Estimate |
|---|---|---|
| Stills, Nano Banana 2 at 2K | 4 shots x 4 tries, plus 8 edits, at $0.12 | $2.88 |
| **Stop: Tyler approves the stills** | | |
| Motion, Kling 3.0 Pro, sound off | 4 shots x 3 tries x 5 s at $0.112 | $6.72 |
| Same mouse shot on Seedance 2.5 at 720p | 2 tries x 5 s at $0.473 | $4.73 |
| Words, logo, sound, edit | Our own tools | $0 |
| **Total** | | **about $14** |

Set a hard cap of **$25**. Say the running total after every batch. Prices are
from fal's pages on 2026-12-26 ([image](https://fal.ai/models/fal-ai/nano-banana-2),
[Kling](https://fal.ai/models/fal-ai/kling-video/v3/pro/image-to-video),
[Seedance](https://fal.ai/seedance-2.5)). Fal's price list shows $0.14 for Kling,
so check before starting.

**Stop early if** no still passes the frame check after 8 tries, one shot fails
3 times for the same reason, or the cap is near.

**It passes if** Tyler would run it, and 3 people who weren't told can't point
to what looks fake.

## Which service

| | fal | Runway | Higgsfield |
|---|---|---|---|
| Pay | Per use, prepaid, credits last a year | $35 a month for the plan with Claude access | From $19 a month |
| Claude connection | `mcp.fal.ai/mcp-relay`, browser sign-in | `mcp.runwayml.com/mcp` | `mcp.higgsfield.ai/mcp` |
| Business use | Allowed for your own internal business. [Doesn't say who owns results](https://fal.ai/legal/terms-of-service) | [Allowed; claims no ownership](https://runway.com/terms-of-use) | [Allowed; claims no ownership](https://higgsfield.ai/terms-of-use-agreement) |
| Trains on your work | Not stated for raw files; may use anonymized usage data | Yes, by default | Yes, by default |
| Watch out | [File links are public to anyone who has them](https://fal.ai/docs/documentation/model-apis/file-access-controls); history kept 90 days | Permanent license to what you upload | Credits, so real cost per clip is unclear |

**Pick: fal**, because there's no subscription. Going straight to
[Google](https://aistudio.google.com/docs/terms) is the backup for images: its
paid tier isn't used for training and it claims no ownership.

## Before starting

- [ ] Tyler said yes in this conversation, with a dollar cap
- [ ] Company work: Tyler checked the company's AI tool policy
- [ ] Terms and prices reopened today
- [ ] Auto top-up is off
- [ ] Only public brand material is uploaded; the logo isn't uploaded at all
- [ ] Free draft done, so timing and words are settled
- [ ] A spending log is open: shot, model, prompt, cost, kept or not, why

## After

Record cost per usable second, tries per usable shot, and which prompt lines
helped. Update [prompts.md](prompts.md) and the playbook's log.
