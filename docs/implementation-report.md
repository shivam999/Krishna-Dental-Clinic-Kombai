# Implementation report

Companion to [audit-and-plan.md](./audit-and-plan.md). Everything below was actually executed or observed in this session.

---

## 1. Summary of completed improvements

**Layout and information architecture**
- Added a **Clinical standards** section to the homepage in both themes: a captioned equipment render beside a three-record ledger of the clinic's existing credentials (statutory registration, infection safety, diagnostic precision), with one quiet "View treatments" action. Records are separated by rules, not boxed into cards, so the render illustrates and the ledger carries the evidence.
- Rebuilt the homepage hero from a three-column competition into a **portrait-led 5/7 composition** with the dentist's identity consolidated into a single profile strip. The name previously appeared three times; it now appears once.
- Replaced the 16-card treatments catalogue (each card carrying an identical filled primary button) with a **service directory** of rows and text-link actions. The dental-model render now sits in a transition band that carries the section heading and the seven filter buttons with live counts.
- Removed decorative section kickers (five in dark, none in light) so both themes read at the same level and the headings stand on their own.

**Correctness and parity**
- Light booking page now carries the approved dismissal explanation, the clinic phone number, the `X` dismiss affordance and the "does not cancel booking" accessible label — matching dark.
- Light treatments page no longer nests a `<main>` inside the application's `<main>`.
- "Verified clinic visit" is now conditional on a real `verified` flag; all seeded and visitor-submitted entries read "Not yet verified by the clinic".
- Dark Clinic Desk status pills use the correct token set (confirmed was rendering as completed).
- Light map route and pins are clinical teal instead of purple.
- Mobile header shows the full clinic name on two lines instead of truncating to "Krishna De…".

**Performance and honesty**
- The two renders were 1.87 MB and 1.81 MB PNGs. They now ship as three WebP widths each at native resolution: 144/93/49 KB and 129/78/41 KB — about 93% smaller — served through `srcset`/`sizes` with lazy loading and intrinsic dimensions.
- Removed two runtime dependencies that were imported nowhere: `motion` and `@google/genai`.

---

## 2. File-by-file changes

### Added
| File | Purpose |
|---|---|
| `src/hooks/usePrefersReducedMotion.ts` | Media-query hook, defensively guarded like `ThemeContext`; used to stop the hero aura's SMIL rotation. |
| `src/components/TechnologyShowcase.tsx` | Dark-skin Clinical standards section. |
| `src/skins/light/components/TechnologyShowcase.tsx` | Light-skin version, same DOM/props, light classes. |
| `src/assets/images/equipment_operatory_suite.webp`, `-1200.webp`, `-760.webp` | Responsive derivatives (1672×941 native). |
| `src/assets/images/equipment_dental_model.webp`, `-1200.webp`, `-760.webp` | Responsive derivatives (1740×904 native). |
| `docs/audit-and-plan.md`, `docs/implementation-report.md` | Audit, plan, and this report. |

### Modified — shared
| File | Change |
|---|---|
| `src/data/clinic.ts` | Added `IllustrativeRender` type, `ILLUSTRATIVE_RENDERS`, `ILLUSTRATIVE_RENDER_CAPTION`; six asset imports; `verified?: boolean` on `ShoutOutItem` plus a doc comment marking the seeded entries as sample data. No existing export changed. |
| `src/components/ClinicImage.tsx`, `src/skins/light/components/ClinicImage.tsx` | Added optional `srcSet`/`sizes`; the error placeholder now reserves its box via `aspect-ratio`. |
| `src/App.tsx` | Newly posted shoutouts are created with `verified: false`. No routing, booking or storage change. |
| `package.json` | Removed `motion` and `@google/genai`. |

