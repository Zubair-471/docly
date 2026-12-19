import { describe, expect, it } from "vitest";
import { calculateAggregate } from "@/lib/calculators/aggregate";

describe("Merit / Aggregate Calculator", () => {
  it("computes weighted aggregate accurately when weights sum to 100%", () => {
    const res = calculateAggregate({
      matricObtained: 990,
      matricTotal: 1100, // 90%
      matricWeight: 10, // 9
      fscObtained: 880,
      fscTotal: 1100, // 80%
      fscWeight: 40, // 32
      testObtained: 70,
      testTotal: 100, // 70%
      testWeight: 50, // 35
    });
    expect(res.isWeightBalanced).toBe(true);
    expect(res.aggregatePercent).toBeCloseTo(76.0, 2);
  });

  it("flags unbalanced weights and clamps obtained marks to total", () => {
    const res = calculateAggregate({
      matricObtained: 1200,
      matricTotal: 1100,
      matricWeight: 10,
      fscObtained: 500,
      fscTotal: 1100,
      fscWeight: 20,
      testObtained: 50,
      testTotal: 100,
      testWeight: 50,
    });
    expect(res.isWeightBalanced).toBe(false);
    expect(res.totalWeight).toBe(80);
    expect(res.matric.percent).toBe(100);
  });
});
