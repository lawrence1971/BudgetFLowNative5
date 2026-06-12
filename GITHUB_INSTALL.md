# GitHub Phone Install Link

This is a standalone React Native mobile app. It is not a website, not a WebView, and not a workbook.

## Android

1. Create a new GitHub repository.
2. Upload the contents of this `BudgetFlowNative` folder to the repository root.
3. Open the repository `Actions` tab.
4. Run `Release Android APK`.
5. When it finishes, open the repository `Releases` page.
6. Download `BudgetFlow.apk` from the newest release on your Android phone.
7. Install the APK.

That `BudgetFlow.apk` release asset is the GitHub install link.

If you do not see `Release Android APK`, read `WORKFLOW_UPLOAD_FIX.md`. The usual cause is that the hidden `.github/workflows` folder was not uploaded.

## iPhone

GitHub alone cannot directly install an iPhone app. iPhone install links require Apple signing through TestFlight, the App Store, or a signed internal distribution build. This project is iOS-ready native code, but Apple signing is still required.

## Standalone Proof

- Source is React Native in `App.js`.
- No HTML, WebView, iframe, Google Sheet embed, or workbook viewer is used.
- GitHub builds a native Android project with `expo prebuild`.
- GitHub then runs Gradle `assembleRelease` to create an installable APK.
- App data saves locally on the device with AsyncStorage.
