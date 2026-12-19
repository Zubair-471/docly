"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  calculateCumulativeGpa,
  GPA_SCALE_KEYS,
  GPA_SCALES,
  GPA_SCALES_METADATA,
  isGpaScaleKey,
  type GpaScaleKey,
  type SemesterGpaEntry,
} from "@/lib/calculators/cgpa";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

interface EditableCourseRow {
  id: string;
  name: string;
  credits: string;
  gradePoints: string;
}

interface EditableSemester {
  id: string;
  label: string;
  courses: EditableCourseRow[];
}

function createEmptyCourse(id: string): EditableCourseRow {
  return {
    id,
    name: "",
    credits: "",
    gradePoints: "",
  };
}

function createInitialSemesters(): EditableSemester[] {
  return [
    {
      id: "sem-1",
      label: "Semester 1",
      courses: [createEmptyCourse("c-1")],
    },
  ];
}

function sanitizeNumericText(raw: string, allowDecimal: boolean): string {
  const stripped = allowDecimal
    ? raw.replace(/[^0-9.]/g, "")
    : raw.replace(/[^0-9]/g, "");
  if (stripped === "") return "";
  if (allowDecimal) {
    const firstDot = stripped.indexOf(".");
    const normalized =
      firstDot === -1
        ? stripped
        : `${stripped.slice(0, firstDot + 1)}${stripped
            .slice(firstDot + 1)
            .replace(/\./g, "")}`;
    return normalized.replace(/^0+(?=\d)/, "");
  }
  return stripped.replace(/^0+(?=\d)/, "");
}

