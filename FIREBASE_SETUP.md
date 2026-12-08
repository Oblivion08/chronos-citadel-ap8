# Chronos Citadel V3 — Firebase setup (before production)

This branch uses the existing Term 1 Vercel project's Firebase client configuration as the proposed shared Firebase project. Do not connect production until an administrator has backed up and reviewed both existing databases.

## 1. Authentication
In Firebase Console > Authentication > Sign-in method, enable Email/Password. Keep Anonymous enabled for existing device-based accounts. Create school-issued student accounts and an approved teacher email/password account in Authentication > Users. Do not share passwords in chat, commit them to GitHub, or use them as Vercel variables. A device-only account is not a cross-device account; avoid using it on shared computers and do not sign out of a legacy anonymous account until migration is verified.

## 2. Firestore
Review the existing rules and merge the new /campaignPlayers and /teachers matches and helper functions from firestore.rules into the current rules. Preserve existing legacy collection rules. Remove any overlapping broad grants that would bypass these restrictions. Test with the Firestore emulator before publishing: one student can read/write only their own document, cannot list students or grant themselves teacher access; approved teachers can read student records and cannot modify them. No real student data should be used in public previews.

Create a document in collection teachers with the teacher's Firebase Authentication UID as the document ID and boolean field active = true. Only administrators should modify membership. Teacher login uses a separate Firebase auth instance and reads its own approval record.

## 3. Vercel
The existing Term 1 project's VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID must point to the selected shared Firebase project. Add the production domain to Firebase Authentication's authorized domains if required. Preview deployments use isolated local demo progress, not classroom data. Email/password and cloud monitoring must be tested using a staging Firebase project and appropriate test accounts before production release.

## 4. Data model
campaignPlayers/{uid}: player, section, role (nullable), terms (keys "1" and "2", each with stars, coins, completed and scores), updatedAt. Scores represent best observed formative game results, including role-assisted attempts, not academic grades. Teachers can filter records and export CSV. Students cannot reset shared records in the UI. Term 3 is a placeholder until content and schema are extended.

## 5. Legacy migration
Legacy Term 1 /players/{uid} is read when no unified record exists for the same authenticated UID. The first successful save creates a unified record without deleting the legacy one. Existing Term 2 uses another Firebase project and cannot be automatically matched to Term 1 by anonymous UID or name. Back up both projects, create an administrator-reviewed identity mapping from legacy Term 1/Term 2 UIDs to school-issued accounts, and import with trusted Admin SDK access into campaignPlayers. Do not auto-merge based solely on names or sections. Do not expose service-account keys or student information. Local-only records on a separate website origin are not automatically imported.

## 6. Acceptance testing
Test both terms, all four roles, lesson media, mini-games, teacher previews, student login, repeat login on a second device, per-term and cumulative rewards, teacher-only reporting, denied unauthorized Firestore reads, and migration with synthetic records. Preserve original live projects until both campaign content and Firebase configuration have been approved. The public frontend contains answer keys for formative feedback; teacher access is not protection for publicly bundled answers.
