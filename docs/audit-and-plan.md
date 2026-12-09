# Krishna Dental Clinic — Audit & Implementation Plan

**Scope:** quality, visual and consistency improvements to the existing Light v8 / Dark v11 website.
**Hard constraint:** the application is not rebuilt. `server.ts`, the database, authentication, the booking API contract and all routes are untouched.

---

## 1. Project architecture summary

| Layer | Location | Notes |
| --- | --- | --- |
| Entry | `index.html`, `src/main.tsx` | `theme-init.js` sets `data-theme` before first paint (external file because production CSP allows `script-src 'self'`). |
| Router / state | `src/App.tsx` | Hash routes (`#treatments` …) plus `/desk`. Owns `savedBookings`, `shoutouts`, `appreciatedIds`, preset booking reason. Renders the skin picked by theme. |
| Theme | `src/context/ThemeContext.tsx`, `src/skins/loader.ts` | Async-loads one skin chunk, caches it, stores choice in `localStorage`. |
| **Dark skin (v11)** | `src/components/*`, `src/pages/*` | Obsidian palette, Inter. |
| **Light skin (v8)** | `src/skins/light/components/*`, `src/skins/light/pages/*` | Clinical teal/white, Plus Jakarta Sans + DM Sans. |
| Skin contract | `src/skins/types.ts` | `Skin = typeof darkSkin` — the two skins must stay prop-identical or `tsc` fails. |
| Design tokens | `src/index.css` (1,796 lines) | Tailwind v4 `@theme` block = dark defaults; `:root[data-theme="light"]` = v8 overrides. Every custom class has a light-scoped counterpart; keyframes are suffixed `-v8`. |
| Content | `src/data/clinic.ts`, `src/data/vision.ts` | Clinic info, 6 homepage treatments, 16 catalog services, 9 certificates, 3 credentials, 6 sample shoutouts, 4 vision pillars. |
| Utilities | `src/utils/*` | Booking API client, 30-min slot grid, PDF, schedule validation, Indian place/state map, global button press effect. |
| Server | `server.ts`, `server/bookingsDb.ts` | Express + `node:sqlite`. **Not to be modified.** |

**Duplication model:** the two skins are deliberate, not accidental. Every content change must be made twice, once per skin, with skin-appropriate classes. Shared logic stays in `src/data`, `src/utils`, `src/App.tsx`.

---

## 2. Existing functionality inventory (all preserved)

| Capability | Where | Status after this work |
| --- | --- | --- |
| Hash routing, 7 pages, page titles + robots | `App.tsx` | Untouched |
| Light/dark switch, pre-paint theme, persisted choice | `ThemeContext`, `theme-init.js` | Untouched |
| 30-minute slot grid (Mon–Sat 9–13/14–17/17–20, Sun 10:30–13/14–15) | `utils/bookingSchedule.ts` | Untouched |
| Server availability check + slot locking | `GET /api/appointments/availability` | Untouched |
| Booking submit, validation, phone/IP caps, slot conflict | `POST /api/appointments` | Untouched |
| Duplicate-booking prevention (client merge + DB partial unique index) | form + server | Untouched |
| PDF appointment slip | `utils/appointmentPdf*.ts`, jsPDF | Untouched |
| WhatsApp clinic link | `bookingsApi`, server | Untouched |
| Patient cancellation via signed slip link + PDF cancel link | `/slip/:code`, `/slip/:code/cancel` | Untouched |
| Clinic Desk passcode, HMAC session, list/patch/delete, CSV | `ClinicDeskPage`, `/api/desk/*` | Untouched |
| Google Maps directions + Places autocomplete | `ClinicDirectionsMap` | Untouched |
| Shoutout wall + appreciation + composer | `ShoutOutPage`, `App.tsx` | Behaviour preserved; verification labelling added |
| Reduced motion | `index.css` + hooks | Extended to the hero aura |

---

## 3. Light v8 vs Dark v11 comparison

I rendered both themes locally at 1440×900 and 390×844 and diffed the source of both skins.

