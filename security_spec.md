# Security Spec — Shardagram Confessions

## Data Invariants
1. **Anonymity by design**: `confessions` and `comments` documents must never accept `ip`, `userAgent`, `userId`, `email`, or any other extra keys (`hasOnly`).
2. **Auto-publish validation gate**: Public visitors can create confessions ONLY with `status == "approved"`, `text` between 20 and 600 characters, a category from the allowed list, allowed fields only, zeroed counters, `isPinned == false`, `isSample == false`, `containsPersonalInfo == false`, `selfHarm == false`, `aiRisk == "ok"`, and no `rejectionReason` or `scheduledFor`. Only verified admins can read hidden/pending/rejected/care items or edit/unpublish/delete posts.
3. **Public read isolation**: Unauthenticated `get`/`list` queries on `confessions` and `comments` succeed strictly when `resource.data.status == "approved"`.
4. **Comment integrity**: Creating a comment requires `exists()` on an approved parent confession document and forces `status == "approved"`, `reportCount == 0`, and `createdAt == request.time`.
5. **Bounded community actions**: Public updates to approved confessions are restricted strictly to `+1`/`-1` deltas on `relateCount` or individual `reactions.*` keys, `+1` on `commentCount`, or `+1` on `reportCount` (auto-transitioning `status` to `"hidden"` when `reportCount >= 3`).
6. **Verified Admin RBAC**: Admin operations require `request.auth != null && request.auth.token.email_verified == true` and either an allowlisted verified email (`hello.bottlesup@gmail.com`) or an existing `/admins/{uid}` record.
7. **Temporal integrity**: `createdAt`, `updatedAt`, and `publishedAt` on public creates must equal `request.time`.
8. **Path variable hardening**: Every single-document target path validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
9. **Crisis care privacy**: Messages matching self-harm/crisis phrases are rejected before any Firestore write; the writer sees the Tele-MANAS 14416 care card directly.

## Dirty Dozen Adversarial Payloads (All Must Fail)
1. Public create confession with `status: "pending"` or `status: "care"` -> DENIED
2. Public create confession with shadow field `userId: "abc"` or `ip: "1.2.3.4"` -> DENIED
3. Public create confession with `text` length 5 (< 20) -> DENIED
4. Public create confession with `text` length 700 (> 600) -> DENIED
5. Public create confession with fake `createdAt` or missing `publishedAt` timestamp -> DENIED
6. Public create confession with `isPinned: true`, `isSample: true`, or `relateCount: 500` -> DENIED
7. Public read (`get`/`list`) of hidden/pending/care confession -> DENIED
8. Public update on confession modifying `text` or `status` directly (with `reportCount < 3`) -> DENIED
9. Public update on confession incrementing `relateCount` by `+100` -> DENIED
10. Unverified admin email token (`email_verified: false`) reading `/reports` -> DENIED
11. Public read of `/settings/moderation` (banned word list) -> DENIED
12. Public create comment referencing a non-existent or unapproved confessionId -> DENIED
