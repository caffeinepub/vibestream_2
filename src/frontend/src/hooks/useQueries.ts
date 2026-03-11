import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PostInput } from "../backend";
import { useActor } from "./useActor";

export function useGetAllPosts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["posts", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTrendingPosts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["posts", "trending"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTrendingPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchPosts(keyword: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["posts", "search", keyword],
    queryFn: async () => {
      if (!actor || !keyword.trim()) return [];
      return actor.searchPosts(keyword);
    },
    enabled: !!actor && !isFetching && keyword.trim().length > 0,
  });
}

export function useGetPostsByCategory(category: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["posts", "category", category],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getPostsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useGetPostsByContentType(contentType: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["posts", "contentType", contentType],
    queryFn: async () => {
      if (!actor || !contentType) return [];
      return actor.getPostsByContentType(contentType);
    },
    enabled: !!actor && !isFetching && !!contentType,
  });
}

export function useGetCommentsByPost(postId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["comments", postId?.toString()],
    queryFn: async () => {
      if (!actor || postId === null) return [];
      return actor.getCommentsByPost(postId);
    },
    enabled: !!actor && !isFetching && postId !== null,
  });
}

export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.likePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PostInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.createPost(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      authorName,
      body,
    }: { postId: bigint; authorName: string; body: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addComment(postId, authorName, body);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", variables.postId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
