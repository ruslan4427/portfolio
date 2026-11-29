// Turns a journal post's MDX into the text the AI voice reads (spec 32).
//
// Shared by scripts/gen-blog-audio.mjs (generation) and
// scripts/verify-blog-audio.mjs (staleness check), so both see the same
// text and the same hash. Plain TS with erasable syntax only: Node imports
// this file directly via type stripping.
//
// Rules: read the prose, never the markup. Code, diffs and tables become a
// five-word pointer. Asides and figures are said as a thesis: the first
// sentence of their caption, if it's short. Otherwise nothing.
// (Ruslan, 2026-11-29: "код не треба озвучувати, тільки тезісно" [don't voice code, only the gist].)

import { createHash } from "node:crypto";
import { slugifyHeading } from "./rehype-case-sections.ts";

export type NarrationSegment = {
  /** Section id from rehype-case-sections, or null for the intro before the first ##. */
  id: string | null;
  text: string;
};

const POINTERS: Record<string, string> = {
  code: "The code is on the page.",
  table: "The table is on the page.",
  Diff: "The diff is on the page.",
  PromptLog: "The prompt log is on the page.",
};

const THESIS_MAX_WORDS = 20;

/** First sentence of a caption, if it's short enough to say as a thesis. */
function thesis(caption: string): string {
  const first = inline(caption).split(/(?<=[.!?])\s+/)[0] ?? "";
  if (!first || first.split(/\s+/).length > THESIS_MAX_WORDS) return "";
  return sentence(first);
}

function inline(s: string): string {
  return s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1$2")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\\(.)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function sentence(s: string): string {
  const t = inline(s);
  if (!t) return "";
  return /[.!?:;…"')]$/.test(t) ? t : `${t}.`;
}

/** Splits the post into the intro plus one segment per `##` section. */
export function narrationSegments(
  source: string,
  meta: { title: string; tagline: string },
): NarrationSegment[] {
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, "");
  const lines = body.split("\n");
  const segments: NarrationSegment[] = [
    { id: null, text: `${sentence(meta.title)} ${sentence(meta.tagline)}` },
  ];
  const seen = new Map<string, number>();
  let para: string[] = [];
  const cur = () => segments[segments.length - 1];
  const push = (t: string) => {
    if (t) cur().text += `\n\n${t}`;
  };
  const flush = () => {
    if (para.length) push(sentence(para.join(" ")));
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      flush();
      while (++i < lines.length && !/^\s*```/.test(lines[i]));
      push(POINTERS.code);
      continue;
    }
    // Block-level MDX component: skip to its close, say one pointer.
    const jsx = /^<([A-Z][A-Za-z]*)\b/.exec(trimmed);
    if (jsx) {
      flush();
      const name = jsx[1];
      let block = line;
      const closed = (b: string) => new RegExp(`</${name}>|/>\\s*$`).test(b);
      while (!closed(block) && ++i < lines.length) block += `\n${lines[i]}`;
      const summary = /\b(?:summary|title|caption)="([^"]+)"/.exec(block)?.[1];
      push(POINTERS[name] ?? (summary ? thesis(summary) : ""));
      continue;
    }
    if (/^\|/.test(trimmed)) {
      flush();
      while (i + 1 < lines.length && /^\s*\|/.test(lines[i + 1])) i++;
      push(POINTERS.table);
      continue;
    }
    const h2 = /^##\s+(.+?)\s*#*$/.exec(trimmed);
    if (h2) {
      flush();
      const title = h2[1].replace(/\\(.)/g, "$1").replace(/[*`]/g, "").trim();
      const base = slugifyHeading(title) || "section";
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      segments.push({ id: n === 0 ? base : `${base}-${n + 1}`, text: sentence(title) });
      continue;
    }
    const h = /^#{3,6}\s+(.+)$/.exec(trimmed);
    if (h) {
      flush();
      push(sentence(h[1]));
      continue;
    }
    if (!trimmed || /^(import|export)\s/.test(trimmed) || /^(-{3,}|\*{3,})$/.test(trimmed)) {
      flush();
      continue;
    }
    const item = /^(?:[-*+]|\d+\.)\s+(.*)$/.exec(trimmed);
    if (item) {
      flush();
      push(sentence(item[1]));
      continue;
    }
    para.push(trimmed.replace(/^>\s?/, ""));
  }
  flush();
  // Collapse repeated pointers (three code blocks in a row → one mention).
  return segments.map((s) => ({
    ...s,
    text: s.text.replace(/(The [a-z ]+ is on the page\.)(\s+\1)+/g, "$1").trim(),
  }));
}

/** Hash of the narrated text; audio is stale when this changes. */
export function narrationHash(segments: NarrationSegment[]): string {
  return createHash("sha256")
    .update(segments.map((s) => `${s.id ?? ""}\n${s.text}`).join("\n\n"))
    .digest("hex")
    .slice(0, 16);
}
