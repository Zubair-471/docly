import { describe, expect, it } from "vitest";
import {
  calculateCumulativeGpa,
  calculateSemesterGpa,
  GPA_SCALES,
} from "@/lib/calculators/cgpa";

describe("CGPA & GPA Calculator", () => {
  it("loads HEC and 7 major Pakistani university presets", () => {
    expect(Object.keys(GPA_SCALES)).toEqual(
      expect.arrayContaining(["hec", "nust", "fast", "comsats", "qau", "pu", "lums", "uet"]),
    );
    expect(GPA_SCALES.qau.grades.find((g) => g.letter === "A-")?.points).toBe(3.8);
    expect(GPA_SCALES.nust.grades.find((g) => g.letter === "B+")?.points).toBe(3.5);
    expect(GPA_SCALES.comsats.grades.find((g) => g.letter === "A-")?.points).toBe(3.66);
  });

  it("calculates semester SGPA weighted by credit hours", () => {
    const res = calculateSemesterGpa({
      id: "s1",
      label: "Sem 1",
      courses: [
        { id: "c1", name: "CS", credits: 3, gradePoints: 4.0 },
        { id: "c2", name: "Math", credits: 3, gradePoints: 3.0 },
      ],
    });
    expect(res.totalCredits).toBe(6);
    expect(res.sgpa).toBeCloseTo(3.5, 4);
  });

  it("rolls up previous CGPA with new semesters", () => {
    const res = calculateCumulativeGpa({
      previousCgpa: 3.0,
      previousCredits: 30,
      semesters: [
        {
          id: "s2",
          label: "Sem 2",
          courses: [{ id: "c1", name: "SE", credits: 10, gradePoints: 4.0 }],
        },
      ],
    });
    expect(res.totalCredits).toBe(40);
    expect(res.cgpa).toBeCloseTo(3.25, 4);
  });
});
