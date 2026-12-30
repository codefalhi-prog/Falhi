# Security Specification — Moroccan Driving License Medical Dossier

## Data Invariants
1. Every document in `/candidates/{candidateId}` belongs strictly to a single verified Firebase Auth user identified by `ownerId == request.auth.uid`.
2. Users cannot read, list, update, or delete candidates owned by any other user (strict PII isolation for CNIE, names, addresses, birth dates, and phone numbers).
3. All document IDs (`candidateId`, `userId`) match `^[a-zA-Z0-9_\-]+$` with length <= 128.
4. `createdAt` and `ownerId` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. No shadow/ghost fields are allowed on either `Candidate` or `UserDefaults` (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).
6. All strings are strictly bounded in size and match blueprint regexes (`cnie`, `phone`, `ownerId`).
7. `categories` is strictly a list of at most 7 items drawn exclusively from `['A1_A', 'B_PRIVE', 'B_PUBLIC', 'C', 'EC', 'D', 'ED']`.
8. `/userDefaults/{userId}` can only be read or written by the matching verified user (`request.auth.uid == userId`).
9. Users must have `request.auth.token.email_verified == true`.
10. Unauthenticated requests and any unmatched collection paths are denied by default.

## Dirty Dozen Adversarial Payloads
1. **Cross-user ownerId spoofing**: Create candidate with `ownerId: "victimUid"` as `attackerUid`. -> `PERMISSION_DENIED`
2. **Unverified email write**: Authenticated user with `email_verified: false` creating a candidate. -> `PERMISSION_DENIED`
3. **Shadow/ghost field injection**: Create candidate with extra field `isAdmin: true` or `isVerified: true`. -> `PERMISSION_DENIED`
4. **Update shadow field injection**: Update candidate with `affectedKeys` containing `ownerId` or `extraField`. -> `PERMISSION_DENIED`
5. **Immutable field mutation**: Update candidate modifying `createdAt` or `ownerId`. -> `PERMISSION_DENIED`
6. **Client-spoofed timestamp**: Create candidate with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. -> `PERMISSION_DENIED`
7. **ID poisoning**: Create candidate at `/candidates/bad$id!...` or >128 chars. -> `PERMISSION_DENIED`
8. **Value poisoning (oversized string)**: Update `addressFr` with a 5,000-char string. -> `PERMISSION_DENIED`
9. **Invalid category element**: Create candidate with `categories: ["B_PRIVE", "HACKED"]`. -> `PERMISSION_DENIED`
10. **Phone regex bypass**: Create candidate with `phone: "<script>alert(1)</script>"`. -> `PERMISSION_DENIED`
11. **Blanket list scraping**: Query `/candidates` without filtering `where('ownerId', '==', uid)`. -> `PERMISSION_DENIED`
12. **Cross-user PII get**: Read `/candidates/{victimCandidateId}` or `/userDefaults/{victimUid}` as non-owner. -> `PERMISSION_DENIED`
