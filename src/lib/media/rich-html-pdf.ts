import { canvasToBlob } from "./canvas-utils";

interface StyledWord {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  mono: boolean;
}

interface InlineStyle {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  mono: boolean;
}

const PAGE_W = 1240; // ~150 DPI A4 width
const PAGE_H = 1754; // ~150 DPI A4 height
const MARGIN_X = 96;
const MARGIN_Y = 96;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM_LIMIT = PAGE_H - MARGIN_Y;
const IGNORED_HTML_TAGS = new Set(["script", "style", "noscript", "template"]);

function buildFont(
  sizePx: number,
  style: InlineStyle,
): string {
  const family = style.mono
    ? "ui-monospace, Consolas, monospace"
    : "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif";
  const weight = style.bold ? "700" : "400";
  const slant = style.italic ? "italic" : "normal";
  return `${slant} ${weight} ${sizePx}px ${family}`;
}

function collectStyledRuns(node: Node, inherited: InlineStyle): StyledWord[] {
  if (node.nodeType === 3 /* TEXT_NODE */) {
    const raw = (node.textContent ?? "").replace(/\s+/g, " ");
    if (!raw) return [];
    const tokens = raw.split(" ").filter((t) => t.length > 0);
    return tokens.map((token) => ({
      text: token,
      ...inherited,
    }));
  }

  if (node.nodeType !== 1 /* ELEMENT_NODE */) return [];
  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  if (IGNORED_HTML_TAGS.has(tag)) {
    return [];
  }

  if (tag === "br") {
    return [{ text: "\n", ...inherited }];
  }

  const nextStyle: InlineStyle = {
    bold: inherited.bold || tag === "strong" || tag === "b" || /^h[1-6]$/.test(tag),
    italic: inherited.italic || tag === "em" || tag === "i",
    underline: inherited.underline || tag === "u",
    mono: inherited.mono || tag === "code" || tag === "pre",
  };

  const out: StyledWord[] = [];
  for (const child of Array.from(el.childNodes)) {
    out.push(...collectStyledRuns(child, nextStyle));
  }
  return out;
}

