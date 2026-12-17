import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  calculateFreelancerExportTax,
  calculateSalariedTax,
  calculateSalaryIncrementImpact,
} from "@/lib/calculators/pk-tax";
import { calculateElectricityBill } from "@/lib/calculators/electricity-bill";
import {
  calculateLoanEmi,
  calculateZakat,
  estimatePtaDuty,
} from "@/lib/calculators/finance";
import {
  sanitizeDownloadFilename,
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";
import {
  mergePdfs,
  parsePageRanges,
  reorderAndRotatePdfPages,
} from "@/lib/media/pdf-operations";
import { watermarkPdfFile } from "@/lib/media/watermark-media";
import { normalizeWinAnsiText } from "@/lib/media/pdf-editor";
import { buildQrPayload } from "@/lib/media/qr-card";
import { parseRichHtmlBlocks } from "@/lib/media/rich-html-pdf";
import { ObjectUrlRegistry } from "@/lib/object-url";

function makeRng(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe("1,000+ Virtual User Stress & Fuzz Simulation", () => {
  it("simulates 1,200 Pakistan Tax + Raise calculations across extreme & malformed inputs", () => {
    const rand = makeRng(101);
    const weirdValues = [0, -5000, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

    for (let u = 0; u < 1200; u += 1) {
      const salary =
        u < weirdValues.length
          ? weirdValues[u]!
          : Math.round(rand() * 3_500_000);
      const raisePct = u % 7 === 0 ? -20 : Math.round(rand() * 150);

      const sal = calculateSalariedTax(salary);
      expect(Number.isFinite(sal.monthlyTax)).toBe(true);
      expect(Number.isFinite(sal.monthlyNet)).toBe(true);
      expect(Number.isFinite(sal.effectiveRatePercent)).toBe(true);
      expect(sal.monthlyTax).toBeGreaterThanOrEqual(0);
      expect(sal.monthlyNet).toBeGreaterThanOrEqual(0);
      expect(sal.monthlyNet).toBeLessThanOrEqual(sal.monthlyGross + 0.001);

      const inc = calculateSalaryIncrementImpact(salary, raisePct);
      expect(Number.isFinite(inc.netCapturePercent)).toBe(true);
      expect(inc.grossRaiseMonthly).toBeGreaterThanOrEqual(0);
      expect(inc.incrementalTaxMonthly).toBeGreaterThanOrEqual(0);

      const fl = calculateFreelancerExportTax({
        monthlyUsd: u === 0 ? Number.NaN : rand() * 50_000,
        usdToPkr: u % 10 === 0 ? 0 : 250 + rand() * 60,
      });
      expect(Number.isFinite(fl.psebMonthlyNetPkr)).toBe(true);
      expect(fl.psebMonthlyTaxPkr).toBeLessThanOrEqual(fl.standardMonthlyTaxPkr);
    }
  });

  it("simulates 1,200 Electricity Bill calculations across unit cliffs & negative FCA edge cases", () => {
    const rand = makeRng(202);
    for (let u = 0; u < 1200; u += 1) {
      const units =
        u === 0
          ? 0
          : u === 1
            ? 200
            : u === 2
              ? 201
              : u === 3
                ? Number.NaN
                : Math.round(rand() * 3000);
      const fca = u % 15 === 0 ? -50 : (rand() - 0.3) * 12;

      const bill = calculateElectricityBill({
        units,
        category: rand() > 0.5 ? "protected" : "unprotected",
        fcaPerUnitPkr: fca,
        fixedChargesPkr: u % 20 === 0 ? -100 : 200,
        tvFeePkr: 35,
        gstPercent: 18,
        electricityDutyPercent: 1.5,
      });

      expect(Number.isFinite(bill.estimatedTotalBill)).toBe(true);
      expect(Number.isFinite(bill.effectivePerUnitRate)).toBe(true);
      expect(bill.estimatedTotalBill).toBeGreaterThanOrEqual(0);
      expect(bill.effectivePerUnitRate).toBeGreaterThanOrEqual(0);
      if (bill.units > 200) {
        expect(bill.category).toBe("unprotected");
      }
    }
  });

  it("simulates 1,200 Finance (Zakat, PTA & EMI) edge & fuzz sessions", () => {
    const rand = makeRng(303);
    for (let u = 0; u < 1200; u += 1) {
      const z = calculateZakat({
        cashAndBankPkr: rand() * 5_000_000,
        goldGrams: u % 9 === 0 ? -5 : rand() * 200,
        goldRatePerGramPkr: 24_000,
        silverGrams: rand() * 1000,
        silverRatePerGramPkr: 300,
        investmentsAndStockPkr: rand() * 1_000_000,
        shortTermDebtsPkr: rand() * 6_000_000,
        nisabStandard: u % 2 === 0 ? "silver" : "gold",
      });
      expect(Number.isFinite(z.zakatDuePkr)).toBe(true);
      expect(z.zakatDuePkr).toBeGreaterThanOrEqual(0);

      const pta = estimatePtaDuty({
        phoneValueUsd: u % 13 === 0 ? Number.NaN : rand() * 2000,
        usdToPkr: u % 17 === 0 ? -10 : 278,
        registrationType: u % 2 === 0 ? "cnic" : "passport",
      });
      expect(Number.isFinite(pta.estimatedDutyPkr)).toBe(true);
      expect(pta.estimatedDutyPkr).toBeGreaterThanOrEqual(0);

      const emi = calculateLoanEmi({
        principal: u % 5 === 0 ? 0 : rand() * 20_000_000,
        annualRatePercent: u % 11 === 0 ? 0 : rand() * 45,
        months: u % 19 === 0 ? 0 : Math.round(rand() * 360),
      });
      expect(Number.isFinite(emi.monthlyEmi)).toBe(true);
      expect(Number.isFinite(emi.totalMarkup)).toBe(true);
      expect(emi.monthlyEmi).toBeGreaterThanOrEqual(0);
      expect(emi.totalPayment).toBeGreaterThanOrEqual(0);
    }
  });

  it("fuzz-tests 1,000 adversarial uploads, filenames, watermarks, HTML & page ranges", async () => {
    const rand = makeRng(404);
    const badNames = [
      "../../../etc/passwd",
      "CON\\..\\..\\evil.exe\x00.jpg",
      "avatar.svg",
      "   ...   ",
      "photo<script>alert(1)</script>.png",
      "x".repeat(300) + ".pdf",
    ];

    for (const raw of badNames) {
      const safe = sanitizeDownloadFilename(raw, "fallback", "pdf");
      expect(safe).not.toContain("..");
      expect(safe).not.toContain("/");
      expect(safe).not.toContain("\\");
      expect(safe.length).toBeLessThanOrEqual(70);
    }

    // 1,000 malformed magic-byte checks + range inputs
    for (let i = 0; i < 500; i += 1) {
      const bytes = new Uint8Array([
        Math.floor(rand() * 255),
        Math.floor(rand() * 255),
      ]);
      const fake = new File([bytes], `file-${i}.jpg`, { type: "image/jpeg" });
      const imgRes = await validateImageUpload(fake);
      expect(imgRes.ok).toBe(false);

      const pdfRes = await validatePdfUpload(
        new File([bytes], `doc-${i}.pdf`, { type: "application/pdf" }),
      );
      expect(pdfRes.ok).toBe(false);
    }

    // Ensure extreme/malformed page ranges throw clean errors without hanging CPU
    expect(() => parsePageRanges("1-999999999", 5)).toThrow(/Invalid range/i);
    expect(() => parsePageRanges("0", 5)).toThrow(/out of bounds/i);
    expect(() => parsePageRanges("1,-2", 5)).toThrow(/Invalid range/i);

    // Rich HTML parser withstands XSS payloads and deeply nested tags cleanly
    const blocks = parseRichHtmlBlocks(
      `<script>while(true){}</script><style>body{display:none}</style><div><p>Hello <strong>World</strong></p></div>`,
    );
    expect(blocks.length).toBe(1);

    // WinAnsi normalization preserves currency/punctuation and isolates unsupported non-Latin scripts cleanly
    expect(normalizeWinAnsiText("Fee ₨ 500 — “Approved” ✅")).toBe(
      'Fee Rs. 500 - "Approved"',
    );
    expect(normalizeWinAnsiText("منظور")).toBe("");

    // Watermark with emoji-only text throws crisp user error instead of pdf-lib WinAnsi crash
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const pdfFile = new File([new Uint8Array(await doc.save())], "wm.pdf", {
      type: "application/pdf",
    });
    await expect(
      watermarkPdfFile(pdfFile, {
        text: "🔥🔥🔥",
        opacity: 0.3,
        angleDeg: -35,
        colorHex: "#0f172a",
        tiled: false,
      }),
    ).rejects.toThrow(/standard English letters/i);

    // Ensure QR Wi-Fi escaping works cleanly on special characters
    expect(
      buildQrPayload({
        mode: "wifi",
        urlOrText: "",
        whatsappPhone: "",
        whatsappMessage: "",
        wifiSsid: 'My;WiFi:"1"',
        wifiPassword: "pass;word\\",
        wifiEncryption: "WPA",
        cardTitle: "",
        cardSubtitle: "",
        foregroundHex: "#0f172a",
      }),
    ).toContain("\\;");
  });

  it("simulates 1,000 ObjectUrlRegistry allocations/revocations + batch caps", async () => {
    let id = 0;
    const active = new Set<string>();
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      const u = `blob:stress-${++id}`;
      active.add(u);
      return u;
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation((u) => {
      active.delete(u);
    });

    const reg = new ObjectUrlRegistry();
    for (let i = 0; i < 1000; i += 1) {
      const url = reg.create(new Blob([String(i)]));
      if (i % 2 === 0) reg.revoke(url);
    }
    reg.revokeAll();
    expect(reg.size).toBe(0);
    expect(active.size).toBe(0);
    vi.restoreAllMocks();

    // Enforce batch limit > 25 in mergePdfs & large sequence cap in reorder
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    const sample = new File([new Uint8Array(await doc.save())], "one.pdf", {
      type: "application/pdf",
    });
    const tooMany = Array.from({ length: 26 }, () => sample);
    await expect(mergePdfs(tooMany)).rejects.toThrow(/Maximum 25/i);

    // Enforce MAX_REORDER_PAGES (200) cap so spamming 500 duplicates cannot OOM mobile browsers
    const spamPages = Array.from({ length: 500 }, () => ({ pageNumber: 1 }));
    await expect(reorderAndRotatePdfPages(sample, spamPages)).rejects.toThrow(
      /At most 200 pages/i,
    );
    const maxAllowedPages = Array.from({ length: 200 }, () => ({
      pageNumber: 1,
    }));
    const res = await reorderAndRotatePdfPages(sample, maxAllowedPages);
    expect(res.pageCount).toBe(200);
  });
});
