"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { calculateAggregate } from "@/lib/calculators/aggregate";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

function sanitizeNumber(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (cleaned === "") return "";
  const dot = cleaned.indexOf(".");
  const norm =
    dot === -1
      ? cleaned
      : `${cleaned.slice(0, dot + 1)}${cleaned.slice(dot + 1).replace(/\./g, "")}`;
  return norm.replace(/^0+(?=\d)/, "");
}

export function AggregateCalculatorTool() {
  const [matricObtained, setMatricObtained] = useState("");
  const [matricTotal, setMatricTotal] = useState("");
  const [matricWeight, setMatricWeight] = useState("");

  const [fscObtained, setFscObtained] = useState("");
  const [fscTotal, setFscTotal] = useState("");
  const [fscWeight, setFscWeight] = useState("");

  const [testObtained, setTestObtained] = useState("");
  const [testTotal, setTestTotal] = useState("");
  const [testWeight, setTestWeight] = useState("");

  useRestoredToolPrefs(
    "aggregate-calculator",
    {
      matricWeight: "",
      fscWeight: "",
      testWeight: "",
    },
    (saved) => {
      if (typeof saved.matricWeight === "string") setMatricWeight(saved.matricWeight);
      if (typeof saved.fscWeight === "string") setFscWeight(saved.fscWeight);
      if (typeof saved.testWeight === "string") setTestWeight(saved.testWeight);
    },
  );

  useEffect(() => {
    saveToolPrefs("aggregate-calculator", {
      matricWeight,
      fscWeight,
      testWeight,
    });
  }, [matricWeight, fscWeight, testWeight]);

  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));

  const result = calculateAggregate({
    matricObtained: num(matricObtained),
    matricTotal: num(matricTotal),
    matricWeight: num(matricWeight),
    fscObtained: num(fscObtained),
    fscTotal: num(fscTotal),
    fscWeight: num(fscWeight),
    testObtained: num(testObtained),
    testTotal: num(testTotal),
    testWeight: num(testWeight),
  });

  const summaryText = [
    "Docly Merit / Aggregate Estimate",
    `Matric: ${num(matricObtained)}/${num(matricTotal)} (${result.matric.percent.toFixed(1)}%) × ${num(matricWeight)}% = ${result.matric.weightedScore.toFixed(2)}%`,
    `FSc / HSSC: ${num(fscObtained)}/${num(fscTotal)} (${result.fsc.percent.toFixed(1)}%) × ${num(fscWeight)}% = ${result.fsc.weightedScore.toFixed(2)}%`,
    `Entry Test: ${num(testObtained)}/${num(testTotal)} (${result.test.percent.toFixed(1)}%) × ${num(testWeight)}% = ${result.test.weightedScore.toFixed(2)}%`,
    `Total Aggregate: ${result.aggregatePercent.toFixed(2)}% (weight sum: ${result.totalWeight}%)`,
    "Verify official admission weights on your university prospectus.",
  ].join("\n");

  const rows = [
    {
      label: "Matric / SSC / O-Level",
      obtained: matricObtained,
      setObtained: setMatricObtained,
      obtainedHint: "e.g. 980",
      total: matricTotal,
      setTotal: setMatricTotal,
      totalHint: "e.g. 1100",
      weight: matricWeight,
      setWeight: setMatricWeight,
      weightHint: "e.g. 10",
      part: result.matric,
    },
    {
      label: "FSc / HSSC / A-Level",
      obtained: fscObtained,
      setObtained: setFscObtained,
      obtainedHint: "e.g. 920",
      total: fscTotal,
      setTotal: setFscTotal,
      totalHint: "e.g. 1100",
      weight: fscWeight,
      setWeight: setFscWeight,
      weightHint: "e.g. 40",
      part: result.fsc,
    },
    {
      label: "Entry Test (e.g. NET / ECAT / MDCAT)",
      obtained: testObtained,
      setObtained: setTestObtained,
      obtainedHint: "e.g. 145",
      total: testTotal,
      setTotal: setTestTotal,
      totalHint: "e.g. 200",
      weight: testWeight,
      setWeight: setTestWeight,
      weightHint: "e.g. 50",
      part: result.test,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        {rows.map((row) => (
          <section
            key={row.label}
            className="studio-card space-y-3 rounded-2xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {row.label}
              </h2>
              <span className="font-mono text-xs font-semibold text-[var(--accent-link)] tabular-nums">
                {row.part.percent.toFixed(1)}% → +{row.part.weightedScore.toFixed(2)}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Obtained Marks
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={row.obtainedHint}
                  value={row.obtained}
                  onChange={(e) => row.setObtained(sanitizeNumber(e.target.value))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Total Marks
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={row.totalHint}
                  value={row.total}
                  onChange={(e) => row.setTotal(sanitizeNumber(e.target.value))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Weight (%)
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={row.weightHint}
                  value={row.weight}
                  onChange={(e) => {
                    const v = sanitizeNumber(e.target.value);
                    if (v === "" || Number(v) <= 100) row.setWeight(v);
                  }}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
                />
              </label>
            </div>
          </section>
        ))}
      </div>

      <aside className="space-y-4">
        <div className="studio-card rounded-2xl border-[var(--accent-primary)] p-5 tabular-nums">
          <div className="text-xs text-[var(--text-secondary)]">
            Weighted Aggregate
          </div>
          <div className="mt-1 text-3xl font-bold text-[var(--accent-link)]">
            {result.aggregatePercent.toFixed(2)}%
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Total formula weight: <strong>{result.totalWeight}%</strong>
          </p>

          {result.totalWeight > 0 && !result.isWeightBalanced && (
            <div
              role="status"
              className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-[var(--status-warning-bg)] p-3 text-xs text-[var(--status-warning)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Your weights add up to {result.totalWeight}% instead of 100%.
                Adjust them to match your university&apos;s official formula.
              </span>
            </div>
          )}

          <div
            role="img"
            aria-label="Aggregate score contribution bar"
            className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
          >
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${Math.min(100, result.matric.weightedScore).toFixed(1)}%` }}
            />
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${Math.min(100, result.fsc.weightedScore).toFixed(1)}%` }}
            />
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${Math.min(100, result.test.weightedScore).toFixed(1)}%` }}
            />
          </div>

          <dl className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Matric contribution</dt>
              <dd className="font-semibold">{result.matric.weightedScore.toFixed(2)}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">FSc contribution</dt>
              <dd className="font-semibold">{result.fsc.weightedScore.toFixed(2)}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Entry test contribution</dt>
              <dd className="font-semibold">{result.test.weightedScore.toFixed(2)}%</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            <CopySummaryButton text={summaryText} />
            <WhatsAppShareButton message={summaryText} label="Share" />
          </div>
          <p className="mt-3 text-[11px] text-[var(--text-secondary)]">
            Generic formula builder only — always confirm official admission
            weightages on your target university prospectus.
          </p>
        </div>
      </aside>
    </div>
  );
}
