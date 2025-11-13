<div align="center">

# 📄 Event Management System (FWE)

> 

<br/>

</div>

## 🌟 Highlights

Kurzer Überblick über die Kern‑Mehrwerte auf einen Blick:

- ✅ Einheitliches Event‑Verwaltungssystem: Events mit Tags & Teilnehmenden verknüpfen
- 🏷️ Tag‑basierte Filter & Tag→Events Ansicht
- 👥 Teilnehmer‑Zuordnung direkt beim Erstellen & Aktualisieren eines Events
- 📅 Feiertags‑Erkennung (HolidayInfo) für Event‑Datum (Freestyle Feature)
- 🧱 Klare Layer: Controller → Repository → Drizzle ORM → PostgreSQL
- 🔌 Vollständige OpenAPI 3.1 Spezifikation (`openapispec.yml`) + automatisierte Client‑Generierung (Axios)
- 🧪 Getrennte Unit‑ & Integrations‑Tests (Jest im Backend, Vitest im Frontend) inkl. DB‑Tests mit Testcontainers
- 📦 Docker Compose für Backend, Frontend & PostgreSQL – reproduzierbares Setup mit einem Befehl
- ⚙️ TypeScript überall, strenges Linting & Formatierung (ESLint, Prettier)
- 🚀 Schnelle lokale Entwicklung via Hot Reload (`tsx` / `vite`)
- 🗃️ Migration & SQL Snapshot Handling über Drizzle‑Kit

## ℹ️ Überblick & Zielsetzung

Das „FWE Event Management System“ ermöglicht das Erstellen, Aktualisieren und Löschen von Events und deren Beziehung zu Tags und Teilnehmenden. Es bietet:

1. Zentrale API zur Pflege von Stammdaten (Events, Tags, Participants)
2. Relationstabellen für N:M Verknüpfungen (Event↔Tag, Event↔Participant)
3. Optionale Anreicherung eines Events durch Feiertags‑Informationen (HolidayInfo)

### ✍️ Autor

Ich bin Nick Vonderschmidt. Dieses Projekt habe ich gebaut, um saubere Full‑Stack‑Patterns mit TypeScript und Webentwicklung zu üben.

## 🧱 Architektur

```
Frontend (React + Vite + React Query + Axios Client)
	↓ (HTTP / JSON)
Backend (Express 5 + Controller Layer)
	↓ (Repository / Drizzle ORM)
PostgreSQL (Persistenz)
```

Layer / Verantwortlichkeiten:

- Controller (`src/controller/*`): Validierung & Mapping von Requests/Responses
- Repository (`src/database/repository/*`): Kapselt DB‑Operationen (CRUD, Relationen)
- Schema (`src/database/schema/*`): Drizzle Tabellen & Relationen, zod Integration
- Services (`src/services/*`): Fachliche Zusatzlogik (z. B. `holiday.service.ts`)
- Routing (`src/routes/routes.ts`): Bindet Controller an Pfade `/api/...`
- Fehlerbehandlung (`src/utils/global-error.ts`): Zentrale Error Middleware

Frontend:

- Generierter API‑Client (`src/adapter/api/__generated`) aus OpenAPI → Typsichere Requests
- Eigene Hooks (`useEvents.ts`, `useTags.ts`, …) verwenden React Query für Caching & Status
- Seitenstruktur: `pages/events|tags|participants` + Komponenten für Tabellen & Modals

## ✨ Features (Explizit dokumentiert)

| Feature | Beschreibung | Bewertungshinweis |
|---------|--------------|-------------------|
| Event CRUD | Erstellen, Anzeigen, Aktualisieren, Löschen von Events | Kernfunktion |
| Tag CRUD | Verwaltung von Tags (Name, Farbe) | Unterstützt Filter & Zuordnung |
| Participant CRUD | Teilnehmer anlegen & verwalten | N:M Verknüpfung zu Events |
| Relation Assignment | Tags & Teilnehmer direkt mit Events verknüpfen | Automatisches Erstellen der Mapping‑Records |
| Tag→Events Ansicht | Alle Events eines Tags abrufen (`/tags/{id}/events`) | Filterbarkeit |
| Feiertagsinfo | Optionale Anreicherung eines Events um HolidayInfo | Demonstriert externen Service Layer |
| OpenAPI Codegen | Konsistenter TS Client aus `openapispec.yml` | Minimiert manuelle Tippfehler |
| Integration Tests | Datenbank‑gestützte Repository Tests mit Testcontainers | Verifiziert Persistenz & Relationen |
| Docker Deploy | Einheitlicher Start aller Container | Reproduzierbares Setup |

## 🗄️ Datenmodell (ER Überblick)

Textuelle Darstellung:

- `event` (id UUID, title, description, location, startDatetime, timestamps)
- `tag` (id UUID, name, color, timestamps)
- `participant` (id UUID, name, timestamps)
- `event_to_tag` (eventId ↔ tagId, plus geladene `tag` Relation)
- `event_to_participant` (eventId ↔ participantId, plus geladene `participant` Relation)

Ein Event kann beliebig viele Tags & Teilnehmer besitzen; Tag/Participant können zu vielen Events gehören (klassisches N:M).

## 🔌 API Übersicht (Auszug)

Basis URL: `http://localhost:3000/api`

