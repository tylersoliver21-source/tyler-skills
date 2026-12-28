"""Make or edit realistic photos free on an Apple Silicon Mac (FLUX.2 klein 4B, Apache 2.0).

  PY=~/.local/share/mflux/bin/python          # setup: references/free-photos.md
  $PY photo.py prompt.txt --out tries/counter --size 1440x480 --seeds 1,2,3
  $PY photo.py edit.txt --out tries/monday --size 1440x480 --seeds 1,2 --ref tries/counter-2.png

Loads the model once, then writes <out>-<seed>.png. Run one at a time: each run fills the graphics chip.
"""
import argparse, pathlib, sys, time

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("prompt", type=pathlib.Path)
p.add_argument("--out", required=True)
p.add_argument("--size", default="1088x1360", help="WIDTHxHEIGHT, each a multiple of 16")
p.add_argument("--seeds", default="1,2")
p.add_argument("--ref", nargs="*", default=[], help="photo(s) to edit")
a = p.parse_args()
try:
    w, h = map(int, a.size.lower().split("x"))
    seeds = [int(s) for s in a.seeds.split(",")]
except ValueError:
    sys.exit("Use --size like 1440x480 and --seeds like 1,2,3")
if w % 16 or h % 16:
    sys.exit(f"Size must be multiples of 16. Try {round(w/16)*16}x{round(h/16)*16}")
for f in [a.prompt, *map(pathlib.Path, a.ref)]:
    if not f.is_file():
        sys.exit(f"Not found: {f}")
try:
    from mflux.models.common.config import ModelConfig
    from mflux.models.flux2.variants import Flux2Klein, Flux2KleinEdit
except ImportError:
    sys.exit("The free image tool isn't installed here. See references/free-photos.md")

pathlib.Path(a.out).parent.mkdir(parents=True, exist_ok=True)
model = (Flux2KleinEdit if a.ref else Flux2Klein)(model_config=ModelConfig.flux2_klein_4b(), quantize=8)
extra = {"image_paths": a.ref} if a.ref else {}
for s in seeds:
    t = time.time()
    img = model.generate_image(seed=s, prompt=a.prompt.read_text().strip(), num_inference_steps=4, width=w, height=h, **extra)
    img.save(f"{a.out}-{s}.png", overwrite=True)
    print(f"{a.out}-{s}.png  {time.time()-t:.0f}s", flush=True)
