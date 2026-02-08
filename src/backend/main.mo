import List "mo:core/List";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type UserId = Principal;
  type ConversationId = Text;

  public type RelationshipStatus = {
    #notFriends;
    #pendingRequest;
    #friends;
    #blocked;
    #self;
  };

  public type FriendRequestStatus = {
    #pending;
    #accepted;
    #declined;
    #cancelled;
    #blocked;
  };

  public type UserProfile = {
    firstName : Text;
    lastName : Text;
    displayName : Text;
  };

  public type FriendRequest = {
    from : UserId;
    to : UserId;
    timestamp : Int;
    status : FriendRequestStatus;
  };

  type Friend = {
    userId : UserId;
    displayName : Text;
  };

  public type Message = {
    sender : UserId;
    recipient : UserId;
    content : Text;
    timestamp : Int;
    isRead : Bool;
  };

  public type Conversation = {
    participant1 : UserId;
    participant2 : UserId;
    messages : [Message];
  };

  type BlockedUser = {
    blocker : UserId;
    blocked : UserId;
    timestamp : Int;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<UserId, UserProfile>();
  let friendRequests = Map.empty<Text, FriendRequest>();
  let friends = Map.empty<UserId, Set.Set<UserId>>();
  let conversations = Map.empty<ConversationId, [Message]>();
  let blockedUsers = Map.empty<UserId, Set.Set<UserId>>();

  public shared ({ caller }) func initializeSystem() : async () {
    let adminUserProfile : UserProfile = {
      firstName = "Admin";
      lastName = "Admin";
      displayName = "Admin";
    };
    if (userProfiles.containsKey(caller)) { return };
    userProfiles.add(caller, adminUserProfile);
    let callerFriends = Set.empty<UserId>();
    friends.add(caller, callerFriends);
  };

  public shared ({ caller }) func upsertCallerProfile(firstName : Text, lastName : Text, displayName : Text) : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    let userProfile : UserProfile = {
      firstName;
      lastName;
      displayName;
    };

    let userFriends = Set.empty<UserId>();
    switch (friends.get(caller)) {
      case (null) { friends.add(caller, userFriends) };
      case (?existingFriends) {
        let combinedFriends = userFriends.clone();
        combinedFriends.addAll(existingFriends.values());
        friends.add(caller, combinedFriends);
      };
    };

    userProfiles.add(caller, userProfile);
    userProfile;
  };

  public shared ({ caller }) func sendFriendRequest(to : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send friend requests");
    };

    if (caller == to) {
      Runtime.trap("You cannot send a friend request to yourself");
    };

    if (isBlockedImpl(caller, to) or isBlockedImpl(to, caller)) {
      Runtime.trap("Friend request blocked either way");
    };

    switch (friendRequests.get(caller.toText() # "_" # to.toText())) {
      case (?_) {
        Runtime.trap("Friend request already exists");
      };
      case (null) {
        let newRequest : FriendRequest = {
          from = caller;
          to;
          timestamp = 0;
          status = #pending;
        };
        friendRequests.add(caller.toText() # "_" # to.toText(), newRequest);
      };
    };
  };

  public shared ({ caller }) func cancelFriendRequest(to : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel friend requests");
    };

    switch (friendRequests.get(caller.toText() # "_" # to.toText())) {
      case (null) { Runtime.trap("No friend request found") };
      case (?existingRequest) {
        switch (existingRequest.status) {
          case (#pending) {
            let updatedRequest : FriendRequest = {
              existingRequest with
              status = #cancelled;
            };
            friendRequests.add(caller.toText() # "_" # to.toText(), updatedRequest);
          };
          case (_) {
            Runtime.trap("You can only cancel pending requests");
          };
        };
      };
    };
  };

  public shared ({ caller }) func respondToFriendRequest(from : UserId, accept : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can respond to friend requests");
    };

    switch (friendRequests.get(from.toText() # "_" # caller.toText())) {
      case (null) { Runtime.trap("No friend request found") };
      case (?existingRequest) {
        switch (existingRequest.status) {
          case (#pending) {
            if (accept) {
              let updatedRequest : FriendRequest = {
                existingRequest with
                status = #accepted;
              };
              friendRequests.add(from.toText() # "_" # caller.toText(), updatedRequest);

              updateFriendsList(from, caller);
              updateFriendsList(caller, from);
            } else {
              let updatedRequest : FriendRequest = {
                existingRequest with
                status = #declined;
              };
              friendRequests.add(from.toText() # "_" # caller.toText(), updatedRequest);
            };
          };
          case (_) {
            Runtime.trap("This friend request has already been processed");
          };
        };
      };
    };
  };

  public shared ({ caller }) func removeFriend(friend : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove friends");
    };

    updateFriendsListRemove(caller, friend);
    updateFriendsListRemove(friend, caller);
  };

  public shared ({ caller }) func sendMessage(to : UserId, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    switch (getRelationshipStatusImpl(caller, to)) {
      case (#blocked) { Runtime.trap("Cannot send messages to blocked users") };
      case (#notFriends) { Runtime.trap("Cannot send messages to non-friends") };
      case (_) {};
    };

    let message : Message = {
      sender = caller;
      recipient = to;
      content;
      timestamp = 0;
      isRead = false;
    };

    let conversationId = createConversationId(caller, to);

    let conversationMessages : [Message] = switch (conversations.get(conversationId)) {
      case (null) {
        [message];
      };
      case (?existingMessages) {
        existingMessages.concat([message]);
      };
    };

    conversations.add(conversationId, conversationMessages);
  };

  public query ({ caller }) func getConversation(conversationPartner : UserId) : async ([Message], Int) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };

    let conversationId = createConversationId(caller, conversationPartner);
    switch (conversations.get(conversationId)) {
      case (null) {
        return ([], 0);
      };
      case (?existingMessages) {
        let unreadCount = existingMessages.foldLeft(0, func(count, msg) { if (msg.sender != caller and not msg.isRead) { count + 1 } else { count } });
        return (existingMessages, unreadCount);
      };
    };
  };

  public shared ({ caller }) func blockUser(userToBlock : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can block other users");
    };

    if (caller == userToBlock) {
      Runtime.trap("You cannot block yourself");
    };
    let existingBlockedUsers = switch (blockedUsers.get(caller)) {
      case (null) { Set.empty<UserId>() };
      case (?users) { users };
    };
    if (existingBlockedUsers.contains(userToBlock)) { return };
    existingBlockedUsers.add(userToBlock);
    blockedUsers.add(caller, existingBlockedUsers);
    updateFriendsListRemove(caller, userToBlock);
    updateFriendsListRemove(userToBlock, caller);
  };

  public shared ({ caller }) func unblockUser(userToUnblock : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unblock other users");
    };

    if (caller == userToUnblock) {
      Runtime.trap("You cannot unblock yourself");
    };
    let existingBlockedUsers = switch (blockedUsers.get(caller)) {
      case (null) { Set.empty<UserId>() };
      case (?users) { users };
    };
    existingBlockedUsers.remove(userToUnblock);
    blockedUsers.add(caller, existingBlockedUsers);
  };

  public query ({ caller }) func getCallerFriends() : async [Friend] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view friends list");
    };

    let friendsIds = switch (friends.get(caller)) {
      case (null) { List.empty<UserId>() };
      case (?userFriends) {
        let ids = List.empty<UserId>();
        for (friendId in userFriends.values()) {
          ids.add(friendId);
        };
        ids;
      };
    };

    let friendsList = List.empty<Friend>();

    for (friendId in friendsIds.values()) {
      switch (userProfiles.get(friendId)) {
        case (null) {};
        case (?profile) {
          let newFriend : Friend = {
            userId = caller;
            displayName = profile.displayName;
          };
          friendsList.add(newFriend);
        };
      };
    };
    friendsList.toArray();
  };

  public query ({ caller }) func getPendingFriendRequests() : async [FriendRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view friend requests");
    };

    Iter.empty<(Text, FriendRequest)>().concat(friendRequests.entries()).filter(func((_, req)) { req.status == #pending and req.to == caller }).map(func((_, req)) { req }).toArray();
  };

  public query ({ caller }) func getFriendRequestStatus(user : UserId) : async FriendRequestStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check friend request status");
    };

    switch (friendRequests.get(caller.toText() # "_" # user.toText())) {
      case (null) {
        switch (friendRequests.get(user.toText() # "_" # caller.toText())) {
          case (null) { #pending };
          case (?existingRequest) { existingRequest.status };
        };
      };
      case (?existingRequest) { existingRequest.status };
    };
  };

  public query ({ caller }) func isFriend(friend : UserId) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check friendship status");
    };

    switch (friends.get(caller)) {
      case (null) { false };
      case (?existingFriends) { existingFriends.contains(friend) };
    };
  };

  public query ({ caller }) func getRelationshipStatus(user : UserId) : async RelationshipStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check relationship status");
    };

    getRelationshipStatusImpl(caller, user);
  };

  func getRelationshipStatusImpl(currentUser : UserId, otherUser : UserId) : RelationshipStatus {
    if (currentUser == otherUser) {
      return #self;
    };

    if (isBlockedImpl(currentUser, otherUser) or isBlockedImpl(otherUser, currentUser)) {
      return #blocked;
    };

    switch (friends.get(currentUser)) {
      case (null) {};
      case (?existingFriends) { if (existingFriends.contains(otherUser)) { return #friends } };
    };

    switch (friendRequests.get(currentUser.toText() # "_" # otherUser.toText())) {
      case (null) {
        switch (friendRequests.get(otherUser.toText() # "_" # currentUser.toText())) {
          case (null) { return #notFriends };
          case (?_) { return #pendingRequest };
        };
      };
      case (?_) { return #pendingRequest };
    };

    #notFriends;
  };

  public query ({ caller }) func getCallerBlockedUsers() : async [UserId] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view blocked users list");
    };

    switch (blockedUsers.get(caller)) {
      case (null) { [] };
      case (?users) { users.values().toArray() };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : UserId) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  func updateFriendsList(user : UserId, friend : UserId) {
    let existingFriends = switch (friends.get(user)) {
      case (null) { Set.empty<UserId>() };
      case (?userFriends) { userFriends };
    };
    if (not existingFriends.contains(friend)) { existingFriends.add(friend) };
    friends.add(user, existingFriends);
  };

  func updateFriendsListRemove(user : UserId, friend : UserId) {
    let existingFriends = switch (friends.get(user)) {
      case (null) { Set.empty<UserId>() };
      case (?userFriends) { userFriends };
    };
    if (existingFriends.contains(friend)) { existingFriends.remove(friend) };
    friends.add(user, existingFriends);
  };

  func isBlockedImpl(user : UserId, otherUser : UserId) : Bool {
    switch (blockedUsers.get(user)) {
      case (null) { false };
      case (?blocked) { blocked.contains(otherUser) };
    };
  };

  func createConversationId(user1 : UserId, user2 : UserId) : ConversationId {
    if (user1.toText() < user2.toText()) {
      user1.toText() # user2.toText();
    } else {
      user2.toText() # user1.toText();
    };
  };
};
