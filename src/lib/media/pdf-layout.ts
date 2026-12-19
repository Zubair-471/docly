export interface PdfTextItemMeta {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName: string;
  bold: boolean;
  italic: boolean;
}

export interface StyledTextSegment {
  text: string;
  bold: boolean;
  italic: boolean;
}

export type LayoutBlockKind = "heading1" | "heading2" | "bullet" | "numbered" | "paragraph";

export interface LayoutBlock {
  kind: LayoutBlockKind;
  segments: StyledTextSegment[];
  fontSize: number;
}

export interface ReconstructedLine {
  y: number;
  xMin: number;
  xMax: number;
  height: number;
  segments: StyledTextSegment[];
  text: string;
}

const BOLD_RE = /bold|black|heavy|semibold|demi|[-_]b\b|bd\b/i;
const ITALIC_RE = /italic|oblique|[-_]i\b|it\b/i;
const BULLET_RE = /^[•◦▪■●‣⁃\-*–—]\s+/;
const NUMBERED_RE = /^\d{1,3}[.)]\s+/;

export function detectFontStyle(
  fontName: string,
  fontFamily?: string,
): { bold: boolean; italic: boolean } {
  const combined = `${fontName} ${fontFamily ?? ""}`;
  return {
    bold: BOLD_RE.test(combined),
    italic: ITALIC_RE.test(combined),
  };
}

function mergeAdjacentSegments(segments: StyledTextSegment[]): StyledTextSegment[] {
  const merged: StyledTextSegment[] = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.bold === seg.bold && prev.italic === seg.italic) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

export function groupItemsIntoLines(items: readonly PdfTextItemMeta[]): ReconstructedLine[] {
  const valid = items.filter((item) => item.str.trim().length > 0);
  if (valid.length === 0) return [];

  const sortedByY = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: PdfTextItemMeta[][] = [];

  for (const item of sortedByY) {
    const tolerance = Math.max(3, item.height * 0.45);
    const match = groups.find((g) => Math.abs(g[0]!.y - item.y) <= tolerance);
    if (match) {
      match.push(item);
    } else {
      groups.push([item]);
    }
  }

  const lines: ReconstructedLine[] = groups.map((group) => {
    const ordered = [...group].sort((a, b) => a.x - b.x);
    const y = ordered.reduce((s, it) => s + it.y, 0) / ordered.length;
    const height = Math.max(...ordered.map((it) => it.height || 10));
    const xMin = ordered[0]!.x;
    const xMax = Math.max(...ordered.map((it) => it.x + Math.max(0, it.width)));

    const rawSegments: StyledTextSegment[] = [];
    let prevEnd = 0;
    ordered.forEach((item, idx) => {
      let text = item.str;
      if (idx > 0) {
        const gap = item.x - prevEnd;
        const spaceThreshold = Math.max(1.5, item.height * 0.18);
        const prevText = rawSegments[rawSegments.length - 1]?.text ?? "";
        if (gap > spaceThreshold && !prevText.endsWith(" ") && !text.startsWith(" ")) {
          text = ` ${text}`;
        }
      }
      rawSegments.push({ text, bold: item.bold, italic: item.italic });
      prevEnd = item.x + Math.max(0, item.width);
    });

    const segments = mergeAdjacentSegments(rawSegments);
    const text = segments.map((s) => s.text).join("").replace(/\s+/g, " ").trim();
    return { y, xMin, xMax, height, segments, text };
  });

  return lines.sort((a, b) => b.y - a.y);
}

/**
 * Splits a page into 2 reading-order columns when a clear vertical gutter
 * exists near the middle of the page width.
 */
export function splitIntoColumns(
  items: readonly PdfTextItemMeta[],
  pageWidth: number,
): PdfTextItemMeta[][] {
  const valid = items.filter((it) => it.str.trim().length > 0);
  if (valid.length < 10 || pageWidth <= 0) return [valid];

  const minGutter = Math.max(18, pageWidth * 0.04);
  const midStart = pageWidth * 0.35;
  const midEnd = pageWidth * 0.65;

  // Test candidate split X positions across the central band
  let bestSplitX: number | null = null;
  let bestScore = 0;

  for (let frac = 0.4; frac <= 0.6; frac += 0.025) {
    const splitX = pageWidth * frac;
    const crossing = valid.filter(
      (it) => it.x < splitX && it.x + it.width > splitX,
    );
    if (crossing.length > 0) continue;

    const left = valid.filter((it) => it.x + it.width <= splitX);
    const right = valid.filter((it) => it.x >= splitX);
    if (left.length < 4 || right.length < 4) continue;

    const leftMax = Math.max(...left.map((it) => it.x + it.width));
    const rightMin = Math.min(...right.map((it) => it.x));
    const gap = rightMin - leftMax;
    if (gap >= minGutter && rightMin >= midStart && leftMax <= midEnd) {
      const score = gap * Math.min(left.length, right.length);
      if (score > bestScore) {
        bestScore = score;
        bestSplitX = (leftMax + rightMin) / 2;
      }
    }
  }

  if (bestSplitX === null) return [valid];
  return [
    valid.filter((it) => it.x + it.width <= bestSplitX!),
    valid.filter((it) => it.x >= bestSplitX!),
  ];
}

