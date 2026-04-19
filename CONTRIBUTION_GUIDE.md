# CONTRIBUTION GUIDE – Codebase Architektur

> **KEINE DUPLIKATE!** Dieses Dokument definiert die verbindlichen Regeln für alle Code-Änderungen.

---

## 🎯 Kernprinzip: Single Source of Truth

Jede Funktionalität hat GENAU EINE Implementierung. Keine Copy-Paste Varianten.

---

## 📦 UI-Komponenten (Pflicht-Singletons)

| Zweck | Komponente | Pfad |
|-------|------------|------|
| Buchdarstellung | `<BookCard />` | `src/components/BookCard.tsx` |
| Preisanzeige | `<BookPrice />` | `src/components/BookPrice.tsx` |
| Live-Preis | `<LivePrice />` | `src/components/LivePrice.tsx` |
| Buchcover | `<BookCover />` | `src/components/BookCover.tsx` |
| Externe Links | `<BookLink />` | `src/components/BookLink.tsx` |

### ❌ VERBOTEN:
- Neue BookCard-Varianten erstellen
- Preisformatierung außerhalb von `formatPriceCents`
- Cover-Rendering außerhalb von `<BookCover />`
- Externe Links ohne `<BookLink />`

---

## 🔧 Utilities & Formatters

**Alle Formatierungsfunktionen in:** `src/lib/formatters.ts`

```typescript
import { formatPriceCents, parsePrice, slugify, normalizeText } from "@/lib/formatters";
```

### Verfügbare Funktionen:
- `formatPriceCents(cents)` → "12,99 €"
- `parsePrice(priceStr)` → 12.99
- `calculateSavings(current, previous)` → { percent, savingsFormatted, ... }
- `slugify(text)` → "url-freundlich"
- `normalizeText(text)` → für Suche/Vergleiche

---

## 📂 Ordnerstruktur

```
src/
├── components/          # Wiederverwendbare UI-Komponenten
│   ├── ui/             # shadcn/ui Basis-Komponenten
│   ├── Book*.tsx       # Buch-spezifische Komponenten
│   └── *.tsx           # Layout, Navigation, etc.
├── pages/              # Routen-Seiten (1 Datei = 1 Route)
│   ├── ratgeber/       # Unterseiten
│   └── *.tsx
├── hooks/              # Custom React Hooks
├── lib/                # Utilities & Konfiguration
│   ├── formatters.ts   # Formatierungsfunktionen
│   ├── categoryTaxonomy.ts
│   └── utils.ts        # cn() und andere Basis-Utils
├── data/               # Statische Daten, Typen
├── contexts/           # React Context Providers
└── integrations/       # Externe Services (Supabase)
```

---

## 📝 Regeln für neue Features

### 1. Vor dem Coden prüfen:
- [ ] Existiert bereits eine ähnliche Komponente?
- [ ] Kann eine bestehende Komponente erweitert werden?
- [ ] Gibt es bereits einen passenden Hook?

### 2. Bei UI-Änderungen:
- [ ] Nutze `<BookCard />` für JEDE Buchdarstellung
- [ ] Nutze Design-Tokens aus `index.css`
- [ ] Keine hardcodierten Farben (nur `text-primary`, `bg-card`, etc.)

### 3. Bei neuen Seiten:
- [ ] Nutze `<Layout />` als Wrapper
- [ ] Datenabfrage über bestehende Hooks (`useBookAvailability`, etc.)
- [ ] Keine Query-Logik direkt in der Komponente

### 4. Bei Datenänderungen:
- [ ] Neue Queries in `/hooks/` als Custom Hook
- [ ] Formatierung über `/lib/formatters.ts`

---

## 🚫 Anti-Patterns (VERBOTEN)

```typescript
// ❌ FALSCH: Eigene Preisformatierung
const formatMyPrice = (cents) => `${cents/100} €`;

// ✅ RICHTIG: Zentrale Funktion nutzen
import { formatPriceCents } from "@/lib/formatters";
formatPriceCents(cents);
```

```tsx
// ❌ FALSCH: Eigene Buchkarte bauen
<div className="book-item">
  <img src={book.image} />
  <span>{book.price}</span>
</div>

// ✅ RICHTIG: BookCard verwenden
<BookCard book={book} />
```

```tsx
// ❌ FALSCH: Direkter externer Link
<a href={book.link} target="_blank">Kaufen</a>

// ✅ RICHTIG: BookLink verwenden
<BookLink href={book.link} label="Bei Bookbot kaufen">
  <Button>Kaufen</Button>
</BookLink>
```

---

## 📋 Checkliste vor Commit

- [ ] Keine duplizierten Komponenten erstellt
- [ ] Zentrale Formatter verwendet
- [ ] BookCard für alle Buchdarstellungen
- [ ] Keine hardcodierten Farben
- [ ] Console ohne Errors
- [ ] Mobile-First getestet

---

## 🔍 Debugging

- **Console Logs**: Immer mit Prefix `[ComponentName]`
- **Admin Tools**: `/admin/*` für Debugging
- **Price Debug**: `/admin/price-debug`

---

*Letzte Aktualisierung: Januar 2026*
