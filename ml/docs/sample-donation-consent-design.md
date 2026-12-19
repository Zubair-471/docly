# Optional Sample-Donation Consent Flow (Design Only — NOT Implemented)

> **Status:** Design document only. Docly performs **zero uploads** and has no server endpoint for collecting user documents.

## Principles (If Ever Added Later)
1. **Strictly OFF by default:** Never auto-enable, never pre-check consent boxes, never prompt during urgent tool usage.
2. **Page-level / snippet-level only:** Never ask for full CNICs, passports, transcripts, or personal forms. Offer redaction before previewing what would be submitted.
3. **Explicit informed consent:** Show the exact cropped image, extracted text, license grant (e.g., CC0 / research-only), and a one-click revoke/delete contact email.
4. **Zero metadata:** Strip EXIF, GPS, filenames, IP addresses, and timestamps before transmission.
5. **Independent opt-in endpoint:** Requires a documented privacy policy update and separate backend review before any code is added.
