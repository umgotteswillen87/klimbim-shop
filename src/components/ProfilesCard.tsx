import { useState } from "react";
import { Crosshair, Check } from "lucide-react";
import type { Period, PersonProfil } from "@/lib/pendler";
import { pauschaleProTag, fmtEuro } from "@/lib/pendler";

interface Props {
  profile: PersonProfil[];
  period: Period;
  onUpdateProfil: (id: string, patch: Partial<PersonProfil>) => void;
  onPeriodChange: (patch: Partial<Period>) => void;
}

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring";
const labelCls = "mb-1 block text-xs font-medium text-muted-foreground";

export default function ProfilesCard({
  profile,
  period,
  onUpdateProfil,
  onPeriodChange,
}: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-1 text-base font-semibold">Profile &amp; Zeitraum</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Angaben je Person. Der GPS-Wohnort dient zur automatischen Erkennung beim
        Aufzeichnen einer Fahrt.
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {profile.map((p) => (
          <ProfilBlock key={p.id} profil={p} onChange={onUpdateProfil} />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Zeitraum von</label>
          <input
            type="date"
            className={inputCls}
            value={period.startDatum}
            onChange={(e) => onPeriodChange({ startDatum: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Zeitraum bis</label>
          <input
            type="date"
            className={inputCls}
            value={period.endDatum}
            onChange={(e) => onPeriodChange({ endDatum: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

function ProfilBlock({
  profil: p,
  onChange,
}: {
  profil: PersonProfil;
  onChange: (id: string, patch: Partial<PersonProfil>) => void;
}) {
  const [gesetzt, setGesetzt] = useState(false);

  function positionUebernehmen() {
    if (!("geolocation" in navigator)) {
      window.alert("Dieses Gerät unterstützt keine GPS-Ortung.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(p.id, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGesetzt(true);
        window.setTimeout(() => setGesetzt(false), 2500);
      },
      (err) => window.alert(`Standort nicht verfügbar: ${err.message}`),
      { enableHighAccuracy: true, timeout: 20000 }
    );
  }

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <input
          className="rounded-md border border-transparent bg-transparent px-1 text-base font-semibold outline-none hover:border-input focus:border-ring"
          value={p.name}
          onChange={(e) => onChange(p.id, { name: e.target.value })}
        />
      </div>

      <div className="space-y-3">
        <div>
          <label className={labelCls}>Wohnung (Von)</label>
          <input
            className={inputCls}
            value={p.vonAdresse}
            onChange={(e) => onChange(p.id, { vonAdresse: e.target.value })}
            placeholder="Straße, Ort"
          />
        </div>
        <div>
          <label className={labelCls}>Arbeit / Tätigkeitsstätte (Nach)</label>
          <input
            className={inputCls}
            value={p.nachAdresse}
            onChange={(e) => onChange(p.id, { nachAdresse: e.target.value })}
            placeholder="Straße, Ort"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Einfache Entf. (km)</label>
            <input
              type="number"
              min={0}
              step="0.1"
              className={inputCls}
              value={p.einfacheKm}
              onChange={(e) =>
                onChange(p.id, { einfacheKm: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Fahrzeit (min)</label>
            <input
              type="number"
              min={0}
              step="1"
              className={inputCls}
              value={p.fahrzeitMin}
              onChange={(e) =>
                onChange(p.id, { fahrzeitMin: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Verkehrsmittel</label>
          <input
            className={inputCls}
            value={p.verkehrsmittel}
            onChange={(e) => onChange(p.id, { verkehrsmittel: e.target.value })}
            placeholder="Pkw, Bahn, …"
          />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-md bg-muted px-3 py-2 text-xs">
          <span className="text-muted-foreground">
            GPS-Wohnort:{" "}
            {p.lat != null && p.lng != null
              ? `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`
              : "nicht gesetzt"}
          </span>
          <button
            onClick={positionUebernehmen}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 font-medium hover:bg-muted"
          >
            {gesetzt ? (
              <>
                <Check className="h-3.5 w-3.5 text-primary" /> gesetzt
              </>
            ) : (
              <>
                <Crosshair className="h-3.5 w-3.5" /> Position übernehmen
              </>
            )}
          </button>
        </div>

        {p.einfacheKm > 0 && (
          <div className="text-xs text-muted-foreground">
            Pauschale/Tag:{" "}
            <span className="font-semibold text-foreground">
              {fmtEuro(pauschaleProTag(p.einfacheKm))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
