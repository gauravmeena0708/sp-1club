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

### 3. NyotaBahi (न्योता-बही)
- **Ceremonial Gift Ledger**: Fast, offline tracking of cash gifts (न्योता, भात, मायरा) for weddings and village ceremonies.
- **Phonetic & Multi-Field Search**: Instant cross-script search (Hindi Devanagari & English) with symmetric Y/य preservation, proper conjunct/nukta handling, and strict Kumar vs Kumawat distinction.
- **Multi-Device Backup & Merge**:
  - Idempotent JSON backups with stable record IDs.
  - Independent duplicate detection that flags same-name/village/amount matches for manual user review instead of silently deleting records.
- **WhatsApp Summary Sharing**: Formats clean text receipts for direct WhatsApp distribution.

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
Runs 37 automated unit tests covering constraint bounds, aspect ratio cropping, PDF binary generation, financial interest ledger algorithms, phonetic search rules, and idempotent backup merging.

### Preview Server
```sh
npm start
```
Starts local preview server with dynamic port fallback (defaults to `http://localhost:3000`).
