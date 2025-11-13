/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from "../src/test/test-utils";
import { screen } from "@testing-library/react";
import { ParticipantsPage } from "../src/pages/participants/ParticipantsPage";

vi.mock("@/adapter/api/useParticipants", () => {
  const items = [
    { id: 'p1', name: 'Alice', email: 'a@example.com' },
  ];
  return {
    useParticipants: () => ({ data: items, isLoading: false }),
    useCreateParticipant: () => ({ mutate: vi.fn() }),
    useDeleteParticipant: () => ({ mutate: vi.fn() }),
    useUpdateParticipant: () => ({ mutate: vi.fn() }),
  };
});

describe("ParticipantsPage (unit)", () => {
  it("renders heading and new participant button", async () => {
    renderWithProviders(<ParticipantsPage />, { route: "/participants" });
    expect(await screen.findByRole('heading', { name: /teilnehmer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /neuer teilnehmer/i })).toBeInTheDocument();
  });
});
