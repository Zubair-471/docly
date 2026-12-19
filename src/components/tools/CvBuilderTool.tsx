"use client";

import { useState } from "react";
import { Download, Plus, Printer, Trash2 } from "lucide-react";
import {
  generateCvPdf,
  type CvData,
  type CvLanguage,
  type CvTemplate,
} from "@/lib/media/cv-pdf";

function createInitialCv(): CvData {
  return {
    language: "en",
    template: "classic",
    fullName: "Ayesha Siddiqui",
    headline: "Software Engineer | Full-Stack Web Developer",
    email: "ayesha.example@email.com",
    phone: "+92 300 0000000",
    location: "Lahore, Pakistan",
    link: "linkedin.com/in/your-profile",
    summary:
      "Detail-oriented graduate building fast, accessible web applications with React, Next.js, and TypeScript. Experienced in collaborating with remote teams and shipping clean production code.",
    skills: "JavaScript, TypeScript, React, Next.js, Node.js, PostgreSQL, Git, REST APIs",
    certifications: "AWS Certified Cloud Practitioner (2025)\nGoogle UX Design Certificate (2024)",
    experience: [
      {
        id: "exp-1",
        role: "Junior Software Engineer",
        company: "Acme Digital Studio",
        period: "2024 – Present",
        highlights:
          "Built responsive customer dashboards reducing load time by 35%.\nCollaborated with product designers to ship accessible mobile forms.",
      },
    ],
    education: [
      {
        id: "edu-1",
        degree: "BS Computer Science",
        institution: "FAST-NUCES, Lahore",
        period: "2020 – 2024",
        details: "CGPA 3.58 / 4.00",
      },
    ],
  };
}

