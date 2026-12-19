import salaryData from "@/data/salary-pages.json";

export interface SalaryPageEntry {
  slug: string;
  monthlyPkr: number;
  label: string;
  shortLabel: string;
  noindex: boolean;
}

export const SALARY_PAGES: readonly SalaryPageEntry[] = salaryData.pages;

export function getSalaryPage(slug: string): SalaryPageEntry | undefined {
  return SALARY_PAGES.find((entry) => entry.slug === slug);
}

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}
