const LINKEDIN_CHAR_CAP = 2900;
const SITE_BASE = "https://hrekov.dev";

function expandPhoneRowBlock(block) {
  const items = [];
  const itemRegex = /\{\s*([\s\S]*?)\s*\}/g;
  let m;
  while ((m = itemRegex.exec(block)) !== null) {
    const inner = m[1];
    const src = /src:\s*"([^"]+)"/.exec(inner)?.[1];
    if (!src) continue;
    const alt = /alt:\s*"([^"]*)"/.exec(inner)?.[1] ?? "";
    const label = /label:\s*"([^"]*)"/.exec(inner)?.[1] ?? "";
    items.push({ src, alt, label });
  }
  const captionMatch = /caption=(?:"([^"]+)"|\{`([^`]+)`\})/.exec(block);
  const caption = captionMatch?.[1] ?? captionMatch?.[2] ?? "";
  return { items, caption };
}

function phoneRowToMarkdownImages(items, caption) {
  const parts = items.map((it) => {
    const url = it.src.startsWith("http") ? it.src : `${SITE_BASE}${it.src}`;
    const alt = it.alt.replace(/\s+/g, " ").trim();
    const line = `![${alt}](${url})`;
    return it.label ? `${line}\n\n*${it.label}*` : line;
  });
  if (caption) parts.push(`*${caption}*`);
  return parts.join("\n\n");
}

function phoneRowToPlaceholder(items) {
  const n = items.length;
  return `_[${n} screenshot${n === 1 ? "" : "s"} — see full post]_`;
}

/**
 * Strip MDX-specific syntax from raw MDX so it can be published as
 * portable CommonMark (dev.to) or further reduced to plain text
 * (LinkedIn). Rules — deliberately conservative:
 *   1. Drop `import` and `export` lines.
 *   2. Drop `<TechnicalDetail>...</TechnicalDetail>` blocks (executive
 *      framing carries; deep-dive lives on canonical URL).
 *   3. Convert `<Cost label="X" value="Y" />` → `**X:** Y`.
 *   4. Convert `<Diff>` `<Artifact>` `<PromptLog>` `<MetricGrid>` blocks
 *      to a bracketed placeholder — dev.to visitors follow the canonical
 *      link for the interactive versions.
 *   5. `<PhoneRow>` — in `images: "inline"` mode (default) expand to
 *      absolute-URL markdown images; in `"placeholder"` mode (LinkedIn)
 *      shrink to `[N screenshots — see full post]`.
 *   6. Leave regular markdown untouched.
 *
 * @param {string} source
 * @param {{ images?: "inline" | "placeholder" }} [opts]
 */
function stripMdxForMarkdown(source, opts = {}) {
  const imageMode = opts.images ?? "inline";
  let out = source;

  out = out.replace(/^\s*import\s.+?;?\s*$/gm, "");
  out = out.replace(/^\s*export\s.+?;?\s*$/gm, "");

  out = out.replace(/<TechnicalDetail\b[^>]*>[\s\S]*?<\/TechnicalDetail>/g, "");

  out = out.replace(
    /<Cost\s+([^>]+?)\s*\/>/g,
    (_, attrs) => {
      const label = /label="([^"]+)"/.exec(attrs)?.[1];
      const value = /value="([^"]+)"/.exec(attrs)?.[1];
      if (label && value) return `**${label}:** ${value}`;
      return "";
    },
  );

  out = out.replace(
    /<PhoneRow\b[\s\S]*?\/>/g,
    (match) => {
      const { items, caption } = expandPhoneRowBlock(match);
      if (items.length === 0) return "";
      return imageMode === "placeholder"
        ? phoneRowToPlaceholder(items)
        : phoneRowToMarkdownImages(items, caption);
    },
  );

  out = out.replace(
    /<Figure\b[\s\S]*?\/>/g,
    (match) => {
      const src = /src="([^"]+)"/.exec(match)?.[1];
      if (!src) return "";
      const alt = (/alt="([^"]*)"/.exec(match)?.[1] ?? "").replace(/\s+/g, " ").trim();
      const caption = /caption="([^"]*)"/.exec(match)?.[1] ?? "";
      if (imageMode === "placeholder") {
        return caption ? caption : "";
      }
      const url = src.startsWith("http") ? src : `${SITE_BASE}${src}`;
      const img = `![${alt}](${url})`;
      return caption ? `${img}\n\n*${caption}*` : img;
    },
  );

  out = out.replace(
    /<(Diff|Artifact|PromptLog|MetricGrid)\b[^>]*(?:\/>|>[\s\S]*?<\/\1>)/g,
    (_, name) =>
      opts.fullPostUrl
        ? `_[${PLACEHOLDER_NOUN[name] ?? name} — see it in the full post](${opts.fullPostUrl})_`
        : `_[${name} — see full post]_`,
  );

  out = out.replace(
    /<div\b[^>]*className=(?:"[^"]*"|\{[^}]*\})[^>]*>([\s\S]*?)<\/div>/g,
    "$1",
  );

  out = out.replace(/\n{3,}/g, "\n\n");

  return out.trim();
}

