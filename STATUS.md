# ₹1 Club (sp-1club) Status & Handoff

**Current Project State**: Active / Complete Initial Trio Implemented (DocShrink + ByajKhata + NyotaBahi + Android Wrapper)
**Date**: 2026-11-17

---

## 1. Completed Work

- **Independent Repository**: All work contained within `/mnt/c/Users/gaura/Documents/GitHub/sp-1club`. `family-tree-archive` remains pristine.
- **Utility A: DocShrink (कागज़-सुधार)**:
  - Single photo/signature offline compression to strict byte limits ($1\text{ KB} = 1024\text{ bytes}$).
  - Multi-page document to PDF merger using dependency-free PDF 1.4 DCT streams.
  - 1-tap presets (SSC, Rajasthan SSO/e-Mitra, UPSSSC, and Custom).
  - Aspect ratio locking, 90° rotation, and legibility warning heuristics.
- **Utility B: ByajKhata (ब्याज-खाता)**:
  - Integer paise monetary arithmetic ($1 = 100\text{ paise}$).
  - Explicit day counts (`MONTHLY_DESI`, `ACTUAL_365`, `THIRTY_360`).
  - Transparent allocation rules (`INTEREST_FIRST` vs `PRINCIPAL_FIRST`).
  - Verified against the Section 4.4 worked example (₹50,000 @ 1.5%/mo over 6 months -> ₹4,500 interest, ₹20,000 repayment leaves ₹34,500 principal + ₹3,105 interest after another 6 months = ₹37,605 balance).
  - WhatsApp statement generation.
- **Utility C: NyotaBahi (न्योता-बही)**:
  - Ceremonial gift ledger for weddings, bhaat, and ceremonies.
  - Consistent Hindi/English phonetic search resolving Section 4.1 defects (symmetric Y/य preservation, conjunct/nukta handling, Kumar vs Kumawat distinction, multi-tier ranking).
  - Multi-device backup and merge resolving Section 4.5 defects (idempotent imports with stable IDs, independent duplicate detection flagging matches for review without silent deletion, versioned JSON schema).
  - WhatsApp gift summary receipt.
- **PWA & Offline Execution**:
  - Web App Manifest and Service Worker precaching all assets for 100% offline Airplane-mode launch.
- **Native Android APK Wrapper (`android/`)**:
  - Complete standalone Gradle subproject (`club.one.docshrink`) with zero network permissions and system photo picker bridge via `WebChromeClient.onShowFileChooser`.
- **Automated Test Suite**:
  - 37 unit tests passing in ~150ms with 0 failures across all modules.

---

## 2. Test Verification Summary

- Command: `npm test`
- Outcome: 37 passing, 0 failing (duration: ~151ms).
- Synthetic fixtures only; zero real voter/family records.

---

## 3. Recommended Next Steps

With the initial 3 recommended candidate utilities from Section 3 of the working brief fully implemented and verified:
1. **Next Candidate Utility**:
   - **MazdoorHisaab (मज़दूर-हिसाब)**: Attendance, daily wage, and advance payment ledger for rural workers/contractors.
   - Or **GaonHTML Publisher (गाँव-सर्च)**: Single-file offline searchable HTML generator.
   - Or **Bigha/Khata Share Calc (बीघा-हिसाब)**: Land area conversion and family share calculation.
2. **Device Field Testing**: Run the test suite or install the debug APK on a physical low-resource Android phone to measure touch response, RAM usage, and camera input ergonomics.

---

## 4. Exact Next Commands

To run all 37 tests:
```sh
cd /mnt/c/Users/gaura/Documents/GitHub/sp-1club && npm test
```

To run preview server:
```sh
cd /mnt/c/Users/gaura/Documents/GitHub/sp-1club && npm start
```
