# Specification

## Summary
**Goal:** Build a youth-friendly 1:1 chat app for high school friends with Internet Identity sign-in, friend requests, persistent messaging, polling-based updates, and basic block/safety UX.

**Planned changes:**
- Add Internet Identity authentication plus a basic profile flow with editable display name and stable user identifier.
- Implement a single Motoko-actor backend with data models and APIs for user profiles, friend requests (send/accept/decline/cancel), friends list, 1:1 conversations, and persisted message history ordered by timestamp.
- Build the main chat UI: friends list, pending requests management, conversation access, message thread view, and compose/send message input with empty states.
- Add periodic polling refresh for friend requests and active conversation messages, including loading, error, and retry states.
- Add safety/privacy UX: visible English safety guidance (static) and user blocking that prevents sending/receiving messages and is reflected in the UI.
- Apply a coherent, youth-friendly theme (not primarily blue/purple) across screens.
- Add generated static images under `frontend/public/assets/generated` and use them in the UI (e.g., header/login/empty states).

**User-visible outcome:** Users can sign in, set a display name, add friends via requests, chat 1:1 with message history that refreshes automatically, view safety guidance, and block users to stop messages, all within a consistent youth-friendly theme.
