# Free realistic photos on a Mac

First run 2026-12-27. An open image model on an M2 Pro Mac with 32 GB made
photos good enough to replace the drawn version of an ad. **Use this before any
paid image service.** Nothing is uploaded and there's no account.

- **Model:** [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B),
  Apache 2.0, so business use is allowed. Don't swap in the 9B version without
  permission: its license is non-commercial.
- **Runs through:** [mflux](https://github.com/filipstrand/mflux).
- **Time measured:** 32 to 37 seconds for a new 1440x480 photo, about 55 at
  1920x640, and 1 to 2 minutes for an edit.
- **Not for video.** On an M1 Max with 64 GB, someone waited
  [82 minutes for 2 seconds](https://lilting.ch/en/articles/ltx2-wan22-mac-local-video-gen).

## Setup, once per Mac

Check `ls ~/.local/share/mflux`. If it's missing, ask Tyler first: it downloads
about 15 GB. Repeat `--include` for each pattern, or most files are skipped.

```bash
python3 -m venv ~/.local/share/mflux && ~/.local/share/mflux/bin/pip install mflux
~/.local/share/mflux/bin/hf download black-forest-labs/FLUX.2-klein-4B --include "transformer/*" --include "text_encoder/*" --include "vae/*" --include "tokenizer/*" --include "scheduler/*" --include "model_index.json"
```

A cloud session can't do this. Write the prompts there and run them on the Mac.

## How to work

1. Write prompts from [prompts.md](prompts.md). Make 2 or 3 seeds, in the
   background, one run at a time.
2. Look at each full size, then zoom in on the animal. Judge the room and the
   animal separately.
3. **Keep the best room and fix the rest by editing it** (`--ref`). Asking for a
   new photo changes everything, including what was good.
4. Patch small leftovers by blending in the same spot from an earlier version.
   Edits keep the frame lined up, so this works.
5. Saturation 0.92, light grain, then words and logo with `render.mjs`.
6. Crop so the animal reads on a phone.

## What the first test taught us

| Problem | What fixed it |
|---|---|
| Ants stood on tall, stilt-like legs and looked reddish | "low bodies close to the wood, short thin legs, matte blackish brown all over" |
| Ants evenly spaced like a pattern | "spaced unevenly, some close together, a few slightly out of line" |
| Kitchen turned grimy and moldy after we asked for wear and an "ordinary home" | Kept the earlier clean room and edited the ants into it |
| Edit left a puddle we asked it to remove | A blended patch from the original photo |
| Adding ants from a second photo | Failed: it kept the sponge and hid ants under it. One photo plus words worked better |
| Asking an edit to make the ants smaller | Failed twice: it kept the big ones. Clear them in one edit, then add tiny ones in the next |
| Large ants looked like a different species | Small in the frame, "matte". Check which species the plan covers |
| Two matching scenes (before, after) | Make one, edit it into the other. Tile, toast and knife marks matched |

**Still weak:** leg counts and heads when zoomed in, and the exact number of
animals. Keep insects small in the frame. Close-ups of an insect need a real
photo.

**Leave room for words:** "The top half is a plain off-white tile wall, softly out
of focus, with nothing on it" worked in all three tries at 1088x1088.

**Slow Mac:** an edit took over 2 minutes when memory was nearly full. Closing
other apps may help.

**Not tested:** people, hands, mice, roaches.

Meta's labels for AI images still apply: [rules.md](rules.md). Never show a made
photo as a real job, home or customer.

## Other free sources

| Source | Notes |
|---|---|
| Phone photos from a real job | Still the best |
| [Pexels](https://www.pexels.com/license/) | Ads allowed, no credit needed. Check the species, and get consent for people and brands |
| [Microsoft 365 Create](https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-with-create-in-the-microsoft-365-copilot-app) | Images with a work account and no paid Copilot license. Rules for use in ads not confirmed |
| [Google Flow](https://support.google.com/flow/answer/16526234) | 50 free credits a day, about five 720p clips. Check company policy first |
