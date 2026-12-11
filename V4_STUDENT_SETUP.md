# V4 Student ID pilot (not activated)

Keep the production main branch and existing demo alias unchanged. The V4 preview remains local until VITE_ENABLE_STUDENT_IDS=true is configured on feature/rpg-edition, along with the Firebase Web configuration for the existing project. Never expose an Admin service-account key in VITE_ variables.

## Firebase console
1. Confirm Email/Password sign-in is enabled.
2. Compare the repository firestore.rules with the deployed rules. Preserve all existing matches; add the V4 helper functions and matches to the deployed rules under /databases/{database}/documents (validTerm and teacher helpers are required). Publish only after review. Never replace unrelated rules.
3. In Authentication > Users > Add user, create demo-001@students.chronos.invalid with a unique strong password (at least 12 random characters). This is a synthetic username, not a mailbox. No email recovery is possible; administrator resets are required.
4. Copy the new user's UID. Create studentRosterV4/{UID} in Firestore with studentId (string) DEMO-001, player (string) Teacher Tester 1, section (string) 8-ABRAHAM, active (boolean) true. Repeat for DEMO-002 through DEMO-005 if needed. Do not use actual learner names for testing.
5. Add the branch-scoped Firebase Web config and flag in Vercel, redeploy, then test on the exact preview URL. Do not move the public demo alias until approved.

## Acceptance tests
- Wrong ID/password rejected; unapproved account rejected.
- Login A, finish gate, save, logout; login B on same device, no A progress; login A again on another device and verify progress.
- Direct Firestore access to other UID denied; inactive roster denied.
- Teacher login can list V4 records; student cannot list; teacher preview does not write student progress.
- Existing V3 data remains untouched. Migration of anonymous UID records is a separate administrator-approved operation.
- Student accounts must be created by an administrator; bulk provisioning and password reset dashboard not implemented yet. Do not put passwords into Firestore or source code.
