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

/**
 * Intentionally stores NO personal, client, NTN, or IBAN data in localStorage.
 */
export function InvoiceGeneratorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [currency, setCurrency] = useState<InvoiceCurrency>("USD");

  const [fromName, setFromName] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [fromNtn, setFromNtn] = useState("");
  const [fromPseb, setFromPseb] = useState("");
  const [fromAddress, setFromAddress] = useState("");

  const [toName, setToName] = useState("");
  const [toEmail, setToEmail] = useState("");
  const [toAddress, setToAddress] = useState("");

  const [paymentDetails, setPaymentDetails] = useState(
    "Purpose Code: 9186 (IT / Software Export Services)\nBank / IBAN / SWIFT:",
  );
  const [notes, setNotes] = useState("Thank you for your business.");
  const [taxPercent, setTaxPercent] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: "item-1",
      description: "Web Development Services",
      quantity: 1,
      unitPrice: 500,
    },
  ]);

  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = calculateInvoiceTotals(items, taxPercent, discountAmount);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${prev.length + 1}`,
        description: "",
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((i) => i.id !== id) : prev));
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    );
  };

  const handleDownloadPdf = async () => {
    setIsWorking(true);
    setError(null);
    try {
      const result = await generateInvoicePdf({
        invoiceNumber,
        issueDate,
        dueDate,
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
        items,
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
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold"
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
              placeholder="Your Name / Studio"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="email"
              placeholder="Email address"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="City / Address (optional)"
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="NTN (optional)"
                value={fromNtn}
                onChange={(e) => setFromNtn(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="PSEB Reg # (optional)"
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
              placeholder="Client / Company Name"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="email"
              placeholder="Client Email"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Client Country / Address (optional)"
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
                  placeholder="Service description"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, { description: e.target.value })
                  }
                  className="col-span-12 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs sm:col-span-6"
                />
                <input
                  type="number"
                  min={0}
                  step={1}
                  aria-label="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(item.id, {
                      quantity: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="col-span-4 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs tabular-nums sm:col-span-2"
                />
                <input
                  type="number"
                  min={0}
                  step={1}
                  aria-label="Unit price"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(item.id, {
                      unitPrice: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="col-span-6 min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs tabular-nums sm:col-span-3"
                />
                <button
                  type="button"
                  disabled={items.length <= 1}
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove line item"
                  className="col-span-2 inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-600 disabled:opacity-40 sm:col-span-1"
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
                type="number"
                min={0}
                max={100}
                value={taxPercent}
                onChange={(e) =>
                  setTaxPercent(Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-semibold tabular-nums"
              />
            </label>
            <label>
              <span className="text-[var(--text-secondary)]">Discount</span>
              <input
                type="number"
                min={0}
                value={discountAmount}
                onChange={(e) =>
                  setDiscountAmount(Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-semibold tabular-nums"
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
