type Props = {
  src: string;
  alt: string;
  sizes: string;
};

const PHONE_FINISH =
  "--front: linear-gradient(150deg, #6a6a6e 0%, #2e2e31 12%, #1a1a1c 38%, #3a3a3e 68%, #161618 86%, #505054 100%); --side: linear-gradient(180deg, #4a4a4e 0%, #1f1f22 8%, #2c2c30 22%, #5a5a5f 46%, #2c2c30 68%, #1c1c1f 90%, #46464a 100%); --side-lit: linear-gradient(180deg, #707075 0%, #333337 8%, #45454a 22%, #8a8a90 46%, #45454a 68%, #303034 90%, #6a6a6f 100%); --edge: #111113; --back: #0a0a0b; --btn: linear-gradient(90deg, #1e1e21, #5c5c61 45%, #7a7a80 55%, #26262a); --band: rgba(160,160,170,.35); --ring: #3a3a3e;";

const phoneSideLayer = (translateZ: number, variant: "side" | "sideLit" = "side") =>
  `<div style="position:absolute;inset:0;border-radius:55px;background:var(--${variant === "sideLit" ? "side-lit" : "side"});transform:translateZ(${translateZ}px)"></div>`;

const PHONE_LAYERS = [
  { z: -46, type: "back" },
  { z: -44, type: "edge" },
  { z: -42, type: "side" },
  { z: -40, type: "side" },
  { z: -38, type: "side" },
  { z: -36, type: "side" },
  { z: -34, type: "side" },
  { z: -32, type: "side" },
  { z: -30, type: "side" },
  { z: -28, type: "side" },
  { z: -26, type: "side" },
  { z: -24, type: "sideLit" },
  { z: -22, type: "sideLit" },
  { z: -20, type: "side" },
  { z: -18, type: "side" },
  { z: -16, type: "side" },
  { z: -14, type: "side" },
  { z: -12, type: "side" },
  { z: -10, type: "side" },
  { z: -8, type: "side" },
  { z: -6, type: "side" },
  { z: -4, type: "sideLit" },
  { z: -2, type: "sideLit" },
]
  .map((l) => {
    if (l.type === "back") {
      return `<div style="position:absolute;inset:0;border-radius:55px;background:var(--back);transform:translateZ(${l.z}px);box-shadow:22px 40px 80px rgba(30,30,25,.26), 6px 14px 26px rgba(30,30,25,.16)"></div>`;
    }
    if (l.type === "edge") {
      return `<div style="position:absolute;inset:0;border-radius:55px;background:var(--edge);transform:translateZ(${l.z}px)"></div>`;
    }
    return phoneSideLayer(l.z, l.type as "side" | "sideLit");
  })
  .join("");

