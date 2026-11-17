import test from 'node:test';
import assert from 'node:assert/strict';
import { getPhoneticKey, scoreMatch } from '../src/core/phonetic.js';

test('phonetic: Ramdayal and रामदयाल symmetrically preserve Y/य (Section 4.1 fix)', () => {
  const hindiKey = getPhoneticKey('रामदयाल');
  const latinKey = getPhoneticKey('Ramdayal');
  const variantKey = getPhoneticKey('Ramdayal');

  // Both should be RMDYL
  assert.equal(hindiKey, 'RMDYL', 'रामदयाल should map to RMDYL');
  assert.equal(latinKey, 'RMDYL', 'Ramdayal should map to RMDYL');
  assert.equal(hindiKey, latinKey, 'Hindi and Latin Ramdayal must have identical phonetic keys');
});

test('phonetic: Gaurav and गौरव mapping', () => {
  const hindiKey = getPhoneticKey('गौरव');
  const latinKey = getPhoneticKey('Gaurav');

  assert.equal(hindiKey, 'GRV');
  assert.equal(latinKey, 'GRV');
  assert.equal(hindiKey, latinKey);
});

test('phonetic: distinct surnames are NOT silently equated (Kumar vs Kumawat)', () => {
  const kumarKey = getPhoneticKey('कुमार');
  const kumawatKey = getPhoneticKey('कुमावत');
  const kumarLatin = getPhoneticKey('Kumar');
  const kumawatLatin = getPhoneticKey('Kumawat');

  assert.equal(kumarKey, 'KMR');
  assert.equal(kumawatKey, 'KMVT');
  assert.equal(kumarLatin, 'KMR');
  assert.equal(kumawatLatin, 'KMVT');

  assert.notEqual(kumarKey, kumawatKey, 'Kumar and Kumawat must not have the same key');
  assert.notEqual(kumarLatin, kumawatLatin, 'Kumar and Kumawat in Latin must not have the same key');
});

test('phonetic: handles Devanagari conjuncts and nuktas', () => {
  // क्षत्रिय -> KSH TR Y
  assert.equal(getPhoneticKey('क्षत्रिय'), 'KSHTRY');
  // ज्ञान -> GY N
  assert.equal(getPhoneticKey('ज्ञान'), 'GYN');
  // ज़िला (nukta) -> J L
  assert.equal(getPhoneticKey('ज़िला'), 'JL');
  // फ़ोटो -> P T
  assert.equal(getPhoneticKey('फ़ोटो'), 'PT');
});

test('scoreMatch: tiers exact, prefix, substring, and phonetic ranking', () => {
  // Exact match
  assert.equal(scoreMatch('रामदयाल', 'रामदयाल'), 100);

  // Prefix match
  assert.equal(scoreMatch('राम', 'रामदयाल'), 85);

  // Substring match
  assert.equal(scoreMatch('दयाल', 'रामदयाल'), 70);

  // Cross-script phonetic match
  const phoneticScore = scoreMatch('Ramdayal', 'रामदयाल');
  assert.equal(phoneticScore, 55);

  // Completely unrelated query
  assert.equal(scoreMatch('सुरेश', 'रामदयाल'), 0);
  assert.equal(scoreMatch('', 'रामदयाल'), 0);
  assert.equal(scoreMatch('रामदयाल', ''), 0);
});
