import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DefaultApi, Event, CreateEventRequest, UpdateEventRequest } from "./__generated";
import axios from "axios";

const api = new DefaultApi();

export type HolidayInfo = { isHoliday: boolean; name?: string };
export type AppEvent = Event & {
  eventToTags?: { tag: { id: string; name: string; color: string } }[];
  eventToParticipants?: { participant: { id: string; name: string } }[];
  holidayInfo?: HolidayInfo;
};

// Ergänzende Form-Typen mit ID-Arrays
type CreateEventFormData = Omit<CreateEventRequest, "tags" | "participants"> & {
  tagIds?: string[];
  participantIds?: string[];
};

type UpdateEventFormData = Omit<UpdateEventRequest, "tags" | "participants"> & {
  tagIds?: string[];
  participantIds?: string[];
};

export const useEvents = (opts?: { withHolidays?: boolean }) => {
  const withHolidays = opts?.withHolidays ?? false;
  return useQuery<AppEvent[]>({
    queryKey: ["events", { withHolidays }],
    queryFn: async () => {
      try {
        if (withHolidays) {
          // Use explicit backend base URL so request doesn't go to Vite dev server
          const BACKEND_BASE = "http://localhost:3000/api"; // keep in sync with generated client
          const res = await axios.get(`${BACKEND_BASE}/events`, {
            params: { withHolidays: true, withRelations: true },
          });
          return res.data as AppEvent[];
        }
        const response = await api.getEvents();
        return response.data as AppEvent[];
      } catch (e) {
        console.error("Failed to load events", e);
        return [];
      }
    },
    // Avoid flicker by keeping previous data while refetching
  // TanStack v5 replaced keepPreviousData with placeholderData pattern; fallback: remove unsupported flag
  staleTime: 30_000,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventData: CreateEventFormData) => {
      const requestData: CreateEventRequest & { tagIds?: string[]; participantIds?: string[] } = {
        ...eventData,
        tags: (eventData.tagIds ?? []).map((tagId: string) => ({ id: tagId })),
        participants: (eventData.participantIds ?? []).map((participantId: string) => ({ id: participantId })),
      };
      const { tagIds, participantIds, ...cleanData } = requestData;
      const response = await api.postEvents(cleanData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...eventData }: { id: string } & UpdateEventFormData) => {
      const requestData: UpdateEventRequest & { tagIds?: string[]; participantIds?: string[] } = {
        ...eventData,
        tags: (eventData.tagIds ?? []).map((tagId: string) => ({ id: tagId })),
        participants: (eventData.participantIds ?? []).map((participantId: string) => ({ id: participantId })),
      };
      const { tagIds, participantIds, ...cleanData } = requestData;
      const response = await api.putEventsId(id, cleanData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.deleteEventsId(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};