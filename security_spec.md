# Security Specification — Naskah Studio

## 1. Data Invariants
1. **Owner-Only PII Isolation**: `/users/{userId}` can only be read or written by the authenticated user matching `userId`.
2. **Organization Scope**: `/organizations/{orgId}` is strictly owned and modifiable only by `ownerId == request.auth.uid`.
3. **Document Collaboration Gate**: `/documents/{docId}` can be listed only when `ownerId == request.auth.uid` or `request.auth.uid in collaboratorUids`. Single `get` is permitted for owner, collaborators, or authenticated users when `shareEnabled == true`.
4. **Tiered Document Update**: Only `ownerId` can change `shareEnabled`, `status`, or remove collaborators. Collaborators can update content fields only. External authenticated users can only append their own `uid` to `collaboratorUids` on a `shareEnabled == true` document (up to max 10 collaborators).
5. **Master Gate on Subcollections**: `/documents/{docId}/presence/{uid}` and `/documents/{docId}/comments/{commentId}` fetch the parent `/documents/{docId}` to verify current membership or ownership.
6. **Immutable Ownership & Timestamps**: `ownerId`, `id`, and `createdAt` never change after creation; `createdAt`/`updatedAt`/`lastSeen` must equal `request.time`.
7. **Strict Bounding**: Every string has `.size()` bounds; `collaboratorUids.size() <= 10`; document IDs match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars.
8. **Notification & Batch Ownership**: `/notifications/{notifId}` and `/bulkBatches/{batchId}` are readable and writable solely by their owner (`userId` / `ownerId == request.auth.uid`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Document Create**: `{ id: "d1", ownerId: "victim_uid", ... }` -> Denied (`ownerId != request.auth.uid`).
2. **Shadow Field Injection**: `{ id: "d1", ownerId: "me", isAdmin: true, ... }` -> Denied (`keys().hasOnly(...)`).
3. **Blanket Document List Without Ownership**: `list /documents` without `where('collaboratorUids', 'array-contains', uid)` -> Denied.
4. **PII Leak on Another User Profile**: `get /users/other_uid` -> Denied.
5. **Collaborator Escalating `shareEnabled`**: Collaborator updates `{ shareEnabled: true }` -> Denied (`affectedKeys().hasOnly(...)`).
6. **External User Reading Private Shared=False Doc**: `get /documents/private_doc` -> Denied.
7. **Poisoned Document ID**: `create /documents/bad!id$long...` -> Denied (`isValidId`).
8. **Oversized Body Injection (DoW)**: `body: "A".repeat(25000)` -> Denied (`body.size() <= 16000`).
9. **Spoofed Past Timestamp**: `create` with `createdAt: "2020-01-01T00:00:00Z"` -> Denied (`createdAt == request.time`).
10. **Immutable Owner Rewrite**: `update` changing `ownerId` -> Denied.
11. **Presence Impersonation**: Write `/documents/d1/presence/other_uid` as `me` -> Denied (`uid == request.auth.uid`).
12. **Unverified Email Write**: Write `/organizations/o1` with `email_verified: false` -> Denied.
