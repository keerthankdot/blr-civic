# Data — currently empty placeholders

Every file in `boundaries/` and `contacts/` is an intentional empty stub. No MLA, ward officer,
police station, or contact data has been fabricated or guessed. Populate from the sources listed
in the root `CLAUDE.md`, section 4, in priority order. Do not ship section 8's validation gate
without real data in place.

## boundaries/assembly-constituencies.json
FeatureCollection, one Feature per Bengaluru Urban AC (28 total). Each `Feature.properties` must
carry `acId` matching `contacts/constituencies.json`. Source: DataMeet, cross-checked against
HindustanTimesLabs/shapefiles.

## boundaries/gba-wards.json
FeatureCollection, one Feature per GBA ward (369 total, Nov 19 2025 final notification — not the
368-ward draft or any pre-2025 ward count). Each `Feature.properties` must carry `wardId` matching
`contacts/wards.json`. Source: OpenCity ("GBA Wards Delimitation 2025") or bharatlas.com mirror.

## contacts/constituencies.json
Array of `Constituency` (see `src/types/civic.ts`). Source MLA name/party/email/phone/office from
the official KLA PDF (kla.kar.nic.in/assembly/member/16membersaddress_eng.pdf). Set `mlaSource` to
a citation string shown in the UI, e.g. `"Karnataka Legislative Assembly, as on 18-06-2024"`. MP
fields come from the Lok Sabha site / PRS Legislative Research, joined by which of the ~4 Bengaluru
LS seats the AC falls under.

## contacts/wards.json
Array of `Ward` (see `src/types/civic.ts`). `wardOfficerName`/`wardOfficerContact` are expected to
be partially null — no single clean dataset exists, this is manual compilation from GBA/corporation
zonal office directories. `corporatorName`/`corporatorContact` must stay `null` until the GBA
election (deferred to Dec 31, 2026 as of writing — check CLAUDE.md section 3 for the current date
before assuming otherwise). Never backfill these from the pre-2020 corporator list.

## contacts/police-stations.json
Array of `PoliceStation`. No clean open dataset — Civic Compass sourced theirs largely via RTI.
Budget real time for this.

## contacts/rwas.json
Array of `RwaContact`. Phase 3, crowdsourced, not a launch blocker (CLAUDE.md section 10).
