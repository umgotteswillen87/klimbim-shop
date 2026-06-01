import {
  berechneSumme,
  fmtDatum,
  fmtDauer,
  fmtEuro,
  fmtKm,
  pauschaleProTag,
  type Settings,
  type Trip,
} from "@/lib/pendler";

interface Props {
  trips: Trip[];
  settings: Settings;
}

// Die für das Finanzamt optimierte, druckbare Aufstellung.
export default function PrintSheet({ trips, settings }: Props) {
  const s = berechneSumme(trips);
  const sortiert = [...trips].sort((a, b) => a.datum.localeCompare(b.datum));
  const zeitraumVon = sortiert[0]?.datum;
  const zeitraumBis = sortiert[sortiert.length - 1]?.datum;
  const jahr = (zeitraumBis ?? settings.startDatum).slice(0, 4);

  return (
    <div className="print-sheet mx-auto max-w-[820px] bg-card p-8 text-sm text-foreground">
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="text-xl font-bold">
          Aufstellung der Fahrten zur Pendlerpauschale
        </h1>
        <p className="text-muted-foreground">
          Entfernungspauschale {jahr} (§ 9 Abs. 1 Satz 3 Nr. 4 EStG)
        </p>

        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1">
          <div>
            <span className="text-muted-foreground">Name: </span>
            <span className="font-medium">{settings.name || "—"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Zeitraum: </span>
            <span className="font-medium">
              {zeitraumVon ? fmtDatum(zeitraumVon) : "—"}
              {" – "}
              {zeitraumBis ? fmtDatum(zeitraumBis) : "—"}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Wohnung: </span>
            <span className="font-medium">{settings.vonAdresse || "—"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Tätigkeitsstätte: </span>
            <span className="font-medium">{settings.nachAdresse || "—"}</span>
          </div>
        </div>
      </header>

      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b-2 border-foreground/70 text-left">
            <th className="py-1 pr-2">Nr.</th>
            <th className="py-1 pr-2">Datum</th>
            <th className="py-1 pr-2">Von</th>
            <th className="py-1 pr-2">Nach</th>
            <th className="py-1 pr-2 text-right">Einf. Entf. (km)</th>
            <th className="py-1 pr-2 text-right">Gefahren (km)</th>
            <th className="py-1 pr-2 text-right">Fahrzeit</th>
            <th className="py-1 pr-2">Verkehrsmittel</th>
            <th className="py-1 pr-0 text-right">Pauschale</th>
          </tr>
        </thead>
        <tbody>
          {sortiert.map((t, i) => (
            <tr key={t.id} className="border-b border-border">
              <td className="py-1 pr-2 tabular-nums">{i + 1}</td>
              <td className="py-1 pr-2 whitespace-nowrap">{fmtDatum(t.datum)}</td>
              <td className="py-1 pr-2">{t.von}</td>
              <td className="py-1 pr-2">{t.nach}</td>
              <td className="py-1 pr-2 text-right tabular-nums">{fmtKm(t.einfacheKm)}</td>
              <td className="py-1 pr-2 text-right tabular-nums">{fmtKm(t.gefahreneKm)}</td>
              <td className="py-1 pr-2 text-right tabular-nums whitespace-nowrap">
                {fmtDauer(t.fahrzeitMin)}
              </td>
              <td className="py-1 pr-2">{t.verkehrsmittel}</td>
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
          <tr className="border-t-2 border-foreground/70 font-semibold">
            <td className="py-2 pr-2" colSpan={4}>
              Summe ({s.arbeitstage} Arbeitstage)
            </td>
            <td className="py-2 pr-2 text-right tabular-nums">
              {fmtKm(s.summeEinfacheKm)}
            </td>
            <td className="py-2 pr-2 text-right tabular-nums">
              {fmtKm(s.summeGefahreneKm)}
            </td>
            <td className="py-2 pr-2 text-right tabular-nums whitespace-nowrap">
              {fmtDauer(s.summeFahrzeitMin)}
            </td>
            <td className="py-2 pr-2" />
            <td className="py-2 pr-0 text-right tabular-nums">
              {fmtEuro(s.pauschale)}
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
