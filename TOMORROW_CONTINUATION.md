# Punchakkari Walkers Association — continuation handoff

## Current project state
- Existing public website: https://cool-puppy-64a5be.netlify.app
- Existing Firebase project: `punchakkari-walkers` (Firestore region previously identified as `asia-south1`)
- Mobile app identifiers: Android `org.punchakkari.walkers`; iOS `org.punchakkari.walkers`
- This package is an Expo / React Native starter with Firebase client initialization, email/password sign-in and registration request flow, membership status gate, and password-reset flow.
- This package is not yet deployed to GitHub/Firebase and has not been built or tested on physical devices.

## Important known blockers / assumptions
1. GitHub currently displays: “Uploads are disabled. File uploads require push access to this repository.” Resolve repository push access or use another authorized upload route. Do not recreate the repository.
2. Confirm the live Firestore schema and rules before relying on `members/{uid}` and `registrationRequests/{uid}`. The app currently assumes those paths and `status: "approved"`.
3. Do not replace production Firestore rules blindly. Review and test any proposed changes first.
4. The present authentication flow is email/password, not SMS OTP. Native phone OTP needs a supported native implementation and testing; Firebase SMS quota is limited on the current free setup.
5. Native health integration is not implemented. For iPhone use HealthKit; for Android use Health Connect, which can share data from Samsung Health when the member enables the relevant permissions and data source support. This requires native modules, permissions, and a development build.
6. GPS route recording, step import, activity validation, leaderboard, monthly challenges, events, notifications, and Malayalam/English UI remain to be implemented.
7. iOS public App Store distribution requires Apple Developer Program membership. Android build/distribution has separate signing and Play Store requirements.

## Recommended next development sequence
1. Resolve GitHub write access; validate Expo dependency versions and install/build compatibility.
2. Inspect actual Firestore documents and current security rules. Align app paths and fields with the live website; create no duplicate schema.
3. Implement secure admin authorization and an admin approval screen (approval must be protected by trusted rules/backend, not a client-only button).
4. Implement member step import: HealthKit on iOS and Health Connect on Android, with explicit member permission and source/date de-duplication.
5. Add GPS activity recording as an optional separate activity type; do not add GPS distance to imported health steps as if it were another step source.
6. Add challenge calculations, leaderboard, events, announcements and bilingual strings.
7. Test on real iPhone and Android devices, then prepare distribution builds.

## Safety and privacy
- Request only the health data needed (initially daily step counts and, if required, walking/running distance).
- Obtain clear consent and allow members to disconnect health data.
- Store minimum necessary activity data; restrict members to their own records and admins to authorized views.
- Never commit Firebase Admin service-account keys, private keys, OTPs, passwords, or signing credentials to GitHub.

## First task next session
Start by resolving the GitHub push-access issue without asking the user to redo completed Firebase/Expo setup. Then inspect the live Firestore schema/rules and align the mobile app before adding more features.
