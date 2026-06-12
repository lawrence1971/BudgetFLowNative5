# If You Do Not See `Release Android APK`

GitHub only shows `Release Android APK` when this exact file exists in your repository:

```text
.github/workflows/release-android-apk.yml
```

If you uploaded files by dragging the folder into GitHub, the hidden `.github` folder may not have uploaded. That is the most common reason the workflow is missing.

## Fix Option 1: Create the workflow manually in GitHub

1. In your GitHub repo, click `Add file`.
2. Click `Create new file`.
3. Name the file exactly:

```text
.github/workflows/release-android-apk.yml
```

4. Paste this:

```yaml
name: Release Android APK

on:
  workflow_dispatch:

permissions:
  contents: write

jobs:
  release-android-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - run: npm install
      - run: npx expo prebuild --platform android --non-interactive --clean
      - name: Build standalone APK
        run: |
          cd android
          chmod +x ./gradlew
          ./gradlew assembleRelease
      - run: cp android/app/build/outputs/apk/release/app-release.apk BudgetFlow.apk
      - uses: softprops/action-gh-release@v2
        with:
          tag_name: budgetflow-${{ github.run_number }}
          name: BudgetFlow Android Build ${{ github.run_number }}
          body: Standalone native Android APK for BudgetFlow.
          files: BudgetFlow.apk
```

5. Commit the file to `main`.
6. Open the `Actions` tab.
7. Click `Release Android APK`.
8. Click `Run workflow`.

## Fix Option 2: Use GitHub Desktop

GitHub Desktop will include hidden folders correctly.

1. Add the whole `BudgetFlowNative` folder to a repo.
2. Commit all files.
3. Push to GitHub.
4. Open `Actions`.
5. Run `Release Android APK`.

## Check Actions Are Enabled

If the workflow file exists but still does not show:

1. Open repo `Settings`.
2. Open `Actions` > `General`.
3. Make sure Actions are allowed for the repository.

## Confirm This Is Still a Standalone App

The workflow builds an Android project with Expo prebuild, then runs Gradle `assembleRelease`. That produces a real installable APK, not a website, WebView, or workbook.
