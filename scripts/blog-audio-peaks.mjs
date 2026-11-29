// Waveform peaks for the Listen player (spec 32): RMS per bucket, scaled to
// 0–100 against the loudest bucket. Shared by gen-blog-audio.mjs; also
// runnable on its own to backfill an entry:
//   node scripts/blog-audio-peaks.mjs <slug>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export function peaksOf(file, buckets = 120) {
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], {
    maxBuffer: 1 << 28,
  });
  const n = pcm.length >> 1;
  const per = Math.max(1, Math.floor(n / buckets));
  const rms = [];
  for (let b = 0; b < buckets; b++) {
    let sum = 0;
    for (let i = b * per; i < Math.min(n, (b + 1) * per); i++) {
      const v = pcm.readInt16LE(i * 2) / 32768;
      sum += v * v;
    }
    rms.push(Math.sqrt(sum / per));
  }
  const max = Math.max(...rms) || 1;
  return rms.map((r) => Math.round((r / max) * 100));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const REPO = resolve(new URL("..", import.meta.url).pathname);
  const slug = process.argv[2];
  const path = join(REPO, "content/blog/audio.json");
  const m = JSON.parse(readFileSync(path, "utf8"));
  m[slug].peaks = peaksOf(join(REPO, "public", m[slug].src));
  writeFileSync(path, `${JSON.stringify(m, null, 2)}\n`);
  console.log(`${slug}: ${m[slug].peaks.length} peaks`);
}
