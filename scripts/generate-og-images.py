"""Generate crisp 1200x630 per-tool Open Graph PNG cards for Docly.

Uses Pillow with zero npm dependencies. Run manually whenever tool titles
or badges change:
    python scripts/generate-og-images.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "brand" / "og"
OUT_DIR.mkdir(parents=True, exist_ok=True)

WIDTH, HEIGHT = 1200, 630

TOOLS = [
    ("passport-photo", "A4 Print Sheet", "Passport, CNIC & Visa Photo Maker", "Crop NADRA, FPSC, PPSC, US & UK sizes locally."),
    ("image-compressor", "Exact KB Target", "Exact-KB Image Compressor & Resizer", "Hit 15 KB, 20 KB, 50 KB & 100 KB form limits privately."),
    ("pdf-tools", "100% Private", "Client-Side PDF Merge & Split Toolkit", "Merge PDFs, convert JPG to PDF, or extract pages locally."),
    ("pdf-editor", "Edit & Sign", "PDF Editor, Sign & Annotate Tool", "Fill, sign, draw, highlight & redact PDFs in your browser."),
    ("pdf-compressor", "Target KB / MB", "PDF Compressor & Size Reducer", "Shrink scanned degree & application PDFs without uploads."),
    ("document-converter", "PDF & Word", "PDF & Word Document Converter", "Convert PDF, DOCX, TXT, and images right on your device."),
    ("cnic-print", "True 85.6x54mm", "CNIC Front & Back A4 Print Maker", "Real-size A4 sheet with watermark, grayscale & 100 mm ruler."),
    ("signature-maker", "Clean Transparent", "Digital Signature Maker & Cleaner", "Draw or clean paper signatures to sharp transparent PNG."),
    ("watermark-qr", "Protect & Share", "Watermark & QR Code Generator", "Add protective watermarks or printable QR posters locally."),
    ("tax-calculator", "FBR Tax Slabs", "Pakistan Salary & Freelancer Tax", "Compare salaried FBR slabs and 0.25% PSEB export tax."),
    ("electricity-bill", "DISCO Slabs", "Pakistan Electricity Bill Estimator", "Estimate LESCO, IESCO, MEPCO & K-Electric slab totals."),
    ("finance-calculators", "3-in-1 Finance", "Zakat, PTA & Loan EMI Calculators", "Calculate 2.5% Zakat Nisab, PTA tiers & monthly EMIs."),
    ("cgpa-calculator", "HEC + 7 Unis", "Pakistan CGPA & Semester GPA", "Presets for HEC, NUST, FAST, COMSATS, QAU, PU, LUMS & UET."),
    ("aggregate-calculator", "Custom Weights", "Merit & Aggregate Calculator", "Flexible Matric, FSc & entry-test merit percentage math."),
    ("invoice-generator", "Export Ready", "Freelancer Invoice Generator (PDF)", "Create USD, PKR, GBP & EUR A4 invoices with PSEB/NTN."),
    ("cv-builder", "EN & Urdu RTL", "ATS CV & Resume Builder", "Classic & Modern single-column CVs exported locally."),
    ("property-vehicle-tax", "FY 2026-27 FBR", "Property & Vehicle Tax Calculator", "FBR Sections 236C, 236K & 231B filer vs non-filer rates."),
]


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def wrap_lines(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        candidate = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), candidate, font=font)
        if bbox[2] - bbox[0] <= max_width or not cur:
            cur = candidate
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def render_card(tool_id: str, badge: str, title: str, tagline: str) -> None:
    img = Image.new("RGB", (WIDTH, HEIGHT), (11, 18, 32))
    draw = ImageDraw.Draw(img)

    # Subtle blueprint grid
    grid_color = (22, 34, 56)
    for x in range(0, WIDTH, 48):
        draw.line([(x, 0), (x, HEIGHT)], fill=grid_color, width=1)
    for y in range(0, HEIGHT, 48):
        draw.line([(0, y), (WIDTH, y)], fill=grid_color, width=1)

    # Accent glow strip on top
    draw.rectangle([(0, 0), (WIDTH, 8)], fill=(14, 165, 233))

    # Card frame
    draw.rounded_rectangle([(56, 56), (WIDTH - 56, HEIGHT - 56)], radius=28, fill=(15, 23, 42), outline=(30, 58, 95), width=2)

    font_brand = load_font(30, bold=True)
    font_badge = load_font(22, bold=True)
    font_title = load_font(62, bold=True)
    font_sub = load_font(30, bold=False)
    font_footer = load_font(22, bold=False)

    # Brand header
    draw.rounded_rectangle([(104, 108), (144, 148)], radius=10, fill=(14, 165, 233))
    draw.text((115, 110), "D", font=font_brand, fill=(255, 255, 255))
    draw.text((160, 110), "Docly", font=font_brand, fill=(248, 250, 252))

    # Badge pill
    b_bbox = draw.textbbox((0, 0), badge.upper(), font=font_badge)
    b_w = b_bbox[2] - b_bbox[0] + 40
    draw.rounded_rectangle([(WIDTH - 104 - b_w, 104), (WIDTH - 104, 154)], radius=24, fill=(14, 48, 82), outline=(56, 189, 248), width=2)
    draw.text((WIDTH - 104 - b_w + 20, 115), badge.upper(), font=font_badge, fill=(125, 211, 252))

    # Title
    y = 215
    for line in wrap_lines(draw, title, font_title, WIDTH - 208):
        draw.text((104, y), line, font=font_title, fill=(255, 255, 255))
        y += 76

    # Tagline
    y += 12
    for line in wrap_lines(draw, tagline, font_sub, WIDTH - 220):
        draw.text((104, y), line, font=font_sub, fill=(148, 163, 184))
        y += 42

    # Footer
    draw.line([(104, HEIGHT - 134), (WIDTH - 104, HEIGHT - 134)], fill=(30, 41, 59), width=2)
    draw.ellipse([(104, HEIGHT - 104), (118, HEIGHT - 90)], fill=(16, 185, 129))
    draw.text((130, HEIGHT - 112), "100% browser-local  ·  Zero uploads  ·  Free forever", font=font_footer, fill=(203, 213, 225))
    draw.text((WIDTH - 310, HEIGHT - 112), "Documents, sorted.", font=font_footer, fill=(56, 189, 248))

    out_path = OUT_DIR / f"{tool_id}.png"
    img.save(out_path, format="PNG", optimize=True)


def main() -> None:
    for tool_id, badge, title, tagline in TOOLS:
        render_card(tool_id, badge, title, tagline)
    print(f"Generated {len(TOOLS)} OG images in {OUT_DIR}")


if __name__ == "__main__":
    main()
