import type { GeocodedPoint } from "@/types/civic";

// Rough bounding box for Bengaluru Urban district, used to bias/restrict geocoding results
// so we don't silently resolve an ambiguous address (e.g. a street name that repeats in
// another city) to the wrong state entirely.
const BENGALURU_BOUNDS = {
  southwest: { lat: 12.75, lng: 77.35 },
  northeast: { lat: 13.2, lng: 77.85 },
};

const LOW_PRECISION_TYPES = new Set(["locality", "sublocality", "postal_code", "administrative_area_level_3"]);

export class GeocodeError extends Error {}

interface GoogleGeocodeResult {
  formatted_address: string;
  geometry: {
    location: { lat: number; lng: number };
    location_type: "ROOFTOP" | "RANGE_INTERPOLATED" | "GEOMETRIC_CENTER" | "APPROXIMATE";
  };
  types: string[];
}

interface GoogleGeocodeResponse {
  status: string;
  error_message?: string;
  results: GoogleGeocodeResult[];
}

/**
 * Geocodes a free-text address via the Google Maps Geocoding API, biased to Bengaluru.
 *
 * Google's terms generally forbid permanent storage of raw geocode results beyond a 30-day
 * cache (see CLAUDE.md section 5) — callers must not persist the returned point indefinitely.
 * This function does no caching itself; the locality/pincode gazetteer cache described in
 * CLAUDE.md section 5 belongs in a layer above this, keyed on normalized locality/pincode
 * rather than raw user input, so it isn't caching Google's response data directly.
 */
export async function geocodeAddress(address: string): Promise<GeocodedPoint> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new GeocodeError("GOOGLE_MAPS_API_KEY is not set");
  }

  const params = new URLSearchParams({
    address: `${address}, Bengaluru, Karnataka, India`,
    key: apiKey,
    region: "in",
    bounds: `${BENGALURU_BOUNDS.southwest.lat},${BENGALURU_BOUNDS.southwest.lng}|${BENGALURU_BOUNDS.northeast.lat},${BENGALURU_BOUNDS.northeast.lng}`,
    components: "country:IN|administrative_area:Karnataka",
  });

  const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`);
  if (!res.ok) {
    throw new GeocodeError(`Geocoding request failed with status ${res.status}`);
  }

  const data = (await res.json()) as GoogleGeocodeResponse;
  if (data.status === "ZERO_RESULTS") {
    throw new GeocodeError("No match found for this address");
  }
  if (data.status !== "OK") {
    throw new GeocodeError(data.error_message ?? `Geocoding failed: ${data.status}`);
  }

  const top = data.results[0];
  const isApproximate =
    top.geometry.location_type !== "ROOFTOP" || top.types.some((t) => LOW_PRECISION_TYPES.has(t));

  return {
    lat: top.geometry.location.lat,
    lng: top.geometry.location.lng,
    formattedAddress: top.formatted_address,
    isApproximate,
  };
}