| Area | Dark v11 | Light v8 | Verdict |
| --- | --- | --- | --- |
| Hero | Rounded `surface-hero` card, 3 equal columns | Full-bleed teal band, same 3 columns | Light lacks the location badge; layout defect shared |
| Section kickers | "Location & Hours", "Everyday Care", "Clinical Catalog", "Continuing Education", "Patient Feedback" | absent | Unequal content density |
| Hero label case | "Credentials & Recognition", "Patient Shoutouts" | literal `CREDENTIALS & RECOGNITION`, `PATIENT SHOUTOUTS` | Inconsistent (CSS vs hard-coded caps) |
| Shoutout cards | "Verified clinic visit" + green dot | "Verified clinic visit", no dot | Same claim, decorative divergence |
| Booking session list | "Submitted this session (N)" + *"Dismissing an item only clears it from this screen and does not cancel your clinic booking…"* + `X` icon + "does not cancel booking" aria/title | "Your appointment requests (N)", **no explanation**, `Trash2` icon, aria "Remove appointment request" | **Light is missing approved copy; icon implies deletion** |
| Treatments page root | `<div>` | `<main>` nested inside `App`'s `<main>` | **Two `main` landmarks (verified)** |
| Catalog cards | `h3` | `h2` (under an `h2` section) | Heading level drift |
| Clinic Desk status pills | `confirmed` → *completed* tokens, `completed` → *confirmed* tokens | correct mapping | **Dark mapping is swapped** |
| Urgent callout | teal surface | amber/cream secondary | "Urgent" reads differently per theme |
| Map route + pins | teal `#0D7C80` | purple `#5300B7` / `#A400B7` | **Off-brand** |
| Header theme toggle | icon + label switch, `aria-pressed` on an action button | fixed moon + "Dark", no `aria-pressed` | Inconsistent a11y semantics |
| Announcement bar | "Same-day appointments in Chilakaluripet" | "Same-day dental appointments available in…" | Copy drift |
| Section rhythm, spacing tokens, typography scale | equivalent | equivalent | OK |

Everything else — booking logic, validation strings, slot semantics, desk copy, PDF, map behaviour — is identical across skins.

---

## 4. Image asset inventory

Supplied new renders (both landscape, 3D, illustrative — **not** photographs of the clinic):

| Asset | Intrinsic | Delivered variants | Bytes |
| --- | --- | --- | --- |
| Dental operatory suite (teal chair, overhead light, chairside monitor) | 1672×941 | `equipment_operatory_suite.webp` 1672 + `-1200` + `-760` | 144 / 93 / 49 KB |
| Full-arch dental model in acrylic frame | 1740×904 | `equipment_dental_model.webp` 1740 + `-1200` + `-760` | 129 / 78 / 41 KB |

Originals were 1.87 MB and 1.81 MB PNG. Converting to WebP q90 at the **native width** keeps full resolution while removing ~93% of the bytes; the two smaller widths drive `srcset`.

Existing authentic photography (kept, never replaced): doctor hero, portrait, treating patient, talking to patients, sculpting in the lab, ready-to-serve, vision poster, plus 9 certificate images and 4 logo files.

### Placement

| Image | Placement | Reasoning |
| --- | --- | --- |
| Operatory suite | New **Clinical standards** section on Home, as the captioned image plate | It is the equipment/technology story the site has no section for |
| Dental model | **Treatments**, as the transition band between popular treatments and the full catalog | Precision/restorative relevance; gives the second card region visual relief |
| Doctor photographs | Unchanged | They are authentic and already well placed; not replaced by renders |

Both renders carry a permanent caption: *"Illustrative render. Not a photograph of Krishna Dental Clinic."* / *"Illustrative dental model."*

---

## 5. Visual and technical issues found

Severity: **S1** = correctness/trust, **S2** = visual quality, **S3** = polish.

