# CLAUDE.md — Bengaluru "Find Your Representative" Civic-Tech Site

Project owner: Keerthan, Ascnd Technologies.
This file is the operating brief for Claude Code. Read fully before writing code.

---

## 1. What we are building

A website. User enters home address in Bengaluru. Site returns:

1. Their assembly constituency (AC)
2. Their MLA: name, party, official email, phone, office address
3. Their GBA ward (new 369-ward system) and the ward officer / grievance nodal officer for that ward (NOT a corporator, see section 3)
4. Their local police station (law and order + traffic)
5. Their MP
6. RWA contact, if available (phase 3, likely crowdsourced)

Core mechanic: address → lat/long (geocoding API) → point-in-polygon match against two separate boundary sets (AC polygons, GBA ward polygons) → join to contact tables.

## 2. Why this exists / competitive position

Confirmed via research (July 2026):

- **MyNeta (myneta.com)** is a civic-issue-reporting app live only in Pune, Pimpri-Chinchwad, Mumbai. Not in Bengaluru. Do not clone its issue-reporting/escalation UX for v1, that is not our wedge and adds scope.
- **Zen Citizen "Civic Compass"** (civic-compass.zencitizen.in) is the closest Bengaluru tool. It is **office/jurisdiction-first**: returns GBA corporation, zone, ward, BDA layout, BESCOM/BWSSB divisions, nearby police stations. It does **not** surface the elected MLA or MP.
- **BBMP/GBA Sahaaya, Namma Bengaluru**: government grievance apps, issue-reporting only, no representative directory, known reliability problems.
- **B.PAC "Know Your Corporator"**: stale, built for 2020 polls.

**Our wedge: representative-first, not office-first.** Nobody in Bengaluru returns "here is your actual elected MLA and how to reach them" as the primary result. Build that first. Everything else is secondary.

## 3. Critical constraint: Bengaluru governance is in flux. Read this before designing the data model.

- BBMP was abolished. Replaced by **Greater Bengaluru Authority (GBA)**, in force since May 15, 2025, BBMP ceased Sept 2, 2025.
- 5 city corporations now exist: Bengaluru Central, North, East, West, South.
- Wards were re-delimited: **369 wards** (final notification Nov 19, 2025). Do not use the 368-ward draft or the 198/225/243-ward older versions for current-day ward assignment. Use them only if building a historical/legacy view.
- **There are currently NO elected corporators.** Bengaluru has had no elected municipal council since September 2020. The city is run by an Administrator (Chief Commissioner) plus corporation commissioners. Mayor/Deputy Mayor posts vacant since Sept 2, 2025.
- GBA elections have been repeatedly deferred by the Supreme Court: June 30, 2026 deadline → extended to Aug 31, 2026 → **now extended to Dec 31, 2026**, citing the ongoing electoral roll revision (SIR).
- **Do not build a "corporator" contact field expecting to populate it at launch.** There is no one to put in it. Build the schema field, leave it null, backfill after the (now Dec 2026) polls actually happen. Check again at build time, this date has moved three times already.
- Some assembly constituencies span multiple corporations (e.g. RR Nagar spans South, West, North). AC and ward boundaries do NOT align. This is why we need two separate polygon lookups, not one.

## 4. Data sources (use these, in this priority order)

### AC (assembly constituency) boundaries
- Primary: DataMeet — projects.datameet.org/maps/assembly-constituencies/ (free, geojson/shapefile, ECI-derived)
- Alternative/cross-check: Hindustan Times Labs — github.com/HindustanTimesLabs/shapefiles (KML+GeoJSON, scraped directly from ECI)
- **Known issue**: DataMeet's own docs admit "some assembly constituency names seem to be incorrect or missing" and boundary shift. Do not trust blindly. Validate (see section 8).

### GBA ward boundaries (369 wards)
- Primary: OpenCity — data.opencity.in, dataset "GBA Wards Delimitation 2025," public domain license, "Final Wards Map – 369 Wards" KML (notified Nov 19, 2025), last updated Jan 7, 2026 with population/name corrections.
- Mirror with more export formats: bharatlas.com (GeoJSON / KML / Shapefile / Parquet), also has a 5-corporation polygon layer.
- Older versions (243-ward 2022 draft, 198-ward 2009) available on bharatlas/DataMeet if a legacy view is ever needed. Do not use for current-day lookups.

### MLA contact data
- Primary: Karnataka Legislative Assembly official PDF — kla.kar.nic.in/assembly/member/16membersaddress_eng.pdf ("List of Members with Address and Telephone Numbers," as on 18-06-2024). Contains name, constituency, address, mobile, landline, party, and official email in the pattern `<constituency>.mla@karnataka.gov.in`.
  - **Sourced 2026-07-26**: the URL now serves a newer edition dated 10-11-2025. All 28 Bengaluru
    Urban MLAs transcribed into `src/data/contacts/constituencies.json` — see `src/data/README.md`.
