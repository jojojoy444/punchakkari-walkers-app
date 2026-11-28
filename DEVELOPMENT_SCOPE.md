# Punchakkari Walkers Association — Product Development Scope

## Product goal
Build a complete phone-first fitness and association app for Android and iPhone, inspired by the core fitness experiences in Google Fit and Samsung Health, with additional association-only challenges and community features.

Smartwatches and fitness bands are not required. Phone-only use must be supported wherever the device and operating system expose the required sensors and health data.

## Core fitness experience
## Mandatory individual activity tracking (confirmed requirement)

Every approved member must have a personal activity dashboard and their own daily activity totals. This is a must-have release requirement, not an optional enhancement.

- The member must not need to open Punchakkari Walkers while walking for basic step and distance collection to happen.
- On supported Android phones, read the member-authorized step and distance totals from Health Connect, including Samsung Health data synced into Health Connect. Request and use Health Connect background-read access where the OS/device supports it and the member grants it; use an appropriate native background scheduling mechanism for refreshes.
- On iPhone, read the member-authorized step and walking/running distance totals from Apple Health. Configure HealthKit background delivery where supported and entitled.
- When the member opens Punchakkari Walkers, refresh and show the latest available totals: steps, distance in km, active calories and recorded activity time. Show the last-updated time and a clear message if permission/data/sync is unavailable.
- Keep each member's records separate under their authenticated account. Never show one member another member's health data.
- Background refresh is best-effort and subject to operating-system scheduling, battery settings, device support, health-app sync delays and permissions. The app must not claim second-by-second live updates when the platform does not provide them.
- Do not require a GPS workout to count ordinary steps or health-platform distance. GPS route tracking is a separate opt-in workout feature.


The target is a broad Samsung Health / Google Fit-style wellness experience, not only a step counter. Build a practical equivalent using supported phone sensors and member-authorized Apple Health / Health Connect records. Do not claim every Samsung Health feature is available on every phone.

### Core dashboard cards
- Steps, distance, active time, workout duration, active calories.
- Latest / resting / workout heart rate and heart-rate trends when a supported source supplies readings.
- Sleep duration and sleep stages when a compatible health source supplies them.
- Weight, BMI and body composition only when supplied by a compatible scale/source or entered by the member.
- Hydration and nutrition logs as optional member-entered features.
- Workout history, pace, speed, route and activity trends.
- Clear source labels, last-sync time, missing-data and permission states for every metric.

- Automatic daily activity collection without requiring the member to open the app during an ordinary walk, subject to OS background limits and user permissions.
- Steps: daily, weekly, monthly and historical totals.
- Walking and running distance in metres and kilometres.
- Active calories, clearly distinguished from total calories; show estimates and their source.
- Active duration in minutes and hours.
- Workout sessions: type, start/end time, duration, distance, pace/speed and route when GPS workout recording is enabled.
- Daily, weekly, monthly and custom-period activity history and trends.
- Optional GPS route recording for individual walks/runs, with explicit location permission and clear start/stop controls.
- Optional health metrics where available and consented: heart rate, sleep, weight, hydration and related summaries. Do not imply that a phone alone can measure metrics requiring an external sensor or manual input.

## Health data coverage
- Heart rate: include live/workout or historical samples from a compatible wearable or health platform. A phone without a suitable sensor cannot measure heart rate by itself.
- Sleep: import sleep records from Apple Health / Health Connect when available; a phone-only app must not invent sleep stages.
- Body metrics: import or allow manual entry; do not infer body composition from steps.
- Hydration / nutrition: provide optional manual logging unless a trusted connected source is available.
- Blood oxygen, blood pressure, temperature, stress and advanced measurements are optional and only displayed when a supported source actually provides them. They are not promised as phone-only measurements.

## Platform integrations
### Android
- Integrate Android Health Connect for supported records such as steps, distance, active calories, exercise sessions and other approved data types.
- Support background reads only where the device/Health Connect version and member permissions allow them.
- Use native Android tracking / sensors or a supported native module when Health Connect alone does not provide the required live workout experience.
- Respect battery, privacy, Play policy and background location restrictions.

### iOS
- Integrate Apple HealthKit for supported steps, distance, active energy and workout records, with clear per-data-type consent.
- Use HealthKit background delivery where available and approved.
- Use native Core Location / workout recording only for an explicitly started GPS workout where continuous route data is needed.
- Respect iOS background execution and privacy restrictions.

## Data integrity and privacy
- Ask only for permissions required by features the member enables.
- Explain that calorie values are estimates and depend on available inputs and source devices.
- Track source, time interval and record identifiers to prevent duplicate counting across phone sensors and health apps.
- Avoid adding imported steps to separately recorded workout steps a second time.
- Show last sync time and unavailable/permission-denied states honestly.
- Allow members to revoke access and request account/data deletion.
- Enforce member/admin access in trusted backend security rules; never rely on client-only role checks.
- Never store unnecessary precise location history. GPS route recording must be opt-in and clearly disclosed.

## Punchakkari association features

Walking challenges already exist in the association's current website. The mobile app must connect to and reuse those existing challenge, team, leaderboard and event records rather than create parallel collections or duplicate challenge logic. Admins should be able to create challenges, set dates and targets, assign members/groups, monitor progress and publish winners through the existing system.

- Admin-created daily, weekly and monthly challenges.
- Challenge targets by steps, distance, active time and consistency.
- Individual and team challenges.
- Member progress bars, rankings, badges and achievement history.
- Month-end winner calculation based on published challenge rules.
- Shareable winners/results for WhatsApp.
- Events and group-walk registration, participant lists and announcements.
- Birds of Punchakkari photo submissions, admin moderation and gallery.
- Malayalam and English UI.

## Admin and membership
- Registration and approval workflow with secure admin authorization.
- Member profile and membership status.
- Admin dashboard for member activity, challenge management, events and moderation.
- Firebase/Firestore rules must be reviewed against the actual live schema before publishing any changes.

## Release and acceptance sequence
1. Review Firebase schema and production security rules; resolve Birds permission failure safely.
2. Validate current Expo / React Native dependency compatibility and native build configuration.
3. Implement and test Android Health Connect integration on physical Android devices.
4. Implement and test iOS HealthKit integration on physical iPhones.
5. Implement optional GPS workout recording and validate background behavior, battery use and permissions.
6. Implement source-aware aggregation, deduplication, calories display and activity history.
7. Complete association challenges, teams, events, birds, admin and bilingual UI.
8. Complete privacy policy, data safety disclosures, account deletion and app-store compliance.
9. Run real-device QA, accessibility checks, security review and release builds.
10. Prepare Android App Bundle and Google Play testing/release; prepare iOS distribution separately.

## Important limitations
- Background collection is subject to Android/iOS version, device hardware, system settings, battery management and user permissions. Never promise uninterrupted tracking on every phone.
- GPS route, exact workout start/end, pace and route maps require a separately recorded workout and appropriate location permissions; passive step totals alone cannot reliably reconstruct a route.
- Heart rate and sleep cannot be reliably measured by a phone alone on all devices. Display them only when supplied by a compatible sensor/health source or entered by the member.
- Calories, distance and active time may be estimated by the health platform and must be labelled accordingly.
- This document records the agreed product scope; it does not mean these features have already been implemented or tested.
