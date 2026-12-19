import type { GuideDefinition } from "./types";

export const PHOTOS_FORMS_GUIDES: readonly GuideDefinition[] = [
  {
    slug: "fpsc-ppsc-nts-photo-signature-size-guide",
    metaTitle: "FPSC, PPSC & NTS Photo & Signature Size Guide",
    headline: "FPSC, PPSC & NTS Online Form Photo & Signature Size Guide",
    description:
      "Exact photo pixel sizes, KB limits, background rules, and signature upload tips for FPSC, PPSC, NTS, and university portals in Pakistan.",
    category: "photos-forms",
    categoryLabel: "Photos & Forms",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "passport-photo",
    relatedToolIds: ["image-compressor", "signature-maker", "aggregate-calculator", "cv-builder"],
    relatedGuideSlugs: [
      "compress-photo-under-20kb-50kb-without-blur",
      "clean-transparent-signature-png-online-forms",
      "nadra-passport-uk-us-schengen-photo-sizes",
    ],
    keywords: [
      "fpsc photo size",
      "ppsc photo size kb",
      "nts photo requirements",
      "online form signature size",
      "pakistan job portal photo",
    ],
    quickTakeaways: [
      "Most Pakistani recruitment portals (FPSC, PPSC, NTS, PTS, OTS) reject files over 20 KB–30 KB or non-JPEG uploads.",
      "Keep a plain white or light-blue studio background with both ears visible, neutral expression, and zero heavy phone filters.",
      "Square 300 × 300 px or standard 35 × 45 mm framing ensures your face is neither stretched nor cropped on admit slips.",
      "Upload a separate cleaned signature under 20 KB using dark blue or black ink on bright white paper.",
    ],
    intro: [
      "Every recruitment cycle in Pakistan—whether Federal Public Service Commission (FPSC), Punjab Public Service Commission (PPSC), National Testing Service (NTS), or university admission portals like NUST, FAST, and Punjab University—leaves thousands of applicants stuck at the same screen: photo upload failed or file size exceeds limit.",
      "The frustrating part is that your phone camera captures photos between 3 MB and 8 MB by default, while government portals frequently enforce strict caps between 15 KB and 50 KB alongside specific pixel aspect ratios. Cropping blindly in a generic gallery app or sending the photo through WhatsApp often destroys sharpness or introduces compression blocks that cause verification warnings on test day.",
      "This guide walks you through the exact dimensions, file formats, lighting habits, and browser-based preparation steps so your photo, CNIC copy, and signature pass validation on the first attempt without uploading your personal ID photos to unknown third-party servers.",
    ],
    sections: [
      {
        id: "common-portal-specs",
        heading: "Standard Photo & File Rules Across Pakistani Portals",
        paragraphs: [
          "While each advertisement and portal login screen displays its own final upload notice, most Pakistani testing agencies follow a predictable pattern. Understanding the difference between physical print dimensions and digital pixel dimensions prevents stretched portraits on roll-number slips.",
          "Digital portals inspect three things immediately upon selection: file extension (almost always JPG or JPEG, occasionally PNG), file size in kilobytes (commonly under 20 KB, 25 KB, 30 KB, or 50 KB), and readable aspect ratio. If you upload an uncropped vertical phone selfie (9:16), automated form templates either reject it or slice off the top of your head.",
        ],
        bullets: [
          "FPSC & PPSC digital forms: Typically expect a recent passport-style JPG under 20 KB–30 KB, plain white or light-blue background, clear face centered.",
          "NTS / PTS / OTS registration: Commonly accepts 300 × 300 px or 35 × 45 mm portrait JPGs under 30 KB–50 KB with no borders or date stamps.",
          "University admission portals (ECAT, MDCAT, NET, HEC): Often require 35 × 45 mm (413 × 531 px at 300 DPI) or square 300 × 300 px portraits under 50 KB–200 KB.",
          "Signature fields where required: Black or dark-blue ink on plain white paper, cropped tightly around the stroke, saved as a clean JPG or PNG under 20 KB.",
        ],
        tip: "Always check the exact KB limit printed right beside the file-picker button on the current form before exporting, since agencies occasionally tighten limits during peak traffic.",
      },
      {
        id: "capturing-clean-source",
        heading: "How to Shoot a Studio-Quality Source Photo at Home",
        paragraphs: [
          "You do not need a DSLR studio visit just to get an acceptable form portrait, provided you control lighting and camera distance. Stand about one meter in front of a plain white or light-colored wall during daylight, facing a window so light falls evenly across both cheeks without casting a harsh shadow behind your neck.",
          "Ask a friend or family member to hold the rear camera at eye level rather than using a wide-angle front selfie lens. Front selfie cameras exaggerate the nose and compress the ears when held close, whereas stepping back slightly and zooming gently preserves natural facial proportions. Keep your shoulders squared, remove sunglasses or tinted glasses, and avoid beauty filters that smooth away natural skin texture.",
        ],
        bullets: [
          "Position the wall at least half a meter behind you so shadows drop out of the frame.",
          "Leave breathing space above your hair and below your collar so the cropper can center your head cleanly.",
          "Avoid harsh overhead ceiling bulbs that create dark circles under the eyes.",
        ],
      },
      {
        id: "crop-then-compress",
        heading: "Step-by-Step: Crop to Exact Ratio First, Then Hit Exact KB",
        paragraphs: [
          "The biggest mistake applicants make is compressing a 4000 × 3000 px photo directly down to 20 KB. At 4000 pixels wide, squeezing the file to 20 KB forces JPEG compression to throw away almost all detail, producing an unreadable smudge. Instead, resize and crop to the target form dimensions first, and only then target the KB limit.",
          "Open Docly's Passport, CNIC & Visa Photo Maker, select the FPSC/PPSC/NTS Form (300 × 300 px) or Pakistan Passport/CNIC (413 × 531 px) preset, pan your face cleanly into the framing guides, and download the cropped PNG or JPEG. Next, open Docly's Exact-KB Image Compressor, pick 20 KB or 30 KB (or type a custom KB target), and let the browser automatically find the highest JPEG quality that stays strictly beneath the byte cap.",
        ],
        bullets: [
          "Step 1: Crop to 300 × 300 px or 413 × 531 px with plain background fill.",
          "Step 2: Compress to 1–2 KB below the portal maximum (for example, aim for 18 KB on a 20 KB cap).",
          "Step 3: Inspect the live preview at 100% zoom to verify your eyes and collar edges remain sharp.",
        ],
      },
      {
        id: "signature-and-cnic-prep",
        heading: "Preparing Your Signature & CNIC Attachments Together",
        paragraphs: [
          "Many job portals ask for three uploads in one session: your photograph, your scanned signature, and your CNIC front/back copy. If you snap a signature on ruled notebook paper under warm indoor lighting, the background looks muddy grey and raises file size unnecessarily.",
          "Sign with a thick black gel or ballpoint pen on unruled white printer paper, photograph it flat from directly above, and run it through Docly's Signature Cleaner. Raising the contrast threshold strips away the paper grain so only crisp dark ink remains on a pure white or transparent background under 20 KB. For CNIC verification uploads, align front and back cleanly with Docly's CNIC A4 Print Maker or watermark your copy before attaching.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "FPSC ya PPSC form ke liye pehle photo ko 300×300 ya 35×45 mm mein crop karein, phir Exact-KB Compressor se 20 KB ke neeche layein. Is tarah face bilkul clear rehta hai aur portal reject nahi karta.",
      urdu: "پہلے تصویر کو مطلوبہ سائز میں کراپ کریں اور پھر 20 KB سے کم کریں تاکہ چہرہ صاف نظر آئے۔",
    },
    faqs: [
      {
        question: "Why does the portal say invalid image format even for a .jpg file?",
        answer:
          "Phones sometimes save HEIC or WebP images renamed with a .jpg extension, or screenshots as PNGs. Exporting a real JPEG through Docly writes a standard image header that legacy portals accept cleanly.",
      },
      {
        question: "Should I aim for exactly 20 KB or slightly less?",
        answer:
          "Aim slightly under the cap—such as 18 KB to 19.5 KB for a 20 KB limit—because some servers measure 1 KB as 1,000 bytes while others measure 1,024 bytes.",
      },
      {
        question: "Can I use the same photo for FPSC, PPSC, and NTS?",
        answer:
          "Yes, provided the photo is recent (within 6 months), has a plain studio background, and is exported at the exact pixel dimensions and KB size requested by each form.",
      },
      {
        question: "Are my ID photos uploaded to Docly servers during resizing?",
        answer:
          "No. Cropping, background adjustment, and KB compression execute inside your browser's local memory and never leave your phone or computer.",
      },
    ],
  },
  {
    slug: "compress-photo-under-20kb-50kb-without-blur",
    metaTitle: "Compress Photo Under 20 KB or 50 KB Clearly",
    headline: "How to Compress a Photo Under 20 KB or 50 KB Without Blur",
    description:
      "Learn why photos turn blurry under 20 KB and how resizing dimensions plus binary-search JPEG compression keeps faces sharp for online forms.",
    category: "photos-forms",
    categoryLabel: "Photos & Forms",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "image-compressor",
    relatedToolIds: ["passport-photo", "signature-maker"],
    relatedGuideSlugs: [
      "fpsc-ppsc-nts-photo-signature-size-guide",
      "clean-transparent-signature-png-online-forms",
      "hec-degree-attestation-pdf-under-1mb",
    ],
    keywords: [
      "compress image to 20kb",
      "photo under 50kb",
      "reduce jpg size without blur",
      "admission form photo compressor",
      "exact kb image resizer",
    ],
    quickTakeaways: [
      "Never compress a full 12-megapixel camera image directly to 20 KB; shrink pixel dimensions first.",
      "For portrait photos under 20 KB, widths between 300 px and 500 px preserve crisp facial features.",
      "Avoid busy outdoor backgrounds, because leaves, curtains, and wall textures waste precious KB budget.",
      "Export as JPEG for photos and clean PNG only when transparency or sharp black-and-white text is required.",
    ],
    intro: [
      "Anyone who has submitted a scholarship, visa, or government job application knows the annoyance of watching a crisp portrait turn into a blocky mosaic the moment you shrink it below 20 KB or 50 KB. Many casual compression websites apply a blind quality slider—drop quality to 10% and hope for the best—which leaves artifacts around eyes, glasses, and text.",
      "Getting a clean, legible image at tiny byte budgets is not magic; it is a straightforward balance between pixel dimensions, background simplicity, and smart encoder stepping. Once you understand how JPEG encoders spend bytes, you can reliably hit 15 KB, 20 KB, 30 KB, or 50 KB while keeping every detail readable.",
    ],
    sections: [
      {
        id: "why-blur-happens",
        heading: "Why Photos Turn Blurry When Compressed Blindly",
        paragraphs: [
          "A typical smartphone photo measures roughly 3000 × 4000 pixels—twelve million individual pixels. Even at very low JPEG quality, storing twelve million pixels plus camera EXIF metadata and color profiles consumes far more than 20 KB. When a basic compressor tries to force that huge pixel grid into 20,000 bytes, it has to discard high-frequency edge detail everywhere, creating smeared blocks.",
          "By contrast, an online form avatar or admit-card thumbnail usually displays at only 150 to 400 pixels wide on screen or paper. If you resize the image to roughly 350–600 pixels on the longest edge before encoding, the encoder only needs to describe around 150,000 pixels instead of twelve million—a 98% reduction before compression even begins.",
        ],
        bullets: [
          "Target 15–20 KB: Best paired with 260 px to 420 px width.",
          "Target 30–50 KB: Works well at 450 px to 700 px width.",
          "Target 100–200 KB (CNIC or certificate scan): Readable at 900 px to 1400 px width.",
        ],
      },
      {
        id: "exact-kb-workflow",
        heading: "How Docly's Exact-KB Engine Hits Your Target Automatically",
        paragraphs: [
          "Manually guessing a quality percentage, exporting, checking file properties, and repeating five times wastes time. Docly's Exact-KB Image Compressor automates that trial-and-error inside your browser using iterative quality and dimension stepping.",
          "When you pick a preset like 20 KB or enter a custom limit such as 45 KB, the tool first strips unnecessary camera metadata by drawing the image cleanly onto an HTML canvas. It then runs a binary search across JPEG or WebP quality levels to find the highest possible quality whose resulting Blob size is strictly less than or equal to your byte budget. Only if even modest quality still exceeds the cap does it smoothly step down pixel dimensions and retry.",
        ],
        tip: "If a portal specifically demands JPEG, keep output format on JPEG rather than WebP. WebP makes files even smaller, but older government forms often reject .webp uploads.",
      },
      {
        id: "document-scans-vs-photos",
        heading: "Compressing Text Documents & Marksheets Under 100 KB",
        paragraphs: [
          "Portraits behave differently from scanned degrees, bank statements, or CNIC cards. Text scans need crisp letter edges so verification officers can read roll numbers and dates. If you squeeze a full A4 certificate scan to 50 KB, tiny fonts become illegible.",
          "To keep scanned documents readable at small sizes, crop off empty desk margins first, boost contrast slightly so the paper is bright white, and keep width around 1000–1200 px for 100–200 KB limits. For multi-page documents or degrees over 1 MB, use Docly's PDF Size Compressor instead of cramming multiple screenshots into one tiny image.",
        ],
        bullets: [
          "Crop out table edges, carpets, and shadows around paper documents.",
          "Use bright daylight so camera ISO noise does not inflate file size.",
          "Check zoomed-in text legibility before submitting to HEC, NADRA, or embassy portals.",
        ],
      },
      {
        id: "privacy-warning",
        heading: "Why Browser-Local Compression Matters for Personal IDs",
        paragraphs: [
          "Every day, millions of passport photos, CNIC scans, and salary slips are uploaded to random free compression sites hosted on unknown servers. Even when a site claims to delete files after an hour, your document travels across remote networks and temporary cloud storage you cannot audit.",
          "Running the resize and JPEG encoder directly in your browser tab removes that risk completely. Your photo stays in local device RAM from selection to download, and works even if you disconnect Wi-Fi after loading the page.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Agar 20 KB ya 50 KB mein photo dhundli ho rahi ho to pehle photo ke extra kinare crop karein aur width 400–600 px rakhein. Docly khud best quality set kar ke target KB poora kar deta hai.",
      urdu: "بہتر نتیجے کے لیے فالتو کنارے کراپ کریں اور مناسب ریزولوشن کے ساتھ کمپریس کریں۔",
    },
    faqs: [
      {
        question: "Why did my compressed photo end up at 18.4 KB instead of 20.0 KB?",
        answer:
          "Docly guarantees the file is at or under your target byte limit so portals never reject it for rounding differences. Landing at 18–19.5 KB is ideal for a 20 KB cap.",
      },
      {
        question: "Is JPEG or WebP better for job and university portals?",
        answer:
          "Choose JPEG for government, bank, and university forms because almost every portal accepts .jpg. Use WebP mainly for modern websites or blog uploads.",
      },
      {
        question: "Does reducing file size remove camera GPS and device EXIF data?",
        answer:
          "Yes. Rendering onto a fresh browser canvas strips hidden EXIF GPS coordinates, phone model tags, and camera serial metadata automatically.",
      },
      {
        question: "Can I compress a scanned signature under 20 KB too?",
        answer:
          "Yes, though if your signature photo has grey paper shadows, running it through the Signature Cleaner first produces far sharper ink lines.",
      },
    ],
  },
  {
    slug: "cnic-front-back-a4-print-size-guide",
    metaTitle: "Print CNIC Front & Back on A4 (Exact Size)",
    headline: "How to Print CNIC Front & Back on One A4 Page at Exact NADRA Size",
    description:
      "Align your Pakistani CNIC or ID card front and back onto a 300 DPI A4 sheet at exact 85.6 × 54 mm ISO ID-1 dimensions with optional watermark.",
    category: "photos-forms",
    categoryLabel: "Photos & Forms",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "cnic-print",
    relatedToolIds: ["watermark-qr", "pdf-tools"],
    relatedGuideSlugs: [
      "protect-cnic-copy-with-watermark-and-qr-posters",
      "fpsc-ppsc-nts-photo-signature-size-guide",
      "merge-split-scanned-documents-single-pdf",
    ],
    keywords: [
      "cnic front back print a4",
      "cnic copy size in mm",
      "nadra id card print maker",
      "print id card both sides one page",
      "cnic watermark copy",
    ],
    quickTakeaways: [
      "A standard Pakistani Smart CNIC follows the international ISO/IEC 7810 ID-1 size: 85.60 × 53.98 mm (roughly 85.6 × 54 mm).",
      "At 300 DPI, one ID card measures 1011 × 638 pixels, placed on a 2480 × 3508 pixel A4 print canvas.",
      "Always print at 100% / Actual Size scale in your printer dialog—never 'Fit to Page'—so the card stays life-sized.",
      "Add a subtle diagonal watermark ('FOR BANK VERIFICATION ONLY') before sharing CNIC copies with agents or landlords.",
    ],
    intro: [
      "Whether you are opening a bank account, registering a SIM, applying for a passport, submitting university admission forms, or signing a tenancy agreement in Pakistan, almost every desk asks for the same thing: CNIC front and back copied on one A4 page.",
      "Normally that means walking to a photocopy shop—handing over your original ID card, waiting in line, or trying to align two crooked phone photos in Microsoft Word where the front comes out huge and the back comes out tiny. With a browser-native layout engine, you can generate an exact 300 DPI A4 sheet or PDF from two phone photos in under thirty seconds without leaving home.",
    ],
    sections: [
      {
        id: "exact-nadra-dimensions",
        heading: "Exact Physical Size of a Pakistani CNIC (ISO ID-1)",
        paragraphs: [
          "NADRA Smart National Identity Cards, driver licenses, and standard ATM bank cards all follow the ISO/IEC 7810 ID-1 specification: 85.60 mm wide by 53.98 mm tall (usually rounded to 85.6 × 54 mm). When a photocopier scans your physical card flat on glass, the printed copy matches those exact millimeter dimensions.",
          "Phone photos break this consistency because one photo might be 3000 × 2000 px taken close up while the back photo was snapped slightly farther away. Docly's CNIC Print Maker solves this by locking both front and back slots to exact millimeter boxes inside a 300 DPI A4 canvas (210 × 297 mm, or 2480 × 3508 px), guaranteeing both sides match real-world size.",
        ],
        bullets: [
          "Exact Card Size: 85.6 × 54 mm (1011 × 638 px at 300 DPI).",
          "A4 Sheet Size: 210 × 297 mm (2480 × 3508 px at 300 DPI).",
          "Layout Options: Stacked vertically in the top half, centered pair, or side-by-side depending on whether a form requires signature space below.",
        ],
      },
      {
        id: "cropping-phone-scans",
        heading: "How to Take Clean CNIC Photos With Zero Glare",
        paragraphs: [
          "Laminated Smart CNICs reflect overhead tube lights easily, hiding the 13-digit CNIC number or QR code under a white glare spot. Place the card on a dark matte surface such as a wooden desk or dark book cover near soft window light—never directly beneath a bulb—and disable camera flash.",
          "Hold your phone parallel to the card so all four edges look rectangular rather than trapezoidal, then crop tightly around the card borders before uploading (or adjust alignment cleanly in the tool). Keep the card number, date of issue, date of expiry, and Urdu/English text razor sharp.",
        ],
      },
      {
        id: "adding-safety-watermark",
        heading: "Why You Should Watermark Copies Before Sharing",
        paragraphs: [
          "Unmarked high-resolution CNIC copies shared over WhatsApp or handed to property dealers, couriers, and sales agents can be misused for unauthorized SIM activations or loan applications. Adding a semi-transparent watermark such as 'FOR RENTAL AGREEMENT ONLY — 18 DEC 2026' makes the copy valid for inspection while preventing reuse elsewhere.",
          "In Docly's CNIC A4 Print Maker, you can toggle a subtle privacy watermark directly on the sheet without covering your CNIC number or photograph. Keep opacity light enough that every digit and portrait detail remains easily verifiable by bank or office staff.",
        ],
        tip: "Avoid placing heavy solid watermark text directly across the 13-digit CNIC number, date of birth, or barcode—position it diagonally across a corner or lightly across both cards.",
      },
      {
        id: "printing-at-100-percent",
        heading: "Print Settings: Export PDF and Disable 'Fit to Page'",
        paragraphs: [
          "Once your front and back sheet looks clean in the live preview, export as a 300 DPI printable PDF or PNG. When printing from Windows, macOS, or a local print shop, select Actual Size or Scale: 100% in the print dialog.",
          "Many browsers enable 'Fit to printable area' by default, which shrinks the A4 image by 4–6%. Turning off extra scaling preserves the full 85.6 × 54 mm dimensions so the copy matches your physical card millimeter for millimeter.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "CNIC ki dono sides ki tasweer bina flash ke saaf roshni mein lein, Docly mein upload kar ke A4 PDF banayein aur print karte waqt Scale 100% rakhein taake exact card size nikle.",
      urdu: "شناختی کارڈ کی تصویر فلیش کے بغیر لیں اور پرنٹ کرتے وقت اسکیل 100% رکھیں۔",
    },
    faqs: [
      {
        question: "Does Docly save or upload my CNIC photos anywhere?",
        answer:
          "Never. Both the front and back images are composited onto an A4 canvas inside your own browser tab and cleared as soon as you close or refresh the page.",
      },
      {
        question: "Should I download PNG or PDF for a local print shop?",
        answer:
          "PDF is usually best for print shops because PDF readers preserve A4 physical page dimensions automatically regardless of printer driver defaults.",
      },
      {
        question: "Can I use this for a driver's license, B-Form, or student ID card?",
        answer:
          "Yes. Any standard ID-1 card (driving license, employee card, health card, or bank card) shares the exact 85.6 × 54 mm format.",
      },
      {
        question: "Can I also merge my CNIC copy with my degree PDF?",
        answer:
          "Yes. Export the CNIC sheet as a PDF, then open Docly's PDF Merge & Split tool to combine it with your CV, degrees, or application form.",
      },
    ],
  },
  {
    slug: "nadra-passport-uk-us-schengen-photo-sizes",
    metaTitle: "Passport & Visa Photo Sizes: PK, US, UK, Schengen",
    headline: "Passport & Visa Photo Sizes Explained: Pakistan, US, UK & Schengen",
    description:
      "Compare official photo dimensions, DPI, background colors, and head-framing rules for Pakistan NADRA Passport, US DS-160, UK Visa, and Schengen visas.",
    category: "photos-forms",
    categoryLabel: "Photos & Forms",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "passport-photo",
    relatedToolIds: ["image-compressor", "cnic-print"],
    relatedGuideSlugs: [
      "fpsc-ppsc-nts-photo-signature-size-guide",
      "compress-photo-under-20kb-50kb-without-blur",
      "cnic-front-back-a4-print-size-guide",
    ],
    keywords: [
      "pakistan passport photo size",
      "us visa photo 2x2 inches pixels",
      "uk schengen visa photo 35x45mm",
      "printable passport photo sheet a4",
      "nadra online passport renewal photo",
    ],
    quickTakeaways: [
      "Pakistan Passport/CNIC, UK Visa, and Schengen Visa use 35 × 45 mm (413 × 531 px at 300 DPI).",
      "US Visa (DS-160) and Green Card applications require a square 2 × 2 inch (51 × 51 mm, 600 × 600 px) portrait on pure white.",
      "Print 6 or 8 copies on a single 300 DPI A4 sheet at home and trim along subtle cut guides to save studio trips.",
      "Keep head height between 50% and 70% of the frame, eyes horizontal, mouth closed, and zero shadows behind ears.",
    ],
    intro: [
      "Visa and online passport renewals are unforgiving when it comes to photo geometry. Upload a 35 × 45 mm portrait into the US DS-160 portal and the validator rejects it immediately for wrong aspect ratio; upload a 2 × 2 inch square photo to a Schengen VFS counter and you risk getting sent back to a photo booth.",
      "Even within the same country, online portals specify pixel minimums (such as 600 × 600 px) and KB ceilings (such as 240 KB), while embassy counters ask for physical matte or glossy prints cut accurately to millimeter rules. Knowing the exact standards before you shoot saves both visa appointment delays and unnecessary studio fees.",
    ],
    sections: [
      {
        id: "size-comparison",
        heading: "Side-by-Side Comparison: Pakistan, US, UK & Schengen",
        paragraphs: [
          "Almost every major international travel document falls into one of two geometries: the metric 35 × 45 mm portrait rectangle used across Pakistan, Europe, and the UK, or the US 2 × 2 inch square.",
          "At standard 300 DPI print resolution (300 pixels per inch, or roughly 11.81 pixels per millimeter), those physical dimensions translate cleanly into exact pixel counts. Note that online portals sometimes accept 600 × 600 px up to 1200 × 1200 px for US square photos as long as the 1:1 ratio and KB limit are respected.",
        ],
        bullets: [
          "Pakistan Passport & NADRA e-Services: 35 × 45 mm (413 × 531 px at 300 DPI), plain white or approved light background.",
          "UK & Schengen Visa (Germany, France, Italy, Spain, etc.): 35 × 45 mm (413 × 531 px at 300 DPI), plain light-grey or white background, head 32–36 mm tall.",
          "US Visa (DS-160 / B1-B2 / F1) & US Passport: 2 × 2 inches / 51 × 51 mm (600 × 600 px minimum at 300 DPI), pure white background, under 240 KB.",
          "Saudi Umrah / GCC Work Visas: Typically 40 × 60 mm or 35 × 45 mm on pure white—always confirm with your travel agent or Nusuk/Enjaz portal notice.",
        ],
      },
      {
        id: "biometric-framing-rules",
        heading: "Biometric Rules That Prevent Automatic Rejection",
        paragraphs: [
          "Modern embassy photo checkers inspect far more than width and height. Automated software measures eye-line height, chin-to-crown ratio, background uniformity, and contrast around facial landmarks. A photo that passes pixel dimension checks can still fail biometric screening if your head is tilted or too small in the frame.",
          "Keep both eyes open and looking straight into the lens, expression neutral without a toothy smile, and hair tucked back enough that eyebrows and cheekbones are clear. Since 2016, US visa rules strictly ban eyeglasses even if worn daily; UK and Schengen portals strongly discourage thick frames or lens reflections as well.",
        ],
        bullets: [
          "Remove spectacles before capturing to eliminate lens glare and frame occlusion.",
          "Avoid wearing pure white shirts against a white background—wear a medium or dark collar for clean shoulder separation.",
          "Do not crop digitally from a group photo or casual outdoor selfie.",
        ],
      },
      {
        id: "creating-a4-print-sheet",
        heading: "Printing a 6-Photo or 8-Photo A4 Sheet at Home or Any Print Shop",
        paragraphs: [
          "Once you crop your portrait in Docly's Passport, CNIC & Visa Photo Maker, you can download either the single high-resolution digital photo for online portals or generate a 300 DPI A4 print sheet containing 6 or 8 evenly spaced photos with light cut guides.",
          "Exporting a ready A4 grid means you can walk into any neighborhood color printer, ask for glossy photo paper or 200+ gsm matte card at 100% scale, and print multiple copies for a fraction of traditional studio charges.",
        ],
        tip: "When using Docly's focal pan and zoom controls, keep a small gap above the top of your head (roughly 10% of frame height) so trimming along cut guides never touches your hair.",
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "US Visa ke liye 2×2 inch (600×600 px) square photo aur Pakistan, UK ya Schengen Visa ke liye 35×45 mm size select karein. Chashma utaar kar saaf white deewar ke samne tasweer lein.",
      urdu: "امریکی ویزا کے لیے 2×2 انچ مربع اور برطانیہ/پاکستان/شینگن کے لیے 35×45 ملی میٹر سائز منتخب کریں۔",
    },
    faqs: [
      {
        question: "What background color should I choose for Pakistan Passport vs US Visa?",
        answer:
          "Pure white works reliably for both US DS-160 and modern biometric passport renewals. Light blue is occasionally accepted locally, but pure white is the safest universal choice.",
      },
      {
        question: "Is 300 DPI sharp enough for embassy physical prints?",
        answer:
          "Yes. 300 DPI is the industry standard for commercial photo labs and produces crisp 35 × 45 mm and 2 × 2 inch prints with zero pixelation.",
      },
      {
        question: "Can I adjust brightness and contrast if my room light was slightly dim?",
        answer:
          "Yes. Docly includes gentle brightness and contrast sliders to lift dim indoor lighting, though even natural daylight in front of a window always looks most authentic.",
      },
      {
        question: "How do I reduce a 600 × 600 px US Visa photo if it exceeds 240 KB?",
        answer:
          "Save the 600 × 600 px JPEG from Passport Photo Maker, then pass it through Docly's Exact-KB Image Compressor set to 200 KB.",
      },
    ],
  },
  {
    slug: "clean-transparent-signature-png-online-forms",
    metaTitle: "Clean Transparent Signature PNG Under 20 KB",
    headline: "How to Turn a Paper Signature Photo into a Clean Transparent PNG",
    description:
      "Draw or photograph your signature on paper, remove grey shadows, export a transparent PNG or white-background JPEG under 20 KB, and sign PDFs.",
    category: "photos-forms",
    categoryLabel: "Photos & Forms",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "signature-maker",
    relatedToolIds: ["pdf-editor", "image-compressor"],
    relatedGuideSlugs: [
      "sign-fill-redact-pdf-forms-without-printing",
      "fpsc-ppsc-nts-photo-signature-size-guide",
      "compress-photo-under-20kb-50kb-without-blur",
    ],
    keywords: [
      "transparent signature png maker",
      "remove grey background signature",
      "signature under 20kb",
      "digital signature for pdf form",
      "clean scanned signature",
    ],
    quickTakeaways: [
      "Raw phone photos of a paper signature always look muddy grey because camera exposure targets average mid-grey.",
      "Signing with a thicker dark pen on unruled white paper before threshold cleanup gives razor-sharp ink strokes.",
      "Use a transparent PNG when stamping onto contracts or PDFs, and a white-background JPEG when a job portal rejects PNGs.",
      "Keep final signature files small (typically 5 KB–18 KB) so both web forms and PDF exports stay lightweight.",
    ],
    intro: [
      "Have you ever inserted a scanned signature onto an offer letter or admission PDF, only to see an ugly grey rectangle surrounding your name? Or uploaded your signature to a scholarship portal and had it rejected because it weighed 2.4 MB instead of under 20 KB?",
      "Fixing that takes less than a minute when you separate background removal from resizing. Whether you prefer signing naturally on paper with a pen or drawing directly with your finger or mouse, turning your stroke into a crisp transparent stamp ensures every contract, NOC, and online form looks professional.",
    ],
    sections: [
      {
        id: "paper-capture-tips",
        heading: "Getting a Clean Signature Photo on Paper",
        paragraphs: [
          "Touchscreen drawing works nicely for quick initials, yet most people's real bank and passport signatures look much more natural when written with a pen on paper. Use a dark black or dark blue ink pen—avoid faint ballpoints or pencil—and write slightly larger than normal on blank A4 printer paper rather than lined notebook sheets.",
          "Snap the photo in bright indirect daylight with your phone held squarely overhead. Even with great lighting, paper will still register as light grey in RGB pixels (around #D8D8D8 instead of #FFFFFF), which is why a dedicated threshold cleaner is essential.",
        ],
        bullets: [
          "Unruled plain white paper prevents blue notebook lines from showing up in your stamp.",
          "Thicker rollerball or gel ink produces smooth curves without broken pixels.",
          "Crop close to the ink before running cleanup so large blank margins do not waste canvas space.",
        ],
      },
      {
        id: "threshold-cleanup",
        heading: "How Threshold Cleaning Strips Shadows & Leaves Pure Ink",
        paragraphs: [
          "Docly's Signature & Stamp Cleaner analyzes every pixel's brightness in your browser. Pixels brighter than your chosen threshold—the paper background and uneven lighting shadows—are converted cleanly to pure white or full transparency, while darker ink strokes remain crisp and solid.",
          "You can nudge the sensitivity slider in real time until faint paper noise disappears without eating into thin pen loops. You can also switch between keeping your natural blue/black pen hue or converting the stroke to pure dark ink for formal legal documents.",
        ],
        tip: "If the ink looks slightly thin after raising the threshold, nudge the threshold slider back down by 5–10 points rather than zooming in—balance clean paper edges with solid stroke continuity.",
      },
      {
        id: "png-vs-jpg-choice",
        heading: "When to Export Transparent PNG vs White-Background JPEG",
        paragraphs: [
          "Choosing the right format depends entirely on where the signature is going next. If you plan to place your signature onto a PDF form, Word letter, or faint-cream contract page, export a Transparent PNG so document lines and signature boxes remain visible right behind your ink.",
          "On the other hand, some older university and job application portals explicitly require JPEG uploads under 20 KB. In that case, choose the crisp White Background option and export under 20 KB directly—zero muddy grey box, instant portal acceptance.",
        ],
        bullets: [
          "For Docly PDF Editor, Word documents, and official letters → Transparent PNG.",
          "For strict FPSC / PPSC / admission upload boxes → White-background JPEG under 20 KB.",
          "For archival backup → Keep both one high-resolution transparent PNG and one compressed 20 KB JPEG in a local folder.",
        ],
      },
      {
        id: "stamping-onto-pdfs",
        heading: "Next Step: Stamp Directly Onto Any PDF Without Printing",
        paragraphs: [
          "Once you download your cleaned transparent signature PNG, keep it in a safe local folder on your phone or laptop so you never have to re-shoot paper signatures for routine paperwork. Whenever a PDF consent letter, internship agreement, scholarship declaration, or bank mandate arrives, open it in Docly's PDF Editor, Sign & Annotate tool, insert your signature image, drag and resize it onto the signature line, and export a flattened signed PDF ready to email.",
          "If a recipient also asks for a rubber company stamp or verification date right beside your signature, add a small text box underneath with the date (for example, `18 Dec 2026`) and double-check the exported PDF preview at 100% zoom so edges never overlap printed text.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Safed saadi sheet par kaali ya neeli pen se sign kar ke photo lein, Signature Cleaner se grey background hatayein aur PDF sign karne ke liye Transparent PNG download karein.",
      urdu: "سفید سادہ کاغذ پر دستخط کر کے تصویر لیں اور صاف شفاف PNG ڈاؤن لوڈ کریں۔",
    },
    faqs: [
      {
        question: "Can I draw my signature directly on my phone screen instead of paper?",
        answer:
          "Yes. Docly's Signature Maker includes a smooth touch/mouse drawing pad alongside paper-photo upload cleanup.",
      },
      {
        question: "Why does my transparent PNG show a black background in some gallery viewers?",
        answer:
          "Some Android and Windows photo previews render transparent alpha pixels against black or checkerboard backdrops. When placed onto a white PDF or Word page, the background is completely invisible.",
      },
      {
        question: "Can I clean an ink rubber stamp or company seal the same way?",
        answer:
          "Yes. Photograph the stamped impression on white paper, crop tightly around the stamp, and adjust the threshold slider to isolate clean ink.",
      },
      {
        question: "Is my signature stored on Docly servers?",
        answer:
          "No. Everything runs locally in your browser memory—nothing is uploaded, logged, or stored remotely.",
      },
    ],
  },
];
