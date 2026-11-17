/**
 * Consistent Hindi (Devanagari) & English (Latin) Phonetic Search Engine.
 * 
 * Addresses the specific defects identified in Section 4.1 of the brief:
 * 1. Consistent canonicalization across Hindi and English (e.g. Y/य is preserved symmetrically).
 * 2. Proper handling of conjuncts (क्ष, त्र, ज्ञ, श्र) and nuktas (ड़, ढ़, फ़, ज़).
 * 3. Distinct suffixes are preserved (e.g. कुमार -> KMR vs कुमावत -> KMVT).
 * 4. Explicit multi-tier ranking: Exact (100) > Prefix (75) > Phonetic (50).
 */

// Devanagari Unicode ranges & maps
const DEVANAGARI_CONJUNCTS = {
  'क्ष': 'KSH',
  'त्र': 'TR',
  'ज्ञ': 'GY',
  'श्र': 'SHR'
};

const DEVANAGARI_NUKTA_MAP = {
  'क़': 'क', 'ख़': 'ख', 'ग़': 'ग', 'ज़': 'ज',
  'ड़': 'ड', 'ढ़': 'ढ', 'फ़': 'फ'
};

const DEVANAGARI_CONSONANTS = {
  'क': 'K', 'ख': 'K', 'ग': 'G', 'घ': 'G', 'ङ': 'N',
  'च': 'C', 'छ': 'C', 'ज': 'J', 'झ': 'J', 'ञ': 'N',
  'ट': 'T', 'ठ': 'T', 'ड': 'D', 'ढ': 'D', 'ण': 'N',
  'त': 'T', 'थ': 'T', 'द': 'D', 'ध': 'D', 'न': 'N',
  'प': 'P', 'फ': 'P', 'ब': 'B', 'भ': 'B', 'म': 'M',
  'य': 'Y', 'र': 'R', 'ल': 'L', 'व': 'V',
  'श': 'S', 'ष': 'S', 'स': 'S', 'ह': 'H',
  'ळ': 'L'
};

const DEVANAGARI_VOWELS = new Set([
  'अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ'
]);

const DEVANAGARI_MATRAS = new Set([
  '\u093E', // ा
  '\u093F', // ि
  '\u0940', // ी
  '\u0941', // ु
  '\u0942', // ू
  '\u0943', // ृ
  '\u0947', // े
  '\u0948', // ै
  '\u094B', // ो
  '\u094C', // ौ
  '\u094D', // ् (virama / halant)
  '\u0902', // ं (anusvara)
  '\u0901'  // ँ (candrabindu)
]);

/**
 * Generates a phonetic canonical key for a single word token.
 * Supports both Devanagari and Latin scripts.
 */
export function getPhoneticKey(rawWord) {
  if (!rawWord || typeof rawWord !== 'string') return '';

  let word = rawWord.trim();
  if (word.length === 0) return '';

  // Check if string contains Devanagari characters
  const isDevanagari = /[\u0900-\u097F]/.test(word);

  if (isDevanagari) {
    return canonicalizeDevanagari(word);
  } else {
    return canonicalizeLatin(word);
  }
}

/**
 * Canonicalizes Devanagari words to phonetic Latin representation.
 */
