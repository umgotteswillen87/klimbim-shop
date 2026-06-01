import { useEffect, useRef, useState } from "react";
import { Play, Square, Satellite, MapPin } from "lucide-react";
import {
  erkenneProfil,
  haversineKm,
  fmtKm,
  fmtDauer,
  type PersonProfil,
} from "@/lib/pendler";

interface CompleteData {
  personId: string;
  legKm: number; // gefahrene Strecke einer Richtung (≈ einfache Entfernung)
  dauerMin: number;
}

interface Props {
  profile: PersonProfil[];
  fallbackPersonId: string;
  onComplete: (data: CompleteData) => void;
}

const btn =
  "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50";

export default function GpsRecorder({
  profile,
  fallbackPersonId,
  onComplete,
}: Props) {
  const [aktiv, setAktiv] = useState(false);
  const [km, setKm] = useState(0);
  const [dauerSek, setDauerSek] = useState(0);
  const [personId, setPersonId] = useState<string | null>(null);
  const [erkanntName, setErkanntName] = useState<string>("");
  const [fehler, setFehler] = useState<string>("");

  const watchId = useRef<number | null>(null);
  const startZeit = useRef<number>(0);
  const tickId = useRef<number | null>(null);
  const last = useRef<{ lat: number; lng: number } | null>(null);
  const kmRef = useRef(0);

  useEffect(() => {
    return () => stopWatching();
  }, []);

  function stopWatching() {
    if (watchId.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    if (tickId.current != null) {
      window.clearInterval(tickId.current);
      tickId.current = null;
    }
  }

  function start() {
    setFehler("");
    if (!("geolocation" in navigator)) {
      setFehler("Dieses Gerät unterstützt keine GPS-Ortung.");
      return;
    }
    kmRef.current = 0;
    last.current = null;
    setKm(0);
    setDauerSek(0);
    setErkanntName("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        last.current = { lat: latitude, lng: longitude };
        const p = erkenneProfil(latitude, longitude, profile);
        const id = p?.id ?? fallbackPersonId;
        setPersonId(id);
        const name =
          p?.name ??
          profile.find((x) => x.id === fallbackPersonId)?.name ??
          "Unbekannt";
        setErkanntName(p ? name : `${name} (nicht erkannt, Standard)`);

        startZeit.current = Date.now();
        setAktiv(true);

        tickId.current = window.setInterval(() => {
          setDauerSek(Math.round((Date.now() - startZeit.current) / 1000));
        }, 1000);

        watchId.current = navigator.geolocation.watchPosition(
          onPosition,
          (err) => setFehler(`GPS-Fehler: ${err.message}`),
          { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
        );
      },
      (err) => setFehler(`Standort nicht verfügbar: ${err.message}`),
      { enableHighAccuracy: true, timeout: 20000 }
    );
  }

  function onPosition(pos: GeolocationPosition) {
    const { latitude, longitude, accuracy } = pos.coords;
    // Ungenaue Messungen verwerfen
    if (accuracy != null && accuracy > 50) return;
    if (last.current) {
      const d = haversineKm(
        last.current.lat,
        last.current.lng,
        latitude,
        longitude
      );
      // Jitter (< 8 m) ignorieren
      if (d >= 0.008) {
        kmRef.current += d;
        setKm(kmRef.current);
        last.current = { lat: latitude, lng: longitude };
      }
    } else {
      last.current = { lat: latitude, lng: longitude };
    }
  }

  function stop() {
    stopWatching();
    setAktiv(false);
    const dauerMin = Math.max(1, Math.round((Date.now() - startZeit.current) / 60000));
    const legKm = Math.round(kmRef.current * 10) / 10;
    if (personId && legKm > 0) {
      onComplete({ personId, legKm, dauerMin });
    } else {
      setFehler("Keine verwertbare Strecke aufgezeichnet.");
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Satellite className="h-5 w-5 text-primary" />
        <h2 className="text-base font-semibold">GPS-Fahrt aufzeichnen</h2>
      </div>

      {!aktiv ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            Vor dem Losfahren starten. Die App erkennt am Startort automatisch, ob
            es Marcus oder Steff ist, und zeichnet Strecke und Zeit der Fahrt auf.
            <strong> Lass die App während der Fahrt geöffnet.</strong>
          </p>
          <button className={`${btn} bg-primary text-primary-foreground hover:bg-primary/90`} onClick={start}>
            <Play className="h-4 w-4" />
            Fahrt starten
          </button>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">
            <MapPin className="h-4 w-4" />
            Erkannt: <strong>{erkanntName}</strong>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                Strecke
              </div>
              <div className="text-2xl font-bold tabular-nums">{fmtKm(km)} km</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                Dauer
              </div>
              <div className="text-2xl font-bold tabular-nums">
                {fmtDauer(Math.round(dauerSek / 60))}
              </div>
            </div>
          </div>
          <button className={`${btn} bg-destructive text-destructive-foreground hover:bg-destructive/90`} onClick={stop}>
            <Square className="h-4 w-4" />
            Fahrt beenden &amp; speichern
          </button>
          <p className="text-xs text-muted-foreground">
            Tipp: Eine aufgezeichnete Fahrt = eine Richtung. Die Pauschale wird je
            Arbeitstag aus der einfachen Entfernung berechnet (Hin- und Rückweg
            zählen einmal).
          </p>
        </div>
      )}

      {fehler && (
        <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {fehler}
        </p>
      )}
    </div>
  );
}