- Mirrored on OpenCity (data.opencity.in) if the .kar.nic.in PDF link breaks.
- Cross-check / enrich: MyNeta.info (ADR/National Election Watch) for affidavit data. ECI ECINET "Know Your Candidate" module.
- Bengaluru Urban district has exactly **28 assembly constituencies**.

### MP contact data
- Lok Sabha official site + PRS Legislative Research. Bengaluru is covered by ~4 LS seats (North, Central, South, Rural, Chikkaballapur edge).
  - **Sourced 2026-07-26**: confirmed exactly 5 covering seats (North, Central, South, Rural,
    Chikkballapur), all 2024-elected names populated. Only 2 of 5 (Bangalore Central, Bangalore
    South) have a verified contact — sansad.in, the authoritative member directory, returned HTTP
    503 to every fetch attempt this session. Retry it before assuming the other 3 can't be sourced.

### Ward officer / police / RWA
- Ward officer: GBA/corporation zonal office directories. No single clean dataset, expect manual compilation.
- Police stations: Civic Compass proved this is sourceable, largely via RTI. Budget time for this, it is not a clean open dataset.
- RWA: no central registry exists. This is a phase 3 crowdsourced feature, not a launch blocker.

## 5. Tech stack

- **Boundary matching**: Turf.js, `booleanPointInPolygon`. Standard pattern: geocode address → point → test against AC polygon set → test against ward polygon set (two separate joins, not one).
- **Geocoding API**: **decided 2026-07-26 — Google Maps Geocoding**, wired in `src/lib/geocode.ts` (see section 9). Candidates considered:
  - Ola Maps (Krutrim): India-tuned, large free tier (up to 500K calls/month per some plans). Try first given cost.
  - Google Maps Geocoding API: best raw accuracy for messy Indian addresses. India-specific pricing ~$1.50/1,000 after 10K free/month (post-2025 pricing). Note: results generally cannot be stored permanently beyond 30-day caching under Google's terms, this affects caching architecture.
  - MapmyIndia/Mappls: mature Indian provider, custom pricing, strong local POI coverage.
  - Mapbox: $0.75/1,000 temporary, $5/1,000 for permanent storage rights.
- **Caching**: Bengaluru's locality/pincode set is finite. Pre-geocode a locality/pincode/landmark gazetteer once, cache it, and only fall back to live geocoding for addresses that miss the gazetteer. This is the single biggest cost lever, build it in from day one, don't bolt it on later.

## 6. Data model (minimum viable schema)

```
Constituency (AC)
  - ac_id, ac_name, district, polygon (geojson)
  - mla_name, mla_party, mla_email, mla_phone, mla_office_address
  - mp_name, mp_contact (joined via LS constituency mapping)

Ward (GBA, 369)
  - ward_id, ward_name, corporation (Central/North/East/West/South), polygon (geojson)
  - ward_officer_name, ward_officer_contact (nullable until sourced)
  - corporator_name, corporator_contact (NULL, do not populate until post-election, see section 3)

PoliceStation
  - station_id, name, type (law_and_order | traffic), contact, jurisdiction reference

RWA (phase 3)
  - rwa_id, name, contact, area reference, claimed (bool, for crowdsource verification)

Lookup log (if stored at all)
  - only what's needed for caching, see section 7 on data retention
```

## 7. Legal / privacy (India, DPDP Act 2023)

- Publishing MLA/MP official contact info (from the official KLA PDF, an already-public government source) is low risk. "Publicly available" personal data made public by the individual/entity is exempt under DPDP. Cite the official source when displaying it.
- Do not scrape or publish officials' **personal** (non-official) numbers if encountered. Stick to official channels.
- **User-entered address IS personal data under DPDP.** Minimize collection: don't store user addresses beyond what caching requires, get consent if you store anything, publish a privacy policy, don't retain lookup history tied to identifiable users without a stated reason.
- DPDP Rules were notified 2025, Data Protection Board being constituted 2026, enforcement is ramping. Build privacy-by-design now rather than retrofitting.

## 8. Validation gate before launch (do not skip)

