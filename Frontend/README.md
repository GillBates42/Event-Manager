# Frontend

## Event-Filter auf der Events-Seite

Die Seite `/events` unterstützt kombinierbare Filter. Die Filter werden im UI verwaltet und zusätzlich in der URL als Query-Parameter gespiegelt, sodass der Zustand teilbar und über die Browser-Historie navigierbar ist.

Unterstützte Parameter:

- `title`: Textsuche im Event-Titel (case-insensitive)
- `location`: Textsuche im Ort (case-insensitive)
- `dateFrom`: Startdatum (Format `yyyy-MM-dd`), inkl. Tagesbeginn
- `dateTo`: Enddatum (Format `yyyy-MM-dd`), inkl. Tagesende
- `tags`: Kommagetrennte Tag-IDs (Event muss alle ausgewählten Tags enthalten)
- `participants`: Kommagetrennte Teilnehmer-IDs (Event muss alle ausgewählten Teilnehmer enthalten)

Kombination: Alle aktiven Kriterien werden mit UND verknüpft.

Beispiel: `/events?title=meetup&dateFrom=2025-01-01&dateTo=2025-12-31&tags=abc,def`

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

## Tests

Dieses Frontend verwendet Vitest und React Testing Library für automatisierte UI- und Hook-Tests.

- Testkonfiguration: siehe `vite.config.ts` (test-Abschnitt) und `src/test/setup.ts` (Jest-DOM Matcher, Devtools-Mock, matchMedia).
- Test-Helfer: `src/test/test-utils.tsx` stellt `renderWithProviders` bereit (QueryClient, ColorModeProvider, optional Router).

Befehle:

```powershell
npm run test        # Einmalige Ausführung
npm run test:watch  # Watch-Modus
npm run test:ui     # Vitest UI
```

Hinweise:
- Tests, die `App` rendern, verwenden `withRouter: false`, weil `App` bereits einen Router einbettet.
- Netzwerkaufrufe werden in Tests via Mocks der Hooks (z. B. `@/adapter/api/useEvents`) verhindert.

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
