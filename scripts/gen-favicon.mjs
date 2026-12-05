// Regenerates the site icons from the real Playfair Display glyph:
//   app/favicon.ico (16/32/48, PNG inside ICO), app/icon.png (512),
//   app/apple-icon.png (180, square — iOS adds its own corners).
// Mark: lowercase paper "h" (Playfair 900, as in hrekov.dev) on a square
// brick tile (--accent). Glyph optically centred: 73/72px top/bottom margin.
// Usage: node scripts/gen-favicon.mjs
import { createRequire } from "module";
import fs from "fs";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");
const sharp = require("sharp");

const PAPER = "#F5F4EF"; // --bg-page
const BRICK = "#A94427"; // --accent
const S = 512;

const css = await (
  await fetch("https://fonts.googleapis.com/css?family=Playfair+Display:900", {
    headers: { "User-Agent": "Mozilla/4.0" }, // legacy UA → TTF, same trick as lib/og-fonts.ts
  })
).text();
const font = await (await fetch(css.match(/url\((.+?)\)/)[1])).arrayBuffer();

const el = {
  type: "div",
  props: {
    style: { display: "flex", width: S, height: S, alignItems: "center", justifyContent: "center", background: BRICK },
    children: {
      type: "div",
      props: {
        style: { display: "flex", fontFamily: "P", fontWeight: 900, fontSize: 470, color: PAPER, lineHeight: 1, marginTop: -22 },
        children: "h",
      },
    },
  },
};

const img = new ImageResponse(el, {
  width: S,
  height: S,
  fonts: [{ name: "P", data: font, weight: 900, style: "normal" }],
});
const master = Buffer.from(await img.arrayBuffer());
const at = (s) => sharp(master).resize(s, s, { kernel: "lanczos3" }).png().toBuffer();

fs.writeFileSync("app/icon.png", master);
fs.writeFileSync("app/apple-icon.png", await at(180));

const pngs = await Promise.all([16, 32, 48].map(async (s) => ({ s, b: await at(s) })));
const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entries = pngs.map(({ s, b }) => {
  const e = Buffer.alloc(16);
  e[0] = s;
  e[1] = s;
  e.writeUInt16LE(1, 4); // planes
  e.writeUInt16LE(32, 6); // bpp
  e.writeUInt32LE(b.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += b.length;
  return e;
});
fs.writeFileSync("app/favicon.ico", Buffer.concat([header, ...entries, ...pngs.map((p) => p.b)]));
console.log("favicon.ico, icon.png, apple-icon.png written");
