# Fine-Tuning & Exporting a Custom Urdu Tesseract Model (Colab / Kaggle)

Use this guide **only if** your Stage 0 evaluation (`ml/eval.py`) shows baseline `urd.traineddata` CER is too high for your real Urdu documents.

## 1. Prepare Synthetic + Real Training Data
```bash
python ml/generate_urdu_dataset.py \
  --text path/to/urdu_corpus_cc_by_sa.txt \
  --text-license "CC BY-SA 4.0" \
  --fonts-dir path/to/ofl_urdu_fonts \
  --out ml/dataset_out \
  --count 2000 \
  --augment
```

## 2. Fine-Tune with `tesstrain` (Colab / Kaggle Linux Environment)
```bash
git clone https://github.com/tesseract-ocr/tesstrain.git
cd tesstrain
pip install -r requirements.txt

# Copy generated train/val *.png and *.gt.txt into data/docly_urd-ground-truth/
# Download official tessdata_best/urd.traineddata (Apache-2.0) into tessdata/

make training \
  MODEL_NAME=docly_urd \
  START_MODEL=urd \
  TESSDATA=tessdata \
  MAX_ITERATIONS=4000
```
- **Typical hardware:** Free CPU/T4 Colab instance; ~1–2 GB RAM; runtime depends on dataset size and iterations.
- **Fast quantized export (`tessdata_fast` equivalent):**
  ```bash
  lstmtraining --stop_training \
    --continue_from data/docly_urd/checkpoints/docly_urd_checkpoint \
    --traineddata data/docly_urd/docly_urd.traineddata \
    --model_output data/docly_urd_fast.traineddata \
    --convert_to_int
  ```

## 3. Evaluate Before Deploying
Score the new model on your Stage 0 test set (`ml/testset/manifest.json`):
```bash
python ml/eval.py \
  --manifest ml/testset/manifest.json \
  --predictions ml/testset/predictions/ocr-docly-urd \
  --out ml/reports \
  --run-name ocr-docly-urd-finetuned
```

## 4. Plugging Into Docly's Browser OCR Worker (When Approved)
1. Self-host `docly_urd_fast.traineddata` under `public/tessdata/urd.traineddata` (target **≤ 4 MB** after `--convert_to_int`).
2. Pass `langPath: withBasePath("/tessdata")` to `createWorker(language, 1, { langPath, ... })` in `src/lib/media/pdf-ocr.ts` (keep untouched until you approve the switch).
3. Always confirm improved real CER on `ml/reports/` before replacing the default model.
