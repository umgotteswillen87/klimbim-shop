import type { Period, PersonProfil, Trip } from "./pendler";
import { heuteISO } from "./pendler";

const PROFILE_KEY = "pendler.profile.v2";
const PERIOD_KEY = "pendler.period.v2";
const TRIPS_KEY = "pendler.trips.v2";

// Standard-Profile mit den hinterlegten Wohnadressen.
// Die GPS-Koordinaten sind Näherungswerte – über „Position übernehmen"
// kann jede Person ihren Wohnort exakt setzen.
export const defaultProfile: PersonProfil[] = [
  {
    id: "marcus",
    name: "Marcus",
    vonAdresse: "Fliederhof 1, 04347 Leipzig",
    nachAdresse: "",
    einfacheKm: 0,
    fahrzeitMin: 0,
    verkehrsmittel: "Pkw",
    lat: 51.359,
    lng: 12.421,
  },
  {
    id: "steff",
    name: "Steff",
    vonAdresse: "Hildebrandstr. 45c, 04277 Leipzig",
    nachAdresse: "",
    einfacheKm: 0,
    fahrzeitMin: 0,
    verkehrsmittel: "Pkw",
    lat: 51.3095,
    lng: 12.384,
  },
];

export const defaultPeriod: Period = {
  startDatum: "2026-05-12",
  endDatum: "2026-07-31",
};

export function ladeProfile(): PersonProfil[] {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile.map((p) => ({ ...p }));
    const arr = JSON.parse(raw) as PersonProfil[];
    if (!Array.isArray(arr) || arr.length === 0)
      return defaultProfile.map((p) => ({ ...p }));
    return arr;
  } catch {
    return defaultProfile.map((p) => ({ ...p }));
  }
}

export function speichereProfile(p: PersonProfil[]) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

export function ladePeriod(): Period {
  try {
    const raw = localStorage.getItem(PERIOD_KEY);
    if (!raw) return { ...defaultPeriod };
    return { ...defaultPeriod, ...JSON.parse(raw) };
  } catch {
    return { ...defaultPeriod };
  }
}

export function speicherePeriod(p: Period) {
  localStorage.setItem(PERIOD_KEY, JSON.stringify(p));
}

export function ladeTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(TRIPS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Trip[];
    if (!Array.isArray(arr)) return [];
    // Sicherstellen, dass jeder Trip einer Person zugeordnet ist
    return arr.map((t) => ({
      ...t,
      personId: t.personId || defaultProfile[0].id,
    }));
  } catch {
    return [];
  }
}

export function speichereTrips(t: Trip[]) {
  localStorage.setItem(TRIPS_KEY, JSON.stringify(t));
}

export function neueId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function tripAusProfil(
  p: PersonProfil,
  datum: string = heuteISO()
): Trip {
  return {
    id: neueId(),
    personId: p.id,
    datum,
    von: p.vonAdresse,
    nach: p.nachAdresse,
    einfacheKm: p.einfacheKm,
    gefahreneKm: Math.round(p.einfacheKm * 2 * 10) / 10,
    fahrzeitMin: p.fahrzeitMin,
    verkehrsmittel: p.verkehrsmittel,
    quelle: "manuell",
    notiz: "",
  };
}
