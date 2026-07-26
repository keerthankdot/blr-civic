import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { matchConstituency, matchWard } from "@/lib/boundary-lookup";
import { getConstituencyById, getPoliceStationsByJurisdiction, getRwaByAreaRef, getWardById } from "@/lib/contacts";
import { GeocodeError, geocodeAddress } from "@/lib/geocode";
import type { LookupResult } from "@/types/civic";

// CLAUDE.md section 7 (DPDP): the address string is not persisted anywhere by this route —
// it's used only to derive a point, matched, and discarded once the response is sent.
const requestSchema = z.object({
  address: z.string().trim().min(3, "Enter a fuller address").max(300),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  let point;
  try {
    point = await geocodeAddress(parsed.data.address);
  } catch (err) {
    if (err instanceof GeocodeError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    return NextResponse.json({ error: "Geocoding failed unexpectedly" }, { status: 500 });
  }

  const acMatch = matchConstituency(point);
  const wardMatch = matchWard(point);

  const constituency = acMatch ? getConstituencyById(acMatch.featureId) : null;
  const ward = wardMatch ? getWardById(wardMatch.featureId) : null;
  const policeStations = ward ? getPoliceStationsByJurisdiction(ward.wardId) : [];
  const rwa = ward ? getRwaByAreaRef(ward.wardId) : null;

  const result: LookupResult = {
    query: parsed.data.address,
    point,
    constituency,
    ward,
    policeStations,
    rwa,
    needsManualConfirm: point.isApproximate || Boolean(acMatch?.isEdgeMatch) || Boolean(wardMatch?.isEdgeMatch),
  };

  return NextResponse.json(result);
}
