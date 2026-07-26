# Find Your Bengaluru Representative

Address in, elected representative out. See `CLAUDE.md` for the full project brief — read it
before making architectural changes, it documents why Bengaluru's governance data is unusually
unstable right now (no elected corporators, GBA ward re-delimitation, deferred elections).

## Status

Scaffold only. The app runs and the full pipeline (geocode → point-in-polygon → contact join) is
wired end to end, but **no real boundary or contact data has been loaded yet** — every file in
`src/data/` is an empty placeholder. See `src/data/README.md` for what to source and from where.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in GOOGLE_MAPS_API_KEY
npm run dev
```

## Architecture

- `src/lib/geocode.ts` — Google Maps Geocoding, biased to Bengaluru. Does not cache; per CLAUDE.md
  section 5, a locality/pincode gazetteer cache should sit above this, not a raw-response cache
  (Google's terms limit storing raw geocode results).
- `src/lib/boundary-lookup.ts` — Turf.js `booleanPointInPolygon` against the AC and ward
  GeoJSON separately (they don't align — see CLAUDE.md section 3). Falls back to a small buffered
  check near polygon edges and flags the result as needing manual confirmation.
- `src/lib/contacts.ts` — joins matched AC/ward IDs to the contact tables in `src/data/contacts/`.
- `src/app/api/lookup/route.ts` — orchestrates the above, doesn't persist the submitted address.
- `src/app/page.tsx` — address form + results UI.

## Before this can go live

Follow the validation gate in `CLAUDE.md` section 8 — do not skip it. In short:

1. Load real AC (28) and GBA ward (369) polygons into `src/data/boundaries/`.
2. Load real MLA/MP/ward-officer/police contact data into `src/data/contacts/`.
3. Test 20+ known addresses (including RR Nagar, which spans three corporations) and confirm
   ≥95% correct AC assignment before shipping.
4. Benchmark the geocoder against ~100 real Bengaluru addresses.
5. Replace the draft `src/app/privacy/page.tsx` with a reviewed privacy policy.
