// Datenmodell und Berechnungslogik für die Pendlerpauschale (Entfernungspauschale)

export interface Settings {
  name: string;
  vonAdresse: string; // Wohnung
  nachAdresse: string; // erste Tätigkeitsstätte / Arbeit
  einfacheKm: number; // einfache Entfernung (eine Richtung)
  fahrzeitMin: number; // Fahrzeit eine Richtung in Minuten
  verkehrsmittel: string;
  startDatum: string; // ISO "YYYY-MM-DD"
  endDatum: string; // ISO "YYYY-MM-DD"
}

// Vorgegebene Wohnadressen zur schnellen Auswahl
export const WOHN_PRESETS: { label: string; adresse: string }[] = [
  { label: "Marcus Home", adresse: "Fliederhof 1, 04347 Leipzig" },
  { label: "Steff Home", adresse: "Hildebrandstr. 45c, 04277 Leipzig" },
];

export interface Trip {
  id: string;
  datum: string; // ISO "YYYY-MM-DD"
  von: string;
  nach: string;
  einfacheKm: number; // einfache Entfernung (eine Richtung) – maßgeblich fürs Finanzamt
  gefahreneKm: number; // tatsächlich gefahrene km (Hin + Rück), nur informativ
  fahrzeitMin: number; // Fahrzeit eine Richtung in Minuten
  verkehrsmittel: string;
  notiz?: string;
}

// Entfernungspauschale-Sätze (ab 2022/2024):
// 0,30 € je km für die ersten 20 km, 0,38 € ab dem 21. km – je Arbeitstag, einfache Entfernung.
export const SATZ_BIS_20 = 0.3;
export const SATZ_AB_21 = 0.38;
export const GRENZE_KM = 20;

export function pauschaleProTag(einfacheKm: number): number {
  const km = Math.max(0, einfacheKm);
  const ersteKm = Math.min(km, GRENZE_KM) * SATZ_BIS_20;
  const weitereKm = Math.max(0, km - GRENZE_KM) * SATZ_AB_21;
  return ersteKm + weitereKm;
}

export interface Summe {
  arbeitstage: number;
  summeEinfacheKm: number; // Summe der einfachen Entfernungen über alle Tage
  summeGefahreneKm: number;
  summeFahrzeitMin: number;
  pauschale: number; // Euro
}

export function berechneSumme(trips: Trip[]): Summe {
  return trips.reduce<Summe>(
    (acc, t) => {
      acc.arbeitstage += 1;
      acc.summeEinfacheKm += t.einfacheKm;
      acc.summeGefahreneKm += t.gefahreneKm;
      acc.summeFahrzeitMin += t.fahrzeitMin;
      acc.pauschale += pauschaleProTag(t.einfacheKm);
      return acc;
    },
    {
      arbeitstage: 0,
      summeEinfacheKm: 0,
      summeGefahreneKm: 0,
      summeFahrzeitMin: 0,
      pauschale: 0,
    }
  );
}

// ---- Formatierung (de-DE) ----
export function fmtEuro(n: number): string {
  return n.toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
  });
}

export function fmtKm(n: number): string {
  return n.toLocaleString("de-DE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
}

export function fmtDatum(iso: string): string {
  const d = parseISO(iso);
  return d.toLocaleDateString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function fmtDauer(min: number): string {
  if (!min) return "–";
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h <= 0) return `${m} min`;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

// ---- Datum-Helfer (ohne externe Abhängigkeit / Zeitzonen-sicher) ----
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function heuteISO(): string {
  return toISO(new Date());
}

export function istWochenende(iso: string): boolean {
  const wd = parseISO(iso).getDay();
  return wd === 0 || wd === 6;
}

// Liste aller Werktage (Mo–Fr) zwischen start und ende (inklusive)
export function werktageZwischen(startISO: string, endeISO: string): string[] {
  const result: string[] = [];
  const start = parseISO(startISO);
  const ende = parseISO(endeISO);
  const cur = new Date(start);
  while (cur <= ende) {
    const wd = cur.getDay();
    if (wd !== 0 && wd !== 6) result.push(toISO(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}