export function CvBuilderTool() {
  const [cv, setCv] = useState<CvData>(createInitialCv);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isUrdu = cv.language === "ur";

  const updateField = <K extends keyof CvData>(key: K, value: CvData[K]) => {
    setCv((prev) => ({ ...prev, [key]: value }));
  };

  const addExperience = () => {
    setCv((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          role: "",
          company: "",
          period: "",
          highlights: "",
        },
      ],
    }));
  };

  const removeExperience = (id: string) => {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const addEducation = () => {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: "",
          institution: "",
          period: "",
          details: "",
        },
      ],
    }));
  };

  const removeEducation = (id: string) => {
    setCv((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const handleDownloadPdf = async () => {
    setError(null);
    setDownloading(true);
    try {
      const blob = await generateCvPdf(cv);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = (cv.fullName || "cv")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      a.download = `${safeName || "resume"}-cv.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Could not generate the PDF. Please try Print / Save as PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-primary)] focus:outline-none";

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #cv-print-area, #cv-print-area * { visibility: visible; }
          #cv-print-area {
            position: fixed;
            inset: 0;
            width: 100%;
            background: white !important;
            color: #111827 !important;
            border: none !important;
            box-shadow: none !important;
            padding: 24px !important;
            z-index: 9999;
          }
        }
      `}</style>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
            {(["classic", "modern"] as CvTemplate[]).map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => updateField("template", tpl)}
                aria-pressed={cv.template === tpl}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  cv.template === tpl
                    ? "bg-[var(--accent-primary)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tpl === "classic" ? "Classic ATS" : "Modern Compact"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
            {(
              [
                { value: "en", label: "English" },
                { value: "ur", label: "اردو (RTL)" },
              ] as { value: CvLanguage; label: string }[]
            ).map((lang) => (
              <button
                key={lang.value}
                type="button"
                onClick={() => updateField("language", lang.value)}
                aria-pressed={cv.language === lang.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  cv.language === lang.value
                    ? "bg-[var(--accent-primary)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isUrdu && (
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {downloading ? "Building PDF..." : "Download ATS PDF"}
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              isUrdu
                ? "bg-[var(--accent-primary)] text-white hover:opacity-90"
                : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            }`}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            {isUrdu ? "Print / Save Urdu PDF" : "Print / Save PDF"}
          </button>
        </div>
      </div>

      {isUrdu && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-primary)]">
          For Urdu script shaping and ligatures, use{" "}
          <strong>Print / Save Urdu PDF</strong> and choose &ldquo;Save as
          PDF&rdquo; in your browser print dialog. Nothing leaves your device.
        </div>
      )}

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <p className="text-[11px] font-medium text-[var(--text-secondary)]">
            Memory-only: none of your CV fields are saved to browser storage or
            uploaded anywhere.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Full Name</span>
              <input
                type="text"
                dir={isUrdu ? "rtl" : "ltr"}
                value={cv.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Headline / Target Role</span>
              <input
                type="text"
                dir={isUrdu ? "rtl" : "ltr"}
                value={cv.headline}
                onChange={(e) => updateField("headline", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Email</span>
              <input
                type="email"
                value={cv.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>Phone</span>
              <input
                type="text"
                value={cv.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>City / Country</span>
              <input
                type="text"
                dir={isUrdu ? "rtl" : "ltr"}
                value={cv.location}
                onChange={(e) => updateField("location", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              <span>LinkedIn / Portfolio</span>
              <input
                type="text"
                value={cv.link}
                onChange={(e) => updateField("link", e.target.value)}
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Professional Summary</span>
            <textarea
              rows={3}
              dir={isUrdu ? "rtl" : "ltr"}
              value={cv.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              className={inputCls}
            />
          </label>

          {/* Experience */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Experience
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-link)] hover:border-[var(--accent-primary)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Role
              </button>
            </div>
            {cv.experience.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    Role #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeExperience(item.id)}
                    aria-label={`Remove experience ${idx + 1}`}
                    className="text-[var(--text-secondary)] hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Role / Title"
                    dir={isUrdu ? "rtl" : "ltr"}
                    value={item.role}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...item, role: e.target.value };
                      updateField("experience", next);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    dir={isUrdu ? "rtl" : "ltr"}
                    value={item.company}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...item, company: e.target.value };
                      updateField("experience", next);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="2024 – Present"
                    value={item.period}
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...item, period: e.target.value };
                      updateField("experience", next);
                    }}
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="One bullet per line..."
                  dir={isUrdu ? "rtl" : "ltr"}
                  value={item.highlights}
                  onChange={(e) => {
                    const next = [...cv.experience];
                    next[idx] = { ...item, highlights: e.target.value };
                    updateField("experience", next);
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Education
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-link)] hover:border-[var(--accent-primary)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Degree
              </button>
            </div>
            {cv.education.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    Degree #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeEducation(item.id)}
                    aria-label={`Remove education ${idx + 1}`}
                    className="text-[var(--text-secondary)] hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Degree"
                    dir={isUrdu ? "rtl" : "ltr"}
                    value={item.degree}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...item, degree: e.target.value };
                      updateField("education", next);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="University / Board"
                    dir={isUrdu ? "rtl" : "ltr"}
                    value={item.institution}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...item, institution: e.target.value };
                      updateField("education", next);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="2020 – 2024"
                    value={item.period}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...item, period: e.target.value };
                      updateField("education", next);
                    }}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="CGPA / Grade"
                    value={item.details}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...item, details: e.target.value };
                      updateField("education", next);
                    }}
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Skills (comma separated)</span>
            <input
              type="text"
              dir={isUrdu ? "rtl" : "ltr"}
              value={cv.skills}
              onChange={(e) => updateField("skills", e.target.value)}
              className={inputCls}
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Certifications &amp; Awards (one per line)</span>
            <textarea
              rows={2}
              dir={isUrdu ? "rtl" : "ltr"}
              value={cv.certifications}
              onChange={(e) => updateField("certifications", e.target.value)}
              className={inputCls}
            />
          </label>
        </div>

        {/* Live Preview */}
        <div
          id="cv-print-area"
          dir={isUrdu ? "rtl" : "ltr"}
          lang={isUrdu ? "ur" : "en"}
          className={`rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-slate-900 shadow-sm sm:p-8 ${
            isUrdu ? "font-urdu text-right" : "text-left"
          }`}
        >
          <header
            className={`pb-4 ${
              cv.template === "modern"
                ? "border-b-2 border-sky-700"
                : "border-b border-slate-300 text-center"
            }`}
          >
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {cv.fullName || "Your Full Name"}
            </h2>
            {cv.headline && (
              <p
                className={`mt-1 text-sm ${
                  cv.template === "modern" ? "font-medium text-sky-800" : "text-slate-600"
                }`}
              >
                {cv.headline}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-600">
              {[cv.location, cv.phone, cv.email, cv.link]
                .filter(Boolean)
                .join("  •  ")}
            </p>
          </header>

          {cv.summary.trim() && (
            <section className="mt-5">
              <h3
                className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
                  cv.template === "modern"
                    ? "border-sky-700 text-sky-800"
                    : "border-slate-300 text-slate-900"
                }`}
              >
                {isUrdu ? "تعارف" : "Professional Summary"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {cv.summary}
              </p>
            </section>
          )}

          {cv.experience.some((e) => e.role.trim() || e.company.trim()) && (
            <section className="mt-5">
              <h3
                className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
                  cv.template === "modern"
                    ? "border-sky-700 text-sky-800"
                    : "border-slate-300 text-slate-900"
                }`}
              >
                {isUrdu ? "تجربہ" : "Experience"}
              </h3>
              <div className="mt-2.5 space-y-3">
                {cv.experience
                  .filter((e) => e.role.trim() || e.company.trim())
                  .map((item) => (
                    <div key={item.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <strong className="text-xs font-bold text-slate-900">
                          {[item.role, item.company].filter(Boolean).join(" — ")}
                        </strong>
                        <span className="text-[11px] text-slate-500">
                          {item.period}
                        </span>
                      </div>
                      <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-slate-700">
                        {item.highlights
                          .split(/\r?\n/)
                          .map((l) => l.replace(/^[-•*]\s*/, "").trim())
                          .filter(Boolean)
                          .map((line, idx) => (
                            <li key={idx}>{line}</li>
                          ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {cv.education.some((e) => e.degree.trim() || e.institution.trim()) && (
            <section className="mt-5">
              <h3
                className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
                  cv.template === "modern"
                    ? "border-sky-700 text-sky-800"
                    : "border-slate-300 text-slate-900"
                }`}
              >
                {isUrdu ? "تعلیم" : "Education"}
              </h3>
              <div className="mt-2.5 space-y-2">
                {cv.education
                  .filter((e) => e.degree.trim() || e.institution.trim())
                  .map((item) => (
                    <div key={item.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <strong className="text-xs font-bold text-slate-900">
                          {item.degree || item.institution}
                        </strong>
                        <span className="text-[11px] text-slate-500">
                          {item.period}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {[item.degree ? item.institution : "", item.details]
                          .filter(Boolean)
                          .join(" | ")}
                      </p>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {cv.skills.trim() && (
            <section className="mt-5">
              <h3
                className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
                  cv.template === "modern"
                    ? "border-sky-700 text-sky-800"
                    : "border-slate-300 text-slate-900"
                }`}
              >
                {isUrdu ? "مہارتیں" : "Skills"}
              </h3>
              <p className="mt-2 text-xs text-slate-700">{cv.skills}</p>
            </section>
          )}

          {cv.certifications.trim() && (
            <section className="mt-5">
              <h3
                className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
                  cv.template === "modern"
                    ? "border-sky-700 text-sky-800"
                    : "border-slate-300 text-slate-900"
                }`}
              >
                {isUrdu ? "سرٹیفکیٹس اور اعزازات" : "Certifications & Awards"}
              </h3>
              <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs text-slate-700">
                {cv.certifications
                  .split(/\r?\n/)
                  .map((l) => l.replace(/^[-•*]\s*/, "").trim())
                  .filter(Boolean)
                  .map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
