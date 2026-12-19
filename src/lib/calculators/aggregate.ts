export interface AggregateInput {
  matricObtained: number;
  matricTotal: number;
  matricWeight: number;
  fscObtained: number;
  fscTotal: number;
  fscWeight: number;
  testObtained: number;
  testTotal: number;
  testWeight: number;
}

export interface AggregateComponentResult {
  percent: number;
  weight: number;
  weightedScore: number;
}

export interface AggregateResult {
  matric: AggregateComponentResult;
  fsc: AggregateComponentResult;
  test: AggregateComponentResult;
  totalWeight: number;
  isWeightBalanced: boolean;
  aggregatePercent: number;
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function calcPart(
  obtained: number,
  total: number,
  weight: number,
): AggregateComponentResult {
  const safeTotal = safeNonNegative(total);
  const safeWeight = safeNonNegative(weight);
  const clampedObtained =
    safeTotal > 0 ? Math.min(safeTotal, safeNonNegative(obtained)) : 0;
  const percent = safeTotal > 0 ? (clampedObtained / safeTotal) * 100 : 0;
  return {
    percent,
    weight: safeWeight,
    weightedScore: (percent * safeWeight) / 100,
  };
}

export function calculateAggregate(input: AggregateInput): AggregateResult {
  const matric = calcPart(
    input.matricObtained,
    input.matricTotal,
    input.matricWeight,
  );
  const fsc = calcPart(input.fscObtained, input.fscTotal, input.fscWeight);
  const test = calcPart(input.testObtained, input.testTotal, input.testWeight);

  const totalWeight = matric.weight + fsc.weight + test.weight;
  const isWeightBalanced = Math.abs(totalWeight - 100) < 0.01;
  const aggregatePercent =
    matric.weightedScore + fsc.weightedScore + test.weightedScore;

  return {
    matric,
    fsc,
    test,
    totalWeight,
    isWeightBalanced,
    aggregatePercent,
  };
}
