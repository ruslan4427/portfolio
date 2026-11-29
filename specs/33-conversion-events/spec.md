# Spec 33 — Conversion events

Status: shipped (PR #21). Data-hygiene addendum and GA-side setup done
2026-11-28 (see the end).

## Goal hierarchy (agreed 2026-11-28)

1. **Contact:** a form sent (`/contact` or the floating panel), an email
   click, a résumé download.
2. **Interest:** a case study read to the end, an outbound click to
   LinkedIn or GitHub.
3. **Reach:** traffic sources and the pages people view.

## Audit before this spec

| Action | Tracked before? |
|---|---|
| `/contact` form send | ✅ `contact_form_submit` |
| Floating "Send me a message" send | ❌ same server action, no event |
| `mailto:` clicks | ❌ the link tracker only saw `https://` |
| Résumé PDF | ❓ only through GA enhanced measurement, if it is on |
| CTA → /contact | ⚠️ only as a /contact page view, with no source button |
| Case read to the end | ❌ only journal posts had it |

## Events

All events are consent-gated (`analyticsAllowed`), like the rest of GA.

| Event | Params | Where |
|---|---|---|
| `contact_form_submit` | `source: contact_page \| floating`, `intent?`, `path?` | ContactForm, FloatingEmailCTA |
| `email_click` | `location`, `page` | delegated (ExternalLinkTracker) |
| `resume_download` | `location`, `page` | delegated |
| `cta_click` | `location`, `page`, `label`, `intent?` | delegated, any link to `/contact` |
| `external_link_click` | `host`, `url`, `location`, `page` | delegated (now with location) |
| `case_read_complete` | `slug` | sentinel after the case body |

`location` is the nearest `data-track-location`, or else `nav`, `footer`,
`dialog`, `main#<id>` or `main`. Tagged locations: `hero`, `footer-cta`,
`case-cta`, `contact-channels`, `about-intro`, `about-cta`, `services-cta`.

## GA-side setup (once access exists)

- Register event-scoped custom dimensions: `source`, `location`, `label`,
  `intent`, `page`, `slug`, `host`.
- Mark as key events: `contact_form_submit`, `email_click`,
  `resume_download`.

## Verified

Playwright with consent accepted, the GA network blocked and the
`dataLayer` read. Every delegated event fires with the expected location.
`case_read_complete` fires on real wheel scroll. (Lenis ignores
`scrollIntoView`, so tests must scroll the wheel.) The floating-form submit
was not exercised end to end, because it sends a real email through Resend.
That path is a one-line `track` in the existing success effect.

## Addendum: data hygiene (2026-11-28)

The first GA read (27.09 to 28.11) showed the data was mostly us:

| | Users | Sessions | Page views |
|---|---|---|---|
| All | 42 | 181 | 578 |
| Ruslan (Houston, Mac) | 2 | 136 | 557 |
| `localhost` | 8 | 72 | 274 |
| External on hrekov.dev | 31 | 34 | 17 |

About 25 of the 31 external users were crawlers (one session, zero
views). About 6 or 7 people really read something. The 4 résumé
"downloads" came from a Google crawler (Council Bluffs). The 7
`blog_listen_play` on 28.11 were the spec 32 Playwright run (WebKit
on localhost), before tests started blocking the GA network.

Fixes:

- **Production host only.** `GA4` renders only when
  `window.location.hostname` is `hrekov.dev` or `www.hrekov.dev`, so dev
  and Vercel previews never report.
- **Internal traffic.** `?internal=on` on any page sets the `ga-internal`
  cookie (two years); `?internal=off` removes it. The switch is stripped
  from the address bar and from the tracked `page_path`. While it's set,
  GA4 runs `gtag('set', {traffic_type: 'internal'})` before `config`.
- **GA side (via Admin API, service account `ga-reader`, Editor).**
  - Event-scoped custom dimensions: `source`, `location`, `label`,
    `intent`, `page`, `slug`, `host`, `from`.
  - Key events: `contact_form_submit`, `email_click`, `resume_download`.
- **Manual (Ruslan, GA UI):** switch the "Internal Traffic" data filter
  from Testing to Active. The Admin API doesn't expose data filters.

Verified against `next start` with Chromium host mapping, the GA network
blocked and the dataLayer read:

- localhost sends nothing;
- hrekov.dev sends a normal `config`;
- `?internal=on` sets the cookie, cleans the URL and emits `set
  traffic_type`, which persists on the next visit;
- `?internal=off` clears it.