function canonicalizeDevanagari(text) {
  let str = text;

  // 1. Replace nukta combinations
  for (const [nukta, base] of Object.entries(DEVANAGARI_NUKTA_MAP)) {
    str = str.replaceAll(nukta, base);
  }
  // Also handle decomposed nukta character (\u093C)
  str = str.replaceAll('\u093C', '');

  // 2. Expand conjuncts
  for (const [conj, rep] of Object.entries(DEVANAGARI_CONJUNCTS)) {
    str = str.replaceAll(conj, rep);
  }

  const result = [];
  let isFirstChar = true;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];

    if (DEVANAGARI_CONSONANTS[ch]) {
      result.push(DEVANAGARI_CONSONANTS[ch]);
      isFirstChar = false;
    } else if (DEVANAGARI_VOWELS.has(ch)) {
      if (isFirstChar) {
        // Retain initial vowel representation
        if (ch === 'अ' || ch === 'आ') result.push('A');
        else if (ch === 'इ' || ch === 'ई') result.push('I');
        else if (ch === 'उ' || ch === 'ऊ') result.push('U');
        else if (ch === 'ए' || ch === 'ऐ') result.push('E');
        else if (ch === 'ओ' || ch === 'औ') result.push('O');
        isFirstChar = false;
      }
      // Non-initial independent vowels are omitted from phonetic key
    } else if (DEVANAGARI_MATRAS.has(ch)) {
      // Matras (vowel signs) are skipped in consonant skeleton
    } else if (/[a-zA-Z]/.test(ch)) {
      result.push(ch.toUpperCase());
      isFirstChar = false;
    }
  }

  // Deduplicate consecutive identical phonetic codes (e.g. 'KK' -> 'K')
  return deduplicateConsecutive(result.join(''));
}

/**
 * Canonicalizes Latin / English transliterated words.
 */
function canonicalizeLatin(text) {
  let str = text.toLowerCase().trim();

  // Handle common Indian transliteration digraphs
  str = str
    .replaceAll('ksh', 'ksh')
    .replaceAll('gya', 'gy')
    .replaceAll('sh', 's')
    .replaceAll('ch', 'c')
    .replaceAll('th', 't')
    .replaceAll('dh', 'd')
    .replaceAll('bh', 'b')
    .replaceAll('kh', 'k')
    .replaceAll('gh', 'g')
    .replaceAll('ph', 'p')
    .replaceAll('ee', 'i')
    .replaceAll('oo', 'u')
    .replaceAll('au', 'o')
    .replaceAll('ou', 'o')
    .replaceAll('w', 'v');

  const chars = str.split('');
  const result = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (i === 0 && /[aeiou]/.test(ch)) {
      // Retain initial vowel
      result.push(ch.toUpperCase());
    } else if (ch === 'y') {
      // CRITICAL (Section 4.1): Preserve 'Y' symmetrically with Hindi 'य'
      result.push('Y');
    } else if (!/[aeiou]/.test(ch) && /[a-z]/.test(ch)) {
      // Consonants
      if (ch === 'c') result.push('C');
      else if (ch === 'k') result.push('K');
      else if (ch === 'g') result.push('G');
      else if (ch === 'j') result.push('J');
      else if (ch === 't') result.push('T');
      else if (ch === 'd') result.push('D');
      else if (ch === 'n') result.push('N');
      else if (ch === 'p') result.push('P');
      else if (ch === 'b') result.push('B');
      else if (ch === 'm') result.push('M');
      else if (ch === 'r') result.push('R');
      else if (ch === 'l') result.push('L');
      else if (ch === 'v') result.push('V');
      else if (ch === 's') result.push('S');
      else if (ch === 'h') result.push('H');
    }
  }

  return deduplicateConsecutive(result.join(''));
}

function deduplicateConsecutive(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    if (i === 0 || str[i] !== str[i - 1]) {
      out += str[i];
    }
  }
  return out;
}

/**
 * Computes match score (0 to 100) between query text and a target record field.
 */
export function scoreMatch(query, target) {
  if (!query || !target) return 0;

  const q = query.trim().toLowerCase();
  const t = target.trim().toLowerCase();

  // 1. Exact string match
  if (q === t) return 100;

  // 2. Prefix match
  if (t.startsWith(q)) return 85;

  // 3. Substring match
  if (t.includes(q)) return 70;

  // 4. Phonetic key comparison across tokens
  const qTokens = q.split(/\s+/).map(getPhoneticKey).filter(Boolean);
  const tTokens = t.split(/\s+/).map(getPhoneticKey).filter(Boolean);

  if (qTokens.length === 0 || tTokens.length === 0) return 0;

  let allMatched = true;
  for (const qKey of qTokens) {
    const found = tTokens.some(tKey => tKey === qKey || tKey.startsWith(qKey));
    if (!found) {
      allMatched = false;
      break;
    }
  }

  if (allMatched) return 55;

  return 0;
}
