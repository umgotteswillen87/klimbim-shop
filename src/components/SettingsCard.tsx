import type { Settings } from "@/lib/pendler";
import { pauschaleProTag, fmtEuro, WOHN_PRESETS } from "@/lib/pendler";

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring";
const labelCls = "mb-1 block text-xs font-medium text-muted-foreground";

export default function SettingsCard({ settings, onChange }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-1 text-base font-semibold">Meine Angaben</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Diese Angaben werden als Vorlage für neue Fahrten und für den Ausdruck
        verwendet.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelCls}>Name (für das Finanzamt)</label>
          <input
            className={inputCls}
            value={settings.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Vor- und Nachname"
          />
        </div>

        <div>
          <label className={labelCls}>Wohnung (Von)</label>
          <select
            className={`${inputCls} mb-2`}
            value={
              WOHN_PRESETS.find((p) => p.adresse === settings.vonAdresse)
                ?.adresse ?? ""
            }
            onChange={(e) => {
              if (e.target.value) onChange({ vonAdresse: e.target.value });
            }}
          >
            <option value="">– Wohnadresse auswählen –</option>
            {WOHN_PRESETS.map((p) => (
              <option key={p.adresse} value={p.adresse}>
                {p.label} ({p.adresse})
              </option>
            ))}
          </select>
          <input
            className={inputCls}
            value={settings.vonAdresse}
            onChange={(e) => onChange({ vonAdresse: e.target.value })}
            placeholder="Straße, Ort"
          />
        </div>
        <div>
          <label className={labelCls}>Arbeit / Tätigkeitsstätte (Nach)</label>
          <input
            className={inputCls}
            value={settings.nachAdresse}
            onChange={(e) => onChange({ nachAdresse: e.target.value })}
            placeholder="Straße, Ort"
          />
        </div>

        <div>
          <label className={labelCls}>Einfache Entfernung (km, eine Richtung)</label>
          <input
            type="number"
            min={0}
            step="0.1"
            className={inputCls}
            value={settings.einfacheKm}
            onChange={(e) => onChange({ einfacheKm: Number(e.target.value) || 0 })}
          />
        </div>
        <div>
          <label className={labelCls}>Fahrzeit (Minuten, eine Richtung)</label>
          <input
            type="number"
            min={0}
            step="1"
            className={inputCls}
            value={settings.fahrzeitMin}
            onChange={(e) => onChange({ fahrzeitMin: Number(e.target.value) || 0 })}
          />
        </div>

        <div>
          <label className={labelCls}>Verkehrsmittel</label>
          <input
            className={inputCls}
            value={settings.verkehrsmittel}
            onChange={(e) => onChange({ verkehrsmittel: e.target.value })}
            placeholder="Pkw, Bahn, …"
          />
        </div>
        <div>
          <label className={labelCls}>Zeitraum von</label>
          <input
            type="date"
            className={inputCls}
            value={settings.startDatum}
            onChange={(e) => onChange({ startDatum: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Zeitraum bis</label>
          <input
            type="date"
            className={inputCls}
            value={settings.endDatum}
            onChange={(e) => onChange({ endDatum: e.target.value })}
          />
        </div>
      </div>

      {settings.einfacheKm > 0 && (
        <div className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          Pauschale pro Arbeitstag bei {settings.einfacheKm} km:{" "}
          <span className="font-semibold text-foreground">
            {fmtEuro(pauschaleProTag(settings.einfacheKm))}
          </span>
        </div>
      )}
    </div>
  );
}
