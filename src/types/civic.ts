import type { Feature, MultiPolygon, Polygon } from "geojson";

export type BoundaryFeature = Feature<Polygon | MultiPolygon>;

export interface Constituency {
  acId: string;
  acName: string;
  district: string;
  mlaName: string | null;
  mlaParty: string | null;
  mlaEmail: string | null;
  mlaPhone: string | null;
  mlaOfficeAddress: string | null;
  /** Source citation, e.g. the KLA PDF, shown next to MLA contact info per CLAUDE.md section 7. */
  mlaSource: string | null;
  mpName: string | null;
  mpConstituency: string | null;
  mpContact: string | null;
}

export type Corporation = "Bengaluru Central" | "Bengaluru North" | "Bengaluru East" | "Bengaluru West" | "Bengaluru South";

export interface Ward {
  wardId: string;
  wardName: string;
  corporation: Corporation;
  wardOfficerName: string | null;
  wardOfficerContact: string | null;
  /**
   * Deliberately null until GBA elections happen (deferred to Dec 31, 2026 as of writing).
   * Do not populate with fabricated or stale pre-2020 data. See CLAUDE.md section 3.
   */
  corporatorName: null;
  corporatorContact: null;
}

export type PoliceStationType = "law_and_order" | "traffic";

export interface PoliceStation {
  stationId: string;
  name: string;
  type: PoliceStationType;
  contact: string | null;
  jurisdictionRef: string;
}

export interface RwaContact {
  rwaId: string;
  name: string;
  contact: string | null;
  areaRef: string;
  claimed: boolean;
}

export interface GeocodedPoint {
  lat: number;
  lng: number;
  formattedAddress: string;
  /** True when the geocoder returned a low-precision match (e.g. locality-level, not rooftop). */
  isApproximate: boolean;
}

export interface LookupResult {
  query: string;
  point: GeocodedPoint;
  constituency: Constituency | null;
  ward: Ward | null;
  policeStations: PoliceStation[];
  rwa: RwaContact | null;
  /**
   * True when the matched point sits within a small buffer of an AC or ward boundary edge,
   * where source-polygon imprecision (see CLAUDE.md section 8) makes the assignment less certain.
   * Drives the "confirm your constituency" UI prompt.
   */
  needsManualConfirm: boolean;
}