1. Convert AC and ward source files to GeoJSON.
2. Test ~20+ known Bengaluru addresses spanning multiple ACs and wards (include addresses near AC/ward borders, and the AC known to span multiple corporations — RR Nagar).
3. **Threshold: ≥95% correct AC assignment on the test set.** Below that, do not ship, source better polygons or add a manual-confirm step in the UI first.
   - **Status as of 2026-07-26**: `npm run validate:boundaries` (a 369-ward cross-check against
     each ward's officially-notified AC, used in place of hand-picking 20 addresses) reports
     **93.0%**. A second, independent AC boundary source hits the same ceiling, so this is real
     imprecision in the underlying 2008 ECI-digitized boundaries, not a bad download — see
     `src/data/README.md` for the affected areas. Gate not yet cleared; UI carries a visible
     accuracy disclaimer in the meantime.
4. Verify a sample of the `<constituency>.mla@karnataka.gov.in` emails are live/monitored, not just present in the PDF.
5. Benchmark the chosen geocoder against ~100 real Bengaluru addresses (include apartment complexes, layout-only addresses, and landmark-based addresses, these are common failure modes for Indian geocoding).

## 9. Open decisions (need Keerthan's call before or during build, do not silently assume)

- ~~Final geocoder choice~~ **Decided 2026-07-26: Google Maps Geocoding**, not the Ola-first
  recommendation below. Wired in `src/lib/geocode.ts`; not yet benchmarked against the 100-address
  set since no `GOOGLE_MAPS_API_KEY` has been supplied yet. (Original recommendation for reference:
  start with Ola Maps for cost, fall back to Google if mis-geocode rate exceeds 10%.)
- ~~Manual "confirm your constituency" step~~ **Decided/implemented 2026-07-26**: the UI shows a
  dynamic edge-boundary confirm banner (`needsManualConfirm`) plus a permanent accuracy disclaimer
  given the 93% validation-gate result in section 8.
- ~~Whether v1 includes police stations and MP at launch vs. MLA-only first~~ **Decided
  2026-07-26: full stack at launch** (AC/MLA + ward/ward-officer + police + MP together), not the
  MLA-first fast-follow recommendation. Police station and RWA data remain unsourced regardless —
  no clean open dataset exists for either (see `src/data/README.md`), so this is a real gap against
  the "full stack" decision until it's sourced, not a MLA-only launch by choice.
- Domain/brand name: still open. Do not use "MyNeta" or confusingly similar names, it is a
  registered trademark (Citizen First Technologies Pvt. Ltd.) and there's also the unrelated
  ADR-run myneta.info.

## 10. Explicitly out of scope for v1

- Issue reporting / escalation workflow (that's MyNeta's model, not ours, don't rebuild it unless a future phase decides to compete head-on)
- Corporator data (does not exist yet, see section 3)
- RWA directory (no registry exists, phase 3 crowdsource at earliest)
- Any city other than Bengaluru
- Historical/legacy ward boundary views (198/225/243-ward) unless separately requested

## 11. Build principles (Ascnd house rules, apply throughout)

- **Empire State Building**: plan every moving part before laying the first brick. Don't start coding the frontend before the data model and validation gate (section 8) are settled.
- **Creative Challenger, not blind validator**: if a data source turns out unreliable, or a requirement doesn't hold up (e.g. corporator data), say so plainly and propose the fix, don't silently paper over it or silently ship something that looks done but isn't.
- **RDJ rule**: own mistakes, log them, improve. If a boundary mismatch or a bad geocode ships, log it, fix it, don't hide it.
- **Wartime Strategist**: long-term moves only. Don't hardcode the 2025 ward numbers or 2023 MLA list in a way that breaks the next delimitation or election. Structure data so a refresh (new wards, new MLAs, new corporators once elected) is a data update, not a code rewrite.

## 12. Definition of done for v1

- User can enter a Bengaluru address and reliably (≥95% test-set accuracy) get back: their AC, their MLA's name/party/email/phone/office, and a citation of the official KLA source.
- Ward + ward officer lookup works using the 369-ward GBA boundaries (officer contact can be partial/manual-sourced, this is expected).
- No corporator field is populated with fabricated or stale data. Null is correct until the election happens.
- Privacy policy live, user address not retained beyond caching need, DPDP posture documented.

<!-- playbook:start v1 -->
## Coding Playbook (v1)

1. **Plan first.** Task touches 3+ files or scope is unclear: enter plan mode. Write the plan. Wait for approval before editing.
2. **Verify before done.** Run the Verify command in Project Commands. Show its output. Never say "done" without it. No verify command exists: propose one first.
3. **Parallel work.** One git worktree per task. Never two agents on one branch. Max 3-5 sessions.
4. **Learn from errors.** When I correct you, propose a one-line rule for this file. Keep rules short and testable.
5. **Safety.** No skip-permissions. No secrets in code or git. No force push, `reset --hard`, or branch delete without asking. No prod credentials in agent sessions.
6. **Review gate.** Summarize the diff before any commit. Commit and push only when asked.
7. **Scope.** Smallest change that solves the problem. No unrelated refactors.
8. **Simplify pass.** After a big change, remove dead code and duplication you introduced.
<!-- playbook:end -->

<!-- playbook-commands -->
### Project Commands
- Install: npm install
- Dev: npm run dev
- Verify: npm run lint && npm run build
- Single test: TODO
<!-- /playbook-commands -->
