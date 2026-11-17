# ₹1 Club (एक रुपया क्लब) — Rural Android Utilities

A collection of lightweight, 100% offline utilities designed for rural and semi-urban India. Every tool runs directly on-device with zero tracking, no user accounts, and no paid cloud dependencies.

---

## Utilities Included

### 1. DocShrink (कागज़-सुधार)
- **Photo & Signature Resizing**: Compress passport photos and signatures to exact portal requirements ($1\text{ KB} = 1024\text{ bytes}$).
- **Dated Portal Presets**: SSC (Photo 20–50 KB, Sign 10–20 KB), Rajasthan SSO/e-Mitra (Photo 50–100 KB, Sign 20–50 KB), UPSSSC, and Custom bounds.
- **Aspect Ratio Locking**: 3.5:4.5 (Passport), 2:1 (Signature), 1:1, Freeform.
- **Multi-Page Document to PDF**: Merge multiple certificate/document photos into a single PDF under portal limits (200 KB, 500 KB, 1000 KB) with zero external PDF dependencies.
- **Legibility Warning**: Alerts users if aggressive downsampling obscures fine signature or text details.

### 2. ByajKhata (ब्याज-खाता)
- **Deterministic Monetary Math**: All arithmetic computed authoritatively in integer **paise** ($1\text{ Rupee} = 100\text{ paise}$).
- **Day-Count Conventions**:
  - `MONTHLY_DESI`: Traditional village monthly interest (सैकड़ा / प्रतिमाह दर: completed months + remaining days/30).
  - `ACTUAL_365`: Exact calendar days / 365.
  - `THIRTY_360`: 30-day month convention.
- **Repayment Allocation**:
  - `INTEREST_FIRST` (पहिले ब्याज फिर मूलधन)
  - `PRINCIPAL_FIRST` (पहिले मूलधन फिर ब्याज)
- **Audit Ledger & WhatsApp Receipt**: Full chronological transaction ledger showing exact principal, interest accruals, repayments, and remaining balance.

---

## Android App Wrapper (`android/`)

The repository includes a complete offline native Android project in [android/](android/):
- **Namespace**: `club.one.docshrink`
- **Zero Network Permissions**: Enforces `setBlockNetworkLoads(true)` in WebView.
- **Photo Picker Integration**: `WebChromeClient.onShowFileChooser` bridges HTML file inputs to the Android system picker (`ACTION_GET_CONTENT`).
- **Edge-to-Edge Insets**: Modern Android 15+ display cutout & back gesture support.

To build the APK:
```sh
cd android && ./gradlew assembleDebug
```

---

## Running Locally

### Automated Test Suite
```sh
npm test
```
Runs 27 automated unit tests covering constraint bounds, aspect ratio cropping, PDF binary generation, and financial interest ledger algorithms.

### Preview Server
```sh
npm start
```
Starts local server with dynamic port fallback (defaults to `http://localhost:3000`).