### Modified — dark skin
| File | Change |
|---|---|
| `src/pages/HomePage.tsx` | Hero restructured to 5/7 with profile strip; headline replaced and no longer orphans an em dash; hours split into two non-breaking facts; portrait margins normalised; aura rotation gated on reduced motion; location pill removed (duplicated the headline); "Location & Hours" kicker removed; `TechnologyShowcase` inserted after the hero. |
| `src/pages/TreatmentsPage.tsx` | Clinic-name kicker, "Everyday Care" and "Clinical Catalog" kickers removed; popular cards no longer stretched; new model band with `aria-pressed` filters and derived counts; 16 services as directory rows; empty state with "Show all services". `SERVICES`, category logic and booking reasons unchanged. |
| `src/pages/AwardsPage.tsx` | "Continuing Education" kicker removed; certificate count derived from `CLINIC_AWARDS.length`. |
| `src/pages/ShoutOutPage.tsx` | "Patient Feedback" kicker removed; verification badge conditional. |
| `src/pages/ClinicDeskPage.tsx` | Status pill token mapping corrected. |
| `src/components/Header.tsx` | Removed contradictory `aria-pressed` from the theme action; mobile logo no longer truncates. |

### Modified — light skin
| File | Change |
|---|---|
| `src/skins/light/pages/HomePage.tsx` | Same hero restructure; the dark-theme rim-light aura overlay was removed (it rendered as a grey halo ring on the teal band) along with its now-unused silhouette constant; `TechnologyShowcase` inserted after the hero. |
| `src/skins/light/pages/TreatmentsPage.tsx` | Root `<main>` → `<div>`; service titles `h2` → `h3`; model band, filters with counts, directory rows, empty state; kicker removed. |
| `src/skins/light/pages/BookingPage.tsx` | Approved dismissal copy + phone line, "Submitted this session (N)" heading, `X` icon, "does not cancel booking" aria/title. Handler untouched. |
| `src/skins/light/pages/AwardsPage.tsx` | Certificate count derived; hero label normalised to mixed case + CSS uppercase. |
| `src/skins/light/pages/ShoutOutPage.tsx` | Verification badge conditional; hero label normalised. |
| `src/skins/light/components/Header.tsx` | Announcement copy aligned with dark; mobile logo no longer truncates. |
| `src/skins/light/components/ClinicDirectionsMap.tsx` | Route `#5300B7` → `#087E83`; clinic pin → `#087E83`/`#075E63`; origin pin → `#0E7468`/`#075E63`. |

### Deleted
- `src/assets/images/equipment_operatory_suite.png`, `equipment_dental_model.png` (superseded by the WebP derivatives, never imported).

### Untouched
`server.ts`, `server/bookingsDb.ts`, `src/utils/**`, `src/context/ThemeContext.tsx`, `src/data/vision.ts`, both `AppointmentBookingForm.tsx`, both `QuickBookingModal.tsx`, `UpwardSelect`, `UpwardPopover`, `DropdownSearchBar`, `SocialLinks`, `HomeVisionPreview`, `VisionPhilosophySection`, `src/index.css` token values, `metadata.json`, `index.html`.

---

## 3. Images integrated

| Image | Location | Delivery |
|---|---|---|
| Dental operatory render | Homepage → Clinical standards section, as the image plate | `srcset` 760/1200/1672 w, `sizes` `(min-width: 1024px) 672px, (min-width: 768px) 90vw, 100vw`, lazy, intrinsic 1672×941 |
| Full-arch dental model render | Treatments → transition band before the directory | `srcset` 760/1200/1740 w, `sizes` `(min-width: 1024px) 480px, …`, lazy, intrinsic 1740×904 |

Both carry a permanent caption making clear they are illustrative renders, not photographs of the clinic. No authentic doctor or clinic photograph was replaced.

---

## 4. Light-theme changes
Booking dismissal explanation, phone number and non-deleting affordance; nested `main` removed; service titles at the correct heading level; catalog rendered as a directory; model band added; map recoloured to teal; announcement copy aligned; hero aura removed (grey halo); hero restructured; Clinical standards section added; certificate count derived; hero label normalised; mobile logo fixed.

## 5. Dark-theme changes
Hero restructured with consolidated profile strip; headline replaced with factual positioning and no orphaned dash; hours no longer orphan "PM"; aura respects reduced motion; location pill and five decorative kickers removed; Clinical standards section added; treatments catalogue converted to a directory with the model band; desk status tokens corrected; theme toggle semantics corrected; mobile logo fixed.

## 6. Dependencies
- **Removed:** `motion@^12.23.24`, `@google/genai@^2.4.0` — neither was imported anywhere in `src/` or `server.ts`.
- **Added:** none. No animation library added; the only motion remains the existing CSS keyframes and inline SVG.

