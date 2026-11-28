# Punchakkari Walkers Association — Verified Mobile Development Status

Last repository review: 28 November 2026.

## Present in the GitHub source
- Expo / React Native application shell with Punchakkari branding.
- Firebase project client initialization and React Native Auth persistence.
- Email/password registration and sign-in, password reset, and membership gate.
- Pending / rejected / approved member states.
- Admin membership request UI and approve/reject write flow (client UI only; production security depends on Firestore rules).
- Birds of Punchakkari gallery, photo submission and admin moderation UI.
- Cloudinary photo upload configuration.
- HealthKit / Health Connect integration code and Daily Fitness screen for steps, walking/running distance, active calories and recorded workout duration.
- Expo config plugin and EAS Android APK preview profile.
- Product scope and setup notes.

## Automated validation
The latest GitHub Actions run on the current `main` commit completed successfully:
https://github.com/jojojoy444/punchakkari-walkers-app/actions/runs/46143319879

The workflow checks dependency installation, Expo config and TypeScript. It does not run a native build or verify behavior on a physical device.

## Not yet completed or not verified
- Native Android Health Connect permission and data read on a physical Android phone.
- Native iPhone HealthKit permission and data read on a physical iPhone.
- GPS workout recording, live route, pace/speed and route history.
- Activity history / weekly and monthly aggregation and source-aware duplicate prevention.
- Association challenges, team challenges, leaderboard and winner calculation in the mobile app.
- Events, registrations, announcements and notifications in the mobile app.
- SMS OTP authentication.
- Live Firebase Firestore / Storage security rules review and deployment.
- End-to-end integration with the existing Netlify website's actual Firebase collections.
- Android release APK build after the latest Health integration changes and physical-device QA.
- iOS signed build and App Store preparation.

## Integration facts and blockers
- The repository does not contain the source code for the existing Netlify website. Its current challenge, GPS, leaderboard and event schemas cannot be safely inferred from this mobile repository.
- The app assumes `members/{uid}` and `registrationRequests/{uid}`; these paths and fields must be compared with the live Firestore project before production.
- The Birds module uploads photos to Cloudinary and stores metadata in Firestore collections `birds` and `birdSubmissions`. Firestore permission-denied errors require correct live Firestore rules; app code cannot override them.
- Do not blindly replace live Firestore rules. Merge only after reviewing current rules and testing.
- Health Connect / HealthKit requires a rebuilt native app. Expo Go is not sufficient.
- The current health dashboard reads health-platform data; it does not create live GPS workout tracking.
- Admin authorization must be enforced in Firestore rules or trusted server code, not only by `member.role === 'admin'` in the app.

## What can be done from GitHub without member action
- Continue source inspection, code implementation, documentation, TypeScript / Expo checks and GitHub Actions validation.
- Prepare native build configuration and an APK build workflow where credentials / access permit.
- Add mobile UI and data services once the live website's collection schema is known.

## What needs owner-side access or physical testing
- Review / publish production Firebase rules in Firebase Console.
- Provide the actual website source repository or its documented Firestore schema to reuse existing features accurately.
- Grant Health Connect / Apple Health permissions and test on physical phones.
- Apple Developer signing and store publication; Google Play Console publication.
