# Start Here

Goal: get a phone-installable Android app link from GitHub.

This is a standalone native app. It is not a website, WebView, workbook, or Google Sheet viewer.

## What to upload to GitHub

Upload everything inside this `BudgetFlowNative` folder to your new GitHub repo.

Important: GitHub needs the workflow file at this exact path:

```text
.github/workflows/release-android-apk.yml
```

If you do not see that folder when uploading, do this:

1. Upload all visible files and folders first.
2. In GitHub, click `Add file`.
3. Click `Create new file`.
4. Name the file exactly:

```text
.github/workflows/release-android-apk.yml
```

5. Copy everything from this file:

```text
COPY_THIS_WORKFLOW_TO_GITHUB.yml
```

6. Paste it into GitHub.
7. Click `Commit changes`.

## Make the phone install link

1. Open the GitHub repo.
2. Click `Actions`.
3. Click `Release Android APK`.
4. Click `Run workflow`.
5. Wait for it to finish.
6. Click `Releases` on the repo.
7. Open the newest release.
8. Tap `BudgetFlow.apk` from your phone.
9. Install it.

That `BudgetFlow.apk` link is the link to launch from your phone.

## If Android warns you

Android may say the APK is from an unknown source. Allow installs from your browser or GitHub app, then install.

## iPhone

iPhone does not install APK files. For iPhone, you need TestFlight or Apple App Store signing.
