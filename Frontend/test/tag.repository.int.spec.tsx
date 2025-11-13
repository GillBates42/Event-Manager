import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTags } from "../src/adapter/api/useTags";

vi.mock("@/adapter/api/__generated", () => {
  class DefaultApiMock {
    getTags() {
      return Promise.resolve({ data: [ { id: 't1', name: 'Work', color: '#111' } ] });
    }
  }
  return { DefaultApi: DefaultApiMock };
});

describe('useTags', () => {
  it('returns tags from API client', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useTags(), { wrapper });
    await waitFor(() => {
      expect(result.current.data).toBeTruthy();
    });
    expect(result.current.data?.[0].name).toBe('Work');
  });
});
