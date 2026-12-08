# Signing Portal Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin PII Isolation**: `/signing_envelopes/{envelopeId}` stores `recipientEmail`, `contractNumber`, and admin audit fields; only verified Admin (`olabel@gmail.com` with `email_verified == true` or `/admins/{uid}`) may read, list, create, update, or delete envelopes.
2. **No Enumeration / List Scraping**: Recipients holding a capability URL (`/sign?session=<sessionToken>`) cannot `list` `/signing_sessions`, `base_chunks`, or `signed_chunks`. They may only `get` exact known documents.
3. **Terminal State Locking**: Once a `SigningSession` transitions from `pending` to `completed` or `revoked`, no non-admin client can re-open, overwrite, or append `signed_chunks`.
4. **Strict Chunk Size & Integrity**: Each `PdfChunk` document is capped at `dataB64.size() <= 750000`, keyed strictly as `chunk_<index>` (`0 <= index < 80`), locked as soon as the session leaves `pending`, requires valid `.pdf` filenames, and verifies first/last `signed_chunks` existence before session completion.
5. **Temporal Integrity**: `createdAt`, `updatedAt`, and `signedAt` MUST equal `request.time` on mutations; expired or revoked sessions reject `get`, chunk reads/writes, and completion updates.
6. **Atomic Multi-Signatory Handoff**: Waiting sessions (`status == 'waiting'`) deny `base_chunks` reads and direct completion. A waiting session may ONLY transition to `'pending'` in the exact same atomic batch that completes its immutable `prevSessionToken` and populates `base_chunks`, and an active session with `nextSessionToken` may ONLY complete while atomically activating `nextSessionToken`.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/signing_envelopes` -> Rejected (`isAdmin()` false).
2. Authenticated non-admin (`attacker@example.com`) `get` or `create` on `/signing_envelopes/env_1` -> Rejected.
3. Spoofed admin email (`olabel@gmail.com`) with `email_verified: false` -> Rejected (`email_verified == true` required).
4. Unauthenticated `list` on `/signing_sessions` -> Rejected (`allow list: if isAdmin()`).
5. Unauthenticated `get` on `/signing_sessions/shorttoken` (`< 32` chars) -> Rejected (`isValidSessionTokenId` check).
6. Unauthenticated recipient adding a shadow field `{ ..., "isAdminApproved": true }` during session completion -> Rejected (`affectedKeys().hasOnly(...)`).
7. Unauthenticated recipient modifying `slots`, `envelopeId`, `carrierName`, `prevSessionToken`, `nextSessionToken`, or `expiresAt` during completion -> Rejected.
8. Unauthenticated recipient updating a `completed` or `revoked` session back to `pending` -> Rejected (terminal state gate).
9. Unauthenticated recipient submitting to an expired session (`request.time >= existing().expiresAt`) -> Rejected.
10. Unauthenticated recipient writing `signed_chunks/chunk_0` with >750KB string or invalid `sha256Hex` -> Rejected.
11. Unauthenticated recipient reading back `/signing_sessions/{token}/signed_chunks/chunk_0` or reading `base_chunks` of a `'waiting'` session -> Rejected.
12. Poisoned 1.5KB document ID, `slots` exceeding 25 items, `signatories` exceeding 5 items, or activating a `'waiting'` Signer 2 session without atomically completing Signer 1 (`prevSessionToken`) -> Rejected (`get` + `getAfter` + `existsAfter`).