| # | Sev | Issue | Evidence | Fix |
| --- | --- | --- | --- | --- |
| 1 | S1 | Light Treatments page renders `<main>` inside `App`'s `<main>` | DOM query: `main main` = 1 (light), 0 (dark) | Root → `<div>` |
| 2 | S1 | Light booking list has no "dismissing does not cancel" explanation; wrong heading; trash icon implies deletion | `light AsideText` contains no such copy; `Trash2` icon vs dark `X` | Port approved copy + `X` + aria/title to light |
| 3 | S1 | "Verified clinic visit" shown on all six seeded sample shoutouts; `ShoutOutItem` has no verification field | grep `verif` → only the two static footers | Add `verified?: boolean`; badge only when true; unverified cards read "Sample entry — awaiting clinic verification" |
| 4 | S1 | Dark Clinic Desk pill tokens swapped | `statusClasses` in `src/pages/ClinicDeskPage.tsx` | Correct mapping |
| 5 | S1 | Light map route + pins are purple | `#5300B7`, `#A400B7`, `#3B0082`, `#580063` in light `ClinicDirectionsMap` | Teal `#087E83` / `#075E63` |
| 6 | S2 | Hero aura renders as a grey halo ring around the head on light | visible in light hero capture | Drop the dark-theme rim-light layer from the light hero |
| 7 | S2 | Mobile header truncates "Krishna De…" at 390px | 390×844 capture | Responsive logo lockup |
| 8 | S2 | Hero `h1` in a 389 px column wraps to 4 lines (dark) / 3 lines (light) and orphans the em dash | `h1Box` width 389.33, height 169.9 | Rebalance hero to a 5/7 grid + split the headline at the dash |
| 9 | S2 | Hours line wraps and orphans "PM" | visible in both captures | Two `whitespace-nowrap` facts in a wrapping row |
| 10 | S2 | Doctor identity stated three times in the hero; dead space bottom-left | hero source | Consolidate into one profile strip |
| 11 | S2 | Hero aura SMIL animation ignores `prefers-reduced-motion` (only opacity changes) | `<animateTransform>` + reduced-motion CSS | Gate the animation on a shared hook |
| 12 | S2 | Treatments: 16 identical cards, each with a filled primary button; card bodies stretch with dead space | catalogue capture | Service directory of rows, text-link action; band with the model render |
| 13 | S2 | Light missing 5 section kickers present in dark | source diff | Remove the decorative kickers from dark (they carry no information) so both skins match |
| 14 | S2 | Announcement bar copy differs per theme | source diff | One wording |
| 15 | S3 | "Credentials & Recognition" vs hard-coded `CREDENTIALS & RECOGNITION` | source diff | Use one mixed-case string, uppercase via CSS |
| 16 | S3 | "9 certificates" hard-coded in both Awards heroes | source | Derive from `CLINIC_AWARDS.length` |
| 17 | S3 | Light urgent callout uses the amber secondary | light booking capture | Teal surface, matching dark semantics |
| 18 | S1 | Two runtime dependencies are imported nowhere: `motion@12`, `@google/genai@2` | grep across `src/` + `server.ts` → 0 hits | Remove from `package.json` (optional) |
| 19 | S3 | Dead CSS: duplicated `@property --pillar-aura-angle`, overridden light overrides | `src/index.css` 433/863/877/1082–1095/1128–1142/1568 | Delete the unambiguous dead rules |
| 20 | S2 | No responsive images anywhere; `ClinicImage` cannot take `srcSet` | component source | Add optional `srcSet`/`sizes` + reserve space on error |
| 21 | S2 | Google Fonts is a hard external dependency | stylesheet request failed in my run → fallback system fonts rendered | Not changed; flagged so final screenshots are judged knowing this |

**Not changed, reported only:** `README.md` describes `POST /api/bookings` and `GET /api/availability`, while the code and client use `POST /api/appointments` and `GET /api/appointments/availability`; it also says online cancellation is not implemented, but `/slip/:code/cancel` exists. `npm run build` and `npm run clean` use POSIX syntax (`NODE_ENV=…`, `rm -rf`) that fails in PowerShell; I verify the build with the equivalent command rather than editing scripts.

---

## 6. Design direction

Both themes keep their exact palette and type. What changes is **information architecture**, not colour:

