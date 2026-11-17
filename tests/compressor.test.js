import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateConstraints,
  calculateCropBox,
  calculateTargetDimensions,
  checkLegibilityWarning,
  findOptimalEncoding
} from '../src/core/compressor.js';
import { COMPRESSION_STATUS, BYTES_PER_KB } from '../src/core/constants.js';

test('validateConstraints: valid cases', () => {
  const result = validateConstraints({
    minBytes: 20 * BYTES_PER_KB,
    maxBytes: 50 * BYTES_PER_KB,
    maxWidth: 500,
    maxHeight: 600
  });
  assert.equal(result.valid, true);
});

test('validateConstraints: rejects impossible constraints (min > max)', () => {
  const result = validateConstraints({
    minBytes: 50 * BYTES_PER_KB,
    maxBytes: 20 * BYTES_PER_KB
  });
  assert.equal(result.valid, false);
  assert.equal(result.status, COMPRESSION_STATUS.IMPOSSIBLE_CONSTRAINTS);
  assert.match(result.message, /Impossible constraints/);
});

test('validateConstraints: rejects negative or invalid inputs', () => {
  assert.equal(validateConstraints(null).valid, false);
  assert.equal(validateConstraints({ minBytes: -10, maxBytes: 100 }).valid, false);
  assert.equal(validateConstraints({ minBytes: 10, maxBytes: -1 }).valid, false);
  assert.equal(validateConstraints({ minBytes: 10, maxBytes: 0 }).valid, false);
  assert.equal(validateConstraints({ maxBytes: NaN }).valid, false);
});

test('calculateCropBox: centered crop for passport 3.5:4.5 aspect ratio', () => {
  // Source is 1000 x 1000 (square), target aspect is 3.5/4.5 (~0.7778)
  const targetAspect = 3.5 / 4.5;
  const crop = calculateCropBox(1000, 1000, targetAspect);

  assert.equal(crop.height, 1000);
  assert.equal(crop.width, Math.round(1000 * targetAspect)); // 778
  assert.equal(crop.y, 0);
  assert.equal(crop.x, Math.round((1000 - 778) / 2)); // 111
  assert.ok(crop.x >= 0);
});

test('calculateCropBox: centered crop for signature 2:1 aspect ratio', () => {
  // Source is 1000 x 1000 (square), target aspect is 2.0 (wider)
  const targetAspect = 2.0;
  const crop = calculateCropBox(1000, 1000, targetAspect);

  assert.equal(crop.width, 1000);
  assert.equal(crop.height, 500);
  assert.equal(crop.x, 0);
  assert.equal(crop.y, 250);
});

test('calculateCropBox: identity when no aspect ratio provided', () => {
  const crop = calculateCropBox(800, 600, null);
  assert.deepEqual(crop, { x: 0, y: 0, width: 800, height: 600 });
});

test('calculateTargetDimensions: fits within maxWidth and maxHeight', () => {
  // 1000 x 800 with maxWidth 500, maxHeight 500
  const dims = calculateTargetDimensions(1000, 800, 500, 500, 1.0);
  assert.equal(dims.width, 500);
  assert.equal(dims.height, 400); // 800 * (500/1000)
});

test('checkLegibilityWarning: flags degradation when scale or quality is low', () => {
  // Heavy downscale (1000 -> 200 is 0.20 scale, below 0.35 threshold)
  const scaleWarning = checkLegibilityWarning(1000, 200, 0.8);
  assert.equal(scaleWarning.hasWarning, true);
  assert.equal(scaleWarning.isScaleDegraded, true);
  assert.equal(scaleWarning.isQualityDegraded, false);

  // Low quality (0.15 is below 0.25 threshold)
  const qualityWarning = checkLegibilityWarning(500, 450, 0.15);
  assert.equal(qualityWarning.hasWarning, true);
  assert.equal(qualityWarning.isQualityDegraded, true);

  // Normal compression (no warning)
  const normal = checkLegibilityWarning(500, 400, 0.75);
  assert.equal(normal.hasWarning, false);
});

test('findOptimalEncoding: successfully converges within [20 KB, 50 KB]', async () => {
  // Synthetic encoder model: size = width * height * quality * 0.2 bytes
  const encodeFn = async (w, h, q) => {
    const raw = Math.round(w * h * q * 0.2);
    return {
      byteSize: raw,
      data: `mock_jpeg_buffer_${raw}`
    };
  };

  const constraints = {
    minBytes: 20 * BYTES_PER_KB, // 20,480
    maxBytes: 50 * BYTES_PER_KB, // 51,200
    maxWidth: 500,
    maxHeight: 600
  };

  const res = await findOptimalEncoding({
    cropWidth: 800,
    cropHeight: 1000,
    constraints,
    encodeFn
  });

  assert.equal(res.success, true);
  assert.equal(res.status, COMPRESSION_STATUS.SUCCESS);
  assert.ok(res.result.byteSize <= constraints.maxBytes, `Result ${res.result.byteSize} exceeds max`);
  assert.ok(res.result.byteSize >= constraints.minBytes, `Result ${res.result.byteSize} below min`);
  assert.ok(res.result.width <= constraints.maxWidth);
  assert.ok(res.result.height <= constraints.maxHeight);
});

test('findOptimalEncoding: handles impossible constraints cleanly', async () => {
  const encodeFn = async () => ({ byteSize: 30000, data: 'dummy' });

  const res = await findOptimalEncoding({
    cropWidth: 500,
    cropHeight: 500,
    constraints: { minBytes: 50000, maxBytes: 20000 },
    encodeFn
  });

  assert.equal(res.success, false);
  assert.equal(res.status, COMPRESSION_STATUS.IMPOSSIBLE_CONSTRAINTS);
});

test('findOptimalEncoding: detects when image cannot reach minimum byte size', async () => {
  // Synthetic encoder where even full resolution & 100% quality is only 5 KB
  const encodeFn = async () => ({ byteSize: 5 * BYTES_PER_KB, data: 'tiny' });

  const res = await findOptimalEncoding({
    cropWidth: 100,
    cropHeight: 100,
    constraints: { minBytes: 20 * BYTES_PER_KB, maxBytes: 50 * BYTES_PER_KB },
    encodeFn
  });

  assert.equal(res.success, false);
  assert.equal(res.status, COMPRESSION_STATUS.BELOW_MIN_BYTES);
  assert.match(res.message, /below the portal's minimum requirement/);
});

test('findOptimalEncoding: detects when image cannot be compressed below maxBytes', async () => {
  // Synthetic encoder where even lowest quality and scale is 80 KB
  const encodeFn = async () => ({ byteSize: 80 * BYTES_PER_KB, data: 'huge' });

  const res = await findOptimalEncoding({
    cropWidth: 2000,
    cropHeight: 2000,
    constraints: { minBytes: 10 * BYTES_PER_KB, maxBytes: 20 * BYTES_PER_KB },
    encodeFn
  });

  assert.equal(res.success, false);
  assert.equal(res.status, COMPRESSION_STATUS.EXCEEDS_MAX_BYTES);
  assert.match(res.message, /exceeds maximum limit/);
});
