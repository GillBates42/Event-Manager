/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from "../src/test/test-utils";
import { screen } from "@testing-library/react";
import { TagsPage } from "../src/pages/tags/TagsPage";

vi.mock("@/adapter/api/useTags", () => {
  const tags = [ { id: 't1', name: 'Work', color: '#111' } ];
  return {
    useTags: () => ({ data: tags, isLoading: false }),
    useCreateTag: () => ({ mutate: vi.fn() }),
    useDeleteTag: () => ({ mutate: vi.fn() }),
    useUpdateTag: () => ({ mutate: vi.fn() }),
  };
});

describe("TagsPage", () => {
  it("renders heading and new tag button", async () => {
    renderWithProviders(<TagsPage />, { route: "/tags" });
    expect(await screen.findByRole('heading', { name: /tags/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /neuer tag erstellen/i })).toBeInTheDocument();
  });
});
