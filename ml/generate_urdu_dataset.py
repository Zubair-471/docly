"""Offline synthetic Urdu OCR dataset generator & phone-scan augmenter.

Never ships in the Next.js site bundle. Supply ONLY open-license Urdu text
(for example, Urdu Wikipedia extract under CC BY-SA 4.0, or your own UTF-8
.txt file) and SIL OFL 1.1 fonts (e.g. Noto Nastaliq Urdu, Noto Naskh Arabic).

Usage:
    python ml/generate_urdu_dataset.py \
        --text path/to/open_license_urdu.txt \
        --fonts-dir path/to/ofl_fonts \
        --out ml/dataset_out \
        --count 500 \
        --augment
"""

from __future__ import annotations

import argparse
import random
import sys
from pathlib import Path
from typing import Sequence

from PIL import Image, ImageDraw, ImageFont


def apply_phone_scan_augmentations(img: Image.Image, rng: random.Random) -> Image.Image:
    """Apply lightweight phone-scan distortions using OpenCV when installed."""
    try:
        import cv2
        import numpy as np
    except ImportError:
        return img

    arr = np.array(img.convert("RGB"))
    h, w = arr.shape[:2]

    # Small rotation
    angle = rng.uniform(-2.5, 2.5)
    matrix = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0)
    arr = cv2.warpAffine(arr, matrix, (w, h), borderValue=(255, 255, 255))

    # Optional blur
    if rng.random() < 0.45:
        arr = cv2.GaussianBlur(arr, (3, 3), rng.uniform(0.4, 1.1))

    # Mild shadow gradient
    if rng.random() < 0.5:
        grad = np.linspace(rng.uniform(0.82, 0.98), 1.0, w, dtype=np.float32)
        arr = np.clip(arr.astype(np.float32) * grad[None, :, None], 0, 255).astype(np.uint8)

    # Mild additive noise
    if rng.random() < 0.5:
        noise = np.random.normal(0, rng.uniform(2.0, 7.0), arr.shape)
        arr = np.clip(arr.astype(np.float32) + noise, 0, 255).astype(np.uint8)

    # JPEG compression artifact pass
    if rng.random() < 0.7:
        quality = rng.randint(55, 88)
        ok, buf = cv2.imencode(".jpg", arr, [int(cv2.IMWRITE_JPEG_QUALITY), quality])
        if ok:
            arr = cv2.imdecode(buf, cv2.IMREAD_COLOR)

    return Image.fromarray(arr)


def render_line_image(text: str, font_path: Path, font_size: int) -> Image.Image:
    font = ImageFont.truetype(str(font_path), size=font_size)
    dummy = Image.new("RGB", (2000, 200), (255, 255, 255))
    draw = ImageDraw.Draw(dummy)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = max(40, bbox[2] - bbox[0] + 32)
    th = max(40, bbox[3] - bbox[1] + 28)

    canvas = Image.new("RGB", (tw, th), (255, 255, 255))
    cdraw = ImageDraw.Draw(canvas)
    cdraw.text((16 - bbox[0], 14 - bbox[1]), text, font=font, fill=(18, 18, 18))
    return canvas


def split_indices(total: int, rng: random.Random) -> tuple[set[int], set[int], set[int]]:
    idxs = list(range(total))
    rng.shuffle(idxs)
    n_train = int(total * 0.8)
    n_val = int(total * 0.1)
    return set(idxs[:n_train]), set(idxs[n_train : n_train + n_val]), set(idxs[n_train + n_val :])


def load_lines(text_path: Path) -> list[str]:
    lines = [ln.strip() for ln in text_path.read_text(encoding="utf-8").splitlines()]
    return [ln for ln in lines if len(ln) >= 6]


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate synthetic Urdu OCR line images.")
    parser.add_argument("--text", type=Path, required=True, help="Open-license UTF-8 Urdu text file")
    parser.add_argument("--text-license", type=str, default="USER_CONFIRMED_OPEN_LICENSE")
    parser.add_argument("--fonts-dir", type=Path, required=True, help="Directory with OFL .ttf/.otf fonts")
    parser.add_argument("--out", type=Path, default=Path("ml/dataset_out"))
    parser.add_argument("--count", type=int, default=200)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--augment", action="store_true")
    args = parser.parse_args(argv)

    if not args.text.exists():
        print(f"Text file not found: {args.text}", file=sys.stderr)
        return 1
    fonts = sorted(
        [p for p in args.fonts_dir.glob("*") if p.suffix.lower() in {".ttf", ".otf"}]
    )
    if not fonts:
        print(f"No .ttf/.otf fonts found in {args.fonts_dir}", file=sys.stderr)
        return 1

    lines = load_lines(args.text)
    if not lines:
        print("No usable Urdu lines found in input text file.", file=sys.stderr)
        return 1

    rng = random.Random(args.seed)
    train_ids, val_ids, test_ids = split_indices(args.count, rng)

    for split in ("train", "val", "test"):
        (args.out / split).mkdir(parents=True, exist_ok=True)

    counts = {"train": 0, "val": 0, "test": 0}
    for i in range(args.count):
        split = "train" if i in train_ids else "val" if i in val_ids else "test"
        line = rng.choice(lines)
        font_path = rng.choice(fonts)
        font_size = rng.randint(24, 44)
        img = render_line_image(line, font_path, font_size)
        if args.augment:
            img = apply_phone_scan_augmentations(img, rng)

        stem = f"ur_{i:05d}"
        out_dir = args.out / split
        img.save(out_dir / f"{stem}.png", format="PNG")
        (out_dir / f"{stem}.gt.txt").write_text(line, encoding="utf-8")
        counts[split] += 1

    card = "\n".join(
        [
            "# Synthetic Urdu OCR Dataset Card",
            "",
            f"- **Source text file:** `{args.text.name}`",
            f"- **Source text license:** `{args.text_license}`",
            f"- **Fonts used ({len(fonts)}):** " + ", ".join(f"`{f.name}`" for f in fonts),
            f"- **Augmented (phone scan sim):** `{args.augment}`",
            f"- **Total samples:** {args.count} (train: {counts['train']}, val: {counts['val']}, test: {counts['test']})",
            "- **Font license reminder:** Verify all fonts are SIL OFL 1.1 / Apache-2.0 before distributing derived models.",
            "",
        ]
    )
    (args.out / "dataset_card.md").write_text(card, encoding="utf-8")
    print(f"Generated {args.count} samples in {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
