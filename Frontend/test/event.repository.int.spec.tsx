import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEvents } from "../src/adapter/api/useEvents";

vi.mock("@/adapter/api/__generated", () => {
  class DefaultApiMock {
    getEvents() {
      return Promise.resolve({ data: [ { id: 'e1', title: 'Kickoff' } ] });
    }
  }
  return { DefaultApi: DefaultApiMock };
});

describe('useEvents (integration-ish)', () => {
  it('returns events from API client', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useEvents(), { wrapper });
    await waitFor(() => {
      expect(result.current.data).toBeTruthy();
    });
    expect(result.current.data?.[0].title).toBe('Kickoff');
  });
});
