# Zimflix Visual Research Pack integration

**Date:** 12 December 2026

**Status:** Implemented and verified on a Vercel preview. Production promotion requires explicit approval.

## Source audit

The supplied pack is `C:/Users/MRSEANNYAKUTIRA/Downloads/Zimflix_Visual_Research_Pack`:

- `preview.html` — one heading (`Zimflix — Visual Research Preview`), an intro note and a single CSS grid of 13 items: **4 film posters first**, followed by **9 talent/music entries**.
- `image_source_manifest.csv` — 13 rows with `asset_type`, name, category, image URL, image source and reference page.
- `README.txt` — states that image binaries were not downloaded when the pack was created and that artwork/portrait permission must be obtained before public or commercial use.

The HTML does **not** embed images or contain local artwork folders. It references remote public URLs. The pack contains no release years, genres, descriptions or separate celebrity-section heading.

## Extracted catalogue

**4 film titles / 4 original posters:**

| Title | Pack category | Source provider |
|---|---|---|
| Neria | Film | Pindula |
| Cook Off | Film | IMDb / Amazon Images |
| Everyone’s Child | Film | IMDb / Amazon Images |
| Yellow Card | Film | IMDb / Amazon Images |

**9 talent/music photographs listed; 6 extracted:**

| Name | Pack category | Result |
|---|---|---|
| Madam Boss | Comedian / actor | Extracted |
| DJ Towers | DJ / creator | Extracted |
| Tongayi Chirisa | Actor | Extracted (WebP) |
| Mbuya VaPiyasoni | Comedian / creator | Extracted |
| Tendaiishe Chitima | Actor | Extracted |
| Lorraine Guyo | Comedian / influencer | Extracted |
| Oliver Mtukudzi and Winky D | Musicians | Source URL returned HTTP 404 |
| Zimdancehall artists collage | Musicians | Source URL returned HTTP 404 |
| Jah Prayzah and artists | Musicians | Source URL returned HTTP 404 |

The three Music In Africa URLs were retried with a browser user agent and the reference page as referrer. They returned HTTP 404 HTML, not images. No substitutes were generated or downloaded. There are **4 films and 6 celebrities/talent photos** usable in this repository, not the ~100 movie entries the task anticipated.

No release years, genres or descriptions were added; the manifest keeps those fields `null`/empty. Identities and categories come only from the pack.

## Assets copied

All files were downloaded from the exact pack URLs, validated by file signature, and copied without stretching or recolouring.

`public/images/movies/`

- `neria.jpg` (JPEG, 477×728)
- `cook-off.jpg` (JPEG, 3508×4960)
- `everyones-child.jpg` (JPEG, 2451×3445)
- `yellow-card.jpg` (JPEG, 1000×1292)

`public/images/celebrities/`

- `madam-boss.jpg` (JPEG, 400×400)
- `dj-towers.jpg` (JPEG, 800×790)
- `tongayi-chirisa.webp` (WebP, 600×600)
- `mbuya-vapiyasoni.jpg` (JPEG, 1181×1181)
- `tendaiishe-chitima.jpg` (JPEG, 667×1000)
- `lorraine-guyo.jpg` (JPEG, 1226×636)

The originals are preserved; no AI replacements or unrelated imagery were used. A blurred copy of each same image fills the card frame behind an `object-fit: contain` original, so no image is distorted or cropped.

## Manifest

`lib/content/research-pack.ts` is a typed manifest with:

- stable `id` and `slug`;
- `name`, `kind` (`film`/`talent`) and pack `category`;
- local `imagePath`, meaningful `imageAlt`, original dimensions;
- `releaseYear`, `genres`, `description` (null/empty unless the pack supplies them);
- `artworkStatus` (`available`/`source-unavailable`);
- `rightsStatus: 'pending-clearance'`;
- `source` with pack name, preview reference, provider, original image URL and reference page.

Entries without usable binaries remain in the manifest as `source-unavailable` so the record is complete for a future Supabase import. `availableResearchEntries`, `researchFilms` and `researchTalent` are derived views.

## Components

`components/discovery/`

- `carousel-shell.tsx` — shared horizontal carousel engine: native touch/swipe, snap scrolling, arrow controls with disabled states, focus-visible controls, reduced-motion awareness, ResizeObserver bounds updates.
- `movie-carousel.tsx` — `MovieCard` and `MovieCarousel`.
- `movie-section.tsx` — `MovieSection` heading + carousel.
- `celebrity-spotlight.tsx` — `CelebritySpotlight` portrait carousel, separate from Zimflix creator accounts.
- `content-poster-grid.tsx` — `ContentPosterGrid` with local search and All/Films/Talent filters.

Styling is in `app/discovery.css`, imported by `app/layout.tsx`. It uses the existing Zimflix tokens, supports light/dark themes, reduced motion, responsive card sizes and a cinematic dark panel for marketing pages.

## Pages enhanced

- `/` (marketing home) — cinematic film carousel + talent spotlight after the hero.
- `/home` (app home) — film carousel + talent spotlight after the real feed/welcome content.
- `/browse` — featured-films carousel and a searchable/filterable research catalogue section (`#research-catalogue`), kept separate from the Supabase catalogue and its format filter.
- `/discover` — full research catalogue grid with search and format filters.

Navigation was unchanged because `/browse` and `/discover` already exist.

## Verification

- Vercel remote `npm run build`: passed on Next.js `15.5.29`.
- Vercel remote lint and TypeScript checking during `next build`: passed.
- **47 routes** generated.
- Preview deployment `dpl_8AFV59FzTPHg2amdjVnTkxgTJYsf`, https://zimflix-oqwt292oj-zimflix.vercel.app, Ready.
- Runtime HTTP checks with the existing deployment-protection bypass: `/`, `/discover`, `/browse`, `/home` all HTTP 200; all contain Zimflix plus the expected catalogue entries; no `MIDDLEWARE_INVOCATION_FAILED`, ES-module errors or `404: NOT_FOUND`.
- All 10 local image paths returned HTTP 200 with valid JPEG/WebP signatures.
- Browser QA on a local copy of the rendered real HTML (the preview itself is protected): both carousels present; right/left arrows changed `scrollLeft` for the film rail and right arrow changed the talent rail; 10 cards rendered; all 10 images decoded (`naturalWidth > 0`), including lazy loading after scrolling; alt text present; document horizontal overflow `0` at a 573 px viewport.
- The browser copy was loaded from `file://`, so expected Next.js RSC fetch errors appeared in its console; no application exception was observed. Full console QA against the protected preview was not possible.
- Local `npm run lint`, `npm run typecheck` and `npm run build` were **not runnable** in this environment because `node_modules` is incomplete and `npm ci` repeatedly timed out. Vercel’s remote checks passed but are not a substitute for local verification.
- Mobile/tablet visual comparison, full accessibility audit and connected Supabase/auth QA remain pending.

## Rights and content status

The pack README explicitly says permission from artwork and portrait rights holders/photographers is required before public or commercial use. These entries are a **discovery preview**, not licensed Zimflix catalogue records: they have no playable media, no verified streaming rights, and `rightsStatus` is marked `pending-clearance`. They are not added to Supabase and do not change authentication, permissions or schemas.
