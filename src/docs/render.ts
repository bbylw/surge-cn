import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import hljs from "highlight.js";
import MarkdownIt from "markdown-it";
import type { MarkdownIt as MarkdownItInstance, RendererRule, StateCore } from "markdown-it";
import { ALL_SLUGS, NAV } from "./nav";
import { SITE_URL } from "../site";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOCS_DIR = path.join(ROOT, "docs");
const DOC_CSS = path.join(ROOT, "src/styles/docs.css");
const FONTS_CSS = path.join(ROOT, "src/styles/fonts.css");

export type DocMeta = {
  slug: string;
  title: string;
  description: string;
  navTitle: string;
  source: string;
};

type Heading = { id: string; text: string; level: number };

const md: MarkdownItInstance = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: false,
  highlight(code: string, lang: string) {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre class="hljs"><code class="language-${lang}">${hljs.highlight(code, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
    }
    return `<pre class="hljs"><code>${escapeHtmlCode(code)}</code></pre>`;
  },
});

/** Same escaping as `md.utils.escapeHtml`, without referring to `md` before it exists. */
function escapeHtmlCode(code: string): string {
  return code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// Support `## 发布限制 {#publishing-limits}` so upstream anchors keep working.
md.core.ruler.after("inline", "heading_ids", (state: StateCore) => {
  const tokens = state.tokens;
  const headings = ((state.env as { headings?: Heading[] }).headings ??= []);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type !== "heading_open") continue;
    const inline = tokens[i + 1];
    if (!inline || inline.type !== "inline") continue;
    const children = inline.children as { type: string; content: string }[] | null;
    const match = /\s*\{#([A-Za-z0-9_-]+)\}\s*$/.exec(inline.content);
    let id: string;
    if (match) {
      id = match[1];
      inline.content = inline.content.slice(0, inline.content.length - match[0].length);
      if (children) {
        for (let j = children.length - 1; j >= 0; j--) {
          if (children[j].type !== "text") continue;
          if (children[j].content.endsWith(match[0])) {
            children[j].content = children[j].content.slice(0, -match[0].length);
            break;
          }
        }
      }
    } else {
      id = slugifyHeading(inline.content);
    }
    token.attrSet("id", id);
    const text = children?.length
      ? children
          .map((child) =>
            child.type === "text" || child.type === "code_inline" ? child.content : "",
          )
          .join("")
          .trim()
      : inline.content.trim();
    headings.push({ id, text, level: Number(token.tag.slice(1)) });
  }
});

