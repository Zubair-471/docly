"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { calculateAggregate } from "@/lib/calculators/aggregate";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

export function AggregateCalculatorTool() {
  const [matricObtained, setMatricObtained] = useState(980);
  const [matricTotal, setMatricTotal] = useState(1100);
  const [matricWeight, setMatricWeight] = useState(10);

  const [fscObtained, setFscObtained] = useState(920);
  const [fscTotal, setFscTotal] = useState(1100);
  const [fscWeight, setFscWeight] = useState(40);

  const [testObtained, setTestObtained] = useState(72);
  const [testTotal, setTestTotal] = useState(100);
  const [testWeight, setTestWeight] = useState(50);

  useRestoredToolPrefs(
    "aggregate-calculator",
    {
      matricWeight: 10,
      fscWeight: 40,
      testWeight: 50,
    },
    (saved) => {
      if (Number.isFinite(saved.matricWeight)) setMatricWeight(saved.matricWeight);
      if (Number.isFinite(saved.fscWeight)) setFscWeight(saved.fscWeight);
      if (Number.isFinite(saved.testWeight)) setTestWeight(saved.testWeight);
    },
  );

  useEffect(() => {
    saveToolPrefs("aggregate-calculator", {
      matricWeight,
      fscWeight,
      testWeight,
    });
  }, [matricWeight, fscWeight, testWeight]);

  const result = calculateAggregate({
    matricObtained,
    matricTotal,
    matricWeight,
    fscObtained,
    fscTotal,
    fscWeight,
    testObtained,
    testTotal,
    testWeight,
  });

  const summaryText = [
    "Docly Merit / Aggregate Estimate",
    `Matric: ${matricObtained}/${matricTotal} (${result.matric.percent.toFixed(1)}%) × ${matricWeight}% = ${result.matric.weightedScore.toFixed(2)}%`,
    `FSc / HSSC: ${fscObtained}/${fscTotal} (${result.fsc.percent.toFixed(1)}%) × ${fscWeight}% = ${result.fsc.weightedScore.toFixed(2)}%`,
    `Entry Test: ${testObtained}/${testTotal} (${result.test.percent.toFixed(1)}%) × ${testWeight}% = ${result.test.weightedScore.toFixed(2)}%`,
    `Total Aggregate: ${result.aggregatePercent.toFixed(2)}% (weight sum: ${result.totalWeight}%)`,
    "Verify official admission weights on your university prospectus.",
  ].join("\n");

  const rows = [
    {
      label: "Matric / SSC / O-Level",
      obtained: matricObtained,
      setObtained: setMatricObtained,
      total: matricTotal,
      setTotal: setMatricTotal,
      weight: matricWeight,
      setWeight: setMatricWeight,
      part: result.matric,
      color: "bg-emerald-600",
    },
    {
      label: "FSc / HSSC / A-Level",
      obtained: fscObtained,
      setObtained: setFscObtained,
      total: fscTotal,
      setTotal: setFscTotal,
      weight: fscWeight,
      setWeight: setFscWeight,
      part: result.fsc,
      color: "bg-[var(--accent-primary)]",
    },
    {
      label: "Entry Test (e.g. NET / ECAT / MDCAT)",
      obtained: testObtained,
      setObtained: setTestObtained,
      total: testTotal,
      setTotal: setTestTotal,
      weight: testWeight,
      setWeight: setTestWeight,
      part: result.test,
      color: "bg-amber-500",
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
                  type="number"
                  min={0}
                  value={row.obtained}
                  onChange={(e) => row.setObtained(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Total Marks
                </span>
                <input
                  type="number"
                  min={1}
                  value={row.total}
                  onChange={(e) => row.setTotal(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Weight (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={row.weight}
                  onChange={(e) =>
                    row.setWeight(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums"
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

          {!result.isWeightBalanced && (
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
