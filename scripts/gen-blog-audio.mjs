#!/usr/bin/env node
// Generates the AI-narrated audio for one journal post (spec 32).
//
//   node scripts/gen-blog-audio.mjs <slug> [--voice=Charon] [--dry]
//
// 1. Builds the narration from the MDX (lib/blog-narration.ts): prose only,
//    code/tables/components become one spoken pointer to the page.
// 2. Calls Gemini TTS once per section. Per-section calls give exact
//    section start times for the "now reading" mark, with no alignment guess.
// 3. Transcribes every clip back and compares it to the source text. TTS
//    models sometimes speak instructions, skip lines or invent words. A clip
//    that drifts is retried, then the run fails.
// 4. Joins the clips with short pauses, encodes AAC to
//    public/audio/blog/<slug>.m4a, and records timings + text hash in
//    content/blog/audio.json.
//
// --dry prints the narration and the hash, with no API calls.
// Needs GEMINI_API_KEY (read from .env.local) and ffmpeg.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import { peaksOf } from "./blog-audio-peaks.mjs";

const REPO = resolve(new URL("..", import.meta.url).pathname);
const { narrationSegments, narrationHash } = await import(join(REPO, "lib/blog-narration.ts"));

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const flag = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const DRY = args.includes("--dry");
const VOICE = flag("voice", "Charon");
const TTS_MODEL = "gemini-3.8-flash-tts";
// Transcription only checks the clip; any current flash model will do, so fall
// through the list when one is overloaded.
const STT_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
const GAP_SEC = 0.6;
const MIN_MATCH = 0.9;

if (!slug) {
  console.error("usage: node scripts/gen-blog-audio.mjs <slug> [--voice=Charon] [--dry]");
  process.exit(2);
}
const mdxPath = join(REPO, "content/blog", `${slug}.mdx`);
if (!existsSync(mdxPath)) {
  console.error(`no content/blog/${slug}.mdx`);
  process.exit(2);
}
const { data: fm } = matter(readFileSync(mdxPath, "utf8"));
const source = readFileSync(mdxPath, "utf8");
const segments = narrationSegments(source, { title: fm.title, tagline: fm.tagline });
const hash = narrationHash(segments);

if (DRY) {
  for (const s of segments) console.log(`\n── ${s.id ?? "(intro)"}\n${s.text}`);
  const words = segments.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  console.log(`\nhash ${hash} · ${words} words · ~${Math.round(words / 150)} min`);
  process.exit(0);
}

const env = readFileSync(join(REPO, ".env.local"), "utf8");
const KEY = process.env.GEMINI_API_KEY ?? /^GEMINI_API_KEY=(.*)$/m.exec(env)?.[1]?.trim();
if (!KEY) {
  console.error("GEMINI_API_KEY missing");
  process.exit(2);
}

