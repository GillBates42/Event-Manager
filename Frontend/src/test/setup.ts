import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Some components or libraries may reference matchMedia
if (typeof window !== 'undefined' && !(window as any).matchMedia) {
  (window as any).matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// Silence TanStack devtools in test environment
vi.mock('@tanstack/react-devtools', () => ({
  TanStackDevtools: () => null,
}));
