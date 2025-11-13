/// <reference types="@testing-library/jest-dom" />
import { vi, describe, it, expect } from 'vitest';
import App from "../src/App";
import { renderWithProviders } from "../src/test/test-utils";
import { screen } from "@testing-library/react";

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

describe("App routing", () => {
  it("redirects '/' to '/events' and shows Events page heading", async () => {
    window.history.pushState({}, "", "/");
    renderWithProviders(<App />, { withRouter: false });
    expect(await screen.findByRole("heading", { name: /events/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /tags/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /teilnehmer/i })).toBeInTheDocument();
  });
});
