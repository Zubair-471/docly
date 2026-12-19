"use client";

import { useState } from "react";
import { Building2, Car, ShieldCheck } from "lucide-react";
import {
  calculatePropertyTax,
  calculateVehicleRegistrationTax,
  PROPERTY_VEHICLE_META,
  VEHICLE_231B_SLABS,
  type FilerStatus,
  type PropertyRole,
} from "@/lib/calculators/property-vehicle-tax";
import { selectZeroOnFocus, stripLeadingZeros } from "@/lib/input-helpers";

function fmt(n: number): string {
  return `PKR ${Math.round(n).toLocaleString("en-PK")}`;
}

export function PropertyVehicleTaxTool() {
  const [tab, setTab] = useState<"property" | "vehicle">("property");
  const [role, setRole] = useState<PropertyRole>("buyer");
  const [status, setStatus] = useState<FilerStatus>("filer");
  const [propertyValue, setPropertyValue] = useState("");

  const [slabId, setSlabId] = useState("1301-1600");
  const [vehicleValue, setVehicleValue] = useState("");

  const propResult = calculatePropertyTax({
    role,
    status,
    propertyValuePkr: Number(propertyValue) || 0,
  });

  const vehResult = calculateVehicleRegistrationTax({
    slabId,
    status,
    vehicleValuePkr: Number(vehicleValue) || 0,
  });

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Property and vehicle tax tabs"
          className="inline-flex rounded-xl bg-[var(--bg-elevated)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "property"}
            onClick={() => setTab("property")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "property"
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Property (236C / 236K)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "vehicle"}
            onClick={() => setTab("vehicle")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "vehicle"
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Car className="h-3.5 w-3.5" aria-hidden="true" />
            Vehicle (Sec. 231B)
          </button>
        </div>

        <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] text-[var(--accent-link)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {PROPERTY_VEHICLE_META.taxYear} · Verified {PROPERTY_VEHICLE_META.lastVerified}
        </span>
      </div>

      {/* Shared Filer / Non-Filer selector */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <span className="mr-2 text-xs font-semibold text-[var(--text-secondary)]">
          Taxpayer Status (ATL):
        </span>
        {(
          [
            { value: "filer", label: "Active Filer (ATL)" },
            { value: "non-filer", label: "Non-Filer (Non-ATL)" },
          ] as { value: FilerStatus; label: string }[]
        ).map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={status === item.value}
            onClick={() => setStatus(item.value)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              status === item.value
                ? "bg-emerald-600 text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "property" ? (
        <div role="tabpanel" className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2">
              {(
                [
                  { value: "buyer", label: "Buyer (Sec. 236K)" },
                  { value: "seller", label: "Seller (Sec. 236C)" },
                ] as { value: PropertyRole; label: string }[]
              ).map((r) => (
                <button
                  key={r.value}
                  type="button"
                  aria-pressed={role === r.value}
                  onClick={() => setRole(r.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    role === r.value
                      ? "bg-[var(--accent-primary)] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Property Value (FBR / DC / Sale Value in PKR)</span>
              <input
                type="number"
                min={0}
                step={100000}
                placeholder="e.g. 15000000"
                value={propertyValue}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setPropertyValue(stripLeadingZeros(e.currentTarget))}
                className={inputCls}
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {[5000000, 15000000, 50000000, 75000000, 120000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPropertyValue(String(val))}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                >
                  PKR {val / 1000000}M
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {propResult.slabLabel}
            </div>
            <div className="text-3xl font-bold text-[var(--text-primary)]">
              {fmt(propResult.taxPkr)}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <div className="text-[var(--text-secondary)]">Applied Rate</div>
                <div className="mt-0.5 text-base font-bold text-[var(--accent-link)]">
                  {propResult.ratePercent.toFixed(2)}%
                </div>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <div className="text-[var(--text-secondary)]">
                  {status === "filer" ? "Non-Filer Would Pay" : "Active Filer Pays"}
                </div>
                <div className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {fmt(propResult.otherStatusTaxPkr)} ({propResult.otherStatusRatePercent}%)
                </div>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {status === "filer"
                ? `Being on the ATL saves ${fmt(propResult.differencePkr)} on this transaction.`
                : `Becoming an Active Filer before execution saves ${fmt(propResult.differencePkr)}.`}
            </p>
          </div>
        </div>
      ) : (
        <div role="tabpanel" className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Engine Capacity / Category</span>
              <select
                value={slabId}
                onChange={(e) => setSlabId(e.target.value)}
                className={inputCls}
              >
                {VEHICLE_231B_SLABS.map((slab) => (
                  <option key={slab.id} value={slab.id}>
                    {slab.label} (Filer {slab.filerPercent}% / Non-Filer {slab.nonFilerPercent}%)
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Vehicle Invoice / Import Value (PKR)</span>
              <input
                type="number"
                min={0}
                step={100000}
                placeholder="e.g. 4500000"
                value={vehicleValue}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setVehicleValue(stripLeadingZeros(e.currentTarget))}
                className={inputCls}
              />
            </label>
            {slabId === "ev-5m-plus" && (Number(vehicleValue) || 0) < 5000000 && (
              <p
                role="alert"
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                Under Section 231B, the 3% EV / no-engine-size tier applies to
                vehicles valued at <strong>PKR 5,000,000 or more</strong>.
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Section 231B Advance Tax · {vehResult.slabLabel}
            </div>
            <div className="text-3xl font-bold text-[var(--text-primary)]">
              {fmt(vehResult.taxPkr)}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <div className="text-[var(--text-secondary)]">Applied Rate</div>
                <div className="mt-0.5 text-base font-bold text-[var(--accent-link)]">
                  {vehResult.ratePercent.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
                <div className="text-[var(--text-secondary)]">Filer Savings vs Non-Filer</div>
                <div className="mt-0.5 text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {fmt(vehResult.savingsAsFilerPkr)}
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {PROPERTY_VEHICLE_META.provincialNote}
            </p>
          </div>
        </div>
      )}

      <p className="text-xs text-[var(--text-secondary)]">
        Estimate only, not tax or legal advice. Source:{" "}
        <a
          href={PROPERTY_VEHICLE_META.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          {PROPERTY_VEHICLE_META.sourceLabel}
        </a>
        .
      </p>
    </div>
  );
}