// Point upstream doc links at the translated pages, and send other links out.
const defaultLinkOpen: RendererRule =
  md.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const href = String(token.attrGet("href") ?? "");
  const docsMatch = /^https?:\/\/surge\.sh\/docs(?:[/?#]|$)/.exec(href);
  const localDocs = /^\/docs(?:[/?#]|$)/.test(href);

  if (docsMatch) {
    const rest = href.replace(/^https?:\/\/surge\.sh\/docs/, "");
    const [beforeHash, hash] = rest.split("#");
    if (/\.[A-Za-z0-9]+$/.test(beforeHash)) {
      // Raw assets such as /docs/agents.md are not translated pages.
      token.attrSet("target", "_blank");
      token.attrSet("rel", "noopener noreferrer");
    } else {
      const cleaned = beforeHash.replace(/^\//, "").replace(/\/$/, "");
      const target = cleaned ? `/docs/${cleaned}/` : "/docs/";
      token.attrSet("href", hash ? `${target}#${hash}` : target);
    }
  } else if (localDocs) {
    const [beforeHash, hash] = href.split("#");
    if (!beforeHash.endsWith("/") && !/\.[A-Za-z0-9]+$/.test(beforeHash)) {
      token.attrSet("href", `${beforeHash}/${hash ? `#${hash}` : ""}`);
    }
  } else if (/^https?:\/\//.test(href)) {
    token.attrSet("target", "_blank");
    token.attrSet("rel", "noopener noreferrer");
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  if (!raw.startsWith("---")) return { data: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { data: {}, body: raw };
  const head = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\s*\n/, "");
  const data: Record<string, string> = {};
  for (const line of head.split("\n")) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim());
    if (!match) continue;
    data[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
  return { data, body };
}

function docFile(slug: string): string {
  if (!slug) return path.join(DOCS_DIR, "overview.md");
  return path.join(DOCS_DIR, `${slug.replace(/\//g, "__")}.md`);
}

const metaCache = new Map<string, DocMeta>();

export function readDocMeta(slug: string): DocMeta {
  const cached = metaCache.get(slug);
  if (cached) return cached;
  const file = docFile(slug);
  const raw = fs.readFileSync(file, "utf8");
  const { data } = parseFrontmatter(raw);
  const meta: DocMeta = {
    slug,
    title: data.title || slug || "文档",
    description: data.description || "",
    navTitle: data.nav || data.title || slug,
    source: data.source || "",
  };
  metaCache.set(slug, meta);
  return meta;
}

export function docExists(slug: string): boolean {
  return fs.existsSync(docFile(slug));
}

export function docFilePath(slug: string): string {
  return docFile(slug);
}

function href(slug: string): string {
  return slug ? `/docs/${slug}/` : "/docs/";
}

function renderSidebar(active: string): string {
  const options = NAV.map((section) => {
    const items = section.items
      .filter((slug) => docExists(slug))
      .map((slug) => {
        const meta = readDocMeta(slug);
        const selected = slug === active ? " selected" : "";
        return `<option value="${href(slug)}"${selected}>${escapeHtml(meta.navTitle)}</option>`;
      })
      .join("");
    return `<optgroup label="${escapeHtml(section.title)}">${items}</optgroup>`;
  }).join("");

  const groups = NAV.map((section) => {
    const items = section.items
      .filter((slug) => docExists(slug))
      .map((slug) => {
        const meta = readDocMeta(slug);
        const current = slug === active ? ' aria-current="page" class="is-active"' : "";
        return `<li><a href="${href(slug)}"${current}>${escapeHtml(meta.navTitle)}</a></li>`;
      })
      .join("\n");
    if (!items) return "";
    const isOpen = true;
    return `<details class="doc-nav-group"${isOpen ? " open" : ""}><summary class="doc-nav-title">${escapeHtml(section.title)}</summary><ul>${items}</ul></details>`;
  }).join("\n");

  return `<select class="doc-mobile-select" aria-label="选择文档页面">${options}</select><div class="doc-nav-groups">${groups}</div>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPager(slug: string): string {
  const order = ["", ...ALL_SLUGS].filter((item) => docExists(item));
  const index = order.indexOf(slug);
  if (index === -1) return "";
  const previous = index > 0 ? order[index - 1] : null;
  const next = index < order.length - 1 ? order[index + 1] : null;
  const link = (target: string, label: "上一页" | "下一页") => {
    const meta = readDocMeta(target);
    return `<a class="pager-link pager-${label === "上一页" ? "prev" : "next"}" href="${href(target)}"><span class="pager-label">${label}</span><span class="pager-title">${escapeHtml(meta.navTitle)}</span></a>`;
  };
  return `<nav class="doc-pager">${previous ? link(previous, "上一页") : "<span></span>"}${next ? link(next, "下一页") : "<span></span>"}</nav>`;
}

export function renderDocPage(slug: string, scriptSrc = "/src/docs/client.ts"): string {
  const meta = readDocMeta(slug);
  const raw = fs.readFileSync(docFile(slug), "utf8");
  const { body } = parseFrontmatter(raw);

  const env: { headings?: Heading[] } = {};
  const bodyHtml = md.render(body, env);
  const headings = (env.headings ?? []).filter(
    (heading) => heading.level === 2 || heading.level === 3,
  );

  const tocItems = headings
    .map(
      (heading) =>
        `<li class="toc-level-${heading.level}"><a href="#${heading.id}">${escapeHtml(heading.text)}</a></li>`,
    )
    .join("");
  const toc =
    headings.length > 1
      ? `<aside class="doc-toc" aria-label="本页目录"><div class="doc-toc-title">本页目录</div><ul>${tocItems}</ul></aside>`
      : "";
  const mobileToc =
    headings.length > 1
      ? `<details class="doc-mobile-toc"><summary>本页目录<span>${headings.length}</span></summary><ul>${tocItems}</ul></details>`
      : "";

  const css = fs.readFileSync(FONTS_CSS, "utf8") + fs.readFileSync(DOC_CSS, "utf8");
  const canonical = `${SITE_URL}${href(slug)}`;
  const pageTitle = slug ? `${meta.title} · Surge 中文文档` : "Surge 中文文档";
  const description = meta.description || "Surge 中文文档：把静态网站发布到 Surge 所需的一切。";

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="theme-color" content="#0f0f0e">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Surge 中文站">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${escapeHtml(pageTitle)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE_URL}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(pageTitle)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${SITE_URL}/og.png">
<link rel="preload" href="/fonts/space-grotesk-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
</head>
<body>
<header class="doc-topbar">
  <a class="doc-brand" href="/"><span class="doc-brand-mark">S</span><span>surge</span></a>
  <nav class="doc-topnav">
    <a href="/">首页</a>
    <a href="/docs/" aria-current="page">文档</a>
    <a href="https://surge.sh" target="_blank" rel="noopener noreferrer">surge.sh</a>
  </nav>
</header>
<div class="doc-shell">
  <aside class="doc-sidebar" aria-label="文档导航">${renderSidebar(slug)}</aside>
  <main class="doc-main">
    ${mobileToc}
    <article class="markdown">${bodyHtml}</article>
    ${renderPager(slug)}
    <footer class="doc-footer">
      ${meta.source ? `<p>本页译自 <a href="${escapeHtml(meta.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(meta.source)}</a>，原文以英文为准。</p>` : "<p>Surge 中文文档。</p>"}
    </footer>
  </main>
  ${toc}
</div>
<script type="module" src="${scriptSrc}"></script>
</body>
</html>`;
}
