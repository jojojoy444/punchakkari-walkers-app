# Punchakkari Walkers Association — continuation handoff

## Project links and identifiers
- Repository: https://github.com/jojojoy444/punchakkari-walkers-app
- Existing website: https://cool-puppy-64a5be.netlify.app
- Firebase project ID: `punchakkari-walkers`
- Expo project: https://expo.dev/accounts/jojojoy444s-team/projects/punchakkari-walkers-association-digital-platform
- Expo project ID: `8f5bc370-4852-4080-8eab-7a4b68cec377`

## Current repository implementation (code exists; not yet fully device-verified)
- Firebase email/password authentication, registration request, membership status gate, and password reset.
- Admin approval UI exists; server-side authorization/rules still need review.
- Birds gallery and submission flow: images upload to Cloudinary; metadata is written to Firestore collections `birds` and `birdSubmissions`.
- Health dashboard and a health-service integration attempt exist for steps, walking/running distance, active calories and workouts. Health permissions were narrowed to the data currently used by the dashboard.
- Expo/EAS configuration and a CI workflow exist.
- README, development status and Birds setup documentation were updated in recent commits.

## Work deliberately not claimed as complete
- Native HealthKit / Health Connect integration has not yet been verified on physical iPhone and Android devices.
- GPS live route/workout recording and activity history are not confirmed as implemented.
- Existing website already has GPS, walking/running, monthly challenges, leaderboard, team challenges and events. Its source code and actual Firestore schema are not present in this repository. Do not create duplicate collections or replace its data model based on guesses.
- Firestore production security rules have not been inspected or deployed from this repository. Do not claim Birds/admin permissions are fixed until rules are reviewed and tested.
- SMS OTP is not implemented; current auth is email/password.
- APK from an earlier EAS build predates the recent Health changes and is not the final release build.

## User's preferred workflow
The user wants the assistant to complete all work possible in the repository first, without asking the user to perform setup or testing repeatedly. Defer the final combined validation/testing pass until the code and documentation work is complete. The user will participate later for Firebase Console permissions, device permissions, physical-device testing and release steps. Do not imply background work continues while the user is away.

## Development priorities before final validation
1. Inspect the app source and implement safe, self-contained improvements that do not depend on unknown production schema.
2. Reuse the existing website's data and features; obtain its source/schema before connecting or changing collections. Never invent a replacement schema.
3. Review admin authorization and Firestore access requirements; prepare proposed rules only after the real document paths and roles are confirmed.
4. Complete HealthKit/Health Connect integration only where the installed package APIs and Expo native configuration can be verified.
5. Implement GPS and activity history in a way that integrates with the existing website model, not as a parallel duplicate.
6. Finish bilingual UI, challenge/event integration and admin/member experience.
7. Only after the above work, run the full CI/config/type checks, native build and final device validation together.

## Privacy and security
- Request only health data needed for the visible features and obtain clear member consent.
- Keep health/activity records private to the member unless the member explicitly shares them through an association feature.
- Enforce admin privileges with trusted backend/security rules, not only client-side role checks.
- Never commit Firebase Admin service-account keys, private keys, OTPs, passwords or signing credentials.
