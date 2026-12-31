// Standalone legal pages for the Lexora app (spec 41). Served as plain HTML
// by route handlers, so they skip the portfolio layout entirely: no Nav,
// Footer, fonts, analytics, consent banner or client JS. Lexora has its own
// brand (blue on white / navy), not the hrekov.dev paper + serif look.

export const LEXORA_UPDATED = "December 31, 2026";
export const LEXORA_CONTACT = "lexora.app.help@gmail.com";

type Page = {
  title: string;
  description: string;
  path: "/lexora/terms" | "/lexora/privacy";
  heading: string;
  body: string;
};

const CSS = `
:root{color-scheme:light dark;--bg:#fff;--ink:#1F2937;--muted:#5B6472;--brand:#0057C2;--line:#E5E7EB;--soft:#F3F6FB}
@media (prefers-color-scheme:dark){:root{--bg:#0B1220;--ink:#E5E7EB;--muted:#94A3B8;--brand:#6EA8FF;--line:#1E293B;--soft:#111A2E}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
header{border-bottom:1px solid var(--line)}
.bar,main,footer{max-width:42rem;margin:0 auto;padding:0 20px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px}
.brand{font-weight:700;font-size:20px;color:var(--brand);text-decoration:none;letter-spacing:-.01em}
.bar nav a{color:var(--muted);font-size:15px;margin-left:16px;text-decoration:none}
.bar nav a[aria-current]{color:var(--ink);font-weight:600}
main{padding-top:32px;padding-bottom:40px}
h1{font-size:30px;line-height:1.2;margin:0 0 6px;letter-spacing:-.02em}
.updated{color:var(--muted);font-size:15px;margin:0 0 28px}
h2{font-size:19px;line-height:1.35;margin:32px 0 8px;color:var(--brand)}
p,ul{margin:0 0 12px}
ul{padding-left:22px}
li{margin-bottom:8px}
a{color:var(--brand);text-underline-offset:2px;overflow-wrap:anywhere}
.note{background:var(--soft);border-radius:12px;padding:14px 16px;margin:0 0 24px}
.caps{font-size:15px}
footer{border-top:1px solid var(--line);padding-top:16px;padding-bottom:32px;color:var(--muted);font-size:14px}
`;

export function renderLexoraPage(p: Page): string {
  const navLink = (href: Page["path"], label: string) =>
    `<a href="${href}"${href === p.path ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.description}">
<link rel="canonical" href="https://hrekov.dev${p.path}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B1220" media="(prefers-color-scheme: dark)">
<style>${CSS}</style>
</head>
<body>
<header><div class="bar"><span class="brand">Lexora</span><nav aria-label="Legal">${navLink("/lexora/terms", "Terms")}${navLink("/lexora/privacy", "Privacy")}</nav></div></header>
<main>
<h1>${p.heading}</h1>
<p class="updated">Last updated: ${LEXORA_UPDATED}</p>
${p.body}
</main>
<footer>&copy; 2026 Lexora &middot; <a href="mailto:${LEXORA_CONTACT}">${LEXORA_CONTACT}</a></footer>
</body>
</html>
`;
}

export function htmlResponse(html: string): Response {
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
