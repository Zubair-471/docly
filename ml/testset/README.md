# Docly PDF → DOCX Evaluation Test Set

Place your **20 real sample PDFs** inside `ml/testset/pdfs/` matching the filenames in `manifest.json` (do **not** commit private or personal PDFs containing CNICs, phone numbers, or real student transcripts).

For automated Stage 0.2 scoring, place matching ground-truth files in:
- `ml/testset/ground_truth/<stem>.txt` — Exact expected UTF-8 text (one file per PDF).
- `ml/testset/ground_truth/<stem>.tables.json` — Optional expected table cell arrays for table PDFs.

## 20 Sample PDF Slots

| # | File Name | Type | Language | Scanned | Tables | Good Output Criteria |
|---|---|---|---|---|---|---|
| 01 | `01_cv_single_column.pdf` | CV / Resume | English | No | No | Headings, bold role titles, bullets, and contact line preserved in order. |
| 02 | `02_cv_two_column.pdf` | CV / Resume (2-column) | English | No | No | Left column read completely before right column; no line interleaving. |
| 03 | `03_assignment_essay.pdf` | University Assignment | English | No | No | Title/headings as H1/H2; wrapped lines merged into smooth paragraphs. |
| 04 | `04_assignment_bullets_numbered.pdf` | Assignment (Lists) | English | No | No | Bullet and numbered lists stay distinct with correct indentation. |
| 05 | `05_research_paper_2col.pdf` | Academic Paper (2-col) | English | No | No | Abstract full-width or ordered cleanly; columns read left-to-right. |
| 06 | `06_table_simple_grid.pdf` | Simple Grid Table | English | No | Yes | All rows/columns extracted accurately; cell values aligned with headers. |
| 07 | `07_table_marksheet_transcript.pdf` | Marksheet / Transcript | English | No | Yes | Course codes, credits, and grades remain mapped to the right rows. |
| 08 | `08_table_invoice_receipt.pdf` | Invoice / Fee Challan | English | No | Yes | Line items, quantities, amounts, and totals remain accurate. |
| 09 | `09_table_borderless.pdf` | Borderless Table | English | No | Yes | Space-aligned columns preserved without merging adjacent numbers. |
| 10 | `10_scanned_en_clean_300dpi.pdf` | Scanned Print (Clean) | English | Yes | No | High-accuracy OCR text with < 2% CER; clean paragraph breaks. |
| 11 | `11_scanned_en_phone_photo.pdf` | Phone Photo Scan | English | Yes | No | Tolerates mild skew/shadow; flags low confidence or preserves readable words. |
| 12 | `12_scanned_en_table.pdf` | Scanned Table | English | Yes | Yes | Detects table region or preserves visual scan cleanly without garbling. |
| 13 | `13_digital_urdu_naskh.pdf` | Digital Urdu (Naskh) | Urdu | No | No | Correct RTL word order and intact Urdu Unicode characters (no broken ligatures). |
| 14 | `14_digital_urdu_nastaliq.pdf` | Digital Urdu (Nastaliq) | Urdu | No | No | No private-use/replacement glyphs; readable RTL text or Scanned suggestion. |
| 15 | `15_scanned_urdu_naskh.pdf` | Scanned Urdu (Naskh) | Urdu | Yes | No | Auto-suggests Scanned/OCR mode; Urdu OCR produces readable RTL paragraphs. |
| 16 | `16_scanned_urdu_nastaliq.pdf` | Scanned Urdu (Nastaliq) | Urdu | Yes | No | Honest CER/WER benchmark on curved Nastaliq; clean RTL fallback DOCX. |
| 17 | `17_mixed_en_ur_official_notice.pdf` | Official Notice (Mixed) | Both | No | No | English numbers/codes and Urdu sentences stay in readable order. |
| 18 | `18_mixed_en_ur_scanned_form.pdf` | Scanned Form (Mixed) | Both | Yes | Yes | Both scripts detected without dropping English labels or digits. |
| 19 | `19_image_heavy_brochure.pdf` | Brochure / Flyer | English | No | No | Layout-preserving or Scanned mode keeps graphics aligned without clipping. |
| 20 | `20_large_30plus_pages.pdf` | Large Multi-Page PDF | English | No | Yes | Completes sequentially with progress bar and zero browser/mobile crash. |

> **Privacy note:** Do not commit real CNICs, passports, phone numbers, or bank challans into Git. Add `ml/testset/pdfs/` to `.gitignore` if you keep sensitive test files locally.
