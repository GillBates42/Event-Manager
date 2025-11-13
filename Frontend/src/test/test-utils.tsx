import { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ColorModeProvider } from '@/providers/ColorModeProvider';
import { MemoryRouter } from 'react-router-dom';

export function renderWithProviders(ui: ReactNode, options?: { route?: string; withRouter?: boolean }) {
  const route = options?.route ?? '/events';
  const withRouter = options?.withRouter ?? true;
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const wrapped = (
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        {withRouter ? (
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        ) : (
          <>{ui}</>
        )}
      </ColorModeProvider>
    </QueryClientProvider>
  );

  return render(wrapped);
}
