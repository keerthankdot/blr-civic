export default function PrivacyPolicy() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="text-sm text-zinc-500">
        DRAFT — placeholder pending legal review. This page must be finalized before launch per the
        project&apos;s DPDP compliance requirement.
      </p>

      <h2 className="mt-4 text-lg font-semibold">What we collect</h2>
      <p className="text-sm">
        When you enter an address to look up your representatives, that address is sent to our
        server and to our geocoding provider (Google Maps Geocoding API) to resolve it to a
        location. We do not store the address you enter, and it is not linked to your identity.
      </p>

      <h2 className="mt-4 text-lg font-semibold">What we don&apos;t do</h2>
      <ul className="list-inside list-disc text-sm">
        <li>We do not retain a history of lookups tied to you.</li>
        <li>We do not use your address for anything other than this one lookup.</li>
        <li>We do not sell or share your address with third parties beyond the geocoding request needed to answer your query.</li>
      </ul>

      <h2 className="mt-4 text-lg font-semibold">Representative contact data</h2>
      <p className="text-sm">
        MLA and MP contact details shown on this site are sourced from official public records
        (the Karnataka Legislative Assembly member directory and Lok Sabha / PRS records), which
        are already public information published by the concerned authorities.
      </p>

      <p className="mt-8 text-xs text-zinc-400">
        This is a placeholder. Ascnd Technologies must publish a reviewed policy — covering the
        DPDP Act 2023 obligations described in CLAUDE.md section 7 — before this site accepts real
        user traffic.
      </p>
    </div>
  );
}
