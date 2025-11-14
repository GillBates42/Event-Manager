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
- Docker & Docker Compose
- PowerShell (Windows Standard) oder Bash

### 2. Manuelles Lokales Setup

Datenbank starten:

```powershell
docker compose up -d db
```

Backend installieren & starten:

```powershell
cd Backend
npm install
npm run build
npm run db:generate   # Drizzle SQL generieren
npm run db:migrate    # Migration anwenden
npm run start         # Starten
```

Frontend installieren & starten:

```powershell
cd Frontend
npm install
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

## 📬 API Test mit Postman

In `Backend/postman/` liegen zwei Dateien:

- `FWE_API.postman_collection.json`
- `FWE_API.postman_environment.json`

Damit kannst du die REST‑API schnell manuell oder automatisiert prüfen.

### 1. Installation

1. Postman Desktop von https://www.postman.com/downloads/ installieren.
2. Anwendung starten.

### 2. Import der Collection & Environment

1. Klick auf „Import“ (oben links).
2. Reiter „Files“ wählen.
3. Beide Dateien aus `Backend/postman/` auswählen und importieren.
4. Rechts oben das Environment auswählen (Dropdown) – z. B. „FWE Local“.

### 3. Environment Variablen anpassen

Öffne das Environment (Zahnrad → „Edit“):

Typische Variablen (Beispiele, falls noch nicht gesetzt):
- `baseUrl` = http://localhost:3000/api
- Optional später: `authToken` (falls Auth ergänzt wird)

Speichern → sicherstellen, dass das Environment ausgewählt ist.

In den Requests wird `{{baseUrl}}` automatisch ersetzt, z. B. `{{baseUrl}}/events?withRelations=true`.

### 4. Einzelne Requests ausführen

1. In der Collection einen Ordner oder Request anklicken (z. B. „GET Events“).
2. „Send“ drücken → Response erscheint unten.
3. Query‑Parameter variieren:
   - `withRelations=true`
   - `withHolidays=true`
   - Filter: `title=Kickoff&location=Konferenzraum`
4. Body bei POST/PUT auf „raw“ + „JSON“ stellen. Beispiel Body für Event:
```json
{
  "title": "Kickoff",
  "description": "Projektstart",
  "location": "Konferenzraum A",
  "startDatetime": "2025-12-01T09:00:00.000Z",
  "tags": [{"name": "Projekt", "color": "#FF9900"}],
  "participants": [{"name": "Alice"}, {"name": "Bob"}]
}
```

### 5. Tests in Postman hinzufügen (optional)

Im Reiter „Tests“ eines Requests kannst du Assertions hinterlegen, z. B.:

```javascript
pm.test("Status ist 200", () => {
  pm.response.to.have.status(200);
});

pm.test("Response ist JSON", () => {
  pm.response.to.be.withBody;
  pm.response.to.have.header("Content-Type");
  pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
});

