/// <reference types="@testing-library/jest-dom" />
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from "../src/test/test-utils";
import App from "../src/App";
import { screen } from "@testing-library/react";

describe('Base navigation', () => {
  it('has nav links to Events, Tags, Teilnehmer', async () => {
    // Mock data hooks to avoid network calls
    vi.mock("@/adapter/api/useEvents", () => ({
      useEvents: () => ({ data: [], isLoading: false }),
      useCreateEvent: () => ({ mutate: vi.fn() }),
      useDeleteEvent: () => ({ mutate: vi.fn() }),
      useUpdateEvent: () => ({ mutate: vi.fn() }),
    }));
    vi.mock("@/adapter/api/useTags", () => ({
      useTags: () => ({ data: [], isLoading: false }),
      useCreateTag: () => ({ mutate: vi.fn() }),
      useDeleteTag: () => ({ mutate: vi.fn() }),
      useUpdateTag: () => ({ mutate: vi.fn() }),
    }));
    vi.mock("@/adapter/api/useParticipants", () => ({
      useParticipants: () => ({ data: [], isLoading: false }),
      useCreateParticipant: () => ({ mutate: vi.fn() }),
      useDeleteParticipant: () => ({ mutate: vi.fn() }),
      useUpdateParticipant: () => ({ mutate: vi.fn() }),
    }));

    renderWithProviders(<App />, { route: '/events', withRouter: false });
    expect(screen.getByRole('link', { name: /events/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /tags/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /teilnehmer/i })).toBeInTheDocument();
  });
});