```
HOME (both skins)
┌──────────────────────────────────────────────────────────────┐
│ announcement · header · fee band                             │  unchanged
├──────────────────────────────────────────────────────────────┤
│ HERO  ┌───────────────┬────────────────────────┐             │
│       │ location      │                        │             │
│       │ headline      │   doctor portrait      │  5/7 grid   │
│       │ CTAs          │   (authentic, kept)    │             │
│       │ hours         │                        │             │
│       └───────────────┴────────────────────────┘             │
│       │ profile strip: emblem · name · role · education · 10+/22,000  │
├──────────────────────────────────────────────────────────────┤
│ CLINICAL STANDARDS  (NEW)                                    │
│   ┌────────────────────────────┐  ┌───────────────────────┐  │
│   │  operatory render           │  │ Statutory registration│  │
│   │  (captioned plate)          │  │ ─────────────────────  │  │
│   │                             │  │ Infection safety      │  │
│   │  "Illustrative render…"     │  │ ─────────────────────  │  │
│   └────────────────────────────┘  │ Diagnostic precision  │  │
│                                    └───────────────────────┘  │
│   [ View treatments ]                                        │
├──────────────────────────────────────────────────────────────┤
│ vision preview · directions + map · footer                    │  unchanged
└──────────────────────────────────────────────────────────────┘

TREATMENTS (both skins)
header (authentic lab photo) →6 popular treatments →
  ┌─ NEW transition band ────────────────────────────────┐
  │  dental-model render  │  "All specialist & general    │
  │  "Illustrative model" │   services" + 7 filters       │
  └──────────────────────────────────────────────────────┘
  → service DIRECTORY (16 rows: title · description · Book consultation)
```

Principles applied: the render never carries the evidence (the ledger sits beside it); one primary action per view (booking, not 16 catalogue buttons); the image is capped so the page stays surface-led; records are separated by rules, not boxed into cards; no new decorative numbering, kickers or gradients.

---

## 7. File-by-file plan

Legend — **V** visual only, **F** functional/behavioural, **C** content accuracy, **A** assets/data.

### New files

| File | Kind | Content |
| --- | --- | --- |
| `src/assets/images/equipment_operatory_suite.webp` + `-1200` + `-760` | A | Responsive derivatives |
| `src/assets/images/equipment_dental_model.webp` + `-1200` + `-760` | A | Responsive derivatives |
| `src/components/TechnologyShowcase.tsx` | V | Dark "Clinical standards" section: plate + 3-record ledger + caption + action |
| `src/skins/light/components/TechnologyShowcase.tsx` | V | Same DOM/props, light classes |
| `src/hooks/usePrefersReducedMotion.ts` | F | Shared media-query hook (mirrors existing defensive style) |

Delete `equipment_*.png` originals after conversion (1.87 MB each, unimported).

### Shared / data

| File | Kind | Change |
| --- | --- | --- |
| `src/data/clinic.ts` | A | Import derivatives; add `IllustrativeRender` type, `ILLUSTRATIVE_RENDERS`, `ILLUSTRATIVE_RENDER_CAPTION`; add `verified?: boolean` to `ShoutOutItem`; mark the 6 seeded shoutouts unverified. No existing export altered. |
| `src/components/ClinicImage.tsx` | F | Optional `srcSet`/`sizes`; reserve the box on error using `width`/`height`. |
| `src/skins/light/components/ClinicImage.tsx` | F | Same, keeping the skins prop-identical. |
| `src/App.tsx` | F | Set `verified: false` on newly posted shoutouts; preserve the flag when reading storage. No routing/booking change. |
| `src/index.css` | V | Remove confirmed-dead light override rules and the duplicate `@property`; add the mobile logo rule. Token values unchanged. |
| `package.json` | F | Remove `motion` and `@google/genai` (both unused). *Optional — needs approval.* |

### Dark skin (`src/`)