function wrapRuns(
  ctx: CanvasRenderingContext2D,
  runs: StyledWord[],
  maxWidth: number,
  fontSize: number,
): StyledWord[][] {
  const lines: StyledWord[][] = [];
  let currentLine: StyledWord[] = [];
  let currentW = 0;

  ctx.font = buildFont(fontSize, { bold: false, italic: false, underline: false, mono: false });
  const spaceW = ctx.measureText(" ").width;

  for (const word of runs) {
    if (word.text === "\n") {
      lines.push(currentLine);
      currentLine = [];
      currentW = 0;
      continue;
    }
    ctx.font = buildFont(fontSize, word);
    const wordW = ctx.measureText(word.text).width;
    const needed = currentLine.length === 0 ? wordW : spaceW + wordW;

    if (currentLine.length > 0 && currentW + needed > maxWidth) {
      lines.push(currentLine);
      currentLine = [word];
      currentW = wordW;
    } else {
      currentLine.push(word);
      currentW += needed;
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

function drawStyledLine(
  ctx: CanvasRenderingContext2D,
  line: StyledWord[],
  startX: number,
  y: number,
  fontSize: number,
  color = "#0f172a",
): void {
  let cursorX = startX;
  ctx.font = buildFont(fontSize, { bold: false, italic: false, underline: false, mono: false });
  const spaceW = ctx.measureText(" ").width;

  line.forEach((word, idx) => {
    if (idx > 0) cursorX += spaceW;
    ctx.font = buildFont(fontSize, word);
    ctx.fillStyle = color;
    ctx.textBaseline = "top";
    ctx.fillText(word.text, cursorX, y);
    const w = ctx.measureText(word.text).width;
    if (word.underline) {
      ctx.fillRect(cursorX, y + fontSize + 2, w, 1.5);
    }
    cursorX += w;
  });
}

async function loadImageFromSrc(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export type RichHtmlBlock =
  | { kind: "heading"; level: 1 | 2 | 3 | 4; runs: StyledWord[] }
  | { kind: "paragraph"; runs: StyledWord[] }
  | { kind: "list"; ordered: boolean; items: StyledWord[][] }
  | { kind: "table"; rows: { header: boolean; runs: StyledWord[] }[][] }
  | { kind: "hr" };

/**
 * Safely extracts sanitized structured blocks (headings, paragraphs, lists, tables)
 * from HTML while stripping script, style, and hidden executable markup.
 */
export function parseRichHtmlBlocks(html: string): RichHtmlBlock[] {
  const parsed = new DOMParser().parseFromString(html || "", "text/html");
  const blocks: RichHtmlBlock[] = [];
  const defaultStyle: InlineStyle = {
    bold: false,
    italic: false,
    underline: false,
    mono: false,
  };

  for (const el of Array.from(parsed.body.children)) {
    const tag = el.tagName.toLowerCase();
    if (IGNORED_HTML_TAGS.has(tag)) {
      continue;
    }
    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const level = Number(tag[1]) as 1 | 2 | 3 | 4;
      blocks.push({
        kind: "heading",
        level,
        runs: collectStyledRuns(el, { ...defaultStyle, bold: true }),
      });
    } else if (tag === "hr") {
      blocks.push({ kind: "hr" });
    } else if (tag === "ul" || tag === "ol") {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === "li")
        .map((li) => collectStyledRuns(li, defaultStyle));
      blocks.push({ kind: "list", ordered: tag === "ol", items });
    } else if (tag === "table") {
      const rows = Array.from(el.querySelectorAll("tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th,td")).map((cell) => {
          const header = cell.tagName.toLowerCase() === "th";
          return {
            header,
            runs: collectStyledRuns(cell, { ...defaultStyle, bold: header }),
          };
        }),
      );
      if (rows.length > 0) {
        blocks.push({ kind: "table", rows });
      }
    } else {
      const runs = collectStyledRuns(el, defaultStyle);
      if (runs.length > 0) {
        blocks.push({ kind: "paragraph", runs });
      }
    }
  }
  return blocks;
}

/**
 * Renders semantic HTML (such as mammoth.convertToHtml output from .docx) into a
 * properly formatted multi-page A4 PDF preserving headings, bold/italic/underline,
 * bullet & numbered lists, bordered tables, blockquotes, and embedded images.
 */
const MAX_HTML_PDF_PAGES = 100;

export async function renderFormattedHtmlToPdf(
  html: string,
): Promise<{ blob: Blob; pageCount: number }> {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html || "<p></p>", "text/html");

  const { PDFDocument } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();

  const canvas = document.createElement("canvas");
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const resetCanvas = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  };

  resetCanvas();
  let cursorY = MARGIN_Y;
  let flushedPages = 0;

  const flushCurrentPage = async () => {
    if (flushedPages >= MAX_HTML_PDF_PAGES) {
      throw new Error(
        `Document exceeds the ${MAX_HTML_PDF_PAGES}-page browser export limit.`,
      );
    }
    const jpgBlob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await pdfDoc.embedJpg(jpgBytes);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawImage(embedded, { x: 0, y: 0, width: 595.28, height: 841.89 });
    flushedPages += 1;
    resetCanvas();
    cursorY = MARGIN_Y;
  };

  const ensureSpace = async (neededH: number) => {
    if (cursorY + neededH > BOTTOM_LIMIT && cursorY > MARGIN_Y + 20) {
      await flushCurrentPage();
    }
  };

  const renderLines = async (
    runs: StyledWord[],
    opts: {
      fontSize: number;
      lineHeight: number;
      indentX?: number;
      prefix?: string;
      prefixBold?: boolean;
      color?: string;
      gapAfter?: number;
    },
  ) => {
    const indent = opts.indentX ?? 0;
    const maxW = Math.max(120, CONTENT_W - indent);
    const wrapped = wrapRuns(ctx, runs, maxW, opts.fontSize);
    if (wrapped.length === 0) return;

    for (let idx = 0; idx < wrapped.length; idx += 1) {
      const line = wrapped[idx]!;
      await ensureSpace(opts.lineHeight);
      if (idx === 0 && opts.prefix) {
        ctx.font = buildFont(opts.fontSize, {
          bold: Boolean(opts.prefixBold),
          italic: false,
          underline: false,
          mono: false,
        });
        ctx.fillStyle = opts.color ?? "#0f172a";
        ctx.textBaseline = "top";
        ctx.fillText(opts.prefix, MARGIN_X + Math.max(0, indent - 34), cursorY);
      }
      drawStyledLine(
        ctx,
        line,
        MARGIN_X + indent,
        cursorY,
        opts.fontSize,
        opts.color ?? "#0f172a",
      );
      cursorY += opts.lineHeight;
    }
    cursorY += opts.gapAfter ?? 12;
  };

  const processElement = async (el: Element, listDepth = 0): Promise<void> => {
    const tag = el.tagName.toLowerCase();

    if (IGNORED_HTML_TAGS.has(tag)) {
      return;
    }

    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const sizeMap: Record<string, number> = { h1: 38, h2: 31, h3: 26, h4: 23 };
      const size = sizeMap[tag] ?? 24;
      const lh = Math.round(size * 1.38);
      await ensureSpace(lh * 2);
      if (cursorY > MARGIN_Y + 4) cursorY += 10;
      const runs = collectStyledRuns(el, {
        bold: true,
        italic: false,
        underline: false,
        mono: false,
      });
      await renderLines(runs, { fontSize: size, lineHeight: lh, gapAfter: 14 });
      return;
    }

    if (tag === "hr") {
      await ensureSpace(24);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, cursorY + 8);
      ctx.lineTo(PAGE_W - MARGIN_X, cursorY + 8);
      ctx.stroke();
      cursorY += 24;
      return;
    }

    if (tag === "img") {
      const src = el.getAttribute("src") ?? "";
      const img = await loadImageFromSrc(src);
      if (!img) return;
      const scale = Math.min(1, CONTENT_W / Math.max(1, img.naturalWidth), 680 / Math.max(1, img.naturalHeight));
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      await ensureSpace(dh + 20);
      ctx.drawImage(img, MARGIN_X, cursorY, dw, dh);
      cursorY += dh + 18;
      return;
    }

    if (tag === "ul" || tag === "ol") {
      let itemNum = 1;
      for (const child of Array.from(el.children)) {
        const cTag = child.tagName.toLowerCase();
        if (cTag === "li") {
          const prefix = tag === "ol" ? `${itemNum}.` : "•";
          itemNum += 1;
          // Extract inline content separately from nested lists
          const nestedLists: Element[] = [];
          const inlineFrag = document.createElement("span");
          for (const liChild of Array.from(child.childNodes)) {
            if (
              liChild.nodeType === 1 &&
              ["ul", "ol"].includes((liChild as Element).tagName.toLowerCase())
            ) {
              nestedLists.push(liChild as Element);
            } else {
              inlineFrag.appendChild(liChild.cloneNode(true));
            }
          }
          const runs = collectStyledRuns(inlineFrag, {
            bold: false,
            italic: false,
            underline: false,
            mono: false,
          });
          await renderLines(runs, {
            fontSize: 22,
            lineHeight: 33,
            indentX: 44 + listDepth * 34,
            prefix,
            prefixBold: tag === "ol",
            gapAfter: 6,
          });
          for (const nested of nestedLists) {
            await processElement(nested, listDepth + 1);
          }
        }
      }
      cursorY += 8;
      return;
    }

    if (tag === "table") {
      const rows = Array.from(el.querySelectorAll("tr"));
      if (rows.length === 0) return;

      const parsedRows = rows.map((row) =>
        Array.from(row.querySelectorAll("th,td")).map((cell) => {
          const spanRaw = Number.parseInt(cell.getAttribute("colspan") ?? "1", 10);
          const colspan = Number.isFinite(spanRaw) && spanRaw > 1 ? spanRaw : 1;
          const isHeader = cell.tagName.toLowerCase() === "th";
          const runs = collectStyledRuns(cell, {
            bold: isHeader,
            italic: false,
            underline: false,
            mono: false,
          });
          const textLen = Math.max(
            4,
            runs.reduce((acc, w) => acc + w.text.length + 1, 0),
          );
          return { colspan, isHeader, runs, textLen };
        }),
      );

      const maxCols = Math.max(
        1,
        ...parsedRows.map((r) => r.reduce((acc, c) => acc + c.colspan, 0)),
      );

      const rawWeights = Array<number>(maxCols).fill(8);
      for (const r of parsedRows) {
        let colCursor = 0;
        for (const cell of r) {
          const perColLen = Math.min(72, Math.max(8, cell.textLen / cell.colspan));
          for (let s = 0; s < cell.colspan && colCursor < maxCols; s += 1) {
            rawWeights[colCursor] = Math.max(
              rawWeights[colCursor] ?? 8,
              perColLen,
            );
            colCursor += 1;
          }
        }
      }
      const totalWeight = rawWeights.reduce((a, b) => a + b, 0) || maxCols;
      const colWidths = rawWeights.map((w) => (w / totalWeight) * CONTENT_W);

      const cellPadX = 12;
      const cellPadY = 10;
      const fontSize = 20;
      const cellLh = 28;

      for (const r of parsedRows) {
        let colCursor = 0;
        const laidOut = r.map((cell) => {
          let spanWidth = 0;
          let xOffset = 0;
          for (let k = 0; k < colCursor && k < maxCols; k += 1) {
            xOffset += colWidths[k] ?? 0;
          }
          for (let s = 0; s < cell.colspan && colCursor < maxCols; s += 1) {
            spanWidth += colWidths[colCursor] ?? 0;
            colCursor += 1;
          }
          const safeSpanW = Math.max(40, spanWidth);
          return {
            isHeader: cell.isHeader,
            x: MARGIN_X + xOffset,
            w: safeSpanW,
            lines: wrapRuns(
              ctx,
              cell.runs,
              Math.max(30, safeSpanW - cellPadX * 2),
              fontSize,
            ),
          };
        });

        const maxLines = Math.max(1, ...laidOut.map((c) => c.lines.length));
        const rowH = maxLines * cellLh + cellPadY * 2;
        await ensureSpace(rowH + 6);

        for (const cell of laidOut) {
          if (cell.isHeader) {
            ctx.fillStyle = "#f1f5f9";
            ctx.fillRect(cell.x, cursorY, cell.w, rowH);
          }
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cell.x, cursorY, cell.w, rowH);

          cell.lines.forEach((line, lIdx) => {
            drawStyledLine(
              ctx,
              line,
              cell.x + cellPadX,
              cursorY + cellPadY + lIdx * cellLh,
              fontSize,
            );
          });
        }
        cursorY += rowH;
      }
      cursorY += 16;
      return;
    }

    if (tag === "blockquote") {
      const startY = cursorY;
      const startPage = flushedPages;
      const runs = collectStyledRuns(el, {
        bold: false,
        italic: true,
        underline: false,
        mono: false,
      });
      await renderLines(runs, {
        fontSize: 22,
        lineHeight: 33,
        indentX: 28,
        color: "#334155",
        gapAfter: 12,
      });
      if (flushedPages === startPage && cursorY > startY) {
        ctx.fillStyle = "#0d6e63";
        ctx.fillRect(MARGIN_X + 6, startY, 5, Math.min(cursorY - startY - 10, BOTTOM_LIMIT - startY));
      } else if (flushedPages > startPage && cursorY > MARGIN_Y) {
        ctx.fillStyle = "#0d6e63";
        ctx.fillRect(MARGIN_X + 6, MARGIN_Y, 5, Math.min(cursorY - MARGIN_Y - 10, BOTTOM_LIMIT - MARGIN_Y));
      }
      return;
    }

    // Handle images nested inside <p> cleanly
    const nestedImages = el.querySelectorAll("img");
    if (nestedImages.length > 0 && tag === "p") {
      const textOnly = el.textContent?.trim() ?? "";
      if (textOnly) {
        const runs = collectStyledRuns(el, {
          bold: false,
          italic: false,
          underline: false,
          mono: false,
        });
        await renderLines(runs, { fontSize: 22, lineHeight: 34, gapAfter: 10 });
      }
      for (const imgEl of Array.from(nestedImages)) {
        await processElement(imgEl, listDepth);
      }
      return;
    }

    if (tag === "p" || tag === "div" || tag === "pre") {
      const isMono = tag === "pre";
      const runs = collectStyledRuns(el, {
        bold: false,
        italic: false,
        underline: false,
        mono: isMono,
      });
      if (runs.length > 0) {
        await renderLines(runs, { fontSize: 22, lineHeight: 34, gapAfter: 12 });
      } else {
        for (const child of Array.from(el.children)) {
          await processElement(child, listDepth);
        }
      }
      return;
    }

    for (const child of Array.from(el.children)) {
      await processElement(child, listDepth);
    }
  };

  try {
    for (const child of Array.from(parsed.body.children)) {
      await processElement(child);
    }

    // Fallback if body had only raw text nodes
    if (parsed.body.children.length === 0 && parsed.body.textContent?.trim()) {
      const runs = collectStyledRuns(parsed.body, {
        bold: false,
        italic: false,
        underline: false,
        mono: false,
      });
      await renderLines(runs, { fontSize: 22, lineHeight: 34, gapAfter: 12 });
    }

    await flushCurrentPage();
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    blob: new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }),
    pageCount: pdfDoc.getPageCount(),
  };
}
