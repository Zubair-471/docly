export type CvTemplate = "classic" | "modern";
export type CvLanguage = "en" | "ur";

export interface CvExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string;
}

export interface CvEducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface CvData {
  language: CvLanguage;
  template: CvTemplate;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  link: string;
  summary: string;
  skills: string;
  certifications: string;
  experience: CvExperienceItem[];
  education: CvEducationItem[];
}

export function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
}

export function wrapText(
  text: string,
  maxWidth: number,
  font: { widthOfTextAtSize: (t: string, size: number) => number },
  size: number,
): string[] {
  const words = sanitizeWinAnsi(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const breakLongWord = (word: string): string[] => {
    if (font.widthOfTextAtSize(word, size) <= maxWidth) return [word];
    const chunks: string[] = [];
    let chunk = "";
    for (const ch of word) {
      const next = chunk + ch;
      if (chunk && font.widthOfTextAtSize(next, size) > maxWidth) {
        chunks.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    if (chunk) chunks.push(chunk);
    return chunks;
  };

  const lines: string[] = [];
  let current = "";
  for (const rawWord of words) {
    const parts = breakLongWord(rawWord);
    for (const part of parts) {
      const candidate = current ? `${current} ${part}` : part;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = part;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateCvPdf(data: CvData): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const ink = rgb(0.09, 0.12, 0.18);
  const muted = rgb(0.36, 0.41, 0.49);
  const ruleColor = rgb(0.82, 0.85, 0.89);
  const accent = data.template === "modern" ? rgb(0.09, 0.36, 0.62) : ink;

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = doc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  const drawSectionHeading = (label: string) => {
    ensureSpace(28);
    y -= 10;
    page.drawText(label.toUpperCase(), {
      x: margin,
      y,
      size: 9.5,
      font: fontBold,
      color: accent,
    });
    y -= 5;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: data.template === "modern" ? 1.2 : 0.75,
      color: data.template === "modern" ? accent : ruleColor,
    });
    y -= 14;
  };

  // Header
  const fullName = sanitizeWinAnsi(data.fullName) || "Your Full Name";
  const nameSize = 20;
  const nameWidth = fontBold.widthOfTextAtSize(fullName, nameSize);
  const headerX =
    data.template === "classic"
      ? Math.max(margin, (pageWidth - nameWidth) / 2)
      : margin;

  page.drawText(fullName, {
    x: headerX,
    y,
    size: nameSize,
    font: fontBold,
    color: ink,
  });
  y -= 17;

  if (data.headline.trim()) {
    const headline = sanitizeWinAnsi(data.headline);
    const hw = fontRegular.widthOfTextAtSize(headline, 11);
    page.drawText(headline, {
      x:
        data.template === "classic"
          ? Math.max(margin, (pageWidth - hw) / 2)
          : margin,
      y,
      size: 11,
      font: fontRegular,
      color: data.template === "modern" ? accent : muted,
    });
    y -= 15;
  }

  const contactParts = [data.location, data.phone, data.email, data.link]
    .map((p) => sanitizeWinAnsi(p))
    .filter(Boolean);
  if (contactParts.length > 0) {
    const contactLine = contactParts.join("  |  ");
    for (const line of wrapText(contactLine, contentWidth, fontRegular, 8.8)) {
      const cw = fontRegular.widthOfTextAtSize(line, 8.8);
      page.drawText(line, {
        x:
          data.template === "classic"
            ? Math.max(margin, (pageWidth - cw) / 2)
            : margin,
        y,
        size: 8.8,
        font: fontRegular,
        color: muted,
      });
      y -= 11.5;
    }
  }

  if (data.template === "modern") {
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 2,
      color: accent,
    });
    y -= 8;
  }

  // Summary
  if (data.summary.trim()) {
    drawSectionHeading("Professional Summary");
    for (const line of wrapText(data.summary, contentWidth, fontRegular, 9.6)) {
      ensureSpace(14);
      page.drawText(line, {
        x: margin,
        y,
        size: 9.6,
        font: fontRegular,
        color: ink,
      });
      y -= 13.2;
    }
  }

  // Experience
  const validExp = data.experience.filter(
    (item) => item.role.trim() || item.company.trim(),
  );
  if (validExp.length > 0) {
    drawSectionHeading("Experience");
    for (const item of validExp) {
      ensureSpace(34);
      const roleLine = sanitizeWinAnsi(
        [item.role, item.company].filter(Boolean).join(" — "),
      );
      page.drawText(roleLine, {
        x: margin,
        y,
        size: 10.2,
        font: fontBold,
        color: ink,
      });
      if (item.period.trim()) {
        const periodText = sanitizeWinAnsi(item.period);
        const pw = fontRegular.widthOfTextAtSize(periodText, 9);
        page.drawText(periodText, {
          x: pageWidth - margin - pw,
          y,
          size: 9,
          font: fontRegular,
          color: muted,
        });
      }
      y -= 13.5;

      const bullets = item.highlights
        .split(/\r?\n/)
        .map((b) => sanitizeWinAnsi(b.replace(/^[-•*]\s*/, "")))
        .filter(Boolean);
      for (const bullet of bullets) {
        const lines = wrapText(bullet, contentWidth - 14, fontRegular, 9.4);
        lines.forEach((line, idx) => {
          ensureSpace(13);
          if (idx === 0) {
            page.drawText("-", {
              x: margin + 2,
              y,
              size: 9.4,
              font: fontBold,
              color: accent,
            });
          }
          page.drawText(line, {
            x: margin + 12,
            y,
            size: 9.4,
            font: fontRegular,
            color: ink,
          });
          y -= 12.8;
        });
      }
      y -= 5;
    }
  }

  // Education
  const validEdu = data.education.filter(
    (item) => item.degree.trim() || item.institution.trim(),
  );
  if (validEdu.length > 0) {
    drawSectionHeading("Education");
    for (const item of validEdu) {
      ensureSpace(28);
      const titleLine = sanitizeWinAnsi(item.degree || item.institution);
      page.drawText(titleLine, {
        x: margin,
        y,
        size: 10,
        font: fontBold,
        color: ink,
      });
      if (item.period.trim()) {
        const periodText = sanitizeWinAnsi(item.period);
        const pw = fontRegular.widthOfTextAtSize(periodText, 9);
        page.drawText(periodText, {
          x: pageWidth - margin - pw,
          y,
          size: 9,
          font: fontRegular,
          color: muted,
        });
      }
      y -= 12.8;
      const meta = sanitizeWinAnsi(
        [item.degree ? item.institution : "", item.details]
          .filter(Boolean)
          .join(" | "),
      );
      if (meta) {
        page.drawText(meta, {
          x: margin,
          y,
          size: 9.2,
          font: fontRegular,
          color: muted,
        });
        y -= 12.5;
      }
      y -= 4;
    }
  }

  // Skills
  if (data.skills.trim()) {
    drawSectionHeading("Skills");
    for (const line of wrapText(data.skills, contentWidth, fontRegular, 9.5)) {
      ensureSpace(13);
      page.drawText(line, {
        x: margin,
        y,
        size: 9.5,
        font: fontRegular,
        color: ink,
      });
      y -= 12.8;
    }
  }

  // Certifications
  if (data.certifications.trim()) {
    drawSectionHeading("Certifications & Awards");
    const certLines = data.certifications
      .split(/\r?\n/)
      .map((l) => sanitizeWinAnsi(l.replace(/^[-•*]\s*/, "")))
      .filter(Boolean);
    for (const cert of certLines) {
      for (const line of wrapText(cert, contentWidth - 14, fontRegular, 9.4)) {
        ensureSpace(13);
        page.drawText("-", {
          x: margin + 2,
          y,
          size: 9.4,
          font: fontBold,
          color: accent,
        });
        page.drawText(line, {
          x: margin + 12,
          y,
          size: 9.4,
          font: fontRegular,
          color: ink,
        });
        y -= 12.8;
      }
    }
  }

  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
