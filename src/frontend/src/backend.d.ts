import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export interface FriendRequest {
    to: UserId;
    status: FriendRequestStatus;
    from: UserId;
    timestamp: bigint;
}
export interface Message {
    content: string;
    recipient: UserId;
    isRead: boolean;
    sender: UserId;
    timestamp: bigint;
}
export interface UserProfile {
    displayName: string;
    lastName: string;
    firstName: string;
}
export interface Friend {
    displayName: string;
    userId: UserId;
}
export enum FriendRequestStatus {
    cancelled = "cancelled",
    pending = "pending",
    blocked = "blocked",
    accepted = "accepted",
    declined = "declined"
}
export enum RelationshipStatus {
    blocked = "blocked",
    self = "self",
    notFriends = "notFriends",
    friends = "friends",
    pendingRequest = "pendingRequest"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    blockUser(userToBlock: UserId): Promise<void>;
    cancelFriendRequest(to: UserId): Promise<void>;
    getCallerBlockedUsers(): Promise<Array<UserId>>;
    getCallerFriends(): Promise<Array<Friend>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversation(conversationPartner: UserId): Promise<[Array<Message>, bigint]>;
    getFriendRequestStatus(user: UserId): Promise<FriendRequestStatus>;
    getPendingFriendRequests(): Promise<Array<FriendRequest>>;
    getRelationshipStatus(user: UserId): Promise<RelationshipStatus>;
    getUserProfile(user: UserId): Promise<UserProfile | null>;
    initializeSystem(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isFriend(friend: UserId): Promise<boolean>;
    removeFriend(friend: UserId): Promise<void>;
    respondToFriendRequest(from: UserId, accept: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendFriendRequest(to: UserId): Promise<void>;
    sendMessage(to: UserId, content: string): Promise<void>;
    unblockUser(userToUnblock: UserId): Promise<void>;
    upsertCallerProfile(firstName: string, lastName: string, displayName: string): Promise<UserProfile>;
}
