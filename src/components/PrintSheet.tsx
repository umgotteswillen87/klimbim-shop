import {
  berechneSumme,
  fmtDatum,
  fmtDauer,
  fmtEuro,
  fmtKm,
  pauschaleProTag,
  type Period,
  type PersonProfil,
  type Trip,
} from "@/lib/pendler";

interface Props {
  trips: Trip[];
  profile: PersonProfil[];
  period: Period;
}

// Die für das Finanzamt optimierte, druckbare Aufstellung.
// Eine gemeinsame Tabelle (Spalte „Person") mit Teilsummen je Person.
export default function PrintSheet({ trips, profile, period }: Props) {
  const sortiert = [...trips].sort(
    (a, b) => a.datum.localeCompare(b.datum) || a.personId.localeCompare(b.personId)
  );
  const gesamt = berechneSumme(trips);
  const jahr = (period.endDatum || period.startDatum).slice(0, 4);
  const nameVon = (id: string) => profile.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="print-sheet mx-auto max-w-[820px] bg-card p-8 text-sm text-foreground">
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="text-xl font-bold">
          Aufstellung der Fahrten zur Pendlerpauschale
        </h1>
        <p className="text-muted-foreground">
          Entfernungspauschale {jahr} (§ 9 Abs. 1 Satz 3 Nr. 4 EStG)
        </p>

        <div className="mt-3">
          <span className="text-muted-foreground">Zeitraum: </span>
          <span className="font-medium">
            {fmtDatum(period.startDatum)} – {fmtDatum(period.endDatum)}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-4">
          {profile.map((p) => (
            <div key={p.id} className="rounded border border-border p-2 text-[12px]">
              <div className="font-semibold">{p.name}</div>
              <div>
                <span className="text-muted-foreground">Wohnung: </span>
                {p.vonAdresse || "—"}
              </div>
              <div>
                <span className="text-muted-foreground">Tätigkeitsstätte: </span>
                {p.nachAdresse || "—"}
              </div>
            </div>
          ))}
        </div>
      </header>

      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b-2 border-foreground/70 text-left">
            <th className="py-1 pr-2">Nr.</th>
            <th className="py-1 pr-2">Person</th>
            <th className="py-1 pr-2">Datum</th>
            <th className="py-1 pr-2">Von</th>
            <th className="py-1 pr-2">Nach</th>
            <th className="py-1 pr-2 text-right">Einf. (km)</th>
            <th className="py-1 pr-2 text-right">Gefahren (km)</th>
            <th className="py-1 pr-2 text-right">Fahrzeit</th>
            <th className="py-1 pr-0 text-right">Pauschale</th>
          </tr>
        </thead>
        <tbody>
          {sortiert.map((t, i) => (
            <tr key={t.id} className="border-b border-border">
              <td className="py-1 pr-2 tabular-nums">{i + 1}</td>
              <td className="py-1 pr-2">{nameVon(t.personId)}</td>
              <td className="py-1 pr-2 whitespace-nowrap">{fmtDatum(t.datum)}</td>
              <td className="py-1 pr-2">{t.von}</td>
              <td className="py-1 pr-2">{t.nach}</td>
              <td className="py-1 pr-2 text-right tabular-nums">{fmtKm(t.einfacheKm)}</td>
              <td className="py-1 pr-2 text-right tabular-nums">{fmtKm(t.gefahreneKm)}</td>
              <td className="py-1 pr-2 text-right tabular-nums whitespace-nowrap">
                {fmtDauer(t.fahrzeitMin)}
              </td>
              <td className="py-1 pr-0 text-right tabular-nums">
                {fmtEuro(pauschaleProTag(t.einfacheKm))}
              </td>
            </tr>
          ))}
          {sortiert.length === 0 && (
            <tr>
              <td colSpan={9} className="py-4 text-center text-muted-foreground">
                Noch keine Fahrten erfasst.
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          {profile.map((p) => {
            const s = berechneSumme(trips.filter((t) => t.personId === p.id));
            if (s.arbeitstage === 0) return null;
            return (
              <tr key={p.id} className="border-t border-foreground/40 font-medium">
                <td className="py-1.5 pr-2" colSpan={5}>
                  Summe {p.name} ({s.arbeitstage} Arbeitstage)
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {fmtKm(s.summeEinfacheKm)}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {fmtKm(s.summeGefahreneKm)}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums whitespace-nowrap">
                  {fmtDauer(s.summeFahrzeitMin)}
                </td>
                <td className="py-1.5 pr-0 text-right tabular-nums">
                  {fmtEuro(s.pauschale)}
                </td>
              </tr>
            );
          })}
          <tr className="border-t-2 border-foreground/70 font-bold">
            <td className="py-2 pr-2" colSpan={5}>
              Gesamt ({gesamt.arbeitstage} Arbeitstage)
            </td>
            <td className="py-2 pr-2 text-right tabular-nums">
              {fmtKm(gesamt.summeEinfacheKm)}
            </td>
            <td className="py-2 pr-2 text-right tabular-nums">
              {fmtKm(gesamt.summeGefahreneKm)}
            </td>
            <td className="py-2 pr-2 text-right tabular-nums whitespace-nowrap">
              {fmtDauer(gesamt.summeFahrzeitMin)}
            </td>
            <td className="py-2 pr-0 text-right tabular-nums">
              {fmtEuro(gesamt.pauschale)}
            </td>
          </tr>
        </tfoot>
      </table>

      <div className="mt-3 text-[11px] text-muted-foreground">
        Berechnung der Entfernungspauschale je Arbeitstag: 0,30 € je km für die ersten
        20 km der einfachen Entfernung, 0,38 € je km ab dem 21. km. Maßgeblich ist die
        einfache Entfernung zwischen Wohnung und erster Tätigkeitsstätte.
      </div>

      <div className="mt-12 grid grid-cols-2 gap-8 text-[12px]">
        <div>
          <div className="border-t border-foreground/60 pt-1">Ort, Datum</div>
        </div>
        <div>
          <div className="border-t border-foreground/60 pt-1">Unterschrift</div>
        </div>
      </div>
    </div>
  );
}
