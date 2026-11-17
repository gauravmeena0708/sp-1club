# ₹1 Club (sp-1club) Status & Handoff

**Current Project State**: Active / DocShrink + ByajKhata + Android Wrapper Ready
**Date**: 2026-11-17

---

## 1. Completed Work

- **Separation of Concerns**: Isolated repository at `/mnt/c/Users/gaura/Documents/GitHub/sp-1club` completely independent of `family-tree-archive`.
- **Task 1: Native Android WebView APK Wrapper (`android/`)**:
  - Structured Android project with `namespace 'club.one.docshrink'`, `minSdk 26`, and `targetSdk 36`.
  - AndroidManifest requests zero internet permissions (`setBlockNetworkLoads(true)` enforced).
  - `MainActivity.java` bridges Android system photo picker via `WebChromeClient.onShowFileChooser` and handles edge-to-edge display cutouts and back gestures.
  - Gradle task `syncDocShrinkAssets` automatically synchronizes web assets into APK assets before every build.
- **Task 2: Utility B: ByajKhata (ब्याज-खाता)**:
  - `src/core/byaj_calc.js`: Deterministic, integer paise monetary arithmetic ($1 = 100\text{ paise}$).
  - Supported day-count conventions: `MONTHLY_DESI` (completed calendar months + remaining days/30), `ACTUAL_365`, `ACTUAL_360`, and `THIRTY_360`.
  - Supported repayment allocation rules: `INTEREST_FIRST` (पहिले ब्याज फिर मूलधन) and `PRINCIPAL_FIRST` (पहिले मूलधन फिर ब्याज).
  - Verified against the Section 4.4 worked example (₹50,000 @ 1.5%/mo over 6 months -> ₹4,500 interest, ₹20,000 repayment leaves ₹34,500 principal + ₹3,105 interest after another 6 months = ₹37,605 total balance).
  - Chronological transaction audit trail with printable/shareable WhatsApp statement.
- **DocShrink (कागज़-सुधार)**:
  - Single photo/signature compression to strict byte limits ($1\text{ KB} = 1024\text{ bytes}$).
  - Multi-page document to PDF merger using dependency-free PDF 1.4 DCT streams.
  - 100% offline PWA caching via Service Worker.
- **Automated Test Suite**:
  - 27 unit tests passing in ~133ms across all modules with zero failures.

---

## 2. Test Verification Summary

- Command: `npm test`
- Outcome: 27 passing, 0 failing (duration: ~133ms).
- Tested against synthetic fixtures only (no real personal/voter records).

---

## 3. Recommended Next Milestone

With DocShrink (Single + Multi-page PDF + Android wrapper) and ByajKhata (Calculation engine + Ledger UI) complete:
1. **Utility C: NyotaBahi (न्योता-बही)**: Private ceremonial gift ledger with name/village search, idempotent portable backups, and duplicate review mechanisms.
2. **Field Verification**: Run DocShrink and ByajKhata on low-end hardware (2GB–3GB RAM) to test memory overhead and screen usability.

---

## 4. Exact Next Commands

To run tests:
```sh
cd /mnt/c/Users/gaura/Documents/GitHub/sp-1club && npm test
```

To run preview server:
```sh
cd /mnt/c/Users/gaura/Documents/GitHub/sp-1club && npm start
```
