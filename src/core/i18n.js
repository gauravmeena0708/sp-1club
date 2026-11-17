/**
 * Bilingual String Catalog (Hindi First, English Second)
 * Clean, readable, respectful language suitable for rural users and operators.
 */

export const STRINGS = {
  hi: {
    appTitle: '₹1 Club (एक रुपया क्लब)',
    tagline: 'ग्रामीण भारत हेतु सरल, उपयोगी व स्वावलंबी टूल्स',
    offlineBadge: '100% ऑफ़लाइन — आपका डेटा आपके फ़ोन में सुरक्षित है',
    modeSingle: 'कागज़-सुधार',
    modePdf: 'दस्तावेज़ PDF',
    modeByaj: 'ब्याज-खाता',

    // DocShrink Strings
    pickImageTitle: 'फ़ोटो या हस्ताक्षर चुनें',
    pickImageSubtitle: 'फ़ाइल चुनने के लिए यहाँ टैप करें या खींचकर लाएं',
    changeImage: 'दूसरी फ़ोटो चुनें',
    presetLabel: 'पोर्टल चुनें (Preset):',
    customPreset: 'कस्टम साइज़',
    minSizeLabel: 'न्यूनतम साइज़ (KB):',
    maxSizeLabel: 'अधिकतम साइज़ (KB):',
    cropLabel: 'काटें (Crop / Aspect Ratio):',
    cropPassport: 'पासपोर्ट फ़ोटो (3.5:4.5)',
    cropSignature: 'हस्ताक्षर (2:1)',
    cropSquare: 'चौकोर (1:1)',
    cropFree: 'अपनी मर्जी से (Free)',
    rotateBtn: '90° घुमाएं',
    originalLabel: 'मूल फ़ोटो (Original):',
    compressedLabel: 'तैयार फ़ाइल (Result):',
    fileSize: 'साइज़:',
    dimensions: 'आकार (W × H):',
    statusWithinBounds: 'साइज़ बिल्कुल सही है (पोर्टल के अनुरूप)',
    statusTooLarge: 'साइज़ अधिकतम सीमा से अधिक है',
    statusTooSmall: 'साइज़ न्यूनतम सीमा से कम है',
    legibilityWarningTitle: 'सावधानी: धुंधलापन की संभावना',
    legibilityWarningText: 'साइज़ घटाने के कारण लिखावट या बारीक विवरण थोड़े हल्के हो सकते हैं। कृपया डाउनलोड करने से पहले स्पष्टता जांच लें।',
    impossibleBoundsError: 'अमान्य सीमा: न्यूनतम साइज़ अधिकतम साइज़ से बड़ा नहीं हो सकता।',
    cannotSatisfyError: 'निर्धारित साइज़ सीमा में फ़ोटो तैयार नहीं हो सकी। कृपया डायमेंशन कम करें या क्रॉप करें।',
    downloadBtn: 'सहेजें (Download)',
    shareBtn: 'शेयर करें (WhatsApp)',
    newDocBtn: 'नया दस्तावेज़',
    sourceAttribution: 'सत्यापित स्रोत:',
    lastVerified: 'अंतिम सत्यापन:',
    unitsKB: 'KB',
    unitsBytes: 'bytes',
    pixels: 'px',
    addPageBtn: '+ अगला पृष्ठ जोड़ें',
    pageCountLabel: 'कुल पृष्ठ:',
    pdfTargetSizeLabel: 'अधिकतम PDF साइज़ (KB):',
    downloadPdfBtn: 'PDF सहेजें (Download PDF)',
    sharePdfBtn: 'PDF शेयर करें (WhatsApp)',
    pdfReadyBadge: 'PDF तैयार है',

    // ByajKhata Strings
    byajTitle: 'ब्याज-खाता (ByajKhata)',
    byajSubtitle: 'पारदर्शी ग्रामीण ऋण व ब्याज गणना (पहिले ब्याज / मूलधन नियम सहित)',
    principalLabel: 'मूलधन (₹ Principal):',
    startDateLabel: 'ऋण दिनांक (Start Date):',
    asOfDateLabel: 'हिसाब दिनांक (As-of Date):',
    rateLabel: 'ब्याज दर (Rate):',
    rateUnitLabel: 'दर का प्रकार:',
    ratePerMonth: 'प्रतिमाह (सैकड़ा / % per month)',
    ratePerYear: 'वार्षिक (% per annum)',
    dayCountLabel: 'दिन गणना नियम (Day Count):',
    dayCountDesi: 'देसी मासिक नियम (Completed months + days/30)',
    dayCountActual365: 'वास्तविक दिन (Actual / 365)',
    dayCountThirty360: '30-दिन नियम (30 / 360)',
    allocationLabel: 'भुगतान समायोजन नियम (Repayment Allocation):',
    allocInterestFirst: 'पहिले ब्याज फिर मूलधन (Interest First - सामान्य नियम)',
    allocPrincipalFirst: 'पहिले मूलधन फिर ब्याज (Principal First)',
    repaymentsTitle: 'किस्त व भुगतान विवरण (Repayments):',
    addRepaymentBtn: '+ भुगतान जोड़ें',
    calcByajBtn: 'हिसाब निकालें (Calculate)',
    totalOutstanding: 'कुल देय राशि (Total Outstanding):',
    remainingPrincipal: 'शेष मूलधन (Remaining Principal):',
    unpaidInterest: 'उपार्जित ब्याज (Unpaid Interest):',
    totalRepaid: 'कुल भुगतान (Total Repaid):',
    shareReceiptBtn: 'हिसाब पर्ची शेयर करें (WhatsApp)',
    byajDisclaimer: 'सूचना: यह गणना आपसी समझ व जांच हेतु एक सहायक उपकरण है। यह किसी ऋण वसूली या कानूनी विवाद का अंतिम प्रमाण नहीं है।'
  },
  en: {
    appTitle: '₹1 Club (एक रुपया क्लब)',
    tagline: 'Simple, offline utilities for rural India',
    offlineBadge: '100% Offline — Your data never leaves your phone',
    modeSingle: 'DocShrink',
    modePdf: 'Document PDF',
    modeByaj: 'ByajKhata',

    // DocShrink Strings
    pickImageTitle: 'Choose Photo or Signature',
    pickImageSubtitle: 'Tap here or drag & drop an image',
    changeImage: 'Choose Different Image',
    presetLabel: 'Select Portal Preset:',
    customPreset: 'Custom Size',
    minSizeLabel: 'Min Size (KB):',
    maxSizeLabel: 'Max Size (KB):',
    cropLabel: 'Crop / Aspect Ratio:',
    cropPassport: 'Passport Photo (3.5:4.5)',
    cropSignature: 'Signature (2:1)',
    cropSquare: 'Square (1:1)',
    cropFree: 'Freeform',
    rotateBtn: 'Rotate 90°',
    originalLabel: 'Original Photo:',
    compressedLabel: 'Optimized Result:',
    fileSize: 'Size:',
    dimensions: 'Dimensions (W × H):',
    statusWithinBounds: 'Size within permitted bounds',
    statusTooLarge: 'File exceeds maximum limit',
    statusTooSmall: 'File below minimum limit',
    legibilityWarningTitle: 'Notice: Potential Quality Loss',
    legibilityWarningText: 'The image underwent significant downsampling. Please verify that small text or signature lines remain clearly legible.',
    impossibleBoundsError: 'Invalid constraints: Minimum size cannot exceed maximum size.',
    cannotSatisfyError: 'Unable to satisfy size constraints with current settings. Try cropping or adjusting dimensions.',
    downloadBtn: 'Save (Download)',
    shareBtn: 'Share (WhatsApp)',
    newDocBtn: 'New Document',
    sourceAttribution: 'Verified Source:',
    lastVerified: 'Last Verified:',
    unitsKB: 'KB',
    unitsBytes: 'bytes',
    pixels: 'px',
    addPageBtn: '+ Add Next Page',
    pageCountLabel: 'Total Pages:',
    pdfTargetSizeLabel: 'Max PDF Size (KB):',
    downloadPdfBtn: 'Save PDF (Download)',
    sharePdfBtn: 'Share PDF (WhatsApp)',
    pdfReadyBadge: 'PDF is ready',

    // ByajKhata Strings
    byajTitle: 'ByajKhata (ब्याज-खाता)',
    byajSubtitle: 'Transparent rural loan & interest calculations with explicit allocation rules',
    principalLabel: 'Principal (₹):',
    startDateLabel: 'Loan Date (Start Date):',
    asOfDateLabel: 'Calculation Date (As-of Date):',
    rateLabel: 'Interest Rate:',
    rateUnitLabel: 'Rate Frequency:',
    ratePerMonth: 'Per Month (सैकड़ा / % monthly)',
    ratePerYear: 'Per Annum (% yearly)',
    dayCountLabel: 'Day Count Convention:',
    dayCountDesi: 'Desi Monthly (Months + days/30)',
    dayCountActual365: 'Actual Days / 365',
    dayCountThirty360: '30-Day Month (30 / 360)',
    allocationLabel: 'Repayment Allocation Policy:',
    allocInterestFirst: 'Interest First, then Principal (Standard rule)',
    allocPrincipalFirst: 'Principal First, then Interest',
    repaymentsTitle: 'Repayments & Installments:',
    addRepaymentBtn: '+ Add Repayment',
    calcByajBtn: 'Calculate Ledger',
    totalOutstanding: 'Total Outstanding:',
    remainingPrincipal: 'Remaining Principal:',
    unpaidInterest: 'Unpaid Interest:',
    totalRepaid: 'Total Repaid:',
    shareReceiptBtn: 'Share Statement (WhatsApp)',
    byajDisclaimer: 'Notice: This tool is a calculation aid for mutual transparency. It does not constitute legal proof of enforceable debt.'
  }
};

let currentLang = 'hi';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (STRINGS[lang]) {
    currentLang = lang;
  }
}

export function t(key) {
  return (STRINGS[currentLang] && STRINGS[currentLang][key]) || (STRINGS.en && STRINGS.en[key]) || key;
}