const SCENE_HTML = `
<div class="fm-dots fm-m" style="position:absolute;inset:0"></div>

<svg width="1312" height="816" viewBox="0 0 1312 816" fill="none" style="position:absolute;inset:0;pointer-events:none">
  <circle class="fm-arc fm-m" cx="0" cy="920" r="622" stroke="#d6d6d1" stroke-width="1.2" transform="rotate(-90 0 920)"></circle>
  <circle class="fm-arc fm-arc2 fm-m" cx="0" cy="920" r="532" stroke="#d6d6d1" stroke-width="1.2" transform="rotate(-90 0 920)"></circle>
</svg>

<div class="fm-scene fm-m" style="position:absolute;inset:0">
  <div class="fm-phone fm-m" style="position:absolute;left:731px;top:136px;width:376px;height:784px">
    <div style="width:100%;height:100%">
      <div class="fm-phone3d fm-m" style="${PHONE_FINISH}position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:scale(1.1) perspective(1800px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)">
        ${PHONE_LAYERS}
        <div style="position:absolute;left:369.5px;top:186px;width:13px;height:98px;border-radius:6.5px;background:var(--btn);box-shadow:0 0 0 .5px rgba(0,0,0,.25);transform:translateZ(-23px) rotateY(90deg) translateZ(2px)"></div>
        <div style="position:absolute;left:370px;top:392px;width:12px;height:66px;border-radius:6px;background:linear-gradient(90deg, #121214, #3b3b40 50%, #121214);box-shadow:0 0 0 1.5px var(--ring);transform:translateZ(-23px) rotateY(90deg) translateZ(0.6px)"></div>
        <div style="position:absolute;left:-6.5px;top:128px;width:13px;height:30px;border-radius:6.5px;background:var(--btn);box-shadow:0 0 0 .5px rgba(0,0,0,.25);transform:translateZ(-23px) rotateY(-90deg) translateZ(2px)"></div>
        <div style="position:absolute;left:-6.5px;top:184px;width:13px;height:58px;border-radius:6.5px;background:var(--btn);box-shadow:0 0 0 .5px rgba(0,0,0,.25);transform:translateZ(-23px) rotateY(-90deg) translateZ(2px)"></div>
        <div style="position:absolute;left:-6.5px;top:254px;width:13px;height:58px;border-radius:6.5px;background:var(--btn);box-shadow:0 0 0 .5px rgba(0,0,0,.25);transform:translateZ(-23px) rotateY(-90deg) translateZ(2px)"></div>

        <div style="position:absolute;inset:0;box-sizing:border-box;padding:4.5px;border-radius:55px;background:var(--front);box-shadow:inset 0 0 0 .6px rgba(255,255,255,.5), inset 0 1.5px 1px rgba(255,255,255,.4), 0 0 0 .5px rgba(0,0,0,.35)">
          <div style="position:absolute;top:0;left:70px;width:3px;height:3px;background:var(--band)"></div>
          <div style="position:absolute;top:0;right:70px;width:3px;height:3px;background:var(--band)"></div>
          <div style="position:absolute;bottom:0;left:70px;width:3px;height:3px;background:var(--band)"></div>
          <div style="position:absolute;bottom:0;right:70px;width:3px;height:3px;background:var(--band)"></div>
          <div style="position:relative;width:100%;height:100%;box-sizing:border-box;padding:9px;border-radius:52px;background:#020202;box-shadow:inset 0 0 0 1px #000, inset 0 0 0 1.5px rgba(255,255,255,.06)">
            <div style="position:relative;width:100%;height:100%;border-radius:43px;background:#f2f3f6;overflow:hidden;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.35)">
              <img src="/case-studies/fieldmark/v2/plan.png" alt="" width="1206" height="2622" decoding="async" style="display:block;width:100%;height:100%;object-fit:cover">
            </div>
            <div style="position:absolute;inset:0;border-radius:51.5px;pointer-events:none;background:linear-gradient(114deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,.06) 22%, rgba(255,255,255,0) 34%), linear-gradient(114deg, rgba(255,255,255,0) 58%, rgba(255,255,255,.09) 63%, rgba(255,255,255,0) 70%)"></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="fm-pill fm-m" style="position:absolute;left:640px;top:168px;transform-origin:50% 50%">
    <div class="fm-par1 fm-m" style="padding:14px 22px;border-radius:999px;background:#1f1f20;color:#fff;font-size:21px;font-weight:500;letter-spacing:-.01em;box-shadow:0 10px 24px rgba(0,0,0,.18);white-space:nowrap">Riverside Family Clinic</div>
  </div>

  <div class="fm-lesson fm-m" style="position:absolute;left:520px;top:377px">
    <div class="fm-par2 fm-m" style="display:flex;align-items:center;gap:20px;width:360px;height:108px;box-sizing:border-box;padding:14px 18px 14px 14px;border-radius:16px;background:#fff;box-shadow:0 18px 40px rgba(20,20,20,.12)">
      <div style="flex:none;width:78px;height:78px">
        <svg width="78" height="78" viewBox="0 0 78 78" fill="none">
          <rect x="0.5" y="0.5" width="77" height="77" rx="10" fill="#f7f8fb" stroke="#e1e3ea"></rect>
          <path d="M10 12h58v54H10z" stroke="#3f4552" stroke-width="2"></path>
          <path d="M38 12v20M38 40v26M10 38h18M34 38h4M46 38h22M54 38v28" stroke="#3f4552" stroke-width="1.4"></path>
          <path d="M14 16h20v18H14zM42 16h22v18H42z" fill="#e8ecf8"></path>
          <g class="fm-pin fm-p0 fm-m"><path d="M22 31c-3.2-3.6-4.8-6.2-4.8-8.4a4.8 4.8 0 0 1 9.6 0c0 2.2-1.6 4.8-4.8 8.4z" fill="#0e9a6a" stroke="#fff" stroke-width="1.2"></path><circle cx="22" cy="22.6" r="1.6" fill="#fff"></circle></g>
          <g class="fm-pin fm-p1 fm-m"><path d="M53 55c-3.2-3.6-4.8-6.2-4.8-8.4a4.8 4.8 0 0 1 9.6 0c0 2.2-1.6 4.8-4.8 8.4z" fill="#0e8fb8" stroke="#fff" stroke-width="1.2"></path><circle cx="53" cy="46.6" r="1.6" fill="#fff"></circle></g>
          <g class="fm-pin fm-p2 fm-m"><path d="M27 59c-3.2-3.6-4.8-6.2-4.8-8.4a4.8 4.8 0 0 1 9.6 0c0 2.2-1.6 4.8-4.8 8.4z" fill="#6b7280" stroke="#fff" stroke-width="1.2"></path><circle cx="27" cy="50.6" r="1.6" fill="#fff"></circle></g>
          <g class="fm-pin fm-p3 fm-m"><path d="M60 29c-3.2-3.6-4.8-6.2-4.8-8.4a4.8 4.8 0 0 1 9.6 0c0 2.2-1.6 4.8-4.8 8.4z" fill="#dc2d2d" stroke="#fff" stroke-width="1.2"></path><circle cx="60" cy="20.6" r="1.6" fill="#fff"></circle></g>
        </svg>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <div style="font-size:15px;color:#6b6b6b;letter-spacing:.02em">PLAN · PDF</div>
        <div style="font-size:26px;font-weight:600;letter-spacing:-.02em">Level 2 · LV</div>
      </div>
    </div>
  </div>

  <div class="fm-status fm-m" style="position:absolute;left:976px;top:608px">
    <div class="fm-par3 fm-m" style="width:284px;box-sizing:border-box;padding:16px 20px 16px;border-radius:16px;background:#fff;box-shadow:0 18px 40px rgba(20,20,20,.12);display:flex;flex-direction:column;gap:6px">
      <div style="font-size:16px;color:#6b6b6b;letter-spacing:.02em">MARKERS ·</div>
      <div class="fm-word fm-m" style="display:flex;align-items:baseline;gap:8px;white-space:nowrap">
        <span style="font-size:30px;font-weight:800">27</span>
        <span style="font-size:15px;font-weight:600;color:#6b6b6b">on page 1 of 2</span>
      </div>
      <div class="fm-bar fm-m" style="display:flex;gap:2px;height:6px;margin-top:2px;border-radius:3px;overflow:hidden;transform-origin:0 50%">
        <div style="flex:11;background:#0e9a6a"></div><div style="flex:5;background:#0e8fb8"></div><div style="flex:1;background:#a86b0c"></div><div style="flex:2;background:#dc2d2d"></div><div style="flex:8;background:#c4c7cf"></div>
      </div>
      <div style="display:flex;gap:12px;font-size:13px;font-weight:600;color:#333">
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:#0e9a6a"></span>11</span>
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:#0e8fb8"></span>5</span>
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:#a86b0c"></span>1</span>
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:#dc2d2d"></span>2</span>
        <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:7px;height:7px;border-radius:50%;background:#c4c7cf"></span>8</span>
      </div>
    </div>
  </div>
</div>
`;

// `src` and `sizes` are kept so ProjectCard can pass the same props it gives
// every other cover; this one is drawn, not loaded.
export function FieldmarkCover({ alt }: Props) {
  return (
    <div className="fm-cover-wrap" role="img" aria-label={alt}>
      <div
        aria-hidden="true"
        className="fm-cover-scene"
        dangerouslySetInnerHTML={{ __html: SCENE_HTML }}
      />
    </div>
  );
}
