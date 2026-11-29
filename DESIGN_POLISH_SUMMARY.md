# Design Polish — Summary (STEP 9)

Branch: `design-polish/premium-redesign`
All builds, unit tests (22), and e2e tests (6) pass. No business logic, payments, database, API routes, or copy were changed.

---

## STEP 1: Audit — Findings

| Area | Weaknesses Found |
|------|-----------------|
| Spacing | Container had no max-width on desktop (edge-to-edge stretch). Section padding inconsistent (`py-10` vs `4rem`/`6rem`). Card padding `p-5`/`p-6` mixed. Gaps not on strict 4/8px scale. |
| Typography | Ad hoc type scale (`text-3xl`, `text-4xl`, `text-2xl`). Line-height 1.6 too loose for headings. No wide tracking on small uppercase labels beyond eyebrows. |
| Hierarchy | Legal pages were walls of text. Hero had two competing CTAs. All service cards looked identical regardless of price tier. |
| Contrast | `text-ink-muted` (#6e645f) on #0a0a0c likely failed WCAG AA at small sizes. Border `#1e1a20` on #0a0a0c nearly invisible — cards blended into background. |
| Mobile | Hero `min-h-[75vh]` too tall on 390px. Sigil `lg` (20px) overwhelming on mobile. No skip link. |
| Components | Button `rounded-md` vs Card `rounded-xl` mismatch. Focus rings blended into dark bg (no offset). No hover lift/glow on cards. Touch targets under 44px. |
| Missing | Skip link, focus-visible ring offset, gold dividers, consistent content max-width, editorial typography. |

---

## STEP 2: Design System Tokens

**`src/app/globals.css`** — Refined CSS variable tokens:
- Colors: near-black base (#0a0a0c), surface (#121016), border (#2a242c) for better separation, AA-compatible muted foreground (#8e847a), crimson (#8b1a1a) + gold (#b8975a) accents with glows
- Radius tokens: `--radius-sm` (0.375rem), `--radius` (0.625rem), `--radius-lg` (0.875rem)
- Modular type scale: eyebrow (0.75rem) through 6xl (4rem), tight heading tracking (-0.02em), line-height 1.15 for headings, 1.7 for body
- Focus-visible ring with offset for dark backgrounds
- Custom scrollbar (surface track, border thumb), selection in crimson glow
- Skip link component

**`tailwind.config.ts`** — Updated color palette to match CSS variables, added `surface`, `foreground`, `foregroundMuted`, `foregroundDim`, `crimson.surface`, `gold.glow`.

---

## STEP 3-4: Section by Section

| Section | Changes |
|---------|---------|
| **Hero** | Single primary CTA (removed competing newsletter link), atmospheric ornament background (slow-rotating gold/crimson rings), `min-h-[70vh]`, tighter hierarchy, larger type scale |
| **About** | Editorial layout with thin gold divider, generous whitespace, serif headings at `text-5xl`/`text-6xl`, italic pull-quote style aside |
| **Services** | Refined cards with hover lift (`translateY(-2px)`), subtle crimson glow shadow, clear price/duration alignment, obvious Book button |
| **How it works** | 3 steps with elegant numbered circles, thin vertical connecting line (desktop), centered cards |
| **Testimonials** | Larger type (`text-lg`), generous card padding, refined star ratings |
| **FAQ** | Accessible accordion with serif trigger text, crimson open/close indicator, smooth max-height animation |
| **Newsletter** | Refined spacing, surface background, larger type scale |
| **Footer** | Minimal, elegant, gold divider, 44px social link touch targets, uppercase tracking-widest labels |
| **Booking form** | Spacious inputs (`py-2.5`), payment method selectable cards with hover states, visible focus rings, loading state, trust signals row |
| **Booking/success/cancelled** | Premium typography (`text-5xl`/`text-6xl`), consistent spacing, centered layout |
| **Legal pages** (privacy/terms/disclaimer) | Editorial layout, serif headings (`text-3xl`), thin gold dividers, proper hierarchy |
| **Admin dashboard** | Refined table with status badges (paid=crimson, awaiting=gold), cleaner cards, hover rows |
| **Admin login** | Refined card layout, crimson error states |
| **Not-found** | Premium typography, sigil ornament, consistent with brand |
| **Layout** | Skip link, `id="content"` on landing main, favicon.svg |

---

## STEP 5: Motion

- Scroll reveals (FadeInOnScroll: fade + translateY(16px), 0.8s ease-out)
- Micro-interactions on buttons, cards, inputs (hover lift, border color transitions)
- Candle-flicker glow (slowed to 6s)
- Sigil ornament slow rotation (16-20s)
- All animations respect `prefers-reduced-motion` (duration reduced to 0.01ms)
- Only transform and opacity animated

---

## STEP 6: Ornaments

- SigilOrnament: pure CSS concentric rings with counter-rotating spin (crimson + gold)
- Gold divider: thin horizontal rule used between section eyebrow and title
- No clip-art, no stock photos, no gothic clichés

---

## STEP 7: Performance & Accessibility

- **Touch targets:** Button `min-h-[44px]`, accordion trigger `min-h-[44px]`, social links `w-11 h-11` (44px)
- **Focus rings:** `focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2` with background-colored offset
- **Skip link:** `<a href="#content">` with `id="content"` on landing main
- **Semantic HTML:** `main`, `section`, `form`, `label`, `button`, `nav`-appropriate landmarks
- **Fonts:** next/font/google with `subsets: ["latin"]`, `display: "swap"`
- **No content images** onч pages (favicon.svg + og.png are meta only)
- **SEO:** Metadata, Open Graph, Twitter cards, robots, sitemap link all in layout.tsx

---

## Verification

- `npm run build` — passes (TypeScript + production build, all 12 routes)
- `npm test` — 22/22 unit tests pass
- `npx playwright test` — 6/6 e2e tests pass (chromium + mobile)

---

## Further Improvements (optional)

1. **Real photos** — Replace CSS ornaments with actual ritual/workspace photography for more authenticity
2. **Custom illustrations** — SVG illustrations for each service instead of sigil ornaments
3. **Video** — Short looping video in hero for atmosphere (respecting prefers-reduced-motion)
4. **Animated typewriter** — For the eyebrow text on hero load
5. **Page transitions** — Shared element transitions between pages (Next.js 15+)
6. **Dark mode toggle** — Currently dark-only; could add light variant
7. **Real testimonials** — Populate `src/data/testimonials.ts` with actual client quotes
