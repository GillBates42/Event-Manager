import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DefaultApi, Tag, CreateTagRequest, UpdateTagRequest } from "./__generated";

const api = new DefaultApi();

export type AppTag = Tag;

export const useTags = () => {
  return useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const response = await api.getTags();
      return response.data as AppTag[];
    },
  });
};

export const useCreateTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tagData: CreateTagRequest) => {
      const response = await api.postTags(tagData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
};

export const useUpdateTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...tagData }: { id: string } & UpdateTagRequest) => {
      const response = await api.putTagsId(id, tagData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
};

export const useDeleteTag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.deleteTagsId(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
};