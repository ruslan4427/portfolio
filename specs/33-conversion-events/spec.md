# Spec 33 — Conversion events

Status: shipped with this PR. GA-side setup (custom dimensions, key events)
is pending service-account access.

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
