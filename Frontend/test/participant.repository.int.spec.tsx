import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useParticipants } from "../src/adapter/api/useParticipants";

vi.mock("@/adapter/api/__generated", () => {
  class DefaultApiMock {
    getParticipants() {
      return Promise.resolve({ data: [ { id: 'p1', name: 'Alice' } ] });
    }
  }
  return { DefaultApi: DefaultApiMock };
});

describe('useParticipants', () => {
  it('returns participants from API client', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useParticipants(), { wrapper });
    await waitFor(() => {
      expect(result.current.data).toBeTruthy();
    });
    expect(result.current.data?.[0].name).toBe('Alice');
  });
});
