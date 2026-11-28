# PUNCHAKKARI WALKERS ASSOCIATION — Mobile App

Expo / React Native mobile application connected to the existing Firebase project `punchakkari-walkers`.

## Implemented in the current source
- Firebase Authentication email/password sign-in and registration requests.
- Persistent React Native sign-in using AsyncStorage.
- Membership gate using `members/{uid}` and `registrationRequests/{uid}`.
- Pending, rejected and approved membership states.
- Password reset email.
- Admin membership request screen and approve/reject client workflow.
- Birds of Punchakkari gallery, member photo submissions and admin review UI.
- Health data service and Daily Fitness dashboard for steps, walking/running distance, active calories and recorded workout duration, using HealthKit on iOS and Health Connect on Android.
- Expo/EAS configuration for Android APK preview builds.

## Important: implemented code is not the same as device-verified functionality
- The HealthKit / Health Connect native integration has passed TypeScript / Expo configuration validation, but it still needs a rebuilt native app and real-device testing on Android and iPhone.
- Health metrics are read from the phone's health platform. The app does not itself measure heart rate or sleep from the phone.
- GPS route recording, in-app live workout tracking, activity history, challenge calculations, teams, leaderboard, events and notifications are not implemented in this mobile source yet.
- SMS OTP is not implemented. Registration currently uses email/password.
- Admin checks in the client UI are not a security boundary. Live Firestore rules must independently enforce admin-only actions.
- The Birds module uses Cloudinary for photo upload and Firestore for bird records. The live Firestore rules still need to be checked and corrected by an authorized Firebase Console user.
- The separate live website is https://cool-puppy-64a5be.netlify.app. Its source code and schema are not present in this repository tree, so the mobile app has not yet been connected to its existing challenge, leaderboard, GPS or event data.

## Validation
GitHub Actions workflow: `.github/workflows/validate-expo.yml`.
This validates dependency installation, Expo configuration and TypeScript. A green workflow does not prove native health permissions, GPS, Firestore rules or device behavior.

## Build
EAS preview profile creates an Android APK. Native health integrations require a new native build; Expo Go is not sufficient. iOS distribution additionally requires Apple signing / developer setup.

## Security
- Never commit Firebase service-account JSON, private keys, passwords, OTPs or signing credentials.
- The Firebase client configuration in `firebase.ts` is a public web-app configuration, not an Admin SDK credential.
- Do not replace live Firestore or Storage rules without reviewing the existing production rules and testing the merged rules.
