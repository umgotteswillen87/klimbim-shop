import {
  fmtEuro,
  fmtKm,
  fmtDauer,
  berechneSumme,
  type PersonProfil,
  type Trip,
} from "@/lib/pendler";

export default function SummaryCard({
  trips,
  profile,
}: {
  trips: Trip[];
  profile: PersonProfil[];
}) {
  const gesamt = berechneSumme(trips);

  const items = [
    { label: "Arbeitstage", value: String(gesamt.arbeitstage) },
    { label: "Einfache Entfernung gesamt", value: `${fmtKm(gesamt.summeEinfacheKm)} km` },
    { label: "Gefahrene km gesamt", value: `${fmtKm(gesamt.summeGefahreneKm)} km` },
    { label: "Fahrzeit gesamt", value: fmtDauer(gesamt.summeFahrzeitMin) },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map((it) => (
          <div key={it.label}>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {it.label}
            </div>
            <div className="mt-1 text-lg font-semibold tabular-nums">{it.value}</div>
          </div>
        ))}
      </div>

      {/* Aufschlüsselung je Person */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {profile.map((p) => {
          const s = berechneSumme(trips.filter((t) => t.personId === p.id));
          return (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
            >
              <div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">
                  {s.arbeitstage} Tage · {fmtKm(s.summeGefahreneKm)} km gefahren
                </div>
              </div>
              <div className="text-lg font-bold tabular-nums">
                {fmtEuro(s.pauschale)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-1 rounded-lg bg-accent px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-accent-foreground/80">
            Pendlerpauschale gesamt
          </div>
          <div className="text-xs text-accent-foreground/70">
            0,30 €/km bis 20 km · 0,38 €/km ab dem 21. km · je Arbeitstag
          </div>
        </div>
        <div className="text-2xl font-bold tabular-nums text-accent-foreground">
          {fmtEuro(gesamt.pauschale)}
        </div>
      </div>
    </div>
  );
}
