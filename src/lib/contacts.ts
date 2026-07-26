import constituencyContacts from "@/data/contacts/constituencies.json";
import policeStations from "@/data/contacts/police-stations.json";
import rwaContacts from "@/data/contacts/rwas.json";
import wardContacts from "@/data/contacts/wards.json";
import type { Constituency, PoliceStation, RwaContact, Ward } from "@/types/civic";

const constituencies = constituencyContacts as Constituency[];
const wards = wardContacts as Ward[];
const stations = policeStations as PoliceStation[];
const rwas = rwaContacts as RwaContact[];

export function getConstituencyById(acId: string): Constituency | null {
  return constituencies.find((c) => c.acId === acId) ?? null;
}

export function getWardById(wardId: string): Ward | null {
  return wards.find((w) => w.wardId === wardId) ?? null;
}

export function getPoliceStationsByJurisdiction(jurisdictionRef: string): PoliceStation[] {
  return stations.filter((s) => s.jurisdictionRef === jurisdictionRef);
}

export function getRwaByAreaRef(areaRef: string): RwaContact | null {
  return rwas.find((r) => r.areaRef === areaRef) ?? null;
}
