# DocShrink (कागज़-सुधार) — Android App

Standalone offline Android wrapper for **DocShrink** from ₹1 Club.

- **Offline by Design**: Zero internet permissions requested in `AndroidManifest.xml`. `setBlockNetworkLoads(true)` ensures complete local isolation.
- **Photo Picker Integration**: Uses Android's system photo picker (`ACTION_GET_CONTENT`) via `WebChromeClient.onShowFileChooser`.
- **System Back & Insets**: Edge-to-edge support for Android 15+ (`OnBackInvokedDispatcher`).

## Building the APK

Prerequisites:
- JDK 17 or 21
- Android SDK (API 36, Build-Tools 35.0.0)

Set your SDK directory in an untracked `local.properties`:
```properties
sdk.dir=/path/to/android-sdk
```

Run Gradle build from this directory:
```sh
./gradlew :app:assembleDebug
```

Output APK will be generated at:
`app/build/outputs/apk/debug/app-debug.apk`
