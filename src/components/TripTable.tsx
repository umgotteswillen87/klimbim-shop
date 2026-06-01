import { Trash2, Satellite } from "lucide-react";
import {
  fmtEuro,
  istWochenende,
  pauschaleProTag,
  type PersonProfil,
  type Trip,
} from "@/lib/pendler";
import { cn } from "@/lib/utils";

interface Props {
  trips: Trip[];
  profile: PersonProfil[];
  onUpdate: (id: string, patch: Partial<Trip>) => void;
  onDelete: (id: string) => void;
}

const inputCls =
  "w-full rounded-md border border-input bg-background px-2 py-1 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring";

export default function TripTable({ trips, profile, onUpdate, onDelete }: Props) {
  const sortiert = [...trips].sort((a, b) => a.datum.localeCompare(b.datum));

  if (sortiert.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
        Noch keine Fahrten erfasst. Zeichne eine Fahrt per GPS auf oder erzeuge die
        Arbeitstage automatisch.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[960px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2 font-medium">Person</th>
            <th className="px-3 py-2 font-medium">Datum</th>
            <th className="px-3 py-2 font-medium">Von</th>
            <th className="px-3 py-2 font-medium">Nach</th>
            <th className="px-3 py-2 font-medium text-right">Einf. km</th>
            <th className="px-3 py-2 font-medium text-right">Gefahren km</th>
            <th className="px-3 py-2 font-medium text-right">Fahrzeit (min)</th>
            <th className="px-3 py-2 font-medium">Verkehrsmittel</th>
            <th className="px-3 py-2 font-medium text-right">Pauschale</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {sortiert.map((t) => {
            const we = istWochenende(t.datum);
            return (
              <tr
                key={t.id}
                className={cn(
                  "border-b border-border last:border-0",
                  we && "bg-amber-50/60"
                )}
              >
                <td className="px-3 py-1.5">
                  <div className="flex items-center gap-1">
                    {t.quelle === "gps" && (
                      <Satellite
                        className="h-3.5 w-3.5 shrink-0 text-primary"
                        aria-label="per GPS aufgezeichnet"
                      />
                    )}
                    <select
                      value={t.personId}
                      onChange={(e) => onUpdate(t.id, { personId: e.target.value })}
                      className={cn(inputCls, "min-w-[100px]")}
                    >
                      {profile.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="date"
                    value={t.datum}
                    onChange={(e) => onUpdate(t.id, { datum: e.target.value })}
                    className={cn(inputCls, "min-w-[140px]")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    value={t.von}
                    onChange={(e) => onUpdate(t.id, { von: e.target.value })}
                    className={cn(inputCls, "min-w-[130px]")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    value={t.nach}
                    onChange={(e) => onUpdate(t.id, { nach: e.target.value })}
                    className={cn(inputCls, "min-w-[130px]")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={t.einfacheKm}
                    onChange={(e) =>
                      onUpdate(t.id, {
                        einfacheKm: Number(e.target.value) || 0,
                        gefahreneKm:
                          Math.round((Number(e.target.value) || 0) * 2 * 10) / 10,
                      })
                    }
                    className={cn(inputCls, "w-20 text-right")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={t.gefahreneKm}
                    onChange={(e) =>
                      onUpdate(t.id, { gefahreneKm: Number(e.target.value) || 0 })
                    }
                    className={cn(inputCls, "w-24 text-right")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={t.fahrzeitMin}
                    onChange={(e) =>
                      onUpdate(t.id, { fahrzeitMin: Number(e.target.value) || 0 })
                    }
                    className={cn(inputCls, "w-20 text-right")}
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    value={t.verkehrsmittel}
                    onChange={(e) =>
                      onUpdate(t.id, { verkehrsmittel: e.target.value })
                    }
                    className={cn(inputCls, "min-w-[110px]")}
                  />
                </td>
                <td className="px-3 py-1.5 text-right font-medium tabular-nums">
                  {fmtEuro(pauschaleProTag(t.einfacheKm))}
                </td>
                <td className="px-3 py-1.5 text-right">
                  <button
                    onClick={() => onDelete(t.id)}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    title="Tag löschen"
                    aria-label="Tag löschen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
