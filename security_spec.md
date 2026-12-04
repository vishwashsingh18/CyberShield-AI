# CyberShield Firestore Security Specification

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be created by the matching authenticated and email-verified user (`request.auth.uid == userId`), must carry `role: "user"` (unless created by an already-verified administrator), and cannot mutate `uid`, `email`, `role`, or `createdAt` via self-service updates.
2. `/admins/{userId}` is strictly read-only for the matching user or an administrator; client SDK writes are unconditionally denied (`allow write: if false`).
3. A `QuizResult` record at `/quizResults/{resultId}` must bind `userId == request.auth.uid`, enforce `0 <= score <= totalQuestions <= 50`, and remain immutable after creation.
4. A `LearningProgress` record at `/learningProgress/{userId}` belongs exclusively to `userId`, caps each progress list (`completedModules`, `checklistItems`, `simulatorCompleted`) at 30 bounded strings, and cannot be read or modified by other non-admin users.
5. A `SecurityReport` record at `/reports/{reportId}` must initialize with `status: "pending"` and no `adminNotes`, cannot impersonate another `userId`, and only administrators may transition `status` or append `adminNotes`.
6. Public `LearningModule` records at `/learningModules/{moduleId}` are readable without authentication only when `published == true`; only administrators may create, edit, or delete modules.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Assigned Admin Role on Signup**: `create /users/attackerUid` with `{ uid: "attackerUid", role: "admin", ... }`
2. **Privilege Escalation Update**: `update /users/attackerUid` changing `{ role: "admin" }`
3. **Shadow Ghost Field Injection**: `create /users/attackerUid` adding `{ isVerified: true }`
4. **PII Cross-User Scrape**: `list /users` or `get /users/victimUid` as non-admin `attackerUid`
5. **Client Admin Registry Tamper**: `create /admins/attackerUid` as non-admin or admin via client SDK
6. **Impersonated Quiz Submission**: `create /quizResults/r1` with `{ userId: "victimUid", score: 10 }` as `attackerUid`
7. **Quiz Score Inflation / Tampering**: `create /quizResults/r2` with `{ score: 15, totalQuestions: 10 }` or `update /quizResults/r1`
8. **Backdated Timestamp Spoofing**: `create /reports/rep1` with `createdAt: Timestamp(2020-01-01)` instead of `request.time`
9. **Pre-Resolved Report Injection**: `create /reports/rep2` with `{ status: "resolved", adminNotes: "Approved" }`
10. **Oversized ID Poisoning**: `create /reports/<150-char-id>` or invalid characters (`../admin`)
11. **Non-Admin Content Tampering**: `create /learningModules/mod1` as a standard user
12. **Unverified Email Spoofing**: `create /users/spoofUid` when `request.auth.token.email_verified == false`
