/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from "../src/test/test-utils";
import { screen, within } from "@testing-library/react";
import { EventsPage } from "../src/pages/events/EventsPage";

vi.mock("@/adapter/api/useEvents", () => {
  const sample = [
    { id: 'e1', title: 'Kickoff', description: 'Start', location: 'HQ', startDatetime: '2025-01-01T09:00:00Z', eventToTags: [], eventToParticipants: [], holidayInfo: { isHoliday: false } },
  ];
  return {
    useEvents: () => ({ data: sample, isLoading: false }),
    useCreateEvent: () => ({ mutate: vi.fn() }),
    useDeleteEvent: () => ({ mutate: vi.fn() }),
    useUpdateEvent: () => ({ mutate: vi.fn() }),
  };
});

vi.mock("@/adapter/api/useTags", () => ({ useTags: () => ({ data: [] }) }));
vi.mock("@/adapter/api/useParticipants", () => ({ useParticipants: () => ({ data: [] }) }));

describe("EventsPage (unit)", () => {
  it("renders heading and new event button and table row", async () => {
    renderWithProviders(<EventsPage />, { route: "/events" });
    expect(await screen.findByRole('heading', { name: /events/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /neues event erstellen/i })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText(/kickoff/i)).toBeInTheDocument();
  });
});
