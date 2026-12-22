# Royal Spin — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Isolated Namespace**: All game records reside strictly under `royalSpinUsers`, `royalSpinBets`, `royalSpinRounds`, `royalSpinConfig`, `royalSpinActivityLogs`, and `admins` so unrelated database paths are never touched.
2. **PII Isolation**: User email addresses and account metadata in `royalSpinUsers/{uid}` are readable only by the owning user (`request.auth.uid == uid`) or a verified admin (`isAdmin()`).
3. **Starting Balance Lock**: Creating `royalSpinUsers/{uid}` requires `demoBalance == 10000`, `totalGamesPlayed == 0`, `totalDemoBets == 0`, `totalDemoWinnings == 0`, `totalDemoLosses == 0`, and `status == 'active'`.
4. **Immutable Game & Audit Records**: `royalSpinBets/{betId}`, `royalSpinRounds/{roundId}`, and `royalSpinActivityLogs/{logId}` cannot be modified or deleted by players.
5. **Verified Admin Gate**: Admin privileges require `request.auth.token.email_verified == true` and either membership in `admins/{uid}` or the exact verified bootstrap admin email (`frofficialbd1@gmail.com`).
6. **Temporal Integrity**: `createdAt`, `updatedAt`, and `lastActiveAt` fields must match `request.time`.
7. **Server-Signed Outcomes**: Wheel spins, Top Slot multipliers, and bonus outcomes are generated strictly server-side using `node:crypto` CSPRNG and signed with HMAC-SHA256.

## 2. Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on User Create**: `{ uid: "victim", demoBalance: 10000, ... }` submitted by `attacker`. -> `PERMISSION_DENIED`
2. **Inflated Starting Balance**: `{ uid: "u1", demoBalance: 999999, ... }` on create. -> `PERMISSION_DENIED`
3. **Self-Admin Escalation**: Creating `/admins/attacker` from client SDK. -> `PERMISSION_DENIED`
4. **Shadow Ghost Field on User Update**: `{ ...validUser, isAdmin: true }`. -> `PERMISSION_DENIED`
5. **Spoofed Admin Email (Unverified)**: `token.email == 'frofficialbd1@gmail.com'`, `email_verified: false`. -> `PERMISSION_DENIED`
6. **Non-Owner Bet Read / Scrape**: `list /royalSpinBets` without `where('userId', '==', uid)`. -> `PERMISSION_DENIED`
7. **Cross-User PII Read**: `get /royalSpinUsers/victim` by `attacker`. -> `PERMISSION_DENIED`
8. **Tampered Bet History Rewrite**: `update /royalSpinBets/bet1` setting `totalReturn: 500000`. -> `PERMISSION_DENIED`
9. **Client Config Mutation**: Non-admin `update /royalSpinConfig/global` setting `maxBet: 99999999`. -> `PERMISSION_DENIED`
10. **ID Poisoning**: Creating `/royalSpinBets/<1500 char junk string>`. -> `PERMISSION_DENIED`
11. **Fake Client Timestamp**: `createdAt` set to past/future year instead of `request.time`. -> `PERMISSION_DENIED`
12. **Activity Log Tampering**: Non-admin `delete /royalSpinActivityLogs/log1` or `action: "ADMIN_CREDIT_ADJUST"`. -> `PERMISSION_DENIED`
