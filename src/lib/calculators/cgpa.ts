import gpaScalesData from "@/data/gpa-scales.json";

export type GpaScaleKey = keyof typeof gpaScalesData.scales;

export interface GradeOption {
  letter: string;
  points: number;
  range?: string;
}

export interface GpaScaleConfig {
  id: GpaScaleKey;
  name: string;
  shortName: string;
  passingNote: string;
  grades: readonly GradeOption[];
}

export const GPA_SCALES_METADATA = {
  lastVerified: gpaScalesData.lastVerified,
  note: gpaScalesData.note,
} as const;

export const GPA_SCALE_KEYS = Object.keys(gpaScalesData.scales) as GpaScaleKey[];

export const GPA_SCALES: Record<GpaScaleKey, GpaScaleConfig> =
  gpaScalesData.scales as Record<GpaScaleKey, GpaScaleConfig>;

export function isGpaScaleKey(value: unknown): value is GpaScaleKey {
  return typeof value === "string" && value in GPA_SCALES;
}

export interface GpaCourseEntry {
  id: string;
  name: string;
  credits: number;
  gradePoints: number;
}

export interface SemesterGpaEntry {
  id: string;
  label: string;
  courses: readonly GpaCourseEntry[];
}

export interface SemesterGpaResult {
  id: string;
  label: string;
  totalCredits: number;
  totalQualityPoints: number;
  sgpa: number;
}

export interface CumulativeGpaResult {
  semesterResults: SemesterGpaResult[];
  totalCredits: number;
  totalQualityPoints: number;
  cgpa: number;
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function clampGradePoints(gp: number): number {
  if (!Number.isFinite(gp)) return 0;
  return Math.max(0, Math.min(4, gp));
}

export function calculateSemesterGpa(
  semester: SemesterGpaEntry,
): SemesterGpaResult {
  let totalCredits = 0;
  let totalQualityPoints = 0;

  for (const course of semester.courses) {
    const credits = safeNonNegative(course.credits);
    if (credits <= 0) continue;
    const points = clampGradePoints(course.gradePoints);
    totalCredits += credits;
    totalQualityPoints += credits * points;
  }

  return {
    id: semester.id,
    label: semester.label,
    totalCredits,
    totalQualityPoints,
    sgpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
  };
}

export function calculateCumulativeGpa(params: {
  previousCgpa: number;
  previousCredits: number;
  semesters: readonly SemesterGpaEntry[];
}): CumulativeGpaResult {
  const prevCredits = safeNonNegative(params.previousCredits);
  const prevCgpa = clampGradePoints(params.previousCgpa);
  let totalCredits = prevCredits;
  let totalQualityPoints = prevCredits * prevCgpa;

  const semesterResults = params.semesters.map((semester) => {
    const res = calculateSemesterGpa(semester);
    totalCredits += res.totalCredits;
    totalQualityPoints += res.totalQualityPoints;
    return res;
  });

  return {
    semesterResults,
    totalCredits,
    totalQualityPoints,
    cgpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
  };
}
