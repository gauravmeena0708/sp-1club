/**
 * Lightweight, zero-dependency PDF 1.4 generator for multi-page document export.
 * Embeds compressed JPEG streams directly via /DCTDecode filter.
 * Preserves exact JPEG bytes without re-compression or quality loss.
 */

/**
 * Converts a JS string to Uint8Array (ASCII/Binary safe for PDF syntax).
 */
function toBytes(str) {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    bytes[i] = str.charCodeAt(i) & 0xff;
  }
  return bytes;
}

/**
 * Concatenates multiple Uint8Arrays.
 */
function concatBuffers(buffers) {
  let totalLength = 0;
  for (const buf of buffers) {
    totalLength += buf.length;
  }
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const buf of buffers) {
    result.set(buf, offset);
    offset += buf.length;
  }
  return result;
}

/**
 * Creates a valid multi-page PDF document from an array of JPEG images.
 * @param {Array<{ jpegBytes: Uint8Array, pixelWidth: number, pixelHeight: number }>} pages
 * @param {Object} [options]
 * @param {number} [options.pageWidthPt=595.28] Standard A4 width in points
 * @param {number} [options.pageHeightPt=841.89] Standard A4 height in points
 * @param {number} [options.marginPt=20] Margin in points
 * @returns {Uint8Array} Binary PDF data
 */
export function createPdfFromImages(pages, options = {}) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('createPdfFromImages requires at least one page.');
  }

  const {
    pageWidthPt = 595.28,  // A4 width
    pageHeightPt = 841.89, // A4 height
    marginPt = 20
  } = options;

  const chunks = [];
  const byteOffsets = [];
  let currentByteOffset = 0;

  function pushChunk(chunk) {
    const bytes = typeof chunk === 'string' ? toBytes(chunk) : chunk;
    chunks.push(bytes);
    currentByteOffset += bytes.length;
  }

  // Header
  pushChunk('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const pageCount = pages.length;
  // Object IDs allocation:
  // 1 0 obj: Catalog
  // 2 0 obj: Pages collection
  // For each page i (0-based):
  //   obj (3 + i*3): Page dictionary
  //   obj (4 + i*3): Content stream (drawing the image)
  //   obj (5 + i*3): Image XObject (/DCTDecode)

  const catalogObjId = 1;
  const pagesObjId = 2;

  // Obj 1: Catalog
  byteOffsets[catalogObjId] = currentByteOffset;
  pushChunk(`${catalogObjId} 0 obj\n<< /Type /Catalog /Pages ${pagesObjId} 0 R >>\nendobj\n`);

  // Build list of page object references
  const pageObjRefs = [];
  for (let i = 0; i < pageCount; i++) {
    const pageObjId = 3 + (i * 3);
    pageObjRefs.push(`${pageObjId} 0 R`);
  }

  // Obj 2: Pages
  byteOffsets[pagesObjId] = currentByteOffset;
  pushChunk(`${pagesObjId} 0 obj\n<< /Type /Pages /Kids [${pageObjRefs.join(' ')}] /Count ${pageCount} >>\nendobj\n`);

  for (let i = 0; i < pageCount; i++) {
    const page = pages[i];
    const pageObjId = 3 + (i * 3);
    const contentObjId = 4 + (i * 3);
    const imageObjId = 5 + (i * 3);

    // Compute image placement fitting within page margins preserving aspect ratio
    const availW = pageWidthPt - (marginPt * 2);
    const availH = pageHeightPt - (marginPt * 2);

    const imgAspect = page.pixelWidth / page.pixelHeight;
    const boxAspect = availW / availH;

    let drawW, drawH;
    if (imgAspect > boxAspect) {
      drawW = availW;
      drawH = availW / imgAspect;
    } else {
      drawH = availH;
      drawW = availH * imgAspect;
    }

    // Center on page
    const drawX = marginPt + ((availW - drawW) / 2);
    const drawY = marginPt + ((availH - drawH) / 2);

    // Obj Page
    byteOffsets[pageObjId] = currentByteOffset;
    pushChunk(
      `${pageObjId} 0 obj\n` +
      `<< /Type /Page /Parent ${pagesObjId} 0 R ` +
      `/MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] ` +
      `/Contents ${contentObjId} 0 R ` +
      `/Resources << /XObject << /Im${i + 1} ${imageObjId} 0 R >> >> >>\n` +
      `endobj\n`
    );

    // Obj Content stream: draws image transformed by cm matrix
    const contentStream = `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm /Im${i + 1} Do Q\n`;
    byteOffsets[contentObjId] = currentByteOffset;
    pushChunk(
      `${contentObjId} 0 obj\n` +
      `<< /Length ${contentStream.length} >>\n` +
      `stream\n${contentStream}endstream\n` +
      `endobj\n`
    );

    // Obj Image XObject
    byteOffsets[imageObjId] = currentByteOffset;
    const imgHeader =
      `${imageObjId} 0 obj\n` +
      `<< /Type /XObject /Subtype /Image ` +
      `/Width ${page.pixelWidth} /Height ${page.pixelHeight} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 ` +
      `/Filter /DCTDecode /Length ${page.jpegBytes.length} >>\n` +
      `stream\n`;

    pushChunk(imgHeader);
    pushChunk(page.jpegBytes);
    pushChunk('\nendstream\nendobj\n');
  }

  // Cross-reference table
  const startXref = currentByteOffset;
  const totalObjects = 2 + (pageCount * 3);

  pushChunk(`xref\n0 ${totalObjects + 1}\n`);
  pushChunk('0000000000 65535 f \n');

  for (let objId = 1; objId <= totalObjects; objId++) {
    const offset = byteOffsets[objId] || 0;
    const offsetStr = String(offset).padStart(10, '0');
    pushChunk(`${offsetStr} 00000 n \n`);
  }

  // Trailer
  pushChunk(
    `trailer\n` +
    `<< /Size ${totalObjects + 1} /Root ${catalogObjId} 0 R >>\n` +
    `startxref\n${startXref}\n%%EOF\n`
  );

  return concatBuffers(chunks);
}
