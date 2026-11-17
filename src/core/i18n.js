/**
 * Bilingual String Catalog (Hindi First, English Second)
 * Clean, readable, respectful language suitable for rural users and operators.
 */

export const STRINGS = {
  hi: {
    appTitle: 'कागज़-सुधार (DocShrink)',
    tagline: 'सरकारी फॉर्म व परीक्षा पोर्टल हेतु फ़ोटो और हस्ताक्षर का साइज़ सही करें',
    offlineBadge: '100% ऑफ़लाइन — आपका डेटा आपके फ़ोन में सुरक्षित है',
    modeSingle: 'फ़ोटो / हस्ताक्षर',
    modePdf: 'दस्तावेज़ से PDF',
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
    pdfReadyBadge: 'PDF तैयार है'
  },
  en: {
    appTitle: 'DocShrink (कागज़-सुधार)',
    tagline: 'Resize and compress photo & signature for Indian government & exam portals',
    offlineBadge: '100% Offline — Your documents never leave your phone',
    modeSingle: 'Photo / Signature',
    modePdf: 'Document to PDF',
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
    pdfReadyBadge: 'PDF is ready'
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
