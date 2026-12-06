---
design_system: "linear-editorial-abnt"
brand_anchor: "Linear"
version: "1.1.0"
created: "2026-12-06"
status: "approved"
grilling: "completed"
---

# DESIGN.md — Web App Formatação ABNT

## Design Read

Reading this as: academic productivity tool for Brazilian university engineering students and colleagues, with an editorial/minimalist human language, leaning toward Linear-style design system (Geist type, warm gray surfaces, blue accent, restrained motion).

**Grilling responses:**
1. **FOR:** Computer engineering student and colleagues who format TCCs and academic papers at night, stressed about ABNT rules.
2. **Why Linear:** signals precision, technical confidence, editorial restraint — exactly what an engineering student needs when submitting work to a professor.
3. **User DOES after:** checks everything is correct, then sends to professor or prints the paper. The app's job ends at a clean, downloadable .docx they trust.
4. **Where stuck:** homepage feels soulless/empty — needs humanity, not template polish.
5. **Nothing cut:** design is intentionally simple — keep it that way, add soul through typography and copy, not features.

## Three Dials

| Dial | Value | Meaning |
|------|-------|---------|
| DESIGN_VARIANCE | 6 | Asymmetrical layouts, intentional white space — not centered/template |
| MOTION_INTENSITY | 5 | Fade-in-up entrance, smooth hover 200ms, no animation spam |
| VISUAL_DENSITY | 3 | Airy, premium, academic — whitespace as a signal, not filler |

## Brand Anchor: Linear

Linear is the anchor for developer/dev-tools products. For ABNT formatador we adapt it to academic: editorial dark-ish surfaces, monospace hierarchy for technical elements (file names, paths), restrained blue accent, generous whitespace.

**Do not blend brands.** One system only.

## Tokens

### Typography

| Token | Value | Usage |
|-------|-------|-------|
| `--font-heading` | `"Geist", "Inter", ui-sans-serif, system-ui` | Headings, display |
| `--font-body` | `"Geist", "Inter", ui-sans-serif, system-ui` | Body text |
| `--font-mono` | `"Geist Mono", "JetBrains Mono", ui-monospace` | File names, paths, code snippets |
| `--h1` | `clamp(2.5rem, 2rem + 2vw, 4rem)` | Page titles |
| `--h2` | `clamp(1.875rem, 1.5rem + 1vw, 2.5rem)` | Section titles |
| `--h3` | `clamp(1.25rem, 1rem + 0.5vw, 1.5rem)` | Subsection titles |
| `--body` | `clamp(1rem, 0.875rem + 0.25vw, 1.125rem)` | Body text |
| `--meta` | `0.875rem` | Captions, labels, timestamps |
| `--line-height-heading` | `1.1` | Headings |
| `--line-height-body` | `1.6` | Body text |
| `--max-width-body` | `65ch` | Body line length |

### Color

| Token | Value | Role |
|-------|-------|------|
| `--color-bg` | `#ffffff` | Primary background |
| `--color-surface` | `#f8fafc` | Card / elevated surface |
| `--color-surface-hover` | `#f1f5f9` | Hover state |
| `--color-text` | `#0f172a` | Primary text |
| `--color-text-muted` | `#64748b` | Secondary text |
| `--color-accent` | `#0ea5e9` | Primary accent (blue) |
| `--color-accent-hover` | `#0284c7` | Accent hover |
| `--color-border` | `#e2e8f0` | Borders, dividers |
| `--color-border-focus` | `#0ea5e9` | Focus border |
| `--color-success` | `#10b981` | Success states |
| `--color-warning` | `#f59e0b` | Warning states |
| `--color-error` | `#ef4444` | Error states |

### Spacing

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | `0.25rem` | 4px |
| `--space-2` | `0.5rem` | 8px |
| `--space-3` | `0.75rem` | 12px |
| `--space-4` | `1rem` | 16px |
| `--space-5` | `1.25rem` | 20px |
| `--space-6` | `1.5rem` | 24px |
| `--space-8` | `2rem` | 32px |
| `--space-10` | `2.5rem` | 40px |
| `--space-12` | `3rem` | 48px |
| `--space-16` | `4rem` | 64px |
| `--space-20` | `5rem` | 80px |