const PLACEHOLDER_NOUN = { Diff: "The diff", Artifact: "The artifact", PromptLog: "The prompt log", MetricGrid: "The numbers" };

/** Adds UTM tags so GA can tell a dev.to click from other referrals. */
export function withUtm(url, { source, campaign, content, medium = "referral" }) {
  const u = new URL(url);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", medium);
  if (campaign) u.searchParams.set("utm_campaign", campaign);
  if (content) u.searchParams.set("utm_content", content);
  return u.toString();
}

/**
 * Build the dev.to article body. The canonical link is also set through the
 * API's `canonical_url` field, but readers never see that. Before 2026-11-29,
 * 5 of 7 cross-posts had no visible link back, and dev.to sent zero visits.
 * With `canonicalUrl`, placeholders link to the full post and a footer
 * points at the site, case studies and contact. Every link carries UTM tags.
 */
export function renderMarkdownForDevto(mdxSource, frontmatter = {}, canonicalUrl) {
  if (!canonicalUrl) return stripMdxForMarkdown(mdxSource);
  const campaign = frontmatter.slug ?? new URL(canonicalUrl).pathname.split("/").pop();
  const link = (url, content) => withUtm(url, { source: "devto", campaign, content });
  const body = stripMdxForMarkdown(mdxSource, { fullPostUrl: link(canonicalUrl, "placeholder") });
  const footer = [
    "---",
    `*Originally published on [hrekov.dev](${link(canonicalUrl, "footer")}). ` +
      `I build products with Claude Code and write up the receipts. ` +
      `[Case studies](${link(`${SITE_BASE}/work`, "footer")}) · ` +
      `[Get in touch](${link(`${SITE_BASE}/contact`, "footer")})*`,
  ].join("\n\n");
  return `${body}\n\n${footer}`;
}

/**
 * Enumerate every image a post wants to show, in reading order:
 *   1. heroImage from frontmatter (if present)
 *   2. each <Figure> block from the MDX body, in source order
 *
 * Each item has `{ src, alt, caption }` — `src` is kept relative, so the
 * caller decides whether to resolve against the local filesystem (for
 * LinkedIn upload) or against the site base (for dev.to markdown).
 *
 * @returns {Array<{src: string, alt: string, caption: string}>}
 */
export function collectImages(post) {
  const out = [];
  const hero = post.frontmatter?.heroImage;
  if (hero?.src) {
    out.push({
      src: hero.src,
      alt: (hero.alt ?? "").replace(/\s+/g, " ").trim(),
      caption: "",
    });
  }
  const figureRegex = /<Figure\b[\s\S]*?\/>/g;
  for (const match of post.mdxSource.matchAll(figureRegex)) {
    const block = match[0];
    const src = /src="([^"]+)"/.exec(block)?.[1];
    if (!src) continue;
    const alt = (/alt="([^"]*)"/.exec(block)?.[1] ?? "").replace(/\s+/g, " ").trim();
    const caption = /caption="([^"]*)"/.exec(block)?.[1] ?? "";
    out.push({ src, alt, caption });
  }
  return out;
}

/**
 * LinkedIn doesn't render markdown pipe-tables — they ship as literal
 * `| col | col |` glyphs. Flatten each data row to `• col1 — col2 — ...`
 * (bold markers are stripped later by the main renderer) and drop the
 * header + separator rows entirely. Non-table paragraphs pass through
 * untouched.
 */
function flattenMarkdownTables(body) {
  const lines = body.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const header = lines[i];
    const sep = lines[i + 1];
    const isHeader = /^\s*\|.+\|\s*$/.test(header ?? "");
    const isSep = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(sep ?? "");
    if (!isHeader || !isSep) {
      out.push(header);
      i += 1;
      continue;
    }
    i += 2;
    while (i < lines.length && /^\s*\|.+\|\s*$/.test(lines[i])) {
      const cells = lines[i]
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length > 0) out.push("• " + cells.join(" — "));
      i += 1;
    }
  }
  return out.join("\n");
}

/**
 * Format a tag slug into a valid, readable LinkedIn hashtag.
 * Strip invalid symbols, capitalize segments, and handle common acronyms.
 * E.g. "claude-code" → "#ClaudeCode", "ai" → "#AI".
 */
