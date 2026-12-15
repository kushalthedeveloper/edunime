# Edunime — platform upgrade

## Product scope

Edunime is being expanded into a multi-path Indian learning platform:
- School learning: Classes 1–12, boards and language preferences.
- Entrance preparation: JEE Main/Advanced, NEET UG, CUET, CLAT and other verified exam tracks.
- Scholarship preparation and scholarship opportunity discovery.
- Higher education, professional and government-exam learning paths.
- Teacher and administrator workspaces with separately provisioned permissions.

## Account and authorization model

- Firebase Authentication identifies the person.
- Each learner's private profile, tasks, reminders and progress live under `users/{uid}`.
- One account may follow several exam tracks.
- Learner category is personalization metadata, not a security role.
- Teacher/admin permissions must be assigned through trusted Firebase Admin SDK custom claims. Never grant elevated access from a browser form or editable Firestore profile.
- Firestore rules are in `firestore.rules`. Publish and test them in the Firebase Console before enabling cloud writes.

## Initial platform foundation

1. Firebase-authenticated study planner with per-user Firestore storage.
2. Learner profile fields for category, class, board, language and exam tracks.
3. Exam-oriented task labels and time-based study sessions.
4. In-page/browser notifications while the planner is open and notification permission is granted.
5. Existing Edunime learning pages remain available during the migration.

## Next implementation phases

1. Onboarding and account dashboard; cloud-sync lesson completion and quiz history.
2. Versioned syllabus catalog: board -> class -> subject -> chapter -> topic, and exam -> paper/section -> subject -> chapter -> topic.
3. Explicit mapping between shared learning topics and each exam's official syllabus version.
4. Notes, videos, practice sets and PYQs attached to content IDs with source/licence metadata.
5. Revision planner, spaced repetition, mock tests and analytics.
6. Push notifications and server-side deadline reminders using Firebase Cloud Messaging and scheduled trusted backend jobs.
7. Admin content studio, review/publish workflow and teacher workspace.
8. Accessibility, multilingual content, offline support, security review and automated tests.

## Syllabus integrity

Never treat an illustrative topic list as an official syllabus. Each published syllabus version must record its exam/board, academic year, official source URL, retrieval date, effective dates and reviewer status. Exam changes must create a new version rather than silently altering a learner's active plan.

## Content rights

Use original Edunime content, official/openly licensed materials, or content with permission. Store video links and attribution rather than copying copyrighted coaching videos or paid course notes.

## Firebase deployment checklist

- Confirm Firebase Authentication Email/Password is enabled.
- Confirm the GitHub Pages domain is in Firebase Authentication authorized domains.
- Create/enable Cloud Firestore in the same Firebase project.
- Publish `firestore.rules` in Firebase Console (Firestore -> Rules).
- Test that a signed-in user can access only their own `users/{uid}` data.
- Test that unauthenticated users and other users cannot read or write private data.
- Keep service-account credentials and Admin SDK secrets out of this repository.
- Browser notifications require HTTPS and user permission. The initial planner can notify while open; reliable background push requires the later FCM/backend phase.
