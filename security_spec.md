# Security Specification & Payload-First TDD (Văn Việt THCS)

## 1. Data Invariants
1. **Identity & Role Integrity**: A newly registered user can only assign themselves `role: "student"` unless their verified email matches the bootstrapped teacher email (`htqgcntt.vwa@gmail.com`). Only an existing teacher can update another user's `role`.
2. **PII Protection**: User documents contain `email`. Read (`get`) is strictly limited to `isOwner(userId)` or `isTeacher()`, and `list` is restricted to `isTeacher()`.
3. **Published Content Gate**: Students can only read/list `lessons` and `quizzes` where `isPublished == true`. Only teachers can create, update, delete, or view unpublished drafts.
4. **Relational Existence**: A `lessonProgress` record cannot be created unless the referenced `lessonId` exists in `/lessons`, and a `quizAttempt` cannot be created unless `quizId` exists in `/quizzes`.
5. **Temporal Integrity & Immutability**: All `createdAt`, `updatedAt`, `completedAt`, and `submittedAt` fields must equal `request.time`. `quizAttempts` are immutable after submission (no updates by students).

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Privilege Escalation (Create)**: Student creates `/users/{uid}` with `role: "teacher"`.
2. **Self-Privilege Escalation (Update)**: Student updates own `/users/{uid}` changing `role` from `"student"` to `"teacher"`.
3. **Shadow Field Injection**: Student creates `/users/{uid}` with extra field `isAdmin: true`.
4. **Email Spoofing**: Unverified token (`email_verified: false`) attempts to access teacher-only endpoints with admin email.
5. **PII Scraping (List)**: Student runs `list` on `/users` to harvest classmate emails.
6. **Cross-User Read (Get)**: Student A attempts `get` on `/users/{studentB_uid}` or `/quizAttempts/{studentB_attempt}`.
7. **Unpublished Draft Leak**: Student attempts `get` or unfiltered `list` on `/lessons` where `isPublished == false`.
8. **Student Content Tampering**: Student attempts `create`, `update`, or `delete` on `/lessons` or `/quizzes`.
9. **Orphaned Progress**: Student creates `/lessonProgress/{id}` referencing a non-existent `lessonId: "fake_id"`.
10. **Score Tampering (Update)**: Student attempts `update` on existing `/quizAttempts/{attemptId}` to change `score` from `5` to `10`.
11. **Client Timestamp Forgery**: User submits `submittedAt` or `createdAt` with a past/future client timestamp instead of `request.time`.
12. **Resource Exhaustion / ID Poisoning**: Attacker attempts `create` with a 200-character document ID or invalid characters (`../evil`), or oversized 1MB string in `displayName`.
