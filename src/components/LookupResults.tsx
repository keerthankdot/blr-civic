import type { LookupResult } from "@/types/civic";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <p className="text-sm">
      <span className="text-zinc-500">{label}: </span>
      <span className={value ? "" : "italic text-zinc-400"}>{value ?? "not sourced yet"}</span>
    </p>
  );
}

export function LookupResults({ result }: { result: LookupResult }) {
  return (
    <div className="flex w-full flex-col gap-4">
      {result.needsManualConfirm && (
        <div className="rounded-lg border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          This address is close to a constituency or ward boundary, or the geocoder returned an
          approximate match. Please confirm the details below look right for your home.
        </div>
      )}

      <p className="text-sm text-zinc-500">Matched to: {result.point.formattedAddress}</p>

      <p className="text-xs text-zinc-400">
        Constituency boundary data currently checks out at ~93% accuracy against an independent
        cross-check (see <code>npm run validate:boundaries</code>), short of our 95% bar — most
        errors cluster around the K.R. Pura/Mahadevapura and Dasarahalli/RR Nagar/Yeshvanthapura
        areas. If this matters for something formal, double-check against the official sources
        cited above.
      </p>

      <Card title="Assembly Constituency & MLA">
        {result.constituency ? (
          <div className="flex flex-col gap-1">
            <Field label="Constituency" value={result.constituency.acName} />
            <Field label="MLA" value={result.constituency.mlaName} />
            <Field label="Party" value={result.constituency.mlaParty} />
            <Field label="Email" value={result.constituency.mlaEmail} />
            <Field label="Phone" value={result.constituency.mlaPhone} />
            <Field label="Office" value={result.constituency.mlaOfficeAddress} />
            {result.constituency.mlaSource && (
              <p className="mt-1 text-xs text-zinc-400">Source: {result.constituency.mlaSource}</p>
            )}
          </div>
        ) : (
          <p className="text-sm italic text-zinc-400">
            No constituency boundary data loaded yet — see src/data/README.md.
          </p>
        )}
      </Card>

      <Card title="Member of Parliament">
        {result.constituency?.mpName ? (
          <div className="flex flex-col gap-1">
            <Field label="MP" value={result.constituency.mpName} />
            <Field label="Lok Sabha constituency" value={result.constituency.mpConstituency} />
            <Field label="Contact" value={result.constituency.mpContact} />
          </div>
        ) : (
          <p className="text-sm italic text-zinc-400">Not sourced yet.</p>
        )}
      </Card>

      <Card title="GBA Ward">
        {result.ward ? (
          <div className="flex flex-col gap-1">
            <Field label="Ward" value={result.ward.wardName} />
            <Field label="Corporation" value={result.ward.corporation} />
            <Field label="Ward officer" value={result.ward.wardOfficerName} />
            <Field label="Officer contact" value={result.ward.wardOfficerContact} />
            <p className="mt-1 text-xs text-zinc-400">
              No elected corporator exists as of writing — Bengaluru has had no elected municipal
              council since 2020. This field stays blank until the deferred GBA election happens.
            </p>
          </div>
        ) : (
          <p className="text-sm italic text-zinc-400">
            No ward boundary data loaded yet — see src/data/README.md.
          </p>
        )}
      </Card>

      <Card title="Police Stations">
        {result.policeStations.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {result.policeStations.map((s) => (
              <li key={s.stationId} className="text-sm">
                {s.name} ({s.type === "law_and_order" ? "Law & Order" : "Traffic"}) —{" "}
                {s.contact ?? "contact not sourced yet"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm italic text-zinc-400">Not sourced yet.</p>
        )}
      </Card>

      <Card title="Resident Welfare Association">
        {result.rwa ? (
          <Field label={result.rwa.name} value={result.rwa.contact} />
        ) : (
          <p className="text-sm italic text-zinc-400">
            No RWA on file for this area yet — this is a crowdsourced, phase 3 feature.
          </p>
        )}
      </Card>
    </div>
  );
}
