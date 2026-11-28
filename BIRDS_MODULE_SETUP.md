# Birds of Punchakkari — integration and Firebase notes

## Included in the mobile source
- Approved bird gallery from Firestore collection `birds`.
- Malayalam / English names, scientific name, description, sighting location and date.
- Member photo selection using Expo Image Picker.
- Photo upload to Cloudinary using the unsigned upload preset in `cloudinaryConfig.ts`.
- Pending member submissions in Firestore collection `birdSubmissions`.
- Admin review queue with approve / reject actions.
- Approval uses the submission document ID as the gallery document ID to reduce duplicate publications on retries.

## Actual upload flow
1. The member selects an image.
2. The app uploads it to Cloudinary.
3. The app writes the returned secure image URL and sighting details to `birdSubmissions`.
4. An admin approves or rejects the Firestore submission.
5. On approval, the app writes the record to `birds` and marks the submission approved.

This module does **not** upload bird photographs to Firebase Storage. Cloudinary is the image host; Firestore stores metadata and the image URL.

## Firestore collections used
- `birds`: approved gallery records. The app reads this collection ordered by `createdAt`.
- `birdSubmissions`: pending / reviewed submissions. Members create their own pending records; admins read the pending queue and review them.

## Live security rules — owner action required
The mobile code cannot publish Firebase security rules. The current production rules must be inspected before changing anything. At minimum, the live rules must enforce:
- Only authenticated approved members may read the approved gallery.
- Only approved members may create submissions where `submittedBy == request.auth.uid` and `status == 'pending'`.
- Members may read their own submissions; admins may read the review queue.
- Only a trusted admin may publish to `birds` and change review status.
- Admin authorization must be verified from a protected member record / trusted backend, not from client UI state.

Do not paste a replacement ruleset over the existing production rules. Merge carefully, test in Rules Playground / emulator, then publish from Firebase Console.

## Cloudinary notes
- The mobile app uses the cloud name and unsigned upload preset in `cloudinaryConfig.ts`.
- Unsigned presets are intended for client uploads; configure allowed formats, file size and upload restrictions in Cloudinary.
- The app rejects files above 5 MB when file size metadata is available and accepts JPG, PNG and WebP when MIME type is supplied.
- A Cloudinary upload preset is not a substitute for Firestore authorization.

## Known limitations
- Live Firestore rules have not been inspected or deployed from this repository workflow.
- The module has previously encountered Firestore `permission-denied`; this is a live rules / schema issue, not something the app can bypass.
- Bird catalogue editing, duplicate-species detection, map pins and automatic scientific-name lookup are not implemented.
- Admin UI checks are not a security boundary; Firestore rules must enforce permissions.
