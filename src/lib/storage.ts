import type { Settings, Trip } from "./pendler";
import { heuteISO } from "./pendler";

const SETTINGS_KEY = "pendler.settings.v1";
const TRIPS_KEY = "pendler.trips.v1";

export const defaultSettings: Settings = {
  name: "",
  vonAdresse: "",
  nachAdresse: "",
  einfacheKm: 0,
  fahrzeitMin: 0,
  verkehrsmittel: "Pkw",
  startDatum: "2026-05-12",
  endDatum: "2026-07-31",
};

export function ladeSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return { ...defaultSettings };
  }
}

export function speichereSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function ladeTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(TRIPS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Trip[];
    return Array.isArray(arr) ? arr : [];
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

export function tripAusSettings(s: Settings, datum: string = heuteISO()): Trip {
  return {
    id: neueId(),
    datum,
    von: s.vonAdresse,
    nach: s.nachAdresse,
    einfacheKm: s.einfacheKm,
    gefahreneKm: Math.round(s.einfacheKm * 2 * 10) / 10,
    fahrzeitMin: s.fahrzeitMin,
    verkehrsmittel: s.verkehrsmittel,
    notiz: "",
  };
}
