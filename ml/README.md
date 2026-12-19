# Docly Offline ML Workspace (`/ml`)

This folder holds **offline Python scripts** for evaluating OCR/layout quality, preparing synthetic open-license Urdu datasets, and running optional fine-tuning experiments on Colab/Kaggle GPUs.

## Guarantees
- **Never shipped to the browser:** Next.js (`src/`, `public/`) does not import anything from `/ml`.
- **No user data stored or committed:** Keep your real test PDFs local (`ml/testset/pdfs/` should remain uncommitted if they contain personal info).
- **No copyrighted or scraped documents:** Use only your own files, synthetic data, or clearly licensed open-source corpora.

## Directory Structure
- `testset/` — Evaluation manifest (`manifest.json`), ground-truth instructions, and placeholder folders for the 20 user-supplied sample PDFs.
- *(Upcoming in Task 0.2)* `eval.py` — Computes CER/WER (`jiwer`) and table-cell accuracy into a markdown report.
- *(Upcoming in Stage 4)* Synthetic Urdu dataset generator and augmentation scripts.
- *(Upcoming in Stage 5)* Optional fine-tuning & model-export guides.