pm.test("Hat title Feld", () => {
  const json = pm.response.json();
  pm.expect(json).to.have.property("title");
});
```

Bei Ausführung erscheinen Ergebnisse im Bereich „Test Results“.

### 6. Collection Runner (mehrere Requests automatisiert)

1. Oben links „Runner“ öffnen (oder Play‑Icon auf Collection).
2. Collection auswählen, Environment wählen.
3. Iterations auf gewünschte Anzahl setzen (Standard 1).
4. Optional: CSV/JSON Datenfile anhängen (Parameter mit `{{variableName}}` im Body möglich).
5. „Run“ starten → konsolidierte Übersicht aller Status & Tests.

### 7. Nutzung über CLI (Newman)

Für Skript‑/CI‑Läufe:

```powershell
npm install -g newman
newman run Backend/postman/FWE_API.postman_collection.json -e Backend/postman/FWE_API.postman_environment.json --reporters cli
```

Optional Report als JSON oder HTML:

```powershell
newman run Backend/postman/FWE_API.postman_collection.json -e Backend/postman/FWE_API.postman_environment.json --reporters cli,html --reporter-html-export postman-report.html
```

### 8. Häufige Fehler & Hinweise

- 404: Prüfen ob Backend läuft (`npm run start` im Backend).
- ECONNREFUSED: Port falsch oder Docker DB blockiert Start – Backend Logs checken.
- Falsches Datum: ISO Format nutzen (`YYYY-MM-DDTHH:mm:ss.sssZ`).
- Leere Relationen: `withRelations=true` vergessen.
- Feiertagsinfo fehlt: `withHolidays=true` Parameter setzen und Datum auf einen bekannten Feiertag legen.

### 9. Erweiterungsideen

- Auth hinzufügen → `Authorization: Bearer {{authToken}}`.
- Testdaten CSV für Massen‑Erstellung von Events.
- JSON Schema Validation via Zusatzscript (z. B. eigenes `schema` Objekt + pm.expect Vergleiche).

Damit ist ein schneller manueller & automatisierter API‑Test möglich.

## 🖼️ Benutzeroberfläche & Bedienung

In diesem Abschnitt wird die Oberfläche beschrieben: Navigation, Seitenaufbau, Symbole, Filter und Modals sowie das Verhalten bei Klicks.

### Navigationsleiste (oben)

- Linke Seite: Drei Navigations‑Buttons „Events“, „Tags“, „Teilnehmer“.
  - Der aktuell aktive Bereich ist visuell hervorgehoben (gefüllter Button), inaktive Bereiche erscheinen als „Ghost“‑Buttons.
  - Klick wechselt die Route und lädt die entsprechende Seite.
- Rechte Seite: Farbschema‑Umschalter (Button mit Icon).
  - Klick zyklisch: „Hell“ → „Dunkel“ → „System“. Das Icon zeigt den Status:
   - Sonne: Helles Theme aktiv
   - Mond: Dunkles Theme aktiv
   - Monitor: Systemmodus (folgt dem OS)

### Seite: Events

1) Überschrift „Events“ und darunter die Filterleiste.

2) Filter und Suchleiste (Komponente „EventFilters“):
  - Textfeld „Titel“: Freitext‑Suche innerhalb des Eventtitels (enthält‑Suche, case‑insensitiv).
  - Textfeld „Ort“: Freitext‑Suche innerhalb des Orts.
  - Datum „Von“: Datumsfeld (Kalenderauswahl) – begrenzt die Ergebnismenge ab 00:00 Uhr dieses Tages.
  - Datum „Bis“: Datumsfeld – begrenzt die Ergebnismenge bis 23:59:59 dieses Tages.
  - Abschnitt „Tags“: Scrollbare Liste mit Checkboxen aller vorhandenen Tags (alphabetisch). Neben dem Namen wird ein Farbpünktchen in Tag‑Farbe angezeigt. Auswahl bedeutet: Ein Event muss alle ausgewählten Tags enthalten (UND‑Filter).
  - Abschnitt „Teilnehmer“: Scrollbare Liste mit Checkboxen aller Teilnehmenden (alphabetisch). 
  - Checkbox „Nur Termine an Feiertagen anzeigen“: Blendt alle Events aus, die nicht auf einen Feiertag fallen (nutzt HolidayInfo vom Backend).
  - Button „Zurücksetzen“: Setzt alle Filter auf den Ausgangszustand (leere Texte, kein Datum, keine ausgewählten Tags/Teilnehmer, Feiertags‑Filter aus).
  - Technischer Hinweis: Die Filter werden in die URL geschrieben (Query‑Parameter wie `title`, `location`, `dateFrom`, `dateTo`, `tags`, `participants`, `onlyHolidays`). Ein Seiten‑Reload behält die Filter bei, der Zurück‑Button des Browsers führt zu den vorherigen Filterständen.

3) Button „Neues Event erstellen“: Öffnet ein Möglichkeit zur Eingabe.

4) Event‑Tabelle (Komponente „EventTable“):
  - Spalten: „Titel“, „Erstellt am“, „Aktualisiert am“, „Aktionen“.
  - Jede Zeile hat einen „Details“‑Button:
    - Klick klappt eine Detailsektion direkt unter der Zeile aus (Toggle: „Details“ → „Schließen“).
    - Detailbereich zeigt: Beschreibung, Ort, Startdatum (im Format HH:mm dd.MM.yyyy), Feiertagsstatus (falls verfügbar), Liste der Tags (als farbige, runde Labels) und Teilnehmenden (als Chips).
  - Feiertag‑Badge: Falls vom Backend `holidayInfo` vorhanden ist, erscheint rechts im Aktionsbereich ein farbiges Badge.
    - Rot/weiß mit Text = Feiertag (zeigt Namen z. B. „Weihnachten“ als Tooltip/Title)
    - Grau = „Kein Feiertag“
  - Aktionen (Icons rechts):
    - Stift (Pencil): Event bearbeiten → öffnet das Modal mit vorausgefüllten Werten.
    - Papierkorb (Trash): Event löschen → löscht nach Bestätigung den Datensatz.

5) Event‑Modal (Komponente „EventModal“):
  - Titel: „Neues Event“ oder „Event bearbeiten“.
  - Pflichtfelder: Titel, Beschreibung, Ort, Startdatum.
  - Startdatum: Datums‑/Uhrzeitfeld (datetime‑local). Beim Speichern wird in ISO‑Zeit konvertiert.
  - Tags auswählen: Checkbox‑Raster (scrollbar), Mehrfachauswahl möglich.
  - Teilnehmer auswählen: Checkbox‑Raster (scrollbar), Mehrfachauswahl möglich.
  - Buttons: „Abbrechen“ (schließt ohne Speichern), „Erstellen“/„Speichern“ (validiert und sendet).

Hinweis zu Wochentagen: Ein expliziter Filter nach einem Wochentag (z. B. „nur Freitage“) ist derzeit nicht vorhanden. Workaround: Mit „Von/Bis“ einen Zeitraum eingrenzen, der nur Freitage enthält, oder die Feiertags‑Option nutzen (falls es um gesetzliche Feiertage geht). Erweiterungsvorschlag: Dropdown „Wochentag“ im Filter – kann bei Bedarf ergänzt werden.

### Seite: Tags

1) Überschrift „Tags“ und Button „Neuer Tag erstellen“ (öffnet Tag‑Modal).

2) Tag‑Tabelle (Komponente „TagTable“):
  - Spalten: „Name“, „Farbe“ (als runder Farbkreis), „Erstellt am“, „Aktualisiert am“, „Aktionen“.
  - Aktionen (Icons):
    - Auge (Eye): „Events anzeigen“ → öffnet ein Modal mit allen Events zu diesem Tag (nur Ansicht).
    - Papierkorb (Trash): Tag löschen.
    - Stift (Pencil): Tag bearbeiten → öffnet das Tag‑Modal mit vorausgefüllten Daten.

3) Tag‑Modal (Komponente „TagModal“):
  - Felder: „Name“ (Pflicht), „Farbe“ (Color‑Picker). Unterhalb wird die aktuelle Farbe als Kreissymbol und Hexwert angezeigt.
  - Button: „Tag erstellen“ bzw. „Tag bearbeiten“.

4) Tag→Events‑Modal (Komponente „TagEventsModal“):
  - Titel: „Events für Tag: <Tag‑Name>“.
  - Anzeige: Event‑Tabelle in schmalerer Form; Aktionen zum Bearbeiten/Löschen sind hier bewusst nicht aktiv – Fokus auf die Ansicht.
  - Details‑Button pro Event klappt die Detailsektion analog zur Events‑Seite aus.

### Seite: Teilnehmer

1) Überschrift „Teilnehmer“ und Button „Neuer Teilnehmer“ (öffnet Teilnehmer‑Modal).

2) Teilnehmer‑Tabelle (Komponente „ParticipantTable“):
  - Spalten: „Name“, „Erstellt am“, „Aktualisiert am“, „Aktionen“.
  - Aktionen:
    - „Details“‑Button: Öffnet eine Detailansicht des Teilnehmers.
    - Stift (Pencil): Bearbeiten.
    - Papierkorb (Trash): Löschen.

3) Teilnehmer‑Modal (Komponente „ParticipantModal“):
  - Feld: „Name“ (Pflicht).
  - Button: „Teilnehmer erstellen“ bzw. „Teilnehmer bearbeiten“.

4) Teilnehmer‑Detailmodal (Komponente „ParticipantDetailModal“):
  - Titel: „Events von: <Name>“.
  - Tabelle mit Events dieser Person:
    - Spalten: Titel, Start (HH:mm dd.MM.yyyy), Status.
    - Status‑Badge: „Bevorstehend“ (grün) wenn Startdatum in der Zukunft, sonst „Vergangen“ (grau).
  - Falls keine Events existieren: Meldung „Keine Events vorhanden“.

### Symbole & Bedeutungen (Legende)

- Stift (Pencil): Bearbeiten
- Papierkorb (Trash): Löschen
- Auge (Eye): Ansehen/Öffnen einer Detailansicht (z. B. „Events anzeigen“ bei Tags)
- Sonne/Mond/Monitor: Umschalten des Farbschemas (hell/dunkel/system)

### Interaktions‑Hinweise

- Alle Buttons besitzen sinnvolle ARIA‑Labels oder Texte („Details anzeigen“, „Event bearbeiten“ etc.).
- Tabellen unterstützen „Details“ inline, ohne Seitenwechsel – schnellere Einsicht in verknüpfte Tags/Teilnehmer.
- Filter wirken sofort; es ist kein zusätzlicher „Suchen“‑Button notwendig. Die URL spiegelt den Filterzustand wider.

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

