#!/usr/bin/env node
// Joins a case's podcast episodes into one timeline (spec 37).
//
//   node scripts/podcast-join.mjs <slug>
//
// Reads public/videos/podcast-<slug>-1.mp4 … -N.mp4 (HeyGen renders, in
// order), inserts GAP seconds of silence on a held last frame between them,
// and writes:
//   public/videos/podcast-<slug>.mp4        video + audio (the round video)
//   public/videos/podcast-<slug>.m4a        audio only (the default player)
//   public/videos/podcast-<slug>-poster.jpg first frame
// Then prints each episode's startSec and the totalSec for podcasts.ts.
// The per-episode renders are inputs only; don't commit them.

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const GAP = 0.6;
const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/podcast-join.mjs <slug>");
  process.exit(1);
}
const DIR = join(resolve(new URL("..", import.meta.url).pathname), "public/videos");
const parts = [];
for (let i = 1; existsSync(join(DIR, `podcast-${slug}-${i}.mp4`)); i++) parts.push(join(DIR, `podcast-${slug}-${i}.mp4`));
if (parts.length === 0) {
  console.error(`no public/videos/podcast-${slug}-1.mp4`);
  process.exit(1);
}

const duration = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

// Every part is normalised to one size, frame rate and audio format, padded
// with GAP s (frozen frame + silence) unless it's the last one, then concatenated.
const filters = [];
const labels = [];
parts.forEach((_, i) => {
  const pad = i < parts.length - 1 ? GAP : 0;
  filters.push(
    `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=25,setsar=1,tpad=stop_mode=clone:stop_duration=${pad}[v${i}]`,
    `[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=pad_dur=${pad}[a${i}]`,
  );
  labels.push(`[v${i}][a${i}]`);
});
filters.push(`${labels.join("")}concat=n=${parts.length}:v=1:a=1[v][a]`);

const mp4 = join(DIR, `podcast-${slug}.mp4`);
const m4a = join(DIR, `podcast-${slug}.m4a`);
const poster = join(DIR, `podcast-${slug}-poster.jpg`);
const run = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });

run([
  ...parts.flatMap((p) => ["-i", p]),
  "-filter_complex", filters.join(";"),
  "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-preset", "medium", "-crf", "28", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "128k",
  "-movflags", "+faststart",
  mp4,
]);
run(["-i", mp4, "-vn", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", m4a]);
run(["-ss", "1", "-i", mp4, "-frames:v", "1", "-q:v", "3", poster]);

let t = 0;
console.log(`\n${parts.length} episodes → public/videos/podcast-${slug}.{mp4,m4a} + poster\n`);
parts.forEach((p, i) => {
  const d = duration(p);
  console.log(`  episode ${i + 1}: startSec ${Math.round(t * 10) / 10}  (${d.toFixed(1)} s)`);
  t += d + (i < parts.length - 1 ? GAP : 0);
});
console.log(`  totalSec ${Math.ceil(duration(mp4))}`);
const mb = Number(execFileSync("stat", ["-f", "%z", mp4]).toString()) / 1e6;
console.log(`  size ${mb.toFixed(1)} MB${mb > 90 ? "  ⚠ near GitHub's 100 MB file limit: raise -crf" : ""}`);
