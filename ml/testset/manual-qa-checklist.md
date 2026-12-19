# Manual Visual QA Checklist: Original PDF vs Generated DOCX

Use this sheet alongside `ml/testset/manifest.json` when visually comparing each original PDF side-by-side with Docly's generated `.docx` (open in Microsoft Word, LibreOffice Writer, or Google Docs).

## Run Metadata
- **Date:** `YYYY-MM-DD`
- **Build / Commit:** `________________`
- **Mode tested:** ☐ Editable Text  ☐ Layout-Preserving  ☐ Scanned Pages  ☐ OCR (future)
- **Browser / Device:** ☐ Desktop Chrome  ☐ Mobile Chrome  ☐ Safari iOS
- **Viewer used:** ☐ Microsoft Word  ☐ LibreOffice Writer  ☐ Google Docs

## Visual Comparison Rubric (Score 0–2 per item)
- `0` = Broken / unusable
- `1` = Readable with noticeable issues
- `2` = Matches original well

| Check | What to Compare (PDF vs DOCX) | Score (0–2) | Notes |
|---|---|---|---|
| **Reading order** | Top-to-bottom order matches visual reading order; no scrambled fragments. | ☐ | |
| **2-column flow** | Left column finishes before right column (no interleaving across columns). | ☐ | |
| **Headings & styles** | Titles/section headers use Heading 1/2; bold & italic spans preserved. | ☐ | |
| **Paragraph merging** | Body lines wrap naturally instead of breaking every visual line. | ☐ | |
| **Bullets & numbering** | Bullet lists and numbered lists stay separate with clean indentation. | ☐ | |
| **Tables & alignment** | Rows/columns align with headers; no merged numeric cells or missing values. | ☐ | |
| **Page breaks & sizing** | Page count matches original; no overflow past right/bottom margins. | ☐ | |
| **Images & aspect ratio** | Graphics/backgrounds are sharp, unclipped, and not stretched. | ☐ | |
| **Urdu / RTL rendering** | `dir="rtl"` direction, intact ligatures, and correct mixed English/digit order. | ☐ | |
| **Broken glyph handling** | Corrupted/private-use glyphs or sparse scans trigger the Scanned/OCR suggestion. | ☐ | |
| **Performance & privacy** | Progress bar updates; mobile stays responsive; Network tab shows zero uploads. | ☐ | |

## Per-Sample Pass Log (Matches `manifest.json`)
- [ ] `01_cv_single_column.pdf`
- [ ] `02_cv_two_column.pdf`
- [ ] `03_assignment_essay.pdf`
- [ ] `04_assignment_bullets_numbered.pdf`
- [ ] `05_research_paper_2col.pdf`
- [ ] `06_table_simple_grid.pdf`
- [ ] `07_table_marksheet_transcript.pdf`
- [ ] `08_table_invoice_receipt.pdf`
- [ ] `09_table_borderless.pdf`
- [ ] `10_scanned_en_clean_300dpi.pdf`
- [ ] `11_scanned_en_phone_photo.pdf`
- [ ] `12_scanned_en_table.pdf`
- [ ] `13_digital_urdu_naskh.pdf`
- [ ] `14_digital_urdu_nastaliq.pdf`
- [ ] `15_scanned_urdu_naskh.pdf`
- [ ] `16_scanned_urdu_nastaliq.pdf`
- [ ] `17_mixed_en_ur_official_notice.pdf`
- [ ] `18_mixed_en_ur_scanned_form.pdf`
- [ ] `19_image_heavy_brochure.pdf`
- [ ] `20_large_30plus_pages.pdf`
