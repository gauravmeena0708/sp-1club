/**
 * Verified portal presets for Indian recruitment and e-governance portals.
 * All presets are dated, source-annotated, and specify both byte bounds and aspect ratios.
 * 1 KB = 1024 bytes.
 */

import { BYTES_PER_KB } from './constants.js';

export const PORTAL_PRESETS = [
  {
    id: 'ssc_photo',
    nameHi: 'कर्मचारी चयन आयोग (SSC) - फ़ोटो',
    nameEn: 'Staff Selection Commission (SSC) - Photo',
    category: 'central_exam',
    minBytes: 20 * BYTES_PER_KB,   // 20,480 bytes
    maxBytes: 50 * BYTES_PER_KB,   // 51,200 bytes
    aspectRatio: 3.5 / 4.5,        // ~0.7778 (3.5cm x 4.5cm)
    recommendedWidth: 350,
    recommendedHeight: 450,
    maxWidth: 500,
    maxHeight: 600,
    format: 'image/jpeg',
    lastVerifiedDate: '2026-01-15',
    sourceUrl: 'https://ssc.gov.in (Official Notice Section 8 - Uploading of Photo)',
    notesHi: 'चश्मा व टोपी न पहनें। पृष्ठभूमि सफेद या हल्की हो।',
    notesEn: 'Without spectacles or cap. Plain white or light background.'
  },
  {
    id: 'ssc_signature',
    nameHi: 'कर्मचारी चयन आयोग (SSC) - हस्ताक्षर',
    nameEn: 'Staff Selection Commission (SSC) - Signature',
    category: 'central_exam',
    minBytes: 10 * BYTES_PER_KB,   // 10,240 bytes
    maxBytes: 20 * BYTES_PER_KB,   // 20,480 bytes
    aspectRatio: 4.0 / 2.0,        // 2.0 (4.0cm x 2.0cm)
    recommendedWidth: 280,
    recommendedHeight: 140,
    maxWidth: 400,
    maxHeight: 200,
    format: 'image/jpeg',
    lastVerifiedDate: '2026-01-15',
    sourceUrl: 'https://ssc.gov.in (Official Notice Section 8 - Signature Specs)',
    notesHi: 'काली या नीली स्याही से सफेद कागज़ पर स्पष्ट हस्ताक्षर।',
    notesEn: 'Clear signature on white paper with black/blue ink.'
  },
  {
    id: 'rajasthan_sso_photo',
    nameHi: 'राजस्थान SSO / ई-मित्र - फ़ोटो',
    nameEn: 'Rajasthan SSO / e-Mitra - Photo',
    category: 'rajasthan_state',
    minBytes: 50 * BYTES_PER_KB,   // 51,200 bytes
    maxBytes: 100 * BYTES_PER_KB,  // 102,400 bytes
    aspectRatio: 3.5 / 4.5,
    recommendedWidth: 350,
    recommendedHeight: 450,
    maxWidth: 600,
    maxHeight: 800,
    format: 'image/jpeg',
    lastVerifiedDate: '2026-02-01',
    sourceUrl: 'https://sso.rajasthan.gov.in (Recruitment Portal Document Help)',
    notesHi: 'राजस्थान SSO भर्ती पोर्टल पर सामान्यतः 50 KB से 100 KB मान्य।',
    notesEn: 'Standard Rajasthan SSO recruitment photo requirement (50-100 KB).'
  },
  {
    id: 'rajasthan_sso_signature',
    nameHi: 'राजस्थान SSO / ई-मित्र - हस्ताक्षर',
    nameEn: 'Rajasthan SSO / e-Mitra - Signature',
    category: 'rajasthan_state',
    minBytes: 20 * BYTES_PER_KB,   // 20,480 bytes
    maxBytes: 50 * BYTES_PER_KB,   // 51,200 bytes
    aspectRatio: 2.0 / 1.0,
    recommendedWidth: 280,
    recommendedHeight: 140,
    maxWidth: 400,
    maxHeight: 200,
    format: 'image/jpeg',
    lastVerifiedDate: '2026-02-01',
    sourceUrl: 'https://sso.rajasthan.gov.in (Recruitment Portal Document Help)',
    notesHi: 'सफेद कागज़ पर गहरे पेन से हस्ताक्षर।',
    notesEn: 'Signature on white paper using dark pen (20-50 KB).'
  },
  {
    id: 'upsssc_photo',
    nameHi: 'उत्तर प्रदेश UPSSSC - फ़ोटो',
    nameEn: 'Uttar Pradesh UPSSSC - Photo',
    category: 'state_exam',
    minBytes: 20 * BYTES_PER_KB,   // 20,480 bytes
    maxBytes: 50 * BYTES_PER_KB,   // 51,200 bytes
    aspectRatio: 3.5 / 4.5,
    recommendedWidth: 350,
    recommendedHeight: 450,
    maxWidth: 500,
    maxHeight: 600,
    format: 'image/jpeg',
    lastVerifiedDate: '2025-11-20',
    sourceUrl: 'https://upsssc.gov.in (Candidate Registration Guidelines)',
    notesHi: 'नवीनतम रंगीन पासपोर्ट आकार फ़ोटो।',
    notesEn: 'Recent color passport size photo.'
  },
  {
    id: 'custom',
    nameHi: 'कस्टम साइज़ (अपनी आवश्यकता अनुसार)',
    nameEn: 'Custom / Manual Bounds',
    category: 'custom',
    minBytes: 0,
    maxBytes: 100 * BYTES_PER_KB,
    aspectRatio: null,
    recommendedWidth: null,
    recommendedHeight: null,
    maxWidth: 2048,
    maxHeight: 2048,
    format: 'image/jpeg',
    lastVerifiedDate: '2026-11-17',
    sourceUrl: 'User Defined',
    notesHi: 'स्वयं अपनी ज़रूरत के अनुसार न्यूनतम व अधिकतम KB व डायमेंशन तय करें।',
    notesEn: 'Specify your own custom KB range and pixel dimensions.'
  }
];

export function getPresetById(id) {
  return PORTAL_PRESETS.find(p => p.id === id) || PORTAL_PRESETS[PORTAL_PRESETS.length - 1];
}
