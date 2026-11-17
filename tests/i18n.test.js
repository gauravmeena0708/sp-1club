import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, setLang, getLang, t } from '../src/core/i18n.js';

test('i18n: Hindi and English string catalogs have identical keys', () => {
  const hiKeys = Object.keys(STRINGS.hi).sort();
  const enKeys = Object.keys(STRINGS.en).sort();

  assert.deepEqual(hiKeys, enKeys, 'Both catalogs must have matching keys');

  for (const key of hiKeys) {
    assert.ok(STRINGS.hi[key].trim().length > 0, `Hindi string empty for key: ${key}`);
    assert.ok(STRINGS.en[key].trim().length > 0, `English string empty for key: ${key}`);
  }
});

test('i18n: Language switching and translation lookup', () => {
  setLang('hi');
  assert.equal(getLang(), 'hi');
  assert.equal(t('downloadBtn'), 'सहेजें (Download)');

  setLang('en');
  assert.equal(getLang(), 'en');
  assert.equal(t('downloadBtn'), 'Save (Download)');

  // Reset to default Hindi
  setLang('hi');
});
