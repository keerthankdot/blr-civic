# Find Your Bengaluru Representative

Address in, elected representative out. See `CLAUDE.md` for the full project brief — read it
before making architectural changes, it documents why Bengaluru's governance data is unusually
unstable right now (no elected corporators, GBA ward re-delimitation, deferred elections).

## Status

Real data is loaded: 28 Bengaluru Urban AC polygons, all 369 GBA ward polygons, all 28 MLAs (name,
party, official email/phone/address, sourced from the KLA PDF), and MPs for all 5 covering Lok
Sabha seats (contact details for 2 of 5 — see `src/data/README.md`). Police stations and RWAs are
still empty — no clean open dataset exists for either, per CLAUDE.md sections 4 and 10.

**Does not yet clear the launch bar.** `npm run validate:boundaries` cross-checks the AC polygons
against all 369 wards' officially-notified AC assignments and currently gets **93.0%**, short of
the 95% threshold in CLAUDE.md section 8. This isn't a bad download — a second, independent AC
boundary source (HT Labs) hits the same ~93% ceiling — it's real imprecision in the underlying
2008-era ECI-digitized boundaries. See `src/data/README.md` for exactly which areas are affected.
The UI shows a visible accuracy disclaimer until this is resolved (better polygons, or manual
correction of the flagged segments).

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

Follow the validation gate in `CLAUDE.md` section 8 — do not skip it.

1. **Close the AC boundary accuracy gap** (93.0% → 95%+): either source higher-precision polygons
   for the K.R. Pura/Mahadevapura and Dasarahalli/RR Nagar/Yeshvanthapura areas, or manually correct
   the flagged segments. Re-run `npm run validate:boundaries` after any change.
2. Source ward officer, police station, and RWA contact data — all still empty/partial.
3. Benchmark the geocoder against ~100 real Bengaluru addresses once `GOOGLE_MAPS_API_KEY` is set
   (not done yet — needs a key).
4. Replace the draft `src/app/privacy/page.tsx` with a reviewed privacy policy.
5. Verify a sample of the `<constituency>.mla@karnataka.gov.in` emails are live/monitored.
