# Link — Official Website 2026

Next.js App Router + TypeScript + CSS Modules. Independent starter based on Figma's current Home, Event and Review designs (not an edit to the GitHub repository).

## Run

Node.js 20.9+ (22 recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000. Before deployment run `npm run typecheck` and `npm run build`, then `npm start` for a production preview. The package uses Next.js 16 and React 19; resolve and commit a lockfile after installation. No packages could be installed in the offline generation environment, so the actual Next.js build and browser render are not verified.

## Routes

- `/` Home: Hero → Upcoming Event → About Link → Review → Contact → Footer
- `/event` current-year event (2026 configured explicitly)
- `/review` archive, interactive category and year filters
- `/review/2025`, `/review/2024` generated from `lib/events.ts`
- Legacy `/main-event`, `/events`, and `/events/[slug]` permanently redirect to the corresponding new URLs. Set `LINK_SITE_URL` to override the sitemap and canonical origin.
- `/about`, `/contact` provisional layouts, as these screens are not finalized in Figma

## Content and assets

- `lib/events.ts`: current event and archive records; move a finished event to archive and add the next event when the annual update is approved. Dates, venues and photos are deliberately not invented.
- `lib/site.ts`: brand copy, navigation, and `DEMO_DAY_REGISTRATION_URL` for the three application buttons. Copy `.env.example` to `.env.local` to configure the public email and Instagram URL. Unconfigured social icons link to Contact.
- `public/assets/`: exact SVG exports from existing Figma nodes (Main_logo, black/purple dimensional logo, arrow, email, Instagram), stored locally. Hero uses an SVG with CSS floating motion rather than a WebGL 3D mesh.
- Figma fonts: Inter / SUIT. CSS uses these if installed with Korean/system fallbacks. Add licensed webfont files and @font-face rules to achieve exact typography. No fonts bundled.
- Photos are placeholders until the real media is provided. The photo placeholder caption is localized in Korean.

## Figma reference

https://www.figma.com/design/08UW7EwET78usXx0n8eB8N

The three existing desktop views were read from Figma. Mobile layout, functional routes, the About/Contact/detail drafts, archive position and animation are implementation decisions. Visual browser verification remains pending.

## Review photos

1. Add the archived event in `lib/events.ts` so its year gets a Review route. Edit optional detail copy and confirmed date/venue in `lib/reviews.ts`.
2. Place confirmed original photos in `review-originals/<year>/` (outside `public`, ignored by Git). File names determine gallery order. Optionally use one `cover.jpg` (or another supported extension) as the cover and put descriptive alt text in that year's `alt.json`, keyed by original filename. The cover is excluded from the gallery. You can also set `REVIEW_ORIGINALS_DIR` to a separate originals directory.
3. Run `npm run images:review`. Commit the generated `public/images/review/` assets and `lib/review-images.generated.json`. The script leaves originals untouched and skips files whose generated variants already match the source. Keep original inputs available when regenerating a production gallery.

The existing archive thumbnails serve as the 2024 and 2025 cover sources. Add verified originals to populate each gallery. The listed 2024 date and venue are omitted until confirmed.
