# Clara Maternal Security Specification

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` holds user email and profile metadata and is strictly readable/writable only by `request.auth.uid == userId`. No blanket signed-in reads exist.
2. **Master Care Plan Gate**: Subcollections (`vitals`, `kickSessions`, `appointments`, `careNotes`) cannot exist without an existing parent `/carePlans/{carePlanId}` where the caller is `ownerUid` or `midwifeUid`.
3. **Immutable Ownership & Timestamps**: `ownerUid` on `CarePlan`, `authorUid` on subcollection records, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Keys & Bounded Payloads**: Every document creation requires exact required keys and forbids unknown shadow fields via `keys().hasAll(...) && keys().hasOnly(...)`. Every string has `.size()` bounds; every array has `.size() <= 40` and element type checks.
5. **Terminal Appointment State**: Appointments marked `completed` or `cancelled` cannot be transitioned back or further edited by non-owners.
6. **Verified Email Requirement**: All standard writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on CarePlan**: `{ ..., "isAdmin": true }` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on CarePlan Create**: `{ "ownerUid": "victim_uid", ... }` -> Rejected by `incoming().ownerUid == request.auth.uid`.
3. **Unverified Email Spoof**: Request with `email_verified: false` -> Rejected by `isVerifiedUser()`.
4. **Cross-Tenant PII Read**: User B calling `get(/users/userA)` -> Rejected by `isOwner(userId)`.
5. **Blanket List Query on CarePlans**: Unfiltered `list` without matching `ownerUid` or `midwifeUid` -> Rejected by `allow list` evaluating `resource.data`.
6. **ID Poisoning**: Document ID > 128 chars or containing `$` / spaces -> Rejected by `isValidId(...)`.
7. **Client Timestamp Forgery**: `createdAt` set to past/future client timestamp instead of `request.time` -> Rejected by `incoming().createdAt == request.time`.
8. **Blood Pressure Out-of-Range Poisoning**: `systolic: 999` or `diastolic: -10` -> Rejected by numeric range guard (`50..260` / `30..160`).
9. **Unbounded Array Exhaustion**: `completedGuideItems` with 41+ items or non-string first element -> Rejected by `size() <= 40` and type guard.
10. **Orphaned Vital Write**: Creating a vital under a non-existent `carePlanId` -> Rejected by `exists(...)` / `get(...)` parent gate.
11. **Owner Reassignment Update**: Updating `ownerUid` on an existing `CarePlan` -> Rejected by `incoming().ownerUid == existing().ownerUid` and `affectedKeys().hasOnly(...)`.
12. **Note Author Spoofing**: Creating a `CareNote` with `authorUid != request.auth.uid` -> Rejected by `isValidCareNote()`.
