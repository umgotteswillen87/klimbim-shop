import { useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  Plus,
  Printer,
  Download,
  Upload,
  Eye,
  EyeOff,
  Car,
} from "lucide-react";
import {
  berechneSumme,
  heuteISO,
  pauschaleProTag,
  werktageZwischen,
  fmtKm,
  type Settings,
  type Trip,
} from "@/lib/pendler";
import {
  ladeSettings,
  ladeTrips,
  speichereSettings,
  speichereTrips,
  tripAusSettings,
  neueId,
} from "@/lib/storage";
import SettingsCard from "@/components/SettingsCard";
import SummaryCard from "@/components/SummaryCard";
import TripTable from "@/components/TripTable";
import PrintSheet from "@/components/PrintSheet";

const btnBase =
  "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";
const btnPrimary = `${btnBase} bg-primary text-primary-foreground hover:bg-primary/90`;
const btnSecondary = `${btnBase} border border-border bg-card hover:bg-muted`;

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => ladeSettings());
  const [trips, setTrips] = useState<Trip[]>(() => ladeTrips());
  const [vorschau, setVorschau] = useState(false);

  useEffect(() => speichereSettings(settings), [settings]);
  useEffect(() => speichereTrips(trips), [trips]);

  const summe = useMemo(() => berechneSumme(trips), [trips]);

  function updateSettings(patch: Partial<Settings>) {
    setSettings((s) => ({ ...s, ...patch }));
  }

  function updateTrip(id: string, patch: Partial<Trip>) {
    setTrips((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function deleteTrip(id: string) {
    setTrips((ts) => ts.filter((t) => t.id !== id));
  }

  function tagHinzufuegen() {
    setTrips((ts) => [...ts, tripAusSettings(settings)]);
  }

  function arbeitstageErzeugen() {
    if (!settings.einfacheKm) {
      const ok = window.confirm(
        "Es ist noch keine einfache Entfernung (km) hinterlegt. Trotzdem alle Arbeitstage anlegen? Du kannst die km später je Tag eintragen."
      );
      if (!ok) return;
    }
    const tage = werktageZwischen(settings.startDatum, settings.endDatum);
    setTrips((ts) => {
      const vorhanden = new Set(ts.map((t) => t.datum));
      const neu = tage
        .filter((d) => !vorhanden.has(d))
        .map((d) => tripAusSettings(settings, d));
      if (neu.length === 0) {
        window.alert("Alle Werktage in diesem Zeitraum sind bereits erfasst.");
        return ts;
      }
      return [...ts, ...neu];
    });
  }

  function drucken() {
    window.print();
  }

  function csvExport() {
    const head = [
      "Datum",
      "Von",
      "Nach",
      "Einfache km",
      "Gefahrene km",
      "Fahrzeit (min)",
      "Verkehrsmittel",
      "Pauschale (EUR)",
    ];
    const rows = [...trips]
      .sort((a, b) => a.datum.localeCompare(b.datum))
      .map((t) =>
        [
          t.datum,
          t.von,
          t.nach,
          String(t.einfacheKm).replace(".", ","),
          String(t.gefahreneKm).replace(".", ","),
          String(t.fahrzeitMin),
          t.verkehrsmittel,
          pauschaleProTag(t.einfacheKm).toFixed(2).replace(".", ","),
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(";")
      );
    const csv = [head.join(";"), ...rows].join("\r\n");
    download(`pendlerpauschale_${heuteISO()}.csv`, "﻿" + csv, "text/csv");
  }

  function jsonExport() {
    const data = JSON.stringify({ version: 1, settings, trips }, null, 2);
    download(`pendlerpauschale_backup_${heuteISO()}.json`, data, "application/json");
  }

  function jsonImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data.settings) setSettings((s) => ({ ...s, ...data.settings }));
        if (Array.isArray(data.trips)) {
          const valid: Trip[] = data.trips.map((t: Partial<Trip>) => ({
            id: t.id || neueId(),
            datum: t.datum || heuteISO(),
            von: t.von ?? "",
            nach: t.nach ?? "",
            einfacheKm: Number(t.einfacheKm) || 0,
            gefahreneKm: Number(t.gefahreneKm) || 0,
            fahrzeitMin: Number(t.fahrzeitMin) || 0,
            verkehrsmittel: t.verkehrsmittel ?? "",
            notiz: t.notiz ?? "",
          }));
          setTrips(valid);
        }
        window.alert("Daten importiert.");
      } catch {
        window.alert("Datei konnte nicht gelesen werden.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ===== Bildschirm-Ansicht ===== */}
      <div className="no-print">
        <header className="border-b border-border bg-card">
          <div className="container flex items-center gap-3 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Pendler-Tracker</h1>
              <p className="text-sm text-muted-foreground">
                Fahrtenaufstellung für die Pendlerpauschale
              </p>
            </div>
          </div>
        </header>

        <main className="container space-y-6 py-6">
          <SettingsCard settings={settings} onChange={updateSettings} />

          <SummaryCard trips={trips} />

          {/* Aktions-Leiste */}
          <div className="flex flex-wrap items-center gap-2">
            <button className={btnPrimary} onClick={arbeitstageErzeugen}>
              <CalendarPlus className="h-4 w-4" />
              Arbeitstage automatisch erzeugen
            </button>
            <button className={btnSecondary} onClick={tagHinzufuegen}>
              <Plus className="h-4 w-4" />
              Einzelnen Tag hinzufügen
            </button>

            <div className="grow" />

            <button
              className={btnSecondary}
              onClick={() => setVorschau((v) => !v)}
            >
              {vorschau ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              Druckvorschau
            </button>
            <button
              className={btnPrimary}
              onClick={drucken}
              disabled={trips.length === 0}
            >
              <Printer className="h-4 w-4" />
              Drucken / als PDF speichern
            </button>
          </div>

          <TripTable trips={trips} onUpdate={updateTrip} onDelete={deleteTrip} />

          {trips.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {summe.arbeitstage} Arbeitstage erfasst · gesamt{" "}
              {fmtKm(summe.summeGefahreneKm)} km gefahren.{" "}
              Wochenend-Tage sind farbig markiert – nicht gearbeitete Tage einfach
              löschen.
            </p>
          )}

          {/* Backup / Daten */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">Daten:</span>
            <button className={btnSecondary} onClick={csvExport}>
              <Download className="h-4 w-4" />
              CSV (Excel)
            </button>
            <button className={btnSecondary} onClick={jsonExport}>
              <Download className="h-4 w-4" />
              Backup (JSON)
            </button>
            <label className={`${btnSecondary} cursor-pointer`}>
              <Upload className="h-4 w-4" />
              Backup laden
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) jsonImport(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <p className="pb-10 text-xs text-muted-foreground">
            Alle Daten werden ausschließlich lokal in deinem Browser gespeichert
            (kein Server). Mache regelmäßig ein Backup. Diese App ersetzt keine
            Steuerberatung.
          </p>

          {/* Optionale Bildschirm-Vorschau */}
          {vorschau && (
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Druckvorschau
              </div>
              <div className="overflow-x-auto rounded-lg border border-border">
                <PrintSheet trips={trips} settings={settings} />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===== Nur beim Drucken sichtbar ===== */}
      <div className="print-only">
        <PrintSheet trips={trips} settings={settings} />
      </div>
    </div>
  );
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
