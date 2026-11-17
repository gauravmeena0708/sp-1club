import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTAL_PRESETS, getPresetById } from '../src/core/presets.js';
import { BYTES_PER_KB } from '../src/core/constants.js';

test('PORTAL_PRESETS: schema integrity and non-empty values', () => {
  assert.ok(PORTAL_PRESETS.length >= 5, 'Should have at least 5 portal presets');

  const seenIds = new Set();

  for (const preset of PORTAL_PRESETS) {
    assert.ok(preset.id, 'Preset must have an id');
    assert.ok(!seenIds.has(preset.id), `Duplicate preset id found: ${preset.id}`);
    seenIds.add(preset.id);

    assert.ok(preset.nameHi, `Preset ${preset.id} missing nameHi`);
    assert.ok(preset.nameEn, `Preset ${preset.id} missing nameEn`);
    assert.ok(preset.sourceUrl, `Preset ${preset.id} missing sourceUrl`);
    assert.ok(preset.lastVerifiedDate, `Preset ${preset.id} missing lastVerifiedDate`);

    assert.ok(typeof preset.minBytes === 'number' && preset.minBytes >= 0, `Preset ${preset.id} minBytes invalid`);
    assert.ok(typeof preset.maxBytes === 'number' && preset.maxBytes > 0, `Preset ${preset.id} maxBytes invalid`);
    assert.ok(preset.minBytes <= preset.maxBytes, `Preset ${preset.id} minBytes exceeds maxBytes`);

    if (preset.id !== 'custom') {
      assert.ok(preset.aspectRatio > 0, `Preset ${preset.id} must have positive aspectRatio`);
    }
  }
});

test('PORTAL_PRESETS: verifies 1 KB == 1024 bytes convention', () => {
  const sscPhoto = getPresetById('ssc_photo');
  assert.equal(sscPhoto.minBytes, 20 * 1024, 'SSC Photo minBytes must equal 20 * 1024');
  assert.equal(sscPhoto.maxBytes, 50 * 1024, 'SSC Photo maxBytes must equal 50 * 1024');

  const sscSign = getPresetById('ssc_signature');
  assert.equal(sscSign.minBytes, 10 * 1024, 'SSC Sign minBytes must equal 10 * 1024');
  assert.equal(sscSign.maxBytes, 20 * 1024, 'SSC Sign maxBytes must equal 20 * 1024');

  const rajSign = getPresetById('rajasthan_sso_signature');
  assert.equal(rajSign.minBytes, 20 * 1024);
  assert.equal(rajSign.maxBytes, 50 * 1024);
});

test('getPresetById fallback behavior', () => {
  const custom = getPresetById('non_existent_preset');
  assert.equal(custom.id, 'custom', 'Fallback should return custom preset');
});
