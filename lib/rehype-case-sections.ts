import type { Element, ElementContent, Root, RootContent } from "hast";

// Wraps each top-level `## heading` and everything up to the next one in
// `<section data-case-section id="<slug>">`. The case page uses the sections
// for the chapter rail, anchors, and the "2-min read" depth.

function textOf(node: RootContent | ElementContent): string {
  if (node.type === "text") return node.value;
  if ("children" in node && Array.isArray(node.children)) {
    return (node.children as ElementContent[]).map(textOf).join("");
  }
  return "";
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function rehypeCaseSections() {
  return (tree: Root) => {
    const out: RootContent[] = [];
    let current: Element | null = null;
    const seen = new Map<string, number>();
    const seenSub = new Map<string, number>(); // separate, so ## ids never shift

    for (const node of tree.children) {
      if (node.type === "element" && node.tagName === "h2") {
        const base = slugifyHeading(textOf(node)) || "section";
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        current = {
          type: "element",
          tagName: "section",
          properties: {
            dataCaseSection: "true",
            id: n === 0 ? base : `${base}-${n + 1}`,
          },
          children: [node],
        };
        out.push(current);
      } else if (current) {
        // ### headings get ids too, so a podcast episode can anchor to a
        // sub-block (spec 37). The chapter rail stays ##-only.
        if (node.type === "element" && node.tagName === "h3" && !node.properties?.id) {
          const base = slugifyHeading(textOf(node)) || "subsection";
          const n = seenSub.get(base) ?? 0;
          seenSub.set(base, n + 1);
          node.properties = { ...node.properties, id: n === 0 ? base : `${base}-${n + 1}` };
        }
        current.children.push(node as ElementContent);
      } else {
        out.push(node);
      }
    }
    tree.children = out;
  };
}

export type CaseChapter = { id: string; title: string };

/**
 * Same ids as the rehype pass, computed from the raw MDX so the server can
 * hand the chapter list to the rail without touching the DOM.
 */
export function extractChapters(source: string): CaseChapter[] {
  const seen = new Map<string, number>();
  const chapters: CaseChapter[] = [];
  let inFence = false;
  for (const line of source.split("\n")) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const title = m[1].replace(/\\(.)/g, "$1").replace(/[*`]/g, "").trim();
    const base = slugifyHeading(title) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    chapters.push({ id: n === 0 ? base : `${base}-${n + 1}`, title });
  }
  return chapters;
}

/**
 * Every ## and ### id in document order, as the rehype pass assigns them.
 * Used to check podcast anchors at build time (spec 37).
 */
export function extractHeadingIds(source: string): string[] {
  const seen = new Map<string, number>();
  const seenSub = new Map<string, number>();
  const ids: string[] = [];
  let inFence = false;
  let inSection = false;
  for (const line of source.split("\n")) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^(##|###)\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    if (m[1] === "###" && !inSection) continue;
    if (m[1] === "##") inSection = true;
    const title = m[2].replace(/\\(.)/g, "$1").replace(/[*`]/g, "").trim();
    const map = m[1] === "##" ? seen : seenSub;
    const base = slugifyHeading(title) || (m[1] === "##" ? "section" : "subsection");
    const n = map.get(base) ?? 0;
    map.set(base, n + 1);
    ids.push(n === 0 ? base : `${base}-${n + 1}`);
  }
  return ids;
}
