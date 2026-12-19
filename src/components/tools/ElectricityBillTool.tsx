"use client";

import { useEffect, useState } from "react";
import { formatPKR } from "@/lib/download";
import { selectZeroOnFocus, stripLeadingZeros } from "@/lib/input-helpers";
import {
  calculateElectricityBill,
  ELECTRICITY_TARIFF_METADATA,
  type ConsumerCategory,
} from "@/lib/calculators/electricity-bill";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

export function ElectricityBillTool() {
  const [units, setUnits] = useState(250);
  const [category, setCategory] = useState<ConsumerCategory>("unprotected");
  const [fcaPerUnit, setFcaPerUnit] = useState(0);
  const [fixedCharges, setFixedCharges] = useState(200);
  const [tvFee, setTvFee] = useState(35);
  const [gstPercent, setGstPercent] = useState(18);
  const [dutyPercent, setDutyPercent] = useState(1.5);

  useRestoredToolPrefs(
    "electricity-bill",
    {
      units: 250,
      category: "unprotected" as ConsumerCategory,
      fcaPerUnit: 0,
      fixedCharges: 200,
    },
    (saved) => {
      if (Number.isFinite(saved.units) && saved.units >= 0) {
        setUnits(saved.units);
        setCategory(
          saved.units <= 200 && saved.category === "protected"
            ? "protected"
            : "unprotected",
        );
      }
      if (Number.isFinite(saved.fcaPerUnit)) setFcaPerUnit(saved.fcaPerUnit);
      if (Number.isFinite(saved.fixedCharges)) {
        setFixedCharges(saved.fixedCharges);
      }
    },
  );

  useEffect(() => {
    saveToolPrefs("electricity-bill", {
      units,
      category,
      fcaPerUnit,
      fixedCharges,
    });
  }, [units, category, fcaPerUnit, fixedCharges]);

  const bill = calculateElectricityBill({
    units,
    category,
    fcaPerUnitPkr: fcaPerUnit,
    fixedChargesPkr: fixedCharges,
    tvFeePkr: tvFee,
    gstPercent,
    electricityDutyPercent: dutyPercent,
  });

  const totalPositive = Math.max(
    bill.baseEnergyCost +
      Math.max(0, bill.fcaTotal) +
      bill.fixedCharges +
      bill.tvFee +
      bill.electricityDuty +
      bill.gstAmount,
    1,
  );
  const baseShare = (bill.baseEnergyCost / totalPositive) * 100;
  const fcaFixedShare =
    ((Math.max(0, bill.fcaTotal) + bill.fixedCharges + bill.tvFee) /
      totalPositive) *
    100;
  const taxesShare = Math.max(0, 100 - baseShare - fcaFixedShare);

  const billSummaryText = [
    "Docly Pakistan Electricity Bill Estimate",
    `Units: ${units} kWh (${bill.category})`,
    `Base Energy: ${formatPKR(bill.baseEnergyCost)} | FCA: ${formatPKR(bill.fcaTotal)}`,
    `Fixed + TV Fee: ${formatPKR(bill.fixedCharges + bill.tvFee)} | Duty: ${formatPKR(bill.electricityDuty)} | GST: ${formatPKR(bill.gstAmount)}`,
    `Estimated Total Bill: ${formatPKR(bill.estimatedTotalBill)} (PKR ${bill.effectivePerUnitRate.toFixed(2)}/unit)`,
  ].join("\n");

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="studio-card space-y-4 rounded-2xl p-5">
        <label className="block text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            Units Consumed (kWh)
          </span>
          <input
            type="number"
            min={0}
            max={10000}
            value={units}
            onFocus={selectZeroOnFocus}
            onChange={(e) => setUnits(Math.max(0, Number(stripLeadingZeros(e.currentTarget)) || 0))}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm font-semibold"
          />
        </label>

        <div className="flex flex-wrap gap-1.5">
          {[100, 180, 250, 350, 500, 750].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnits(u)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)]"
            >
              {u} units
            </button>
          ))}
        </div>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Consumer Category (≤ 200 units)
          </span>
          <div className="mt-1.5 flex gap-2">
            {(
              [
                { id: "protected", label: "Protected" },
                { id: "unprotected", label: "Unprotected" },
              ] satisfies { id: ConsumerCategory; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                disabled={units > 200 && cat.id === "protected"}
                onClick={() => setCategory(cat.id)}
                aria-pressed={bill.category === cat.id}
                className={`min-h-9 flex-1 rounded-lg border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${
                  bill.category === cat.id
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          {units > 200 && (
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Above 200 units automatically falls into Unprotected slabs.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs">
            <span className="text-[var(--text-secondary)]">FCA (PKR/unit)</span>
            <input
              type="number"
              step={0.1}
              value={fcaPerUnit}
              onFocus={selectZeroOnFocus}
              onChange={(e) => setFcaPerUnit(Number(stripLeadingZeros(e.currentTarget)) || 0)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--text-secondary)]">Fixed Charges</span>
            <input
              type="number"
              min={0}
              value={fixedCharges}
              onFocus={selectZeroOnFocus}
              onChange={(e) => setFixedCharges(Number(stripLeadingZeros(e.currentTarget)) || 0)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--text-secondary)]">GST (%)</span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={gstPercent}
              onFocus={selectZeroOnFocus}
              onChange={(e) => setGstPercent(Number(stripLeadingZeros(e.currentTarget)) || 0)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--text-secondary)]">TV Fee (PKR)</span>
            <input
              type="number"
              min={0}
              value={tvFee}
              onFocus={selectZeroOnFocus}
              onChange={(e) => setTvFee(Number(stripLeadingZeros(e.currentTarget)) || 0)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
            />
          </label>
        </div>
        <label className="block text-xs">
          <span className="text-[var(--text-secondary)]">
            Electricity Duty (%)
          </span>
          <input
            type="number"
            min={0}
            step={0.1}
            value={dutyPercent}
            onFocus={selectZeroOnFocus}
            onChange={(e) => setDutyPercent(Number(stripLeadingZeros(e.currentTarget)) || 0)}
            className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
          />
        </label>
      </div>

      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 tabular-nums">
          <div className="studio-card rounded-2xl border-[var(--accent-primary)] p-5">
            <div className="text-xs text-[var(--text-secondary)]">
              Estimated Monthly Bill
            </div>
            <div className="mt-1 text-2xl font-bold text-[var(--accent-link)]">
              {formatPKR(bill.estimatedTotalBill)}
            </div>
          </div>
          <div className="studio-card rounded-2xl p-5">
            <div className="text-xs text-[var(--text-secondary)]">
              Effective Rate (incl. taxes)
            </div>
            <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              PKR {bill.effectivePerUnitRate.toFixed(2)} / unit
            </div>
          </div>
        </div>

        <div className="studio-card rounded-2xl p-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Unit Slab &amp; Tax Breakdown
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <CopySummaryButton text={billSummaryText} />
                <WhatsAppShareButton message={billSummaryText} label="Share" />
              </div>
          </div>

          <div className="mt-3 space-y-1.5">
            <div
              role="img"
              className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
              aria-label="Bill cost share visualization"
            >
              <div
                className="h-full bg-[var(--accent-primary)] transition-all"
                style={{ width: `${baseShare.toFixed(1)}%` }}
              />
              <div
                className="h-full bg-amber-500/80 transition-all"
                style={{ width: `${fcaFixedShare.toFixed(1)}%` }}
              />
              <div
                className="h-full bg-slate-500/75 transition-all"
                style={{ width: `${taxesShare.toFixed(1)}%` }}
              />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--text-secondary)] tabular-nums">
              <span>Energy: {baseShare.toFixed(0)}%</span>
              <span>FCA &amp; Fixed: {fcaFixedShare.toFixed(0)}%</span>
              <span>GST &amp; Duty: {taxesShare.toFixed(0)}%</span>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto tabular-nums">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="py-1.5">Slab</th>
                  <th className="py-1.5">Units</th>
                  <th className="py-1.5">Rate</th>
                  <th className="py-1.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.slabLines.map((line) => (
                  <tr
                    key={line.label}
                    className="border-b border-[var(--border-subtle)]/60"
                  >
                    <td className="py-1.5 font-medium">{line.label}</td>
                    <td className="py-1.5">{line.units}</td>
                    <td className="py-1.5">PKR {line.ratePkr.toFixed(2)}</td>
                    <td className="py-1.5 text-right font-semibold">
                      {formatPKR(line.costPkr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-3 tabular-nums">
            <div>
              <dt className="text-[var(--text-secondary)]">Base Energy</dt>
              <dd className="font-semibold">{formatPKR(bill.baseEnergyCost)}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-secondary)]">FCA Adjustment</dt>
              <dd className="font-semibold">{formatPKR(bill.fcaTotal)}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-secondary)]">Fixed + TV Fee</dt>
              <dd className="font-semibold">
                {formatPKR(bill.fixedCharges + bill.tvFee)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-secondary)]">Electricity Duty</dt>
              <dd className="font-semibold">{formatPKR(bill.electricityDuty)}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-secondary)]">GST ({gstPercent}%)</dt>
              <dd className="font-semibold">{formatPKR(bill.gstAmount)}</dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            Last verified:{" "}
            <time dateTime={ELECTRICITY_TARIFF_METADATA.lastVerified}>
              {ELECTRICITY_TARIFF_METADATA.lastVerified}
            </time>{" "}
            · Source:{" "}
            <a
              href={ELECTRICITY_TARIFF_METADATA.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent-link)] underline"
            >
              {ELECTRICITY_TARIFF_METADATA.sourceLabel}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
