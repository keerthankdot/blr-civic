# Data — status

## boundaries/assembly-constituencies.json
28 Bengaluru Urban AC polygons, `AC_NO`/district-filtered from DataMeet's India-wide AC shapefile
(github.com/datameet/maps, `assembly-constituencies/India_AC.shp`, CC-BY 2.5 India). Cross-checked
against HindustanTimesLabs/shapefiles' Karnataka AC GeoJSON — both give the exact same 28 AC IDs
(150–177) for Bengaluru Urban, only cosmetic name-spelling differences. `acId` is the ECI AC
number (stable since the 2008 delimitation; Karnataka hasn't been re-delimited since).

**Known accuracy gap:** run `npm run validate:boundaries` — it checks all 369 GBA wards' interior
points against the AC boundaries here, using each ward's official `acNo` (from the GBA
notification, an independent source) as ground truth. Current result: **93.0%**, short of the 95%
bar in CLAUDE.md section 8. Both DataMeet's and HT Labs' polygons hit the same ~93% ceiling
independently, so this isn't a bad download — it's real imprecision in the underlying ECI-digitized
2008 boundaries, concentrated around K.R. Pura/Mahadevapura (7 wards) and
Dasarahalli/Rajarajeshwari Nagar/Yeshvanthapura (10 wards), with a handful of scattered singles
elsewhere. Per section 8, this should not ship as the sole source of truth — the UI carries a
visible accuracy disclaimer until either better polygons are sourced or the flagged boundary
segments are manually corrected.

## boundaries/gba-wards.json
All 369 GBA wards, parsed from OpenCity's "Final Wards Map – 369 Wards" KML
(data.opencity.in/dataset/gba-wards-delimitation-2025, notified Nov 19 2025, public domain).
`wardId` is `{Corporation}-{ward_id}` (unique across all 369). Each feature also carries `acNo`/
`acName` from the same notification — this is what `validate-boundaries.mjs` cross-checks against.

## contacts/constituencies.json
All 28 Bengaluru Urban MLAs, sourced from the official KLA PDF (kla.kar.nic.in, "List of Members
with Address and Telephone Numbers," as on 10-11-2025 — newer than the 18-06-2024 version CLAUDE.md
names, since the page now serves an updated edition). Every acId/name/party/email/phone/address was
transcribed from that PDF and cross-checked against the extracted text; emails all follow and match
the `<constituency>.mla@karnataka.gov.in` pattern. `mlaSource` cites the PDF and date.

MP fields: DataMeet's AC shapefile carries each AC's Lok Sabha (PC_NAME) constituency, which lines
up exactly with CLAUDE.md's expectation of ~4-5 seats (Bangalore North/Central/South/Rural,
Chikkballapur). MP names are the 2024-elected winners, confirmed via multiple election-result
sources. **MP contact is only populated for Bangalore Central (P.C. Mohan) and Bangalore South
(Tejasvi Surya)**, verified against their own official office/campaign sites. Bangalore North
(Shobha Karandlaje), Bangalore Rural (C.N. Manjunath), and Chikkballapur (K. Sudhakar) have
`mpContact: null` — sansad.in (the authoritative Lok Sabha member directory) returned HTTP 503 to
every fetch attempt this session, and no independently-verifiable office contact turned up
elsewhere. Don't fabricate one — retry sansad.in later.

## contacts/wards.json
All 369 wards materialized from the boundary file's properties. `wardOfficerName`/
`wardOfficerContact` are null for all of them — no dataset for this exists, it's manual compilation
from GBA/corporation zonal office directories, not attempted this session. `corporatorName`/
`corporatorContact` stay `null` until the GBA election (deferred to Dec 31, 2026 as of writing —
check CLAUDE.md section 3 for the current date before assuming otherwise).

## contacts/police-stations.json
Still empty. No clean open dataset exists — Civic Compass sourced theirs largely via RTI, which is
out of scope for an automated data-sourcing pass. Budget real time for this separately.

## contacts/rwas.json
Still empty. Phase 3, crowdsourced, not a launch blocker (CLAUDE.md section 10).
