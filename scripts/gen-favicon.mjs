// Regenerates the site icons from the real Playfair Display glyph:
//   app/favicon.ico (16/32/48, PNG inside ICO), app/icon.png (512),
//   app/apple-icon.png (180, square — iOS adds its own corners).
// Mark: "h." in Playfair 900 on a rounded ink tile: the h of hrekov in
// paper, the full stop in brick (--accent), the one dose of the accent.
// Usage: node scripts/gen-favicon.mjs
import { createRequire } from "module";
import fs from "fs";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");
const sharp = require("sharp");

const PAPER = "#F5F4EF"; // --bg-page
const INK = "#111111"; // --ink-primary
const BRICK = "#A94427"; // --accent
const S = 512;

// Pinned font file (SIL OFL, see scripts/assets/OFL.txt) so the icon
// never changes when Google Fonts ships a new build of Playfair.
const font = fs.readFileSync(new URL("./assets/PlayfairDisplay-Black.ttf", import.meta.url));

// Tab icons get rounded corners (~21% of the side, near the macOS/iOS app-icon
// proportion). apple-icon stays square: iOS masks it itself and would
// fill transparent corners with black.
const RADIUS = Math.round(S * Number(process.env.R ?? 0.21));
const SIZE = Number(process.env.SIZE ?? 392); // glyph size at 512
const DX = Number(process.env.DX ?? 18); // optical-centre nudges
const DY = Number(process.env.DY ?? -24);

const glyph = (ch, color) => ({
  type: "div",
  props: { style: { display: "flex", fontFamily: "P", fontWeight: 900, fontSize: SIZE, color, lineHeight: 1 }, children: ch },
});

const tile = (radius) => ({
  type: "div",
  props: {
    style: { display: "flex", width: S, height: S, alignItems: "center", justifyContent: "center", background: INK, borderRadius: radius },
    children: {
      type: "div",
      props: {
        style: { display: "flex", alignItems: "flex-end", marginTop: DY, marginLeft: DX },
        children: [glyph("h", PAPER), glyph(".", BRICK)],
      },
    },
  },
});

const render = async (radius) =>
  Buffer.from(
    await new ImageResponse(tile(radius), {
      width: S,
      height: S,
      fonts: [{ name: "P", data: font, weight: 900, style: "normal" }],
    }).arrayBuffer(),
  );
const master = await render(RADIUS);
const square = await render(0);
const at = (s, src = master) => sharp(src).resize(s, s, { kernel: "lanczos3" }).png().toBuffer();

fs.writeFileSync("app/icon.png", master);
fs.writeFileSync("app/apple-icon.png", await at(180, square));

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