export function formatLinkedInHashtag(tag) {
  if (typeof tag !== "string") return "";
  const clean = tag.replace(/[^a-zA-Z0-9\s-_]/g, "").trim();
  if (!clean) return "";
  return (
    "#" +
    clean
      .split(/[-_\s]+/)
      .map((word) => {
        const lower = word.toLowerCase();
        if (["ai", "ui", "ux", "api", "oss", "qa", "ci"].includes(lower)) {
          return lower.toUpperCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join("")
  );
}

/**
 * Reduce MDX to LinkedIn plain text.
 *
 *   - Headings become paragraphs (LinkedIn has no `#` styling).
 *   - Links `[title](url)` → `title (url)`.
 *   - Bold/italic markers stripped.
 *   - Code fences → `[code omitted — see full post]`.
 *   - Inline code → the code text, unwrapped.
 *   - JSX components handled as in stripMdxForMarkdown.
 *   - First paragraph becomes the hook (no prefix added — LinkedIn
 *     truncates after ~200 chars in-feed, so first sentence matters).
 *   - Canonical link appended as `Full post: <url>`.
 *   - Tags from frontmatter formatted as PascalCase hashtags.
 *   - Hard cap 2900 chars (LinkedIn UGC limit is 3000; we leave 100 for
 *     the "…" + canonical + hashtag suffix).
 */
export function renderPlainTextForLinkedIn(mdxSource, frontmatter, canonicalUrl) {
  let body = stripMdxForMarkdown(mdxSource, { images: "placeholder" });

  body = body.replace(/```[\s\S]*?```/g, "\n[code omitted — see full post]\n");
  body = body.replace(/`([^`]+)`/g, "$1");

  body = flattenMarkdownTables(body);

  body = body.replace(/^#{1,6}\s+/gm, "");

  body = body.replace(/\*\*([^*]+)\*\*/g, "$1");
  body = body.replace(/__([^_]+)__/g, "$1");
  body = body.replace(/(?<![*])\*([^*\n]+)\*(?![*])/g, "$1");
  body = body.replace(/(?<![_\w])_([^_\n]+?)_(?![_\w])/g, "$1");

  body = body.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");

  body = body.replace(/^\s*[-*]\s+/gm, "• ");

  body = body.replace(/\n{3,}/g, "\n\n").trim();

  const rawTags = Array.isArray(frontmatter?.tags) ? frontmatter.tags : [];
  const hashtags = rawTags
    .map(formatLinkedInHashtag)
    .filter(Boolean)
    .slice(0, 5);

  const hashtagBlock = hashtags.length > 0 ? `\n\n${hashtags.join(" ")}` : "";
  const suffix = `\n\nFull post: ${canonicalUrl}${hashtagBlock}`;
  const budget = LINKEDIN_CHAR_CAP - suffix.length;
  if (body.length > budget) {
    body = body.slice(0, budget - 1).trimEnd() + "…";
  }

  return body + suffix;
}

export const LINKEDIN_POST_MAX = 1300;

/**
 * Native LinkedIn post (spec 36). Replaces renderPlainTextForLinkedIn for
 * publishing. The old path pasted the first 2,900 characters of the article
 * and put the link after the cut: 702 impressions and 4 link clicks over 7
 * posts. Now:
 *   - `text` is the post written for LinkedIn (frontmatter `linkedinPost`:
 *     a hook line, a few short lines, a question), plus up to 3 hashtags.
 *     It carries no URL: LinkedIn reaches fewer people for posts that link
 *     out.
 *   - `comment` is the link, posted as the first comment, UTM-tagged so GA
 *     can attribute it.
 */
export function renderLinkedInPost(frontmatter, canonicalUrl) {
  const copy = typeof frontmatter?.linkedinPost === "string" ? frontmatter.linkedinPost.trim() : "";
  if (!copy) {
    throw new Error(
      `linkedinPost missing for "${frontmatter?.slug ?? "?"}": write the LinkedIn copy in frontmatter (hook, 3–5 short lines, a question; no URL)`,
    );
  }
  const hashtags = (Array.isArray(frontmatter.tags) ? frontmatter.tags : [])
    .map(formatLinkedInHashtag)
    .filter(Boolean)
    .slice(0, 3);
  const text = hashtags.length ? `${copy}\n\n${hashtags.join(" ")}` : copy;
  const slug = frontmatter.slug ?? new URL(canonicalUrl).pathname.split("/").pop();
  const link = withUtm(canonicalUrl, { source: "linkedin", medium: "social", campaign: slug, content: "first-comment" });
  return { text, comment: `Full post, with the screenshots and numbers: ${link}` };
}

export const _internals = { stripMdxForMarkdown, LINKEDIN_CHAR_CAP, formatLinkedInHashtag };