## 7. TypeScript results
`npm run lint` (`tsc --noEmit`) — **passes, zero errors**. Run three times during the session, including after the final edits.

## 8. Production build results
`vite build` with `NODE_ENV=production` — **succeeds in 17.14 s**, emitting both skin chunks (`dark` 53.67 kB → 13.24 kB gzip, `light` 49.43 kB → 10.80 kB gzip) and lazy page chunks.

Not run: `npm run build` itself, because the script uses POSIX `NODE_ENV=production …` syntax that fails under PowerShell. The equivalent command above was used instead; `package.json` scripts were left alone.

## 9. Runtime tests (actually executed)
Locale: local dev server on port 3000, Chrome, viewports 1440×900 and 390×844.

| Test | Result |
|---|---|
| Both themes render | Pass — captured home, treatments, awards, shoutouts, booking, desk in both |
| Theme switching | Pass — toggled light → dark and dark → light via the header control |
| All routes load | Pass — `#treatments`, `#awards`, `#shoutout`, `#booking`, `/desk` |
| New images load | Pass — both renders visible in both themes, no console errors |
| Booking form renders | Pass — 11 fields plus the session/slot controls; "Available time (30-min intervals)" present |
| Availability checks | Pass — `GET /api/appointments/availability` returned 200 `{visitDate:"2026-12-09", bookedSlotMinutes:[]}` |
| Treatments filtering | Pass — counts 16 / 5 / 1 / 3 / 2 / 2 / 3 (sums to 16); 16 rows rendered |
| No nested landmarks | Pass — `main main` count 0 on the light treatments page |
| Awards count | Pass — "9 certificates" in both themes, derived from data |
| Clinic Desk reachable | Pass — "Clinic Desk Bookings" passcode screen renders |
| Mobile layout | Pass — 390×844 home and treatments; filter chips wrap, directory stacks, header logo wraps to two lines |
| No console errors | Pass — none reported on any captured page |

**Not executed (and therefore not claimed):**
- Submitting a real appointment (it would write a record to the bookings database), so the end-to-end POST → PDF slip → signed cancel link → desk status flow was not re-exercised. That code path was not modified.
- The dismissal list rendering: it only appears after a successful submission. The change was verified at source level — the light and dark blocks now hold identical copy, heading, icon and accessible labels, and both call the same in-memory `handleDismissSavedBooking`.
- CSV export, desk authentication success, and the WhatsApp/email notifications (need credentials and a real appointment).
- Visual comparison of typography, because the Google Fonts stylesheet request failed in this environment and every capture fell back to system fonts.

## 10. Remaining issues

1. **Dead CSS in `src/index.css`** (~40 lines) was identified but not removed: an overridden light scrollbar rule, two overridden light surface rules, two overridden light vision-pillar blocks, and a duplicated `@property --pillar-aura-angle`. The light aura's reduced-motion rule is now inert since the light hero no longer uses the aura. Low risk, but it is editing a 1,796-line stylesheet whose cascade I could not fully regression-test, so it was left for a separate pass.
2. **`npm run build` / `npm run clean` are POSIX-only** (`NODE_ENV=…`, `rm -rf`). They fail in PowerShell. Fixing them means editing `package.json` scripts or adding `cross-env`.
3. **Google Fonts is a hard runtime dependency.** If it fails, all four families fall back to system fonts. Self-hosting would remove that risk.
4. **The hero portrait still reads as a panel in dark mode.** The photo's own teal studio backdrop is lighter than the hero surface; masks were widened but a perfect blend is impossible without re-touching the photograph.
5. **`README.md` is stale** in three places: it names `POST /api/bookings` and `GET /api/availability` (the code uses `/api/appointments` and `/api/appointments/availability`), it says online cancellation is unimplemented (the `/slip/:code/cancel` route exists), and it says the server generates signed PDF links (only the verifier exists).
6. **Sample shoutouts remain sample data.** They are now labelled "Not yet verified by the clinic", but their content and ratings are still invented and should be replaced with real, consented reviews before launch.
7. **Two unused `CLINIC_IMAGES` keys** (`logo`, `signboardBanner`) remain; `signboardBanner` is imported but unused.