export function computeMedianFontSize(lines: readonly ReconstructedLine[]): number {
  const sizes: number[] = [];
  for (const line of lines) {
    if (line.text.length >= 3) {
      sizes.push(Math.round(line.height * 10) / 10);
    }
  }
  if (sizes.length === 0) return 11;
  sizes.sort((a, b) => a - b);
  return sizes[Math.floor(sizes.length / 2)]!;
}

function stripLeadingPrefix(
  segments: StyledTextSegment[],
  pattern: RegExp,
): StyledTextSegment[] {
  const next = segments.map((s) => ({ ...s }));
  if (next.length > 0) {
    next[0]!.text = next[0]!.text.replace(pattern, "");
  }
  return mergeAdjacentSegments(next);
}

export function buildLayoutBlocks(
  lines: readonly ReconstructedLine[],
  bodyFontSize: number,
): LayoutBlock[] {
  const blocks: LayoutBlock[] = [];
  let pendingParagraph: {
    segments: StyledTextSegment[];
    y: number;
    height: number;
  } | null = null;

  const flushParagraph = () => {
    if (!pendingParagraph) return;
    blocks.push({
      kind: "paragraph",
      segments: mergeAdjacentSegments(pendingParagraph.segments),
      fontSize: pendingParagraph.height,
    });
    pendingParagraph = null;
  };

  for (const line of lines) {
    if (!line.text) continue;

    if (BULLET_RE.test(line.text)) {
      flushParagraph();
      blocks.push({
        kind: "bullet",
        segments: stripLeadingPrefix(line.segments, BULLET_RE),
        fontSize: line.height,
      });
      continue;
    }

    if (NUMBERED_RE.test(line.text)) {
      flushParagraph();
      blocks.push({
        kind: "numbered",
        segments: line.segments,
        fontSize: line.height,
      });
      continue;
    }

    if (line.height >= bodyFontSize * 1.45) {
      flushParagraph();
      blocks.push({
        kind: "heading1",
        segments: line.segments.map((s) => ({ ...s, bold: true })),
        fontSize: line.height,
      });
      continue;
    }

    if (line.height >= bodyFontSize * 1.2) {
      flushParagraph();
      blocks.push({
        kind: "heading2",
        segments: line.segments.map((s) => ({ ...s, bold: true })),
        fontSize: line.height,
      });
      continue;
    }

    if (pendingParagraph) {
      const verticalGap = Math.abs(pendingParagraph.y - line.y);
      const sameHeight = Math.abs(pendingParagraph.height - line.height) <= 2;
      if (verticalGap <= line.height * 1.65 && sameHeight) {
        pendingParagraph.segments.push({ text: " ", bold: false, italic: false });
        pendingParagraph.segments.push(...line.segments);
        pendingParagraph.y = line.y;
        continue;
      }
      flushParagraph();
    }

    pendingParagraph = {
      segments: line.segments.map((s) => ({ ...s })),
      y: line.y,
      height: line.height,
    };
  }

  flushParagraph();
  return blocks;
}

export function reconstructPageLayout(
  items: readonly PdfTextItemMeta[],
  pageWidth: number,
  bodyFontSize?: number,
): LayoutBlock[] {
  const columns = splitIntoColumns(items, pageWidth);
  const columnLines = columns.map((col) => groupItemsIntoLines(col));
  const allLines = columnLines.flat();
  const median = bodyFontSize ?? computeMedianFontSize(allLines);
  return columnLines.flatMap((lines) => buildLayoutBlocks(lines, median));
}

export interface TextQualityReport {
  shouldSuggestScanned: boolean;
  hasRtl: boolean;
  replacementCount: number;
  privateUseCount: number;
  charsPerPage: number;
  reasons: string[];
}

const REPLACEMENT_RE = /\uFFFD/g;
const PRIVATE_USE_RE = /[\uE000-\uF8FF]/g;
const RTL_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * Inspects extracted PDF text to detect broken font encodings, scanned PDFs,
 * or RTL scripts (Urdu/Arabic) so the UI can suggest Scanned Pages / OCR mode.
 */
export function analyzeExtractedTextQuality(
  text: string,
  pageCount: number,
): TextQualityReport {
  const safePages = Math.max(1, pageCount);
  const trimmed = text.trim();
  const replacementCount = (trimmed.match(REPLACEMENT_RE) ?? []).length;
  const privateUseCount = (trimmed.match(PRIVATE_USE_RE) ?? []).length;
  const hasRtl = RTL_SCRIPT_RE.test(trimmed);
  const charsPerPage = Math.round(trimmed.length / safePages);

  const reasons: string[] = [];
  if (charsPerPage < 40) {
    reasons.push(
      `Very little selectable text found (~${charsPerPage} chars/page) — this PDF may be scanned.`,
    );
  }
  if (replacementCount > 0) {
    reasons.push(
      `Detected ${replacementCount} corrupted/replacement glyph(s) () from broken PDF font mapping.`,
    );
  }
  if (privateUseCount >= 3) {
    reasons.push(
      `Detected ${privateUseCount} private-use glyph(s) — extracted characters may read as garbled symbols.`,
    );
  }
  if (hasRtl) {
    reasons.push(
      "Urdu/Arabic RTL script detected — visual word ordering may break in editable text extraction.",
    );
  }

  return {
    shouldSuggestScanned:
      charsPerPage < 40 || replacementCount > 0 || privateUseCount >= 3 || hasRtl,
    hasRtl,
    replacementCount,
    privateUseCount,
    charsPerPage,
    reasons,
  };
}
