"""Offline PDF -> DOCX evaluation script for Docly.

Compares predicted OCR/extracted text (.txt) and optional table arrays
(.tables.json) against ground truth listed in ml/testset/manifest.json,
computing CER/WER (via jiwer) and simple cell-level table accuracy.

Usage:
    python ml/eval.py \
        --manifest ml/testset/manifest.json \
        --predictions ml/testset/predictions/baseline \
        --out ml/reports \
        --run-name baseline
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path
from typing import Any


def normalize_cell(value: Any) -> str:
    return " ".join(str(value or "").strip().split()).lower()


def compute_table_cell_accuracy(
    ground_truth_tables: list[list[list[Any]]],
    predicted_tables: list[list[list[Any]]],
) -> tuple[int, int, float]:
    """Compare nested table -> row -> cell arrays sequentially."""
    total_cells = 0
    matched_cells = 0

    for t_idx, gt_table in enumerate(ground_truth_tables):
        pred_table = predicted_tables[t_idx] if t_idx < len(predicted_tables) else []
        for r_idx, gt_row in enumerate(gt_table):
            pred_row = pred_table[r_idx] if r_idx < len(pred_table) else []
            for c_idx, gt_cell in enumerate(gt_row):
                total_cells += 1
                pred_cell = pred_row[c_idx] if c_idx < len(pred_row) else ""
                if normalize_cell(gt_cell) == normalize_cell(pred_cell):
                    matched_cells += 1

    accuracy = (matched_cells / total_cells) if total_cells > 0 else 0.0
    return matched_cells, total_cells, accuracy


def main() -> int:
    parser = argparse.ArgumentParser(description="Evaluate OCR/table predictions against Docly manifest.")
    parser.add_argument("--manifest", type=Path, default=Path("ml/testset/manifest.json"))
    parser.add_argument("--ground-truth", type=Path, default=Path("ml/testset/ground_truth"))
    parser.add_argument("--predictions", type=Path, required=True, help="Directory with predicted .txt / .tables.json files")
    parser.add_argument("--out", type=Path, default=Path("ml/reports"))
    parser.add_argument("--run-name", type=str, default="run")
    args = parser.parse_args()

    try:
        from jiwer import cer, wer
    except ImportError:
        print(
            "Missing dependency 'jiwer'. Install offline dependencies with:\n"
            "    pip install -r ml/requirements.txt",
            file=sys.stderr,
        )
        return 1

    if not args.manifest.exists():
        print(f"Manifest not found: {args.manifest}", file=sys.stderr)
        return 1

    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    samples = manifest.get("samples", [])

    rows: list[str] = []
    cer_scores: list[float] = []
    wer_scores: list[float] = []
    table_matched_total = 0
    table_cells_total = 0
    evaluated_count = 0

    for sample in samples:
        sid = sample["id"]
        fname = sample["fileName"]
        lang = sample.get("language", "en")
        gt_txt_name = sample.get("groundTruthText")
        gt_tbl_name = sample.get("groundTruthTables")

        cer_str = "—"
        wer_str = "—"
        tbl_str = "—"

        if gt_txt_name:
            gt_path = args.ground_truth / gt_txt_name
            pred_path = args.predictions / gt_txt_name
            if gt_path.exists() and pred_path.exists():
                gt_text = gt_path.read_text(encoding="utf-8").strip()
                pred_text = pred_path.read_text(encoding="utf-8").strip()
                if gt_text:
                    c = float(cer(gt_text, pred_text))
                    w = float(wer(gt_text, pred_text))
                    cer_scores.append(c)
                    wer_scores.append(w)
                    cer_str = f"{c * 100:.2f}%"
                    wer_str = f"{w * 100:.2f}%"
                    evaluated_count += 1
            elif not gt_path.exists():
                cer_str = "no GT"
            else:
                cer_str = "no pred"

        if gt_tbl_name:
            gt_tbl_path = args.ground_truth / gt_tbl_name
            pred_tbl_path = args.predictions / gt_tbl_name
            if gt_tbl_path.exists() and pred_tbl_path.exists():
                gt_tables = json.loads(gt_tbl_path.read_text(encoding="utf-8"))
                pred_tables = json.loads(pred_tbl_path.read_text(encoding="utf-8"))
                matched, total, acc = compute_table_cell_accuracy(gt_tables, pred_tables)
                table_matched_total += matched
                table_cells_total += total
                tbl_str = f"{acc * 100:.1f}% ({matched}/{total})"

        rows.append(f"| {sid} | `{fname}` | {lang} | {cer_str} | {wer_str} | {tbl_str} |")

    avg_cer = f"{(sum(cer_scores) / len(cer_scores)) * 100:.2f}%" if cer_scores else "N/A"
    avg_wer = f"{(sum(wer_scores) / len(wer_scores)) * 100:.2f}%" if wer_scores else "N/A"
    avg_tbl = (
        f"{(table_matched_total / table_cells_total) * 100:.1f}% ({table_matched_total}/{table_cells_total})"
        if table_cells_total > 0
        else "N/A"
    )

    timestamp = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    slug_ts = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M%S")
    safe_name = "".join(ch if ch.isalnum() or ch in "-_" else "-" for ch in args.run_name)

    report = "\n".join(
        [
            f"# Evaluation Report: {args.run_name}",
            "",
            f"- **Timestamp:** {timestamp}",
            f"- **Manifest:** `{args.manifest}`",
            f"- **Predictions:** `{args.predictions}`",
            f"- **Samples scored (text):** {evaluated_count} / {len(samples)}",
            f"- **Mean CER:** {avg_cer}",
            f"- **Mean WER:** {avg_wer}",
            f"- **Table Cell Accuracy:** {avg_tbl}",
            "",
            "| ID | File | Lang | CER | WER | Table Cell Accuracy |",
            "|---|---|---|---|---|---|",
            *rows,
            "",
        ]
    )

    args.out.mkdir(parents=True, exist_ok=True)
    report_path = args.out / f"{slug_ts}-{safe_name}.md"
    report_path.write_text(report, encoding="utf-8")
    print(f"Wrote report to {report_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
