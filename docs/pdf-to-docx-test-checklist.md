# PDF → Word (`.docx`) Manual Test Checklist (10 Sample PDFs)

Run these checks locally in Chrome (desktop + mobile) and verify the output `.docx` in Microsoft Word, LibreOffice Writer, or Google Docs. Verify DevTools **Network** tab shows **zero** file uploads.

| # | Sample PDF Type | Recommended Mode | What to Check | Pass / Fail |
|---|---|---|---|---|
| 1 | **2-column CV / Resume** | Editable Text & Layout-Preserving | Left column reads before right column (no line interleaving); bold headings & email stay intact. | ☐ |
| 2 | **University Assignment (multi-page)** | Editable Text | Headings map to H1/H2; wrapped body lines merge into flowing paragraphs; page breaks appear cleanly. | ☐ |
| 3 | **Complex Table / Marksheet** | Layout-Preserving / Scanned Pages | Visual alignment preserved in Scanned Pages; note warns tables are not rebuilt as native Word tables. | ☐ |
| 4 | **2-column Academic Paper** | Editable Text | Vertical gutter detected; columns read sequentially; bold section titles preserved. | ☐ |
| 5 | **Scanned CNIC / Application PDF** | Editable Text (check warning) → Scanned Pages | Broken extraction detector flags low chars/page and suggests switching to **Scanned Pages** mode. | ☐ |
| 6 | **Urdu Nastaliq PDF** | Editable Text (check RTL warning) → Scanned Pages | Detector flags RTL script and warns that word ordering may break; Scanned Pages keeps Nastaliq intact. | ☐ |
| 7 | **Mixed Urdu + English Notice** | Layout-Preserving & Scanned Pages | English remains readable/editable in overlay; Scanned Pages preserves full visual layout. | ☐ |
| 8 | **Large PDF (30+ pages)** | Scanned Pages | Progress bar updates page-by-page; UI stays responsive (no tab freeze); mobile memory stays stable. | ☐ |
| 9 | **Password-Protected PDF** | Any mode | Shows friendly error asking user to unlock the PDF first (no crash or blank output). | ☐ |
| 10 | **Image-Heavy Brochure** | Scanned Pages | Embedded page images match original aspect ratio cleanly with no clipped borders. | ☐ |

### Regression Checks
- ☐ **Word → PDF** still converts `.docx` cleanly.
- ☐ **Image Converter** (JPG ↔ PNG ↔ WebP) still converts batches and falls back cleanly on Safari WebP.
- ☐ Single-file PDF→DOCX shows **one** download bar (no duplicate Save button).
