import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DefaultApi, Event, CreateEventRequest, UpdateEventRequest } from "./__generated";

const api = new DefaultApi();

export type AppEvent = Event & {
  eventToTags?: { tag: { id: string; name: string; color: string } }[];
  eventToParticipants?: { participant: { id: string; name: string; email: string } }[];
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
    mutationFn: async (eventData: CreateEventRequest) => {
      const response = await api.postEvents(eventData);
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
    mutationFn: async ({ id, ...eventData }: { id: string } & UpdateEventRequest) => {
      const response = await api.putEventsId(id, eventData);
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