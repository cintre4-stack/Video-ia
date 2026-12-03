"""Procedural crumpled white paper texture (1920x1080) for the Polémicas video.

    python3 scripts/make-paper-texture.py public/polemicas/_ui/papel.jpg [seed]

Crumpled paper = many small flat facets, each tilted a bit differently, so it
catches the light differently. We build two layers of Voronoi facets (big folds
and small wrinkles), give every facet a random normal, light them, and add a
little fibre grain. Only numpy + Pillow are needed.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

W, H = 1920, 1080
out = sys.argv[1]
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 11)
LIGHT = np.array([-0.45, -0.6, 0.66])
LIGHT /= np.linalg.norm(LIGHT)


def facets(n: int, contrast: float, scale: int) -> np.ndarray:
    """Shading of n Voronoi facets (at 1/scale resolution), centred on 1.0.

    Each facet gets a random tilt (flat brightness) plus a gentle gradient
    across it, so facets read as slightly bent paper with crisp crease edges.
    """
    w, h = W // scale, H // scale
    pts = rng.uniform([0, 0], [w, h], size=(n, 2)).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    best = np.full((h, w), np.inf, np.float32)
    idx = np.zeros((h, w), np.int32)
    for i, (px, py) in enumerate(pts):
        d = (xx - px) ** 2 + (yy - py) ** 2
        m = d < best
        best[m] = d[m]
        idx[m] = i
    nrm = np.column_stack([rng.normal(0, 0.35, n), rng.normal(0, 0.35, n), np.ones(n)])
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
    lit = nrm @ LIGHT
    lit = (lit - lit.mean()) / lit.std()
    cell = np.sqrt(w * h / n)
    gx, gy = rng.normal(0, 0.5, n) / cell, rng.normal(0, 0.5, n) / cell
    val = lit[idx] + gx[idx] * (xx - pts[idx, 0]) + gy[idx] * (yy - pts[idx, 1])
    val = 1 + contrast * np.tanh(val / 1.6)
    img = Image.fromarray(val.astype(np.float32)).resize((W, H), Image.BICUBIC)
    return np.asarray(img)


big = facets(60, 0.065, 4)
small = facets(700, 0.04, 2)
shade = big * small

# Soft large-scale light falloff, like a sheet lit from the top-left.
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
shade *= 1.03 - 0.07 * ((xx / W) * 0.6 + (yy / H) * 0.4)
r2 = ((xx - W / 2) / (W * 0.7)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2
shade *= 1 - 0.10 * np.clip(r2, 0, 1.5)

fibre = np.asarray(Image.fromarray((rng.random((H, W)) * 255).astype(np.uint8))
                   .filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32) / 255 - 0.5
shade += fibre * 0.035 + rng.standard_normal((H, W)).astype(np.float32) * 0.006

base = np.array([247, 245, 240], np.float32)  # warm off-white
rgb = np.clip(shade[..., None] * base, 0, 255).astype(np.uint8)
Image.fromarray(rgb).save(out, quality=92)
print("wrote", out)
