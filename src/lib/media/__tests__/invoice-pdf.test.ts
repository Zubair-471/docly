import { describe, expect, it } from "vitest";
import {
  calculateInvoiceTotals,
  generateInvoicePdf,
} from "@/lib/media/invoice-pdf";

describe("Freelancer Invoice PDF Generator", () => {
  it("calculates subtotal, discount, tax, and total accurately", () => {
    const totals = calculateInvoiceTotals(
      [
        { id: "1", description: "UI Design", quantity: 2, unitPrice: 250 },
        { id: "2", description: "Dev Sprint", quantity: 1, unitPrice: 500 },
      ],
      10,
      100,
    );
    expect(totals.subtotal).toBe(1000);
    expect(totals.discountAmount).toBe(100);
    expect(totals.taxAmount).toBe(90);
    expect(totals.total).toBe(990);
  });

  it("generates a valid PDF blob locally", async () => {
    const res = await generateInvoicePdf({
      invoiceNumber: "INV-2026-001",
      issueDate: "2026-12-20",
      dueDate: "2026-12-30",
      currency: "USD",
      fromName: "Ali Dev",
      fromEmail: "ali@example.com",
      fromPseb: "PSEB-12345",
      toName: "Acme Ltd",
      toEmail: "billing@acme.example",
      taxPercent: 0,
      discountAmount: 0,
      items: [{ id: "1", description: "Frontend work", quantity: 1, unitPrice: 500 }],
    });
    expect(res.blob.type).toBe("application/pdf");
    expect(res.blob.size).toBeGreaterThan(500);
    expect(res.filename).toBe("invoice-INV-2026-001.pdf");
  });
});
