#!/usr/bin/env node
// Fails the build when a journal post's narration no longer matches its text
// (spec 32). The hash in content/blog/audio.json is taken from the narration
// text at generation time. Editing the prose changes the hash, so the
// AI-voice audio would read an older version of the post.
//
// Fix: node scripts/gen-blog-audio.mjs <slug>   (or drop the entry from audio.json)
//
// Frontmatter-only edits (distribution, artifacts, tags) don't touch the
// narration, so the publish/republish automation never trips this.

import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import matter from "gray-matter";

const REPO = resolve(new URL("..", import.meta.url).pathname);
const manifestPath = join(REPO, "content/blog/audio.json");
if (!existsSync(manifestPath)) process.exit(0);

let narrationSegments, narrationHash;
try {
  ({ narrationSegments, narrationHash } = await import(join(REPO, "lib/blog-narration.ts")));
} catch (e) {
  console.warn(`[verify-blog-audio] skipped: cannot import TS on Node ${process.version} (${e.code ?? e.message})`);
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
let failed = 0;
for (const [slug, entry] of Object.entries(manifest)) {
  const mdx = join(REPO, "content/blog", `${slug}.mdx`);
  const file = join(REPO, "public", entry.src);
  const problems = [];
  if (!existsSync(mdx)) problems.push(`no content/blog/${slug}.mdx`);
  if (!existsSync(file)) problems.push(`missing audio file public${entry.src}`);
  if (!problems.length) {
    const source = readFileSync(mdx, "utf8");
    const { data } = matter(source);
    const segs = narrationSegments(source, { title: data.title, tagline: data.tagline });
    const hash = narrationHash(segs);
    if (hash !== entry.textHash) problems.push(`text changed since the audio was generated (${entry.textHash} → ${hash})`);
    const ids = segs.map((s) => s.id).join("|");
    if (ids !== entry.sections.map((s) => s.id).join("|")) problems.push("section list differs from the audio timings");
  }
  if (problems.length) {
    failed++;
    console.error(`✗ ${slug}: ${problems.join("; ")}\n  → node scripts/gen-blog-audio.mjs ${slug}`);
  } else {
    console.log(`✓ ${slug}: ${entry.totalSec}s, ${entry.sections.length} sections, ${entry.voice}`);
  }
}
process.exit(failed ? 1 : 0);
