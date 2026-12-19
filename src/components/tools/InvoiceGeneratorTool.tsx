"use client";

import { useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { triggerBlobDownload } from "@/lib/download";
import {
  calculateInvoiceTotals,
  generateInvoicePdf,
  type InvoiceCurrency,
  type InvoiceLineItem,
} from "@/lib/media/invoice-pdf";

interface EditableLineItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

function sanitizeNumber(raw: string, allowDecimal: boolean): string {
  const cleaned = allowDecimal
    ? raw.replace(/[^0-9.]/g, "")
    : raw.replace(/[^0-9]/g, "");
  if (cleaned === "") return "";
  if (allowDecimal) {
    const dot = cleaned.indexOf(".");
    const norm =
      dot === -1
        ? cleaned
        : `${cleaned.slice(0, dot + 1)}${cleaned.slice(dot + 1).replace(/\./g, "")}`;
    return norm.replace(/^0+(?=\d)/, "");
  }
  return cleaned.replace(/^0+(?=\d)/, "");
}

/**
 * Intentionally stores NO personal, client, NTN, or IBAN data in localStorage.
 */
export function InvoiceGeneratorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState<InvoiceCurrency>("USD");

  const [fromName, setFromName] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [fromNtn, setFromNtn] = useState("");
  const [fromPseb, setFromPseb] = useState("");
  const [fromAddress, setFromAddress] = useState("");

  const [toName, setToName] = useState("");
  const [toEmail, setToEmail] = useState("");
  const [toAddress, setToAddress] = useState("");

  const [paymentDetails, setPaymentDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [taxPercentInput, setTaxPercentInput] = useState("");
  const [discountInput, setDiscountInput] = useState("");

  const [items, setItems] = useState<EditableLineItem[]>([
    {
      id: "item-1",
      description: "",
      quantity: "",
      unitPrice: "",
    },
  ]);

  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const taxPercent = taxPercentInput === "" ? 0 : Math.max(0, Number(taxPercentInput) || 0);
  const discountAmount = discountInput === "" ? 0 : Math.max(0, Number(discountInput) || 0);

  const numericItems: InvoiceLineItem[] = items.map((item) => ({
    id: item.id,
    description: item.description,
    quantity: item.quantity === "" ? 0 : Math.max(0, Number(item.quantity) || 0),
    unitPrice: item.unitPrice === "" ? 0 : Math.max(0, Number(item.unitPrice) || 0),
  }));

  const totals = calculateInvoiceTotals(numericItems, taxPercent, discountAmount);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${prev.length + 1}`,
        description: "",
        quantity: "",
        unitPrice: "",
      },
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) =>
      prev.length > 1
        ? prev.filter((i) => i.id !== id)
        : [{ id, description: "", quantity: "", unitPrice: "" }],
    );
  };

  const updateItem = (id: string, patch: Partial<EditableLineItem>) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    );
  };

  const handleDownloadPdf = async () => {
    setIsWorking(true);
    setError(null);
    try {
      const result = await generateInvoicePdf({
        invoiceNumber: invoiceNumber.trim() || "INV-001",
        issueDate,
        dueDate: dueDate || issueDate,
        currency,
        fromName,
        fromEmail,
        fromNtn,
        fromPseb,
        fromAddress,
        toName,
        toEmail,
        toAddress,
        paymentDetails,
        notes,
        taxPercent,
        discountAmount,
        items: numericItems,
      });
      triggerBlobDownload(result.blob, result.filename);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate invoice PDF.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        {/* Invoice Meta */}
        <section className="studio-card grid gap-3 rounded-2xl p-5 sm:grid-cols-4">
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Invoice #</span>
            <input
              type="text"
              placeholder="e.g. INV-2026-001"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
            />
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Issue Date</span>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold"
            />
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Due Date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold"
            />
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as InvoiceCurrency)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="USD">USD</option>
              <option value="PKR">PKR</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
            </select>
          </label>
        </section>

        {/* Sender & Client */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="studio-card space-y-2.5 rounded-2xl p-5">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              From (Your Details)
            </h2>
            <input
              type="text"
              placeholder="e.g. Your Name / Studio"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="email"
              placeholder="e.g. you@example.com"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="e.g. Lahore, Pakistan (optional)"
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="e.g. 1234567-8"
                value={fromNtn}
                onChange={(e) => setFromNtn(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="e.g. PSEB Reg #"
                value={fromPseb}
                onChange={(e) => setFromPseb(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
              />
            </div>
          </section>

          <section className="studio-card space-y-2.5 rounded-2xl p-5">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Bill To (Client)
            </h2>
            <input
              type="text"
              placeholder="e.g. Client / Company Name"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="email"
              placeholder="e.g. billing@client.com"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="e.g. Country / Address (optional)"
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
          </section>
        </div>

        {/* Line Items */}
        <section className="studio-card space-y-3 rounded-2xl p-5">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Services / Line Items
          </h2>
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="e.g. Web Development Services"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, { description: e.target.value })
                  }
                  className="col-span-12 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs sm:col-span-6"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Quantity"
                  placeholder="e.g. 1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(item.id, {
                      quantity: sanitizeNumber(e.target.value, true),
                    })
                  }
                  className="col-span-4 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs tabular-nums sm:col-span-2"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Unit price"
                  placeholder="e.g. 500"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(item.id, {
                      unitPrice: sanitizeNumber(e.target.value, true),
                    })
                  }
                  className="col-span-6 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs tabular-nums sm:col-span-3"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove line item"
                  className="col-span-2 inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-600 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent-primary)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Item
          </button>
        </section>

        {/* Payment & Notes */}
        <section className="studio-card grid gap-4 rounded-2xl p-5 sm:grid-cols-2">
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Bank / PRC / Export Payment Details
            </span>
            <textarea
              rows={3}
              placeholder={"e.g. Purpose Code: 9186 (IT Services)\nBank / IBAN / SWIFT:"}
              value={paymentDetails}
              onChange={(e) => setPaymentDetails(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs"
            />
          </label>
          <label className="text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Notes / Terms
            </span>
            <textarea
              rows={3}
              placeholder="e.g. Payment due within 14 days. Thank you!"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs"
            />
          </label>
        </section>
      </div>

      {/* Live Totals & Export */}
      <aside className="space-y-4">
        <div className="studio-card sticky top-24 space-y-4 rounded-2xl p-5">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Invoice Summary
          </h2>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <label>
              <span className="text-[var(--text-secondary)]">Tax (%)</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 0"
                value={taxPercentInput}
                onChange={(e) => {
                  const v = sanitizeNumber(e.target.value, true);
                  if (v === "" || Number(v) <= 100) setTaxPercentInput(v);
                }}
                className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
              />
            </label>
            <label>
              <span className="text-[var(--text-secondary)]">Discount</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 0"
                value={discountInput}
                onChange={(e) =>
                  setDiscountInput(sanitizeNumber(e.target.value, true))
                }
                className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
              />
            </label>
          </div>

          <dl className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Subtotal</dt>
              <dd className="font-semibold">
                {currency} {totals.subtotal.toFixed(2)}
              </dd>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Discount</dt>
                <dd className="font-semibold">
                  -{currency} {totals.discountAmount.toFixed(2)}
                </dd>
              </div>
            )}
            {totals.taxAmount > 0 && (
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Tax ({taxPercent}%)</dt>
                <dd className="font-semibold">
                  {currency} {totals.taxAmount.toFixed(2)}
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-sm font-bold text-[var(--accent-link)]">
              <dt>Total Due</dt>
              <dd>
                {currency} {totals.total.toFixed(2)}
              </dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={isWorking}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {isWorking ? "Generating PDF…" : "Download Invoice PDF"}
          </button>

          <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
            Zero data stored — your client names, NTN, and bank details stay in
            browser memory and clear when you close this tab.
          </p>
        </div>
      </aside>
    </div>
  );
}
