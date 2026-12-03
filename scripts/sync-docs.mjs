/**
 * Refresh the upstream English docs used as translation sources.
 *
 *   node scripts/sync-docs.mjs
 *
 * Downloads https://surge.sh/llms-full.txt and splits it into docs-src/<slug>.md
 * (`cli/publishing` becomes `cli__publishing.md`). The translated pages live in
 * docs/ and map to `/docs/<slug>/`; compare the two directories to see which
 * pages upstream has added or changed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "docs-src");
const SOURCE = "https://surge.sh/llms-full.txt";

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Failed to fetch ${SOURCE}: ${response.status}`);
const text = await response.text();

const pages = text.split(/\n---\n\nSource: /).slice(1);
fs.mkdirSync(OUT_DIR, { recursive: true });

let count = 0;
for (const page of pages) {
  const newline = page.indexOf("\n");
  if (newline === -1) continue;
  const url = page.slice(0, newline).trim();
  const body = page.slice(newline + 1).trim();

  const slug = url.replace("https://surge.sh/docs/", "").replace(/\/$/, "") || "overview";
  const file = path.join(OUT_DIR, `${slug.replace(/\//g, "__")}.md`);
  fs.writeFileSync(file, `<!-- source: ${url} -->\n\n${body}\n`);
  count += 1;
}

console.log(`Wrote ${count} pages to docs-src/`);
