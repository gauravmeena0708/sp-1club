# ₹1 Club (एक रुपया क्लब) — DocShrink (कागज़-सुधार)

An offline-first, private image sizing and compression utility for Indian government, education, and recruitment exam portals (SSC, Rajasthan SSO/e-Mitra, UPSSSC, state public service commissions).

Part of the **₹1 Club** suite: lightweight, hyper-affordable utilities designed for rural India with zero tracking, no mandatory cloud accounts, and immediate offline availability.

---

## Features

- **100% Offline**: All image processing, cropping, and compression runs directly on-device using client-side HTML5 Canvas. No image data is ever uploaded or transmitted across a network.
- **Strict Byte Bounds**: Target file sizes are enforced using binary units ($1\text{ KB} = 1024\text{ bytes}$). Output byte sizes are verified post-generation.
- **Verified Portal Presets**:
  - Staff Selection Commission (SSC) — Photo (20–50 KB, 3.5×4.5 cm)
  - Staff Selection Commission (SSC) — Signature (10–20 KB, 4.0×2.0 cm)
  - Rajasthan SSO / e-Mitra — Photo (50–100 KB, 3.5×4.5 cm)
  - Rajasthan SSO / e-Mitra — Signature (20–50 KB, 2:1)
  - Uttar Pradesh UPSSSC — Photo (20–50 KB, 3.5×4.5 cm)
  - Custom / Manual Bounds Mode
- **Aspect Ratio Locking & Rotation**: 1-tap standard crop ratios (Passport 3.5:4.5, Signature 2:1, Square 1:1, Free) and 90° image rotation for camera orientation fixes.
- **Legibility Protection**: Warns the user if aggressive downsampling or heavy compression degrades fine text or signature lines.
- **Direct Save & WhatsApp Share**: Direct file download or 1-tap native sharing via Android Web Share API (`navigator.share`).
- **Bilingual Interface**: Native Hindi (हिंदी) first with instant English toggle.

---

## Directory Structure

```text
sp-1club/
├── README.md               # Project documentation and architectural overview
├── STATUS.md               # Continuous handoff & test status ledger
├── package.json            # Node.js project definition & scripts
├── src/                    # Source files
│   ├── index.html          # Standalone responsive UI
│   ├── style.css           # High-contrast mobile-first stylesheet
│   ├── app.js              # UI controller & Canvas rendering adapter
│   └── core/
│       ├── constants.js    # Binary byte constants (1 KB = 1024 bytes) & bounds
│       ├── presets.js      # Dated, source-annotated recruitment portal presets
│       ├── compressor.js   # Deterministic constraint validation & compression engine
│       └── i18n.js         # Complete Hindi/English bilingual dictionaries
├── tests/                  # Automated test suite
│   ├── compressor.test.js  # Math, aspect ratio, convergence & edge-case unit tests
│   ├── presets.test.js     # Schema and byte bounds validation tests
│   ├── i18n.test.js        # Bilingual dictionary parity tests
│   └── fixtures/           # Synthetic test data specs
└── scripts/
    └── serve.js            # Zero-dependency local preview server
```

---

## Running the Application

### 1. Run Automated Unit Tests
```sh
npm test
```
All tests execute through Node.js native test runner (`node:test`) with zero external dependencies.

### 2. Launch Local Offline Preview Server
```sh
npm start
```
Open [http://localhost:8080](http://localhost:8080) on your desktop browser, or access via local Wi-Fi / USB reverse tethering on an Android mobile device.
