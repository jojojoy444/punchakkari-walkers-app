# Punchakkari Walkers Association — mobile authentication stage

This source stage connects the Expo app to the existing Firebase project `punchakkari-walkers` using the same Firebase Web app configuration already used by the association website.

## Included
- Firebase Authentication email/password sign-in and registration.
- Persistent sign-in on React Native using AsyncStorage.
- Registration request written to `registrationRequests/{uid}` using the exact field names and temporary verification method permitted by the currently supplied Firestore rules.
- Member access gate: reads `members/{uid}` and only shows approved-member access when `status == "approved"`.
- Pending and rejected membership states.

## Important limitations
- This is an authentication and membership-gate stage only. GPS recording, verified phone step counts, HealthKit, Health Connect, challenges, event registration and the admin approval interface are not implemented in this mobile source yet.
- Registration currently uses email/password because the current Firestore rules explicitly require `verificationMethod: "email-password-temporary"`. SMS OTP needs a separate native authentication implementation and a coordinated rules update. Do not change the existing rules just to enable OTP.
- No Firebase service-account key is included. The Firebase client configuration is the same public web-app config already present in the live website.

## Existing project identity
- Expo slug: `punchakkari-walkers`
- Android package: `org.punchakkari.walkers`
- iOS bundle identifier: `org.punchakkari.walkers`
- Firebase project: `punchakkari-walkers`

## Build note
Use the Expo/EAS cloud build workflow only after dependency compatibility has been checked against the selected Expo SDK and required iOS/Android credentials are configured.