export function CgpaCalculatorTool() {
  const [scaleKey, setScaleKey] = useState<GpaScaleKey>("hec");
  const [previousCgpaInput, setPreviousCgpaInput] = useState("");
  const [previousCreditsInput, setPreviousCreditsInput] = useState("");
  const [semesters, setSemesters] = useState<EditableSemester[]>(() =>
    createInitialSemesters(),
  );

  useRestoredToolPrefs(
    "cgpa-calculator",
    { scaleKey: "hec" as string },
    (saved) => {
      if (isGpaScaleKey(saved.scaleKey)) {
        setScaleKey(saved.scaleKey);
      }
    },
  );

  useEffect(() => {
    saveToolPrefs("cgpa-calculator", { scaleKey });
  }, [scaleKey]);

  const activeScale = GPA_SCALES[scaleKey];

  const parsedPrevCredits =
    previousCreditsInput.trim() === ""
      ? 0
      : Math.max(0, Number(previousCreditsInput) || 0);
  const parsedPrevCgpa =
    previousCgpaInput.trim() === ""
      ? 0
      : Math.max(0, Math.min(4, Number(previousCgpaInput) || 0));

  const calculationSemesters: SemesterGpaEntry[] = semesters.map((sem) => ({
    id: sem.id,
    label: sem.label,
    courses: sem.courses
      .filter(
        (c) =>
          c.credits.trim() !== "" &&
          c.gradePoints.trim() !== "" &&
          Number(c.credits) > 0,
      )
      .map((c) => ({
        id: c.id,
        name: c.name.trim() || "Course",
        credits: Number(c.credits),
        gradePoints: Number(c.gradePoints),
      })),
  }));

  const hasValidPrevOnly =
    parsedPrevCredits > 0 && previousCgpaInput.trim() === "";

  const result = calculateCumulativeGpa({
    previousCgpa: parsedPrevCgpa,
    previousCredits: parsedPrevCredits,
    semesters: calculationSemesters,
  });

  const addSemester = () => {
    const nextNum = semesters.length + 1;
    const uid = `${Date.now()}-${nextNum}`;
    setSemesters((prev) => [
      ...prev,
      {
        id: `sem-${uid}`,
        label: `Semester ${nextNum}`,
        courses: [createEmptyCourse(`c-${uid}-1`)],
      },
    ]);
  };

  const removeSemester = (semId: string) => {
    setSemesters((prev) =>
      prev.length > 1 ? prev.filter((s) => s.id !== semId) : prev,
    );
  };

  const addCourse = (semId: string) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id !== semId) return sem;
        const nextIdx = sem.courses.length + 1;
        return {
          ...sem,
          courses: [
            ...sem.courses,
            createEmptyCourse(`c-${Date.now()}-${nextIdx}`),
          ],
        };
      }),
    );
  };

  const removeCourse = (semId: string, courseId: string) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id !== semId) return sem;
        return {
          ...sem,
          courses:
            sem.courses.length > 1
              ? sem.courses.filter((c) => c.id !== courseId)
              : [createEmptyCourse(courseId)],
        };
      }),
    );
  };

  const updateCourse = (
    semId: string,
    courseId: string,
    patch: Partial<EditableCourseRow>,
  ) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id !== semId) return sem;
        return {
          ...sem,
          courses: sem.courses.map((c) =>
            c.id === courseId ? { ...c, ...patch } : c,
          ),
        };
      }),
    );
  };

  const handleReset = () => {
    setPreviousCgpaInput("");
    setPreviousCreditsInput("");
    setSemesters(createInitialSemesters());
  };

  const summaryText = [
    `Docly CGPA Summary (${activeScale.name})`,
    ...result.semesterResults
      .filter((s) => s.totalCredits > 0)
      .map(
        (s) => `${s.label}: SGPA ${s.sgpa.toFixed(2)} (${s.totalCredits} cr)`,
      ),
    `Cumulative CGPA: ${result.cgpa.toFixed(2)} / 4.00 (${result.totalCredits} total credits)`,
  ].join("\n");

  return (
    <div className="space-y-6">
      {/* University Preset & Previous CGPA */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="studio-card space-y-2 rounded-2xl p-5 lg:col-span-6">
          <label className="block text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              University Grading Scale Preset
            </span>
            <select
              value={scaleKey}
              onChange={(e) => {
                if (isGpaScaleKey(e.target.value)) setScaleKey(e.target.value);
              }}
              className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              {GPA_SCALE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {GPA_SCALES[key].name}
                </option>
              ))}
            </select>
          </label>
          <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {activeScale.passingNote}
          </p>
        </div>

        <div className="studio-card space-y-2 rounded-2xl p-5 lg:col-span-6">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Previous CGPA (optional)
              </span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 3.45"
                value={previousCgpaInput}
                onChange={(e) => {
                  const cleaned = sanitizeNumericText(e.target.value, true);
                  if (cleaned === "" || Number(cleaned) <= 4) {
                    setPreviousCgpaInput(cleaned);
                  }
                }}
                className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Completed Credits
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="e.g. 34"
                value={previousCreditsInput}
                onChange={(e) => {
                  const cleaned = sanitizeNumericText(e.target.value, false);
                  if (cleaned === "" || Number(cleaned) <= 300) {
                    setPreviousCreditsInput(cleaned);
                  }
                }}
                className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
              />
            </label>
          </div>
          {hasValidPrevOnly && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              Enter your Previous CGPA to calculate quality points for these{" "}
              {parsedPrevCredits} completed credits.
            </p>
          )}
        </div>
      </div>

      {/* Live Result Cards */}
      <div className="grid gap-3 sm:grid-cols-3 tabular-nums">
        <div className="studio-card rounded-2xl border-[var(--accent-primary)] p-5">
          <div className="text-xs text-[var(--text-secondary)]">
            Cumulative CGPA
          </div>
          <div className="mt-1 text-3xl font-bold text-[var(--accent-link)]">
            {result.totalCredits > 0 ? result.cgpa.toFixed(2) : "0.00"}{" "}
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              / 4.00
            </span>
          </div>
        </div>
        <div className="studio-card rounded-2xl p-5">
          <div className="text-xs text-[var(--text-secondary)]">
            Total Credit Hours
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {result.totalCredits}
          </div>
        </div>
        <div className="studio-card flex flex-col justify-between gap-2 rounded-2xl p-5">
          <div className="text-xs text-[var(--text-secondary)]">
            Actions
          </div>
          <div className="flex flex-wrap gap-2">
            <CopySummaryButton text={summaryText} />
            <WhatsAppShareButton message={summaryText} label="Share" />
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Semesters */}
      <div className="space-y-4">
        {semesters.map((sem, sIdx) => {
          const semRes = result.semesterResults[sIdx];
          return (
            <section
              key={sem.id}
              aria-label={sem.label}
              className="studio-card space-y-3 rounded-2xl p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    {sem.label}
                  </h2>
                  <span className="font-mono rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-soft-text)] tabular-nums">
                    SGPA {(semRes?.sgpa ?? 0).toFixed(2)} ·{" "}
                    {semRes?.totalCredits ?? 0} cr
                  </span>
                </div>
                {semesters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSemester(sem.id)}
                    aria-label={`Remove ${sem.label}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {sem.courses.map((course, cIdx) => (
                  <div
                    key={course.id}
                    className="grid grid-cols-12 items-end gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3"
                  >
                    <label className="col-span-12 text-xs sm:col-span-5">
                      <span className="font-medium text-[var(--text-secondary)]">
                        Course Name (optional)
                      </span>
                      <input
                        type="text"
                        placeholder={`e.g. Course ${cIdx + 1}`}
                        value={course.name}
                        onChange={(e) =>
                          updateCourse(sem.id, course.id, {
                            name: e.target.value,
                          })
                        }
                        className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
                      />
                    </label>
                    <label className="col-span-4 text-xs sm:col-span-2">
                      <span className="font-medium text-[var(--text-secondary)]">
                        Credits
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="e.g. 3"
                        value={course.credits}
                        onChange={(e) => {
                          const cleaned = sanitizeNumericText(
                            e.target.value,
                            true,
                          );
                          if (cleaned === "" || Number(cleaned) <= 12) {
                            updateCourse(sem.id, course.id, {
                              credits: cleaned,
                            });
                          }
                        }}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold tabular-nums placeholder:font-normal placeholder:text-[var(--text-secondary)]/60"
                      />
                    </label>
                    <label className="col-span-6 text-xs sm:col-span-4">
                      <span className="font-medium text-[var(--text-secondary)]">
                        Grade ({activeScale.shortName})
                      </span>
                      <select
                        value={course.gradePoints}
                        onChange={(e) =>
                          updateCourse(sem.id, course.id, {
                            gradePoints: e.target.value,
                          })
                        }
                        className="mt-1 min-h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                      >
                        <option value="">Select grade</option>
                        {activeScale.grades.map((g) => (
                          <option
                            key={`${g.letter}-${g.points}`}
                            value={String(g.points)}
                          >
                            {g.letter} ({g.points.toFixed(2)})
                            {g.range ? ` · ${g.range}` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="col-span-2 flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => removeCourse(sem.id, course.id)}
                        aria-label={`Remove course ${cIdx + 1}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addCourse(sem.id)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Course
              </button>
            </section>
          );
        })}

        <button
          type="button"
          onClick={addSemester}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Another Semester
        </button>
      </div>

      {/* Reference Grading Table */}
      <details className="studio-card rounded-2xl p-5 text-xs">
        <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">
          View {activeScale.name} Reference Grade Table
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 tabular-nums">
          {activeScale.grades.map((g) => (
            <div
              key={`${g.letter}-${g.points}`}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 px-2.5 py-1.5"
            >
              <div className="font-bold text-[var(--text-primary)]">
                {g.letter} → {g.points.toFixed(2)}
              </div>
              {g.range && (
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {g.range}
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[var(--text-secondary)]">
          Last verified: {GPA_SCALES_METADATA.lastVerified}.{" "}
          {GPA_SCALES_METADATA.note}
        </p>
      </details>
    </div>
  );
}
