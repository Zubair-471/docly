import ratesData from "@/data/pk-property-vehicle-rates.json";

export const PROPERTY_VEHICLE_META = {
  taxYear: ratesData.taxYear,
  lastVerified: ratesData.lastVerified,
  sourceLabel: ratesData.sourceLabel,
  sourceUrl: ratesData.sourceUrl,
  provincialNote: ratesData.provincialNote,
} as const;

export const VEHICLE_231B_SLABS = ratesData.vehicle231B.slabs;

export type PropertyRole = "buyer" | "seller";
export type FilerStatus = "filer" | "non-filer";

export interface PropertyTaxResult {
  role: PropertyRole;
  status: FilerStatus;
  propertyValuePkr: number;
  ratePercent: number;
  taxPkr: number;
  otherStatusRatePercent: number;
  otherStatusTaxPkr: number;
  differencePkr: number;
  slabLabel: string;
}

export function calculatePropertyTax(params: {
  role: PropertyRole;
  status: FilerStatus;
  propertyValuePkr: number;
}): PropertyTaxResult {
  const safeVal = Math.max(
    0,
    Number.isFinite(params.propertyValuePkr) ? params.propertyValuePkr : 0,
  );

  if (params.role === "seller") {
    const filerRate = ratesData.property.seller236C.filerPercent;
    const nonFilerRate = ratesData.property.seller236C.nonFilerPercent;
    const ratePercent = params.status === "filer" ? filerRate : nonFilerRate;
    const otherStatusRatePercent =
      params.status === "filer" ? nonFilerRate : filerRate;
    const taxPkr = (safeVal * ratePercent) / 100;
    const otherStatusTaxPkr = (safeVal * otherStatusRatePercent) / 100;
    return {
      role: "seller",
      status: params.status,
      propertyValuePkr: safeVal,
      ratePercent,
      taxPkr,
      otherStatusRatePercent,
      otherStatusTaxPkr,
      differencePkr: Math.abs(otherStatusTaxPkr - taxPkr),
      slabLabel: "Section 236C flat rate",
    };
  }

  // Buyer — Section 236K
  const filerRate = ratesData.property.buyer236K.filerPercent;
  const nonFilerSlab =
    ratesData.property.buyer236K.nonFilerSlabs.find(
      (s) =>
        safeVal > s.minExclusive &&
        safeVal <= (s.maxInclusive ?? Number.POSITIVE_INFINITY),
    ) ?? ratesData.property.buyer236K.nonFilerSlabs[0]!;
  const nonFilerRate = nonFilerSlab.ratePercent;

  const ratePercent = params.status === "filer" ? filerRate : nonFilerRate;
  const otherStatusRatePercent =
    params.status === "filer" ? nonFilerRate : filerRate;
  const taxPkr = (safeVal * ratePercent) / 100;
  const otherStatusTaxPkr = (safeVal * otherStatusRatePercent) / 100;

  return {
    role: "buyer",
    status: params.status,
    propertyValuePkr: safeVal,
    ratePercent,
    taxPkr,
    otherStatusRatePercent,
    otherStatusTaxPkr,
    differencePkr: Math.abs(otherStatusTaxPkr - taxPkr),
    slabLabel:
      params.status === "filer"
        ? "Section 236K flat ATL rate"
        : `Section 236K (${nonFilerSlab.label})`,
  };
}

export interface VehicleTaxResult {
  slabId: string;
  slabLabel: string;
  status: FilerStatus;
  vehicleValuePkr: number;
  ratePercent: number;
  taxPkr: number;
  filerTaxPkr: number;
  nonFilerTaxPkr: number;
  savingsAsFilerPkr: number;
}

export function calculateVehicleRegistrationTax(params: {
  slabId: string;
  status: FilerStatus;
  vehicleValuePkr: number;
}): VehicleTaxResult {
  const safeVal = Math.max(
    0,
    Number.isFinite(params.vehicleValuePkr) ? params.vehicleValuePkr : 0,
  );
  const slab =
    VEHICLE_231B_SLABS.find((s) => s.id === params.slabId) ??
    VEHICLE_231B_SLABS[0]!;

  const filerTaxPkr = (safeVal * slab.filerPercent) / 100;
  const nonFilerTaxPkr = (safeVal * slab.nonFilerPercent) / 100;
  const isFiler = params.status === "filer";

  return {
    slabId: slab.id,
    slabLabel: slab.label,
    status: params.status,
    vehicleValuePkr: safeVal,
    ratePercent: isFiler ? slab.filerPercent : slab.nonFilerPercent,
    taxPkr: isFiler ? filerTaxPkr : nonFilerTaxPkr,
    filerTaxPkr,
    nonFilerTaxPkr,
    savingsAsFilerPkr: Math.max(0, nonFilerTaxPkr - filerTaxPkr),
  };
}
