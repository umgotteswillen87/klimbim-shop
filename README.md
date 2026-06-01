# Pendler-Tracker – Fahrtenaufstellung für die Pendlerpauschale

Eine kleine Web-App, mit der du deine täglichen Fahrten zur Arbeit erfasst und eine
fertige Aufstellung für das Finanzamt (Pendlerpauschale / Entfernungspauschale)
ausdrucken oder als PDF speichern kannst.

## Was die App kann

- **Tägliche Fahrten erfassen**: Datum, Von/Nach, einfache Entfernung (km),
  tatsächlich gefahrene km, Fahrzeit und Verkehrsmittel.
- **Arbeitstage automatisch erzeugen**: Ab deinem ersten Arbeitstag (z. B. 12.05.)
  bis heute werden alle Werktage (Mo–Fr) mit deinen Standardangaben angelegt.
  Nicht gearbeitete Tage (Urlaub, Krankheit, Feiertage) löschst du einfach heraus.
- **Pendlerpauschale-Berechnung** nach aktuellem Recht:
  - 0,30 € je km für die ersten 20 km der einfachen Entfernung
  - 0,38 € je km ab dem 21. km
  - jeweils pro Arbeitstag
- **Druckansicht fürs Finanzamt**: sauberes A4-Layout mit Kopfdaten, Tabelle,
  Summen und Unterschriftszeile (Drucken → „Als PDF speichern").
- **Export/Import**: CSV (für Excel) und JSON-Backup.
- **Datenschutz**: Alle Daten bleiben ausschließlich lokal im Browser
  (localStorage) – es wird nichts an einen Server gesendet.

## Bedienung

1. Unter **„Meine Angaben"** Name, Wohnung, Arbeit, einfache Entfernung (km),
   Fahrzeit und den ersten Arbeitstag eintragen.
2. **„Arbeitstage automatisch erzeugen"** klicken – alle Werktage seit dem Startdatum
   werden angelegt.
3. In der Tabelle einzelne Tage anpassen oder löschen (z. B. Urlaub).
4. **„Drucken / als PDF speichern"** klicken und das Dokument beim Finanzamt einreichen.

## Lokal starten

```sh
bun install      # oder: npm install
bun run dev      # oder: npm run dev
```

Build für die Veröffentlichung:

```sh
bun run build
```

## Technik

Vite · React · TypeScript · Tailwind CSS

> Hinweis: Diese App ist eine Hilfe zur Dokumentation und ersetzt keine
> Steuerberatung. Maßgeblich sind die geltenden steuerlichen Regelungen.