Section padding: hero `space-20` top/bottom, inner sections `space-16`, tight content `space-12`.
Card padding: `space-6` minimum (24px).
Gap between columns: `space-8` minimum (32px).

### Border & Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `0.25rem` | 4px — small elements |
| `--radius-md` | `0.375rem` | 6px — cards, inputs |
| `--radius-lg` | `0.5rem` | 8px — modals, panels |
| `--border-width` | `1px` | Standard borders |
| `--border-style` | `solid` | All borders |

## Anti-Slop Rules (hard)

1. **No gradient heroes** — solid backgrounds only.
2. **No frosted glass / `backdrop-filter`** — Linear doesn't use it.
3. **No Space Grotesk everywhere** — Geist only, one type family.
4. **No monochrome dark + one accent** — we use warm neutrals + blue accent.
5. **No symmetric 3-column feature grids** — asymmetrical preferred.
6. **No placeholder content** — no Lorem ipsum, no `#`, no empty divs.
7. **No `outline: none` without replacement** — visible focus indicators required.
8. **No more than 2 typefaces** — Geist + Geist Mono only.
9. **No default purple-blue mesh gradients** — never.
10. **No `em-dash` cascade** in copy — max 2 per page.

## Layout Rules

- **CSS Grid** for page-level layout, flexbox only for component internals.
- **Asymmetrical over symmetrical** — sidebar + main beats centered column.
- **One hero pattern per page** — don't compose multiple decorative effects.
- **Section rhythm:** alternate full-width / wide / contained widths.
- **Left-align body text** — never justify.
- **Homepage needs humanity:** avoid empty/template feel. Use real copy, real examples, real academic context.

## Motion

| Motion | Rule |
|--------|------|
| Hover | 200ms ease-out on interactive elements |
| Entrance | Fade-in-up, 20-40px offset, 300ms, stagger 100ms |
| Scroll reveal | Intersection Observer, no libraries |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` → `animation: none` |
| No animation on | Page background, entire sections at once, reading text, social icons |

## Accessibility (non-negotiable)

- Focus indicators visible on all interactive elements.
- Color never sole differentiator — add icons/text labels.
- Form inputs have `<label>`.
- Skip-to-content link.
- Semantic HTML: `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`.
- Sequential heading hierarchy (h1 → h2 → h3).
- Alt text on all images; decorative gets `alt=""`.
- `aria-current="page"` on active nav links.
- Touch targets minimum 44x44px.
- Test with `prefers-reduced-motion`, `prefers-color-scheme`.

## Responsive Breakpoints

| Breakpoint | Value | Usage |
|------------|-------|-------|
| Mobile | 320px - 767px | Single column, stacked |
| Tablet | 768px - 1023px | Two columns where appropriate |
| Desktop | 1024px+ | Full layout, sidebar + main |

## Components (inventory)

| Component | States | Notes |
|-----------|--------|-------|
| EditorialButton | default, hover, focus, active, disabled, loading | Primary/secondary variants |
| Dropzone | idle, drag-over, drag-reject, success, error | .docx only |
| MetadataForm | default, hover, focus, error, disabled | Required fields: title, author, institution, course |
| LinterPanel | idle, loading, success, error, empty | Violation list |
| DocumentPreview | idle, loading, error | Read-only preview |
| DownloadAction | idle, generating, success, error | Download .docx |
| ErrorBanner | default, dismissible | Error messages |
| PrivacySeal | static | Trust badge |

## Pre-Flight Checklist

- [ ] Design Read declared (with grilling responses)
- [ ] Three dials set
- [ ] Brand anchor selected (Linear)
- [ ] Tokens defined in DESIGN.md
- [ ] Anti-slop rules reviewed
- [ ] Component inventory named
- [ ] Responsive breakpoints defined
- [ ] Accessibility rules listed
- [ ] Homepage humanity check: real copy, real academic context, no template feel
