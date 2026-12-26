"""Make the white background of atlas cutouts transparent.

Near-white pixels connected to the image border become transparent; light
pixels on the contour get partial alpha so edges stay smooth. Whites inside
the drawing (eyes, highlights) are kept because they are not connected to
the border.
"""
import sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

BACKGROUND_MIN = 232   # a pixel is background if every channel is above this
EDGE_MIN = 180         # contour pixels lighter than this get partial alpha

ENCLOSED_MIN_SIZE = 400
ENCLOSED_MIN_LIGHTNESS = 248
SPECK_MAX_SIZE = 150

def components(mask):
    """Yield the 4-connected regions of a boolean mask as lists of (y, x)."""
    h, w = mask.shape
    seen = np.zeros_like(mask)
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        seen[y0, x0] = True
        region, queue = [], deque([(y0, x0)])
        while queue:
            y, x = queue.popleft()
            region.append((y, x))
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True; queue.append((ny, nx))
        yield region

def detour(src, dst):
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    lightness = rgb.min(axis=2)
    candidate = lightness >= BACKGROUND_MIN
    background = np.zeros((h, w), bool)
    queue = deque()
    for y in range(h):
        for x in (0, w - 1):
            if candidate[y, x] and not background[y, x]:
                background[y, x] = True; queue.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if candidate[y, x] and not background[y, x]:
                background[y, x] = True; queue.append((y, x))
    while queue:
        y, x = queue.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and candidate[ny, nx] and not background[ny, nx]:
                background[ny, nx] = True; queue.append((ny, nx))

    # Large pure-white areas enclosed by the drawing (inside a bow) are background too.
    for region in components(candidate & ~background):
        ys, xs = zip(*region)
        if len(region) >= ENCLOSED_MIN_SIZE and lightness[ys, xs].mean() >= ENCLOSED_MIN_LIGHTNESS:
            background[ys, xs] = True
    # Paper grain leaves small specks around the drawing: drop them.
    for region in components(~background):
        if len(region) < SPECK_MAX_SIZE:
            ys, xs = zip(*region)
            background[ys, xs] = True

    alpha = np.where(background, 0.0, 1.0)
    # Contour: opaque pixels touching the background within 2 px.
    near = background.copy()
    for _ in range(2):
        grown = near.copy()
        grown[1:] |= near[:-1]; grown[:-1] |= near[1:]
        grown[:, 1:] |= near[:, :-1]; grown[:, :-1] |= near[:, 1:]
        near = grown
    edge = near & ~background & (lightness > EDGE_MIN)
    alpha[edge] = (255 - lightness[edge]) / (255 - EDGE_MIN)
    alpha = np.clip(alpha, 0, 1)
    # Remove the white the edge pixels were blended with.
    a = np.maximum(alpha, 1e-3)[..., None]
    color = np.clip((rgb - 255 * (1 - a)) / a, 0, 255)
    out = np.dstack([color, alpha * 255]).round().astype(np.uint8)
    Image.fromarray(out, "RGBA").save(dst, "WEBP", lossless=True, method=6)

if __name__ == "__main__":
    # Optional third argument: file pattern, "planche-*.png" by default. Writes lossless WebP.
    src_dir, dst_dir = Path(sys.argv[1]), Path(sys.argv[2])
    pattern = sys.argv[3] if len(sys.argv) > 3 else "planche-*.png"
    dst_dir.mkdir(parents=True, exist_ok=True)
    for src in sorted(src_dir.glob(pattern)):
        detour(src, dst_dir / (src.stem + ".webp"))
        print(src.name)
