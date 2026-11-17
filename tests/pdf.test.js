import test from 'node:test';
import assert from 'node:assert/strict';
import { createPdfFromImages } from '../src/core/pdf.js';

test('createPdfFromImages: generates valid single-page PDF', () => {
  // Synthetic dummy JPEG bytes (minimal valid JPEG header marker FF D8 ... FF D9)
  const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);

  const pdfBytes = createPdfFromImages([
    { jpegBytes: dummyJpeg, pixelWidth: 400, pixelHeight: 600 }
  ]);

  assert.ok(pdfBytes instanceof Uint8Array, 'Must return Uint8Array');
  assert.ok(pdfBytes.length > dummyJpeg.length, 'PDF size must be larger than payload');

  const pdfText = new TextDecoder('latin1').decode(pdfBytes);

  assert.ok(pdfText.startsWith('%PDF-1.4'), 'Must start with %PDF-1.4 header');
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'), 'Must terminate with %%EOF');
  assert.ok(pdfText.includes('/Type /Catalog'), 'Must contain Catalog');
  assert.ok(pdfText.includes('/Type /Pages'), 'Must contain Pages collection');
  assert.ok(pdfText.includes('/Count 1'), 'Must report Count 1 for single page');
  assert.ok(pdfText.includes('/Filter /DCTDecode'), 'Must specify /DCTDecode for JPEG');
  assert.ok(pdfText.includes('/Width 400'), 'Must contain image width');
  assert.ok(pdfText.includes('/Height 600'), 'Must contain image height');
  assert.ok(pdfText.includes('startxref'), 'Must contain startxref pointer');
});

test('createPdfFromImages: generates valid multi-page PDF with correct object indexing', () => {
  const dummyJpeg1 = new Uint8Array([0xff, 0xd8, 0x01, 0x02, 0xff, 0xd9]);
  const dummyJpeg2 = new Uint8Array([0xff, 0xd8, 0x03, 0x04, 0xff, 0xd9]);

  const pdfBytes = createPdfFromImages([
    { jpegBytes: dummyJpeg1, pixelWidth: 300, pixelHeight: 400 },
    { jpegBytes: dummyJpeg2, pixelWidth: 600, pixelHeight: 800 }
  ]);

  const pdfText = new TextDecoder('latin1').decode(pdfBytes);

  assert.ok(pdfText.includes('/Count 2'), 'Must report Count 2 for two pages');
  assert.ok(pdfText.includes('/Im1'), 'Must reference /Im1');
  assert.ok(pdfText.includes('/Im2'), 'Must reference /Im2');

  // Verify cross-reference table contains expected number of objects: 2 + 2*3 = 8 objects (+ object 0 = 9 entries)
  assert.ok(pdfText.includes('xref\n0 9'), 'Cross reference table must have 9 entries');
});

test('createPdfFromImages: throws error on empty or invalid page list', () => {
  assert.throws(() => {
    createPdfFromImages([]);
  }, /requires at least one page/);

  assert.throws(() => {
    createPdfFromImages(null);
  }, /requires at least one page/);
});
