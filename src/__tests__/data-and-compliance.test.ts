import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ELECTRICITY_TARIFF_METADATA } from "@/lib/calculators/electricity-bill";
import {
  GOLD_NISAB_GRAMS,
  PTA_DUTY_METADATA,
  SILVER_NISAB_GRAMS,
} from "@/lib/calculators/finance";
import {
  PK_SALARIED_SLABS_FY25_26,
  PK_TAX_METADATA,
} from "@/lib/calculators/pk-tax";

describe("Data-driven rate tables & PWA assets", () => {
  it("loads PK tax slabs and verification metadata from JSON", () => {
    expect(PK_SALARIED_SLABS_FY25_26.length).toBeGreaterThanOrEqual(6);
    expect(PK_TAX_METADATA.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PK_TAX_METADATA.sourceUrl).toMatch(/^https:\/\//);
  });

  it("loads electricity tariff metadata from JSON", () => {
    expect(ELECTRICITY_TARIFF_METADATA.protectedCapUnits).toBe(200);
    expect(ELECTRICITY_TARIFF_METADATA.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ELECTRICITY_TARIFF_METADATA.sourceUrl).toMatch(/^https:\/\//);
  });

  it("loads PTA & Nisab metadata from JSON", () => {
    expect(GOLD_NISAB_GRAMS).toBe(87.48);
    expect(SILVER_NISAB_GRAMS).toBe(612.36);
    expect(PTA_DUTY_METADATA.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PTA_DUTY_METADATA.sourceUrl).toMatch(/^https:\/\//);
  });

  it("ships service worker script and trust/legal pages", () => {
    expect(existsSync(resolve(process.cwd(), "public", "sw.js"))).toBe(true);
    expect(
      existsSync(resolve(process.cwd(), "src", "app", "contact", "page.tsx")),
    ).toBe(true);
    expect(
      existsSync(resolve(process.cwd(), "src", "app", "terms", "page.tsx")),
    ).toBe(true);
  });
});
