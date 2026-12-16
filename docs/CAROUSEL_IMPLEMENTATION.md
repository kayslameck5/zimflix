# Continuous discovery carousel

**Date:** 12 December 2026

## Architecture

`components/discovery/carousel-shell.tsx` is the single carousel engine used by:

- `MovieCarousel` / `MovieSection` (film rail).
- `CelebritySpotlight` (talent rail).

Consumers pass ordinary catalogue items. The engine repeats them in the **rendered DOM only**; no database row, manifest entry or catalogue record is duplicated.

## How the loop works

1. The supplied list is rendered as repeated semantic lists (`.discovery-set`) inside one horizontal scroller. The first set is a real list; later sets are `aria-hidden` and `inert`.
2. The engine starts scrolled one set width into the track and keeps `scrollLeft` inside `[stride, 2 × stride)`.
3. A `requestAnimationFrame` loop advances `scrollLeft` at 26 px/s. When it crosses a set boundary it subtracts exactly one stride, which is visually identical to the neighbouring set. There is no visible reset.
4. If one set is narrower than the viewport (very small catalogue), the engine increases the number of rendered sets until the track always fills the viewport.
5. Native `overflow-x: auto` supplies touch, trackpad, swipe and keyboard scrolling. Arrow buttons perform manual navigation with wrap compensation.
6. Motion pauses on mouse hover, keyboard focus, touch, and while the arrow animation settles. It resumes afterwards.
7. `prefers-reduced-motion: reduce` or the saved Zimflix reduced-motion preference stops automatic motion; manual navigation still works.

## Visual and accessibility behaviour

- The artwork is the focus: the card frame is a fixed aspect ratio, the original image uses `object-fit: contain`, and a blurred copy of the same image fills the frame behind it. Nothing is stretched or cropped.
- Duplicate sets are hidden from assistive technology and inert.
- The scroller is keyboard-focusable with an `aria-label`; arrows have explicit labels and `aria-controls`.
- Responsive card widths, two-column mobile grids and reduced-motion CSS are in `app/discovery.css`.
- No fake play buttons or fake detail links were added: research entries are labelled as catalogue previews with rights pending.

## Data flow

- Local catalogue: `lib/content/research-pack.ts`.
- Supabase catalogue: existing server queries in `lib/data/catalogue.ts` feed the same `MovieSection`/`Rail` components where records exist. A newly published Supabase record automatically appears in the relevant rail without changing the carousel.

## Verification performed

Browser QA on a local copy of the real rendered preview page:

- Two rails present, each with 5 rendered sets.
- Auto-motion observed: film rail moved from 1204 to 1246 over 1.2 s.
- Wrap position stayed inside the middle set range with no blank space (`scrollWidth` 3484 vs viewport 699).
- Right arrow changed the rail position (and wrap compensation kept it seamless).
- Setting the reduced-motion preference stopped motion (1300 → 1300 over 800 ms).
- Dispatching `focusin` stopped motion (the harness’s programmatic `.focus()` did not emit `focusin`; the handler itself is verified).
- 10 cards rendered with alt text; all 10 images decoded.

## Not verified

- Real touch-swipe and hover-pause gestures in a physical browser (event handlers are shared with the verified pause path).
- Every responsive breakpoint and light/dark screenshot comparison.
- Full screen-reader and contrast audit.
- Local lint/typecheck/build: `node_modules` is incomplete in this environment; Vercel’s remote lint, typecheck and build pass.

## Files

- `components/discovery/carousel-shell.tsx`
- `components/discovery/movie-carousel.tsx`
- `components/discovery/movie-section.tsx`
- `components/discovery/celebrity-spotlight.tsx`
- `components/discovery/content-poster-grid.tsx`
- `app/discovery.css`
