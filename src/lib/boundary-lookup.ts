import { booleanPointInPolygon, buffer, point } from "@turf/turf";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

import acBoundaries from "@/data/boundaries/assembly-constituencies.json";
import wardBoundaries from "@/data/boundaries/gba-wards.json";
import type { GeocodedPoint } from "@/types/civic";

// Meters. A point that only matches a boundary once the boundary is padded by this much is
// treated as edge-adjacent — CLAUDE.md section 8 flags known imprecision in the source polygons,
// so we surface a manual-confirm prompt instead of asserting false confidence.
const EDGE_BUFFER_METERS = 75;

const acFeatureCollection = acBoundaries as FeatureCollection<Polygon | MultiPolygon>;
const wardFeatureCollection = wardBoundaries as FeatureCollection<Polygon | MultiPolygon>;

export interface BoundaryMatch<Id extends string> {
  featureId: Id;
  isEdgeMatch: boolean;
}

function findMatch<IdKey extends string>(
  collection: FeatureCollection<Polygon | MultiPolygon>,
  geocoded: GeocodedPoint,
  idProperty: IdKey,
): BoundaryMatch<string> | null {
  const pt = point([geocoded.lng, geocoded.lat]);

  for (const feature of collection.features) {
    const id = feature.properties?.[idProperty];
    if (typeof id !== "string") continue;
    if (booleanPointInPolygon(pt, feature)) {
      return { featureId: id, isEdgeMatch: false };
    }
  }

  // No direct hit — check a small buffer around each polygon to catch near-boundary points
  // that a geocoder's location_type: APPROXIMATE (or source-polygon imprecision) pushed just outside.
  for (const feature of collection.features) {
    const id = feature.properties?.[idProperty];
    if (typeof id !== "string") continue;
    const padded = buffer(feature, EDGE_BUFFER_METERS, { units: "meters" });
    if (padded && booleanPointInPolygon(pt, padded)) {
      return { featureId: id, isEdgeMatch: true };
    }
  }

  return null;
}

export function matchConstituency(geocoded: GeocodedPoint): BoundaryMatch<string> | null {
  return findMatch(acFeatureCollection, geocoded, "acId");
}

export function matchWard(geocoded: GeocodedPoint): BoundaryMatch<string> | null {
  return findMatch(wardFeatureCollection, geocoded, "wardId");
}
