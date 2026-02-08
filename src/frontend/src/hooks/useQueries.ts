import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, FriendRequest, Message, Friend } from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Hooks
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Friends Hooks
export function useGetCallerFriends() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Friend[]>({
    queryKey: ['friends'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerFriends();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10000, // Poll every 10 seconds
  });
}

export function useRemoveFriend() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendId: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.removeFriend(friendId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
    },
  });
}

// Friend Requests Hooks
export function useGetPendingFriendRequests() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FriendRequest[]>({
    queryKey: ['friendRequests'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingFriendRequests();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useSendFriendRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (to: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendFriendRequest(to);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
    },
  });
}

export function useRespondToFriendRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ from, accept }: { from: Principal; accept: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.respondToFriendRequest(from, accept);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    },
  });
}

export function useCancelFriendRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (to: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.cancelFriendRequest(to);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] });
    },
  });
}

// Conversation Hooks
export function useGetConversation(conversationPartner: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<{ messages: Message[]; unreadCount: bigint }>({
    queryKey: ['conversation', conversationPartner?.toString()],
    queryFn: async () => {
      if (!actor || !conversationPartner) return { messages: [], unreadCount: BigInt(0) };
      const [messages, unreadCount] = await actor.getConversation(conversationPartner);
      return { messages, unreadCount };
    },
    enabled: !!actor && !actorFetching && !!conversationPartner,
    refetchInterval: conversationPartner ? 3000 : false, // Poll every 3 seconds when conversation is active
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ to, content }: { to: Principal; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendMessage(to, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversation', variables.to.toString()] });
    },
  });
}

// Blocking Hooks
export function useGetCallerBlockedUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['blockedUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerBlockedUsers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useBlockUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userToBlock: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.blockUser(userToBlock);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['conversation'] });
    },
  });
}

export function useUnblockUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userToUnblock: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.unblockUser(userToUnblock);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
    },
  });
}

// Relationship Status Hook
export function useGetRelationshipStatus(user: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['relationshipStatus', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getRelationshipStatus(user);
    },
    enabled: !!actor && !actorFetching && !!user,
  });
}

