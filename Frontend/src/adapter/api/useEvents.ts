import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DefaultApi, Event, CreateEventRequest, UpdateEventRequest } from "./__generated";

const api = new DefaultApi();

export type AppEvent = Event & {
  eventToTags?: { tag: { id: string; name: string; color: string } }[];
  eventToParticipants?: { participant: { id: string; name: string; email: string } }[];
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

export const useEvents = () => {
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const response = await api.getEvents();
      return response.data as AppEvent[];
    },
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