async function gemini(models, body) {
  const list = [].concat(models);
  for (let attempt = 1; ; attempt++) {
    const model = list[(attempt - 1) % list.length];
    let problem;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": KEY, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(120_000), // the API occasionally hangs; retry instead of waiting 5 min
      });
      const json = await res.json();
      if (res.ok && json.candidates?.[0]?.content?.parts?.[0]) return json.candidates[0].content.parts[0];
      problem = json.error?.message ?? res.status;
    } catch (e) {
      problem = e.name === "TimeoutError" ? "timed out" : e.message;
    }
    console.warn(`  ${model} attempt ${attempt}: ${problem}`);
    if (attempt >= Math.max(3, list.length * 2)) throw new Error(`${model}: ${problem}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

const words = (s) =>
  s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

/** Share of source words that appear in the transcript, in order (LCS / source length). */
function match(src, heard) {
  const a = words(src), b = words(heard);
  let prev = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const row = [0];
    for (let j = 0; j < b.length; j++) row.push(x === b[j] ? prev[j] + 1 : Math.max(prev[j + 1], row[j]));
    prev = row;
  }
  const extra = b.length - prev[b.length]; // words spoken that aren't in the source
  return { recall: prev[b.length] / a.length, extra };
}

const work = join(tmpdir(), `blog-audio-${slug}-${Date.now()}`);
mkdirSync(work, { recursive: true });
const durationOf = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

// Verified clips are cached by (model, voice, text). Re-running after an edit
// only re-renders the sections whose text changed. That matters on the free
// tier's 10 TTS requests a day.
const CACHE = join(REPO, ".cache/blog-audio");
mkdirSync(CACHE, { recursive: true });
const clipKey = (text) => createHash("sha256").update(`${TTS_MODEL}\n${VOICE}\n${text}`).digest("hex").slice(0, 20);

const clips = [];
for (const [i, seg] of segments.entries()) {
  const file = join(CACHE, `${clipKey(seg.text)}.wav`);
  if (existsSync(file)) {
    console.log(`· ${seg.id ?? "(intro)"} · ${durationOf(file).toFixed(1)}s · cached`);
    clips.push({ id: seg.id, file, sec: durationOf(file) });
    continue;
  }
  const tmp = join(work, `${String(i).padStart(2, "0")}.wav`);
  let ok = false;
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    const part = await gemini(TTS_MODEL, {
      contents: [{ parts: [{ text: seg.text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
      },
    });
    const raw = Buffer.from(part.inlineData.data, "base64");
    // Normalise whatever comes back (wav or raw L16) to 24 kHz mono wav.
    const isWav = raw.subarray(0, 4).toString() === "RIFF";
    const inFile = join(work, `${i}.in`);
    writeFileSync(inFile, raw);
    execFileSync("ffmpeg", [
      "-y", "-v", "error",
      ...(isWav ? [] : ["-f", "s16le", "-ar", "24000", "-ac", "1"]),
      "-i", inFile, "-ar", "24000", "-ac", "1", tmp,
    ]);
    const heard = await gemini(STT_MODELS, {
      contents: [{ parts: [
        { inlineData: { mimeType: "audio/wav", data: readFileSync(tmp).toString("base64") } },
        { text: "Transcribe this audio verbatim. Output only the transcript." },
      ] }],
    });
    const m = match(seg.text, heard.text ?? "");
    const extraShare = m.extra / Math.max(1, words(seg.text).length);
    ok = m.recall >= MIN_MATCH && extraShare <= 0.1;
    console.log(
      `${ok ? "✓" : "✗"} ${seg.id ?? "(intro)"} · ${durationOf(tmp).toFixed(1)}s · match ${(m.recall * 100).toFixed(0)}% · extra ${m.extra} words${ok ? "" : ` (attempt ${attempt})`}`,
    );
    if (!ok && attempt === 3) {
      console.error(`  heard: ${heard.text}`);
      process.exit(1);
    }
  }
  copyFileSync(tmp, file);
  clips.push({ id: seg.id, file, sec: durationOf(file) });
}

// Join with pauses, then encode once.
const gap = join(work, "gap.wav");
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(GAP_SEC), gap]);
const list = join(work, "list.txt");
writeFileSync(list, clips.flatMap((c, i) => [`file '${c.file}'`, ...(i < clips.length - 1 ? [`file '${gap}'`] : [])]).join("\n"));
const outDir = join(REPO, "public/audio/blog");
mkdirSync(outDir, { recursive: true });
const out = join(outDir, `${slug}.m4a`);
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", out]);

let t = 0;
const sections = clips.map((c) => {
  const s = { id: c.id, startSec: Math.round(t * 10) / 10 };
  t += c.sec + GAP_SEC;
  return s;
});
const manifestPath = join(REPO, "content/blog/audio.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
manifest[slug] = {
  src: `/audio/blog/${slug}.m4a`,
  totalSec: Math.round(durationOf(out)),
  voice: VOICE,
  model: TTS_MODEL,
  textHash: hash,
  generatedAt: new Date().toISOString().slice(0, 10),
  sections,
  peaks: peaksOf(out),
};
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
rmSync(work, { recursive: true, force: true });
console.log(`\n→ ${out.replace(REPO + "/", "")} · ${manifest[slug].totalSec}s · hash ${hash}`);
