# Birds of Punchakkari — integration notes

This is an additive module in the recovered Expo app. It does not replace Firebase Auth, membership registration, or the existing app identity.

## Included in source
- Approved bird gallery (`birds` collection)
- Malayalam and English names, scientific name, description
- Sighting location and date
- Member photo selection and Firebase Storage upload
- Pending member submissions (`birdSubmissions` collection)
- Admin review queue with approve/publish and reject actions

## Install the Expo image picker
From the project folder run:

```bash
npx expo install expo-image-picker
```

Then run the normal dependency compatibility check:

```bash
npx expo install --check
```

## Firebase collections
- `birds`: records visible in the approved gallery
- `birdSubmissions`: member submissions awaiting review or with a review status

Images are uploaded under `birdSubmissions/{uid}/...` in the existing Firebase Storage bucket.

## Security rules — merge carefully, do not replace existing rules blindly
The existing project already has member, registration and walking/challenge rules. Merge equivalent helpers and these collection matches into the current rules only after reviewing the live rules and testing in the Firebase Rules Playground/emulator.

```javascript
function signedIn() {
  return request.auth != null;
}
function approvedMember() {
  return signedIn()
    && exists(/databases/$(database)/documents/members/$(request.auth.uid))
    && get(/databases/$(database)/documents/members/$(request.auth.uid)).data.status == 'approved';
}
function birdAdmin() {
  return approvedMember()
    && get(/databases/$(database)/documents/members/$(request.auth.uid)).data.role == 'admin';
}

match /birds/{birdId} {
  allow read: if approvedMember();
  allow create, update, delete: if birdAdmin();
}
match /birdSubmissions/{submissionId} {
  allow create: if approvedMember()
    && request.resource.data.submittedBy == request.auth.uid
    && request.resource.data.status == 'pending';
  allow read: if approvedMember()
    && (resource.data.submittedBy == request.auth.uid || birdAdmin());
  allow update, delete: if birdAdmin();
}
```

Storage rules addition (merge into the existing Firebase Storage rules; do not replace unrelated paths):

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function approvedMember() {
      return request.auth != null
        && firestore.exists(/databases/(default)/documents/members/$(request.auth.uid))
        && firestore.get(/databases/(default)/documents/members/$(request.auth.uid)).data.status == 'approved';
    }
    match /birdSubmissions/{userId}/{fileName} {
      allow create: if approvedMember()
        && request.auth.uid == userId
        && request.resource.size < 10 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
      allow read: if approvedMember();
      allow update, delete: if false;
    }
  }
}
```

Important: Firebase Storage rules that consult Firestore may require enabling the Firebase service-agent permissions described by Firebase. Verify in the console before relying on these rules. The client UI is not a security boundary; Firestore and Storage rules must enforce admin-only review and member-only uploads.

## Current limitations
- Admin review currently approves a submission by creating an approved `birds` document and marking the submission approved. A production version should use a trusted Cloud Function/transaction to avoid duplicate publication on retries.
- Bird catalogue editing, duplicate detection, map pins and automatic scientific-name lookup are not yet implemented.
- The code has not been connected to the live database or deployed to Netlify/Expo. No live Firebase rules were changed.
