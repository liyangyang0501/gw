# Noctua Web Redesign Art Assets

Generated: 2026-05-31

These assets support the desktop web redesign direction: a functional after-dark tarot workspace, not a generic SaaS layout. Keep existing routes and data logic; use these as visual foundations for layout and styling.

## Asset Paths

All files live under:

```txt
public/art/web-redesign/
```

### `web-reading-desk-bg.png`

Use for `/reading/new` compose and shuffling states.

- Dark oak desk background.
- Clear center workspace for the question paper.
- Brass lamp and books sit near the edges.
- Best as a full-bleed absolute background with dark gradient overlays.

Suggested CSS:

```css
background-image:
  linear-gradient(rgba(12, 7, 4, 0.18), rgba(12, 7, 4, 0.76)),
  url("/art/web-redesign/web-reading-desk-bg.png");
background-size: cover;
background-position: center;
```

### `web-question-paper.png`

Use for the main question input surface on `/reading/new`.

- Large straight parchment sheet.
- Ruled lines are already in the image.
- Overlay textarea text in dark sepia.
- Do not rotate this image; typed text should remain straight.

### `web-question-slips.png`

Use for borrowed questions on `/reading/new`.

- Three blank slips in one horizontal strip.
- Either crop by background-position or use the full strip behind the three buttons.
- Overlay button text with the app serif italic.

### `web-result-desk-bg.png`

Use for `/reading/new` result state and `/readings/[id]` if the detail page needs a cinematic table background.

- Desk background with room for three cards and a letter panel.
- Has edge props and a pen near lower right.
- Avoid putting long text directly on the wood; use paper/panel surfaces.

### `web-journal-paper-panel.png`

Use for `/readings/[id]`, Journal detail excerpts, or a right-side reading letter panel.

- Tall parchment panel.
- Straight front-facing surface.
- Good for overlaid Luna interpretation text.

### `web-auth-slip.png`

Use for `/auth/signin`, `/auth/register`, `/auth/forgot`, `/auth/reset`.

- Compact parchment form surface.
- Place form fields and labels on top.
- Keep background around it dark and quiet.

## Implementation Priorities

1. `/reading/new`
   - Replace narrow centered layout with a desktop reading workspace.
   - Compose: desk background + question paper + borrowed slips + amber CTA.
   - Remove any spread selector.
   - Keep current shuffling card-back animation.
   - No yellow glow orb.

2. `/readings` and `/readings/[id]`
   - Upgrade to desktop journal layout.
   - Use a left nav rail, main timeline/detail area, and optional right context rail.
   - Use `web-journal-paper-panel.png` for long letter/detail reading surfaces.

3. Auth pages
   - Use `web-auth-slip.png` as the central form panel.
   - Keep auth logic unchanged.

## Visual Rules

- Use antique amber for primary CTAs.
- Use copper hairlines for dividers.
- Keep serif italic display typography.
- Avoid generic SaaS cards, purple gradients, neon blobs, and blue focus outlines.
- Keep text readable; use image assets as material surfaces, not as text itself.
- Do not put UI cards inside UI cards.

## Validation

Before handing off:

- `/reading/new` should look like a real desktop reading table.
- Journal pages should no longer feel like a 680px mobile column.
- Existing auth, reading, journal, chat, share, and pricing flows should not regress.
- At minimum run the project checks available in this repo.