| Methode | Pfad | Zweck |
|---------|------|------|
| GET | `/events?withRelations=true&withHolidays=false` | Liste aller Events (optionale Relationen & Feiertagsinfo) |
| POST | `/events` | Neues Event inkl. optionaler Tags & Participants |
| PUT | `/events/{id}` | Aktualisiert Event + seine Relationen |
| DELETE | `/events/{id}` | Entfernt ein Event (Kaskadierende Entfernen der Mappings) |
| GET | `/tags` | Alle Tags |
| POST | `/tags` | Tag anlegen |
| PUT | `/tags/{id}` | Tag ändern |
| DELETE | `/tags/{id}` | Tag löschen |
| GET | `/tags/{id}/events?withRelations=true` | Events für Tag |
| GET | `/participants` | Alle Teilnehmenden |
| POST | `/participants` | Teilnehmer anlegen |
| PUT | `/participants/{id}` | Teilnehmer ändern |
| DELETE | `/participants/{id}` | Teilnehmer entfernen |

Ausführliche Schemas & Modelle: siehe `openapispec.yml`.

### Beispiel `curl` Requests

```powershell
# Neues Event erstellen
curl -X POST http://localhost:3000/api/events -H "Content-Type: application/json" -d '{
  "title": "Kickoff",
  "description": "Projektstart",
  "location": "Konferenzraum A",
  "startDatetime": "2025-12-01T09:00:00.000Z",
  "tags": [{"name": "Projekt", "color": "#FF9900"}],
  "participants": [{"name": "Alice"},{"name": "Bob"}]
}'

# Events mit Relationen laden
curl "http://localhost:3000/api/events?withRelations=true"

# Tag Events abrufen
curl "http://localhost:3000/api/tags/<TAG_UUID>/events"
```

## ⬇️ Installation & Setup

### 1. Voraussetzungen

- Node.js ≥ 20
- Docker & Docker Compose (für empfohlenes Setup)
- PowerShell (Windows Standard) oder Bash

### 2. Manuelles Lokales Setup (Ohne Docker)

Backend installieren & starten:

```powershell
cd Backend
copy .env.example .env
npm install
npm run db:generate   # Drizzle SQL generieren
npm run db:migrate    # Migration anwenden
npm run dev           # Start mit Hot Reload (tsx)
```

Frontend installieren & starten:

```powershell
cd Frontend
npm install
npm run generate:api  # OpenAPI Client generieren
npm run dev           # Vite Dev Server
```

## 🚀 Backend Nutzung

| Script | Zweck |
|--------|------|
| `npm run dev` | Entwicklung mit Hot Reload |
| `npm run build` | TypeScript Build in `dist/` |
| `npm start` | Produktion (nutzt kompilierten Code) |
| `npm run test` | Alle Jest Tests |
| `npm run test:unit` | Nur Unit Tests |
| `npm run test:coverage` | Coverage Report |

## 🖥️ Frontend Nutzung

| Script | Zweck |
|--------|------|
| `npm run dev` | Vite Dev Server |
| `npm run build` | Produktionsbuild (TypeScript + Bundling) |
| `npm run preview` | Lokale Vorschau des Build |
| `npm run test` | Vitest (Headless) |
| `npm run generate:api` | OpenAPI Client Code generieren |

## 🧪 Tests (Verbindliche Anleitung)

### Backend

- Unit Tests: Controller & Services isoliert
- Integrations‑Tests: Repository + echte PostgreSQL via Testcontainers

Ausführen:

```powershell
cd Backend
npm run test          # komplett
npm run test:unit     # nur Unit
npm run test:coverage # mit Coverage
```

Hinweis: Integrationstests starten einen temporären Container. Docker muss laufen.

Coverage Bericht wird in `coverage/` generiert.

### Frontend

Komponenten & Hooks Tests mit Vitest + Testing Library.

```powershell
cd Frontend
npm run test          # einmalig
npm run test:watch    # Watch Mode
npm run test:ui       # Interaktive Oberfläche
```

## 📐 OpenAPI & Client Generierung

Die Spezifikation `openapispec.yml` beschreibt alle Endpunkte & Schemas. Client‑Generierung:

```powershell
cd Frontend
npm run generate:api
```

Ergebnis: Typsicherer Axios Client unter `src/adapter/api/__generated`. Eigene Hooks kapseln Aufrufe & React Query Caching.

## 🎬 Beispielablauf (End‑to‑End)

1. Docker Compose starten
2. Frontend öffnen → neues Event mit Tag & Teilnehmer erstellen
3. Tag Detailseite → zugehörige Events prüfen
4. Backend Integrationstest laufen lassen → Persistenz bestätigt
5. Optional: Feiertagsinfo durch Setzen eines Feiertagsdatums (z. B. 25.12.) prüfen (`withHolidays=true` Query)

## 🧰 Technologien & Libraries

| Bereich | Technologie |
|---------|------------|
| Backend | Node.js, Express 5, TypeScript, Drizzle ORM, PostgreSQL, Zod, Jest, Testcontainers |
| Frontend | React 19, Vite, TypeScript, React Query, Axios, TailwindCSS, Radix UI, Vitest, Testing Library |
| Codegen | OpenAPI Generator (typescript-axios) |
| Qualität | ESLint, Prettier |
| Infrastruktur | Docker Compose, Postgres 16-alpine |


## 🤝 Beiträge & Feedback

Ich freue mich über ehrliches, konkretes Feedback: Was hat gut funktioniert? Wo hakt es? Vorschläge, Bug‑Hinweise  sind willkommen. Danke fürs Ausprobieren!

