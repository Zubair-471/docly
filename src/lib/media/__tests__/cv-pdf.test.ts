import { describe, expect, it } from "vitest";
import { generateCvPdf, type CvData } from "../cv-pdf";

const SAMPLE_CV: CvData = {
  language: "en",
  template: "classic",
  fullName: "Test Candidate",
  headline: "Frontend Developer",
  email: "test@example.com",
  phone: "+92 300 1234567",
  location: "Islamabad, Pakistan",
  link: "github.com/example",
  summary: "Experienced building responsive web apps with React and Next.js.",
  skills: "TypeScript, React, Next.js",
  certifications: "Example Cert 2025",
  experience: [
    {
      id: "1",
      role: "Developer",
      company: "Docly Demo",
      period: "2024 - 2025",
      highlights: "Built accessible tools.\nImproved performance.",
    },
  ],
  education: [
    {
      id: "e1",
      degree: "BS CS",
      institution: "QAU Islamabad",
      period: "2020 - 2024",
      details: "CGPA 3.7",
    },
  ],
};

describe("CV PDF generator", () => {
  it("generates a valid PDF blob for classic template", async () => {
    const blob = await generateCvPdf(SAMPLE_CV);
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(500);
  });

  it("generates a valid PDF blob for modern template", async () => {
    const blob = await generateCvPdf({ ...SAMPLE_CV, template: "modern" });
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(500);
  });
});
