// Cross-validates the AC boundary polygons against an independent ground truth: every GBA ward
// carries an official `acNo` from the same Nov 2025 GBA notification (see src/data/README.md).
// For each ward, we take a point guaranteed to sit inside that ward's polygon and check whether
// our AC boundary lookup assigns it to the AC the notification says it belongs to.
//
// This substitutes for (and is stricter than) hand-picking ~20 addresses per CLAUDE.md section 8,
// since it checks all 369 wards instead of a handful. Run after touching AC boundary data:
//   npm run validate:boundaries
import { readFileSync } from "fs";
import { booleanPointInPolygon, pointOnFeature, buffer } from "@turf/turf";

const EDGE_BUFFER_METERS = 75;

const ac = JSON.parse(readFileSync("src/data/boundaries/assembly-constituencies.json", "utf8"));
const wards = JSON.parse(readFileSync("src/data/boundaries/gba-wards.json", "utf8"));

function matchAc(pt) {
  for (const f of ac.features) {
    if (booleanPointInPolygon(pt, f)) return f.properties.acId;
  }
  for (const f of ac.features) {
    const padded = buffer(f, EDGE_BUFFER_METERS, { units: "meters" });
    if (padded && booleanPointInPolygon(pt, padded)) return `${f.properties.acId} (edge)`;
  }
  return null;
}

let correct = 0;
const mismatches = [];

for (const w of wards.features) {
  const interior = pointOnFeature(w);
  const expected = String(w.properties.acNo);
  const got = matchAc(interior);
  const gotBase = got?.replace(" (edge)", "") ?? null;
  if (gotBase === expected) {
    correct++;
  } else {
    mismatches.push({ ward: w.properties.wardName, corporation: w.properties.corporation, expectedAcId: expected, gotAcId: got ?? "NO MATCH" });
  }
}

const accuracy = (100 * correct / wards.features.length).toFixed(1);
console.log(`Total wards checked: ${wards.features.length}`);
console.log(`Correct AC assignment: ${correct} (${accuracy}%)`);
console.log(`Threshold from CLAUDE.md section 8: 95.0%`);
console.log(accuracy >= 95 ? "PASS" : "FAIL — do not ship without addressing this (see CLAUDE.md section 8)");

if (mismatches.length) {
  console.log(`\n${mismatches.length} mismatches:`);
  mismatches.forEach((m) => console.log(JSON.stringify(m)));
}
