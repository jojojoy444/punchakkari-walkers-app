# Punchakkari Walkers Association — Mobile Development Status

## Included in this package
- Expo React Native app shell with association branding.
- Firebase project configuration for `punchakkari-walkers`.
- React Native Firebase Auth persistence using AsyncStorage.
- Email/password sign-in and registration request creation.
- Membership gate reading `members/{uid}` and `registrationRequests/{uid}`.
- Pending, rejected and approved membership states.
- Password-reset email flow.
- Registration cleanup attempt if the Firestore request write fails.
- Android package and iOS bundle identifier: `org.punchakkari.walkers`.

## Not yet implemented / not verified
- SMS OTP on native iOS and Android.
- Administrator approval interface and verified admin authorization.
- Step counter / Apple HealthKit / Android Health Connect integration.
- GPS route recording and activity upload.
- Challenge, leaderboard, events and notifications.
- Native build and device testing.

## Important deployment notes
- This source has not been deployed to Firebase or GitHub by this package process.
- Do not replace existing Firestore security rules without reviewing the current rules and testing them.
- The app assumes approved member documents are stored at `members/{uid}` with `status: "approved"`, and registration requests at `registrationRequests/{uid}`. Confirm this matches the live project's actual schema before production use.
- The Firebase client configuration is not a service-account credential. Never add Firebase Admin SDK service-account JSON or private keys to this mobile repository.
- Email/password is a temporary registration method. It is not SMS phone verification.

## Build setup
Run `npx expo install --check` and resolve SDK compatibility before attempting an EAS build. Install dependencies with `npm install`. The configured Expo SDK / React Native versions must be validated against the current Expo SDK before building.
