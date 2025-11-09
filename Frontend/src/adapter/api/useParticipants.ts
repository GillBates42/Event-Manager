import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DefaultApi, Participant, CreateParticipantRequest, UpdateParticipantRequest } from "./__generated";

const api = new DefaultApi();

export type AppParticipant = Participant;

export const useParticipants = () => {
  return useQuery({
    queryKey: ["participants"],
    queryFn: async () => {
      const response = await api.getParticipants();
      return response.data as AppParticipant[];
    },
  });
};

export const useCreateParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (participantData: CreateParticipantRequest) => {
      const response = await api.postParticipants(participantData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
};

export const useUpdateParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...participantData }: { id: string } & UpdateParticipantRequest) => {
      const response = await api.putParticipantsId(id, participantData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
};

export const useDeleteParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.deleteParticipantsId(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
};