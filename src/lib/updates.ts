import fs from "node:fs";
import path from "node:path";

export interface UpdateEntry {
  slug: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  body: string;
}

const UPDATES_DIR = path.join(process.cwd(), "content", "updates");

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw.trim() };

  const meta: Record<string, string> = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (key) meta[key] = value;
  }
  return { meta, body: match[2]!.trim() };
}

export function getAllUpdates(): UpdateEntry[] {
  if (!fs.existsSync(UPDATES_DIR)) return [];
  const files = fs
    .readdirSync(UPDATES_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .reverse();

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(UPDATES_DIR, file), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    return {
      slug: file.replace(/\.md$/, ""),
      title: meta.title || file.replace(/\.md$/, ""),
      date: meta.date || "",
      category: meta.category || "Update",
      summary: meta.summary || "",
      body,
    };
  });
}