| File | Kind | Change |
| --- | --- | --- |
| `src/pages/HomePage.tsx` | V+F | Hero → 5/7 portrait-led grid + consolidated profile strip; headline split at the dash; hours never orphan; drop `-mx-8`; gate the aura animation on reduced motion; insert `TechnologyShowcase` after the hero; remove the "Location & Hours" kicker. |
| `src/pages/TreatmentsPage.tsx` | V | Remove 2 kickers + clinic-name kicker; unstretch popular cards; new model band carrying the 7 filters with counts and `aria-pressed`; 16 services → directory rows with text-link actions; empty state; footnote kept. |
| `src/pages/AwardsPage.tsx` | V+C | Remove "Continuing Education" kicker; normalise hero label case; derive certificate count. |
| `src/pages/ShoutOutPage.tsx` | V+C | Remove "Patient Feedback" kicker; verification badge only when verified + sample note; normalise hero label case. |
| `src/pages/ClinicDeskPage.tsx` | F | Fix swapped status-pill tokens. |
| `src/components/Header.tsx` | F | Drop the contradictory `aria-pressed` from the theme toggle (plain action button). |

### Light skin (`src/skins/light/`)

| File | Kind | Change |
| --- | --- | --- |
| `src/skins/light/pages/HomePage.tsx` | V+F | Same hero restructure; remove the aura overlay that produces the grey halo; insert `TechnologyShowcase`; add the location badge for parity. |
| `src/skins/light/pages/TreatmentsPage.tsx` | V+F | Root `<main>` → `<div>`; same band + directory + empty state; `h2`→`h3` for service titles; drop the clinic-name kicker. |
| `src/skins/light/pages/BookingPage.tsx` | F | Port the approved dismissal copy + phone line, "Submitted this session (N)" heading, `X` icon, "does not cancel booking" aria/title. No change to the dismiss handler. |
| `src/skins/light/pages/AwardsPage.tsx` | V+C | Derive certificate count; label case. |
| `src/skins/light/pages/ShoutOutPage.tsx` | V+C | Verification badge + sample note; label case. |
| `src/skins/light/components/Header.tsx` | F | Theme toggle parity (icon + label + aria). |
| `src/skins/light/components/ClinicDirectionsMap.tsx` | V | Purple route/pins → clinical teal. |

### Deliberately untouched

`server.ts`, `server/bookingsDb.ts`, `src/utils/**`, `src/context/ThemeContext.tsx` (except none), `src/data/vision.ts`, `AppointmentBookingForm.tsx` (both skins — logic already identical), `QuickBookingModal`, `UpwardSelect`, `UpwardPopover`, `DropdownSearchBar`, `SocialLinks`, `HomeVisionPreview`, `VisionPhilosophySection`, all routes and `metadata.json`.

**No new dependencies.** No animation library is added; the only motion is the existing CSS/SMIL, now gated on reduced motion.

---

## 8. Risks

1. **Hero restructure** is the largest visual edit and touches the most JSX in both skins — highest regression risk. Mitigation: keep every string, image and control; only regroup. Verify at 390 / 768 / 1024 / 1440.
2. **`Skin` type breakage** if the two skins drift. Mitigation: `tsc` is the gate; build after each stage.
3. **Shoutout flag** interacts with `localStorage` payloads written before the change. Mitigation: `verified` is optional and absent → treated as unverified.
4. **Certificate count from data** could change visible copy if the data changes — that is the intent.
5. **Dead-CSS deletion** could remove a rule that is only dead under one cascade path. Mitigation: delete only rules that a later rule in the same file provably overrides, then compare screenshots.

---

## 9. Definition of done

- [ ] `npm run lint` (tsc --noEmit) passes with zero errors
- [ ] Production build passes (`vite build` with `NODE_ENV=production`)
- [ ] Light Treatments has exactly one `<main>` landmark
- [ ] Light booking list explains that dismissal is session-only and shows the phone number
- [ ] Sample shoutouts no longer claim "Verified clinic visit"
- [ ] Dark Clinic Desk confirmed/completed pills use the correct tokens
- [ ] Light map route and pins are teal
- [ ] Clinical standards section renders in both themes with the illustrative caption
- [ ] Both renders served from `srcset`, lazy-loaded, no layout shift
- [ ] All 16 services, 7 filters, booking reasons and empty state work
- [ ] Theme switch, all 7 routes, booking submit, availability, dismissal, signed cancel link, desk auth and CSV still work
- [ ] No horizontal overflow at 390 / 768 / 1024 / 1440
- [ ] Only tests actually executed are reported
