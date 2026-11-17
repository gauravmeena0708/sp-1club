/**
 * ₹1 Club Main UI Controller
 * Orchestrates DocShrink (Single Image & Multi-Page PDF), ByajKhata (Interest Ledger),
 * and NyotaBahi (Ceremonial Gift Ledger with Phonetic Search).
 */

import { BYTES_PER_KB, COMPRESSION_STATUS } from './core/constants.js';
import { PORTAL_PRESETS, getPresetById } from './core/presets.js';
import { calculateCropBox, findOptimalEncoding, checkLegibilityWarning } from './core/compressor.js';
import { createPdfFromImages } from './core/pdf.js';
import {
  calculateByajLedger,
  paiseToRupees,
  rupeesToPaise,
  DAY_COUNT,
  ALLOCATION,
  RATE_PERIOD
} from './core/byaj_calc.js';
import { NyotaStore } from './core/nyota_store.js';
import { setLang, getLang, t, STRINGS } from './core/i18n.js';

// Navigation Elements
const tabSingle = document.getElementById('tabSingle');
const tabPdf = document.getElementById('tabPdf');
const tabByaj = document.getElementById('tabByaj');
const tabNyota = document.getElementById('tabNyota');

const singleModeView = document.getElementById('singleModeView');
const pdfModeView = document.getElementById('pdfModeView');
const byajModeView = document.getElementById('byajModeView');
const nyotaModeView = document.getElementById('nyotaModeView');
const langToggleBtn = document.getElementById('langToggleBtn');

// DocShrink Single Mode Elements
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const uploadSection = document.getElementById('uploadSection');
const editorSection = document.getElementById('editorSection');
const changeImageBtn = document.getElementById('changeImageBtn');
const rotateBtn = document.getElementById('rotateBtn');
const presetSelect = document.getElementById('presetSelect');
const presetInfo = document.getElementById('presetInfo');
const presetSource = document.getElementById('presetSource');
const presetVerifiedDate = document.getElementById('presetVerifiedDate');
const presetNotes = document.getElementById('presetNotes');
const minSizeInput = document.getElementById('minSizeInput');
const maxSizeInput = document.getElementById('maxSizeInput');
const ratioPills = document.querySelectorAll('.ratio-pill');
const originalPreview = document.getElementById('originalPreview');
const resultPreview = document.getElementById('resultPreview');
const originalMeta = document.getElementById('originalMeta');
const resultMeta = document.getElementById('resultMeta');
const statusBadge = document.getElementById('statusBadge');
const legibilityWarning = document.getElementById('legibilityWarning');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');

// DocShrink PDF Mode Elements
const pdfFileInput = document.getElementById('pdfFileInput');
const pdfDropZone = document.getElementById('pdfDropZone');
const pdfAddBtn = document.getElementById('pdfAddBtn');
const pdfTargetSize = document.getElementById('pdfTargetSize');
const pdfPagesContainer = document.getElementById('pdfPagesContainer');
const pageCountText = document.getElementById('pageCountText');
const pdfThumbnails = document.getElementById('pdfThumbnails');
const clearPdfPagesBtn = document.getElementById('clearPdfPagesBtn');
const pdfStatusBadge = document.getElementById('pdfStatusBadge');
const downloadPdfBtn = document.getElementById('downloadPdfBtn');
const sharePdfBtn = document.getElementById('sharePdfBtn');

// ByajKhata Elements
const byajPrincipal = document.getElementById('byajPrincipal');
const byajRate = document.getElementById('byajRate');
const byajRatePeriod = document.getElementById('byajRatePeriod');
const byajDayCount = document.getElementById('byajDayCount');
const byajStartDate = document.getElementById('byajStartDate');
const byajAsOfDate = document.getElementById('byajAsOfDate');
const byajAllocation = document.getElementById('byajAllocation');
const addRepaymentBtn = document.getElementById('addRepaymentBtn');
const repaymentsList = document.getElementById('repaymentsList');
const calcByajBtn = document.getElementById('calcByajBtn');
const byajResultBox = document.getElementById('byajResultBox');
const byajTotalOutstanding = document.getElementById('byajTotalOutstanding');
const byajRemainingPrincipal = document.getElementById('byajRemainingPrincipal');
const byajUnpaidInterest = document.getElementById('byajUnpaidInterest');
const byajTotalRepaid = document.getElementById('byajTotalRepaid');
const ledgerTableBody = document.getElementById('ledgerTableBody');
const byajDisclaimerText = document.getElementById('byajDisclaimerText');
const shareReceiptBtn = document.getElementById('shareReceiptBtn');

// NyotaBahi Elements
const nyotaEventSelect = document.getElementById('nyotaEventSelect');
const createEventBtn = document.getElementById('createEventBtn');
const nyotaTotalRupees = document.getElementById('nyotaTotalRupees');
const nyotaTotalCount = document.getElementById('nyotaTotalCount');
const nyotaGuestName = document.getElementById('nyotaGuestName');
const nyotaGuestRelative = document.getElementById('nyotaGuestRelative');
const nyotaGuestVillage = document.getElementById('nyotaGuestVillage');
const nyotaGuestAmount = document.getElementById('nyotaGuestAmount');
const addGiftBtn = document.getElementById('addGiftBtn');
const nyotaSearchInput = document.getElementById('nyotaSearchInput');
const nyotaTableBody = document.getElementById('nyotaTableBody');
const shareNyotaListBtn = document.getElementById('shareNyotaListBtn');
const exportBackupBtn = document.getElementById('exportBackupBtn');
const importBackupBtn = document.getElementById('importBackupBtn');
const importBackupInput = document.getElementById('importBackupInput');

// State
let rawImage = null;
let rawFile = null;
let rotationDegrees = 0;
let currentAspectRatio = 3.5 / 4.5;
let currentPresetId = 'ssc_photo';
let currentProcessedBlob = null;
let currentProcessedUrl = null;

let pdfPages = [];
let currentPdfBlob = null;
let currentPdfUrl = null;

let lastByajResult = null;

const nyotaStore = new NyotaStore(typeof window !== 'undefined' ? window.localStorage : null);

// -------------------------------------------------------------
// PWA Service Worker Registration
// -------------------------------------------------------------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}

// -------------------------------------------------------------
// Mode Switching
// -------------------------------------------------------------
function switchMode(mode) {
  tabSingle.classList.remove('active');
  tabPdf.classList.remove('active');
  tabByaj.classList.remove('active');
  tabNyota.classList.remove('active');

  singleModeView.classList.add('hidden');
  pdfModeView.classList.add('hidden');
  byajModeView.classList.add('hidden');
  nyotaModeView.classList.add('hidden');

  if (mode === 'single') {
    tabSingle.classList.add('active');
    singleModeView.classList.remove('hidden');
  } else if (mode === 'pdf') {
    tabPdf.classList.add('active');
    pdfModeView.classList.remove('hidden');
  } else if (mode === 'byaj') {
    tabByaj.classList.add('active');
    byajModeView.classList.remove('hidden');
  } else if (mode === 'nyota') {
    tabNyota.classList.add('active');
    nyotaModeView.classList.remove('hidden');
    refreshNyotaUI();
  }
}

tabSingle.addEventListener('click', () => switchMode('single'));
tabPdf.addEventListener('click', () => switchMode('pdf'));
tabByaj.addEventListener('click', () => switchMode('byaj'));
tabNyota.addEventListener('click', () => switchMode('nyota'));

// -------------------------------------------------------------
// DocShrink: Single Mode
// -------------------------------------------------------------
function populatePresets() {
  presetSelect.innerHTML = '';
  const lang = getLang();

  PORTAL_PRESETS.forEach(preset => {
    const option = document.createElement('option');
    option.value = preset.id;
    option.textContent = lang === 'hi' ? preset.nameHi : preset.nameEn;
    presetSelect.appendChild(option);
  });
  presetSelect.value = currentPresetId;
}

function applyPreset(presetId) {
  currentPresetId = presetId;
  const preset = getPresetById(presetId);
  const lang = getLang();

  if (preset.id === 'custom') {
    presetInfo.classList.add('hidden');
    minSizeInput.disabled = false;
    maxSizeInput.disabled = false;
  } else {
    presetInfo.classList.remove('hidden');
    presetSource.textContent = preset.sourceUrl;
    presetVerifiedDate.textContent = preset.lastVerifiedDate;
    presetNotes.textContent = lang === 'hi' ? preset.notesHi : preset.notesEn;

    minSizeInput.value = Math.round(preset.minBytes / BYTES_PER_KB);
    maxSizeInput.value = Math.round(preset.maxBytes / BYTES_PER_KB);

    if (preset.aspectRatio) {
      currentAspectRatio = preset.aspectRatio;
      updateRatioPillHighlight();
    }
  }

  processCurrentImage();
}

function updateRatioPillHighlight() {
  ratioPills.forEach(pill => {
    const type = pill.dataset.ratio;
    if (type === 'passport' && Math.abs(currentAspectRatio - (3.5 / 4.5)) < 0.05) {
      pill.classList.add('active');
    } else if (type === 'signature' && Math.abs(currentAspectRatio - 2.0) < 0.05) {
      pill.classList.add('active');
    } else if (type === 'square' && Math.abs(currentAspectRatio - 1.0) < 0.05) {
      pill.classList.add('active');
    } else if (type === 'free' && !currentAspectRatio) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });
}

function handleFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    alert('कृपया कोई फ़ोटो या तस्वीर चुनें (Please select an image file).');
    return;
  }

  rawFile = file;
  rotationDegrees = 0;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      rawImage = img;
      uploadSection.classList.add('hidden');
      editorSection.classList.remove('hidden');

      originalPreview.src = e.target.result;
      const sizeKB = (file.size / BYTES_PER_KB).toFixed(1);
      originalMeta.textContent = `${sizeKB} KB • ${img.naturalWidth}×${img.naturalHeight} px`;

      applyPreset(presetSelect.value);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function processCurrentImage() {
  if (!rawImage) return;

  const minKB = parseFloat(minSizeInput.value) || 0;
  const maxKB = parseFloat(maxSizeInput.value) || 100;

  const constraints = {
    minBytes: Math.round(minKB * BYTES_PER_KB),
    maxBytes: Math.round(maxKB * BYTES_PER_KB),
    maxWidth: 1200,
    maxHeight: 1200
  };

  const isRotated90 = (rotationDegrees % 180) !== 0;
  const srcW = isRotated90 ? rawImage.naturalHeight : rawImage.naturalWidth;
  const srcH = isRotated90 ? rawImage.naturalWidth : rawImage.naturalHeight;

  const crop = calculateCropBox(srcW, srcH, currentAspectRatio);

  const encodeFn = (width, height, quality) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      ctx.save();
      if (rotationDegrees !== 0) {
        ctx.translate(width / 2, height / 2);
        ctx.rotate((rotationDegrees * Math.PI) / 180);
        const drawW = isRotated90 ? height : width;
        const drawH = isRotated90 ? width : height;
        ctx.drawImage(rawImage, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.drawImage(
          rawImage,
          crop.x, crop.y, crop.width, crop.height,
          0, 0, width, height
        );
      }
      ctx.restore();

      canvas.toBlob((blob) => {
        resolve({
          byteSize: blob.size,
          blob
        });
      }, 'image/jpeg', quality);
    });
  };

  statusBadge.className = 'status-badge';
  statusBadge.classList.remove('hidden');
  statusBadge.textContent = 'कंप्रेस हो रहा है (Compressing)...';

  try {
    const outcome = await findOptimalEncoding({
      cropWidth: crop.width,
      cropHeight: crop.height,
      constraints,
      encodeFn
    });

    if (outcome.success) {
      const result = outcome.result;
      currentProcessedBlob = result.blob;

      if (currentProcessedUrl) URL.revokeObjectURL(currentProcessedUrl);
      currentProcessedUrl = URL.createObjectURL(result.blob);
      resultPreview.src = currentProcessedUrl;

      const resultKB = (result.byteSize / BYTES_PER_KB).toFixed(1);
      resultMeta.textContent = `${resultKB} KB • ${result.width}×${result.height} px`;

      statusBadge.className = 'status-badge success';
      statusBadge.textContent = `✓ ${t('statusWithinBounds')} (${resultKB} KB)`;

      if (outcome.legibility && outcome.legibility.hasWarning) {
        legibilityWarning.classList.remove('hidden');
      } else {
        legibilityWarning.classList.add('hidden');
      }

      downloadBtn.disabled = false;
      shareBtn.disabled = false;
    } else {
      currentProcessedBlob = null;
      legibilityWarning.classList.add('hidden');
      downloadBtn.disabled = true;
      shareBtn.disabled = true;

      statusBadge.className = 'status-badge error';
      if (outcome.status === COMPRESSION_STATUS.IMPOSSIBLE_CONSTRAINTS) {
        statusBadge.textContent = `✗ ${t('impossibleBoundsError')}`;
      } else if (outcome.status === COMPRESSION_STATUS.BELOW_MIN_BYTES) {
        statusBadge.textContent = `! ${outcome.message}`;
        statusBadge.className = 'status-badge warning';
      } else {
        statusBadge.textContent = `✗ ${outcome.message || t('cannotSatisfyError')}`;
      }
    }
  } catch (err) {
    statusBadge.className = 'status-badge error';
    statusBadge.textContent = `त्रुटि (Error): ${err.message}`;
  }
}

function downloadResult() {
  if (!currentProcessedBlob) return;
  const a = document.createElement('a');
  a.href = currentProcessedUrl;
  const baseName = (rawFile ? rawFile.name.replace(/\.[^/.]+$/, '') : 'document');
  a.download = `${baseName}_compressed_${currentPresetId}.jpg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function shareResult() {
  if (!currentProcessedBlob) return;
  const baseName = (rawFile ? rawFile.name.replace(/\.[^/.]+$/, '') : 'document');
  const fileName = `${baseName}_docshrink.jpg`;
  const file = new File([currentProcessedBlob], fileName, { type: 'image/jpeg' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: 'DocShrink Image',
        text: 'DocShrink (कागज़-सुधार) द्वारा तैयार फ़ोटो'
      });
    } catch (err) {
      if (err.name !== 'AbortError') downloadResult();
    }
  } else {
    downloadResult();
  }
}

// -------------------------------------------------------------
// DocShrink: PDF Mode
// -------------------------------------------------------------
function handlePdfFiles(fileList) {
  if (!fileList || fileList.length === 0) return;
  const imageFiles = Array.from(fileList).filter(f => f.type.startsWith('image/'));
  if (imageFiles.length === 0) {
    alert('कृपया केवल छवि (फ़ोटो) फ़ाइलें चुनें।');
    return;
  }

  let loaded = 0;
  imageFiles.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        pdfPages.push({
          file,
          img,
          dataUrl: e.target.result,
          width: img.naturalWidth,
          height: img.naturalHeight
        });
        loaded++;
        if (loaded === imageFiles.length) {
          renderPdfPages();
          buildPdfDocument();
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderPdfPages() {
  pdfThumbnails.innerHTML = '';
  if (pdfPages.length === 0) {
    pdfPagesContainer.classList.add('hidden');
    downloadPdfBtn.disabled = true;
    sharePdfBtn.disabled = true;
    pdfStatusBadge.classList.add('hidden');
    return;
  }

  pdfPagesContainer.classList.remove('hidden');
  pageCountText.textContent = `${pdfPages.length} ${getLang() === 'hi' ? 'पृष्ठ' : 'pages'}`;

  pdfPages.forEach((page, index) => {
    const card = document.createElement('div');
    card.className = 'thumb-card';

    const img = document.createElement('img');
    img.src = page.dataUrl;
    img.alt = `Page ${index + 1}`;

    const label = document.createElement('div');
    label.className = 'thumb-label';
    label.textContent = `पृष्ठ ${index + 1}`;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'thumb-remove';
    removeBtn.textContent = '✕';
    removeBtn.title = 'हटाएं';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      pdfPages.splice(index, 1);
      renderPdfPages();
      buildPdfDocument();
    });

    card.appendChild(img);
    card.appendChild(label);
    card.appendChild(removeBtn);
    pdfThumbnails.appendChild(card);
  });
}

async function buildPdfDocument() {
  if (pdfPages.length === 0) return;

  pdfStatusBadge.className = 'status-badge';
  pdfStatusBadge.classList.remove('hidden');
  pdfStatusBadge.textContent = 'PDF तैयार हो रही है (Generating PDF)...';

  const targetMaxKB = parseInt(pdfTargetSize.value, 10) || 500;
  const targetMaxBytes = targetMaxKB * BYTES_PER_KB;
  const totalBudget = targetMaxBytes * 0.85;
  const perPageBudget = Math.max(15 * BYTES_PER_KB, Math.floor(totalBudget / pdfPages.length));

  const encodedPages = [];

  for (const page of pdfPages) {
    const canvas = document.createElement('canvas');
    const maxDim = 1200;
    let w = page.width;
    let h = page.height;
    if (w > maxDim || h > maxDim) {
      if (w > h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(page.img, 0, 0, w, h);

    let q = 0.85;
    let blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q));
    if (blob.size > perPageBudget) {
      q = Math.max(0.2, (perPageBudget / blob.size) * 0.8);
      blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q));
    }

    const arrayBuffer = await blob.arrayBuffer();
    encodedPages.push({
      jpegBytes: new Uint8Array(arrayBuffer),
      pixelWidth: w,
      pixelHeight: h
    });
  }

  try {
    const pdfBytes = createPdfFromImages(encodedPages);
    if (currentPdfUrl) URL.revokeObjectURL(currentPdfUrl);

    currentPdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    currentPdfUrl = URL.createObjectURL(currentPdfBlob);

    const pdfSizeKB = (currentPdfBlob.size / BYTES_PER_KB).toFixed(1);
    pdfStatusBadge.className = 'status-badge success';
    pdfStatusBadge.textContent = `✓ ${t('pdfReadyBadge')} (${pdfSizeKB} KB • ${pdfPages.length} पृष्ठ)`;

    downloadPdfBtn.disabled = false;
    sharePdfBtn.disabled = false;
  } catch (err) {
    pdfStatusBadge.className = 'status-badge error';
    pdfStatusBadge.textContent = `त्रुटि (Error): ${err.message}`;
    downloadPdfBtn.disabled = true;
    sharePdfBtn.disabled = true;
  }
}

function downloadPdf() {
  if (!currentPdfBlob) return;
  const a = document.createElement('a');
  a.href = currentPdfUrl;
  a.download = `documents_${pdfPages.length}pages_docshrink.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function sharePdf() {
  if (!currentPdfBlob) return;
  const fileName = `documents_${pdfPages.length}pages_docshrink.pdf`;
  const file = new File([currentPdfBlob], fileName, { type: 'application/pdf' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: 'Document PDF',
        text: 'DocShrink (कागज़-सुधार) द्वारा तैयार दस्तावेज़ PDF'
      });
    } catch (err) {
      if (err.name !== 'AbortError') downloadPdf();
    }
  } else {
    downloadPdf();
  }
}

// -------------------------------------------------------------
// ByajKhata Logic
// -------------------------------------------------------------
function initByajDates() {
  const today = new Date().toISOString().split('T')[0];
  if (!byajAsOfDate.value) {
    byajAsOfDate.value = today;
  }
}

function addRepaymentRow(dateVal = '', amountVal = '') {
  const row = document.createElement('div');
  row.className = 'repayment-row';

  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.className = 'form-input rep-date';
  dateInput.value = dateVal || new Date().toISOString().split('T')[0];

  const amountInput = document.createElement('input');
  amountInput.type = 'number';
  amountInput.className = 'form-input rep-amount';
  amountInput.min = '1';
  amountInput.step = '100';
  amountInput.placeholder = '₹ भुगतान राशि';
  amountInput.value = amountVal;

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn btn-outline btn-small';
  removeBtn.style.color = 'var(--danger)';
  removeBtn.textContent = '✕';
  removeBtn.addEventListener('click', () => row.remove());

  row.appendChild(dateInput);
  row.appendChild(amountInput);
  row.appendChild(removeBtn);
  repaymentsList.appendChild(row);
}

function calculateByaj() {
  const principal = parseFloat(byajPrincipal.value) || 0;
  const rate = parseFloat(byajRate.value) || 0;
  const ratePeriod = byajRatePeriod.value;
  const dayCount = byajDayCount.value;
  const startDate = byajStartDate.value;
  const asOfDate = byajAsOfDate.value;
  const allocation = byajAllocation.value;

  if (principal <= 0) {
    alert('कृपया मान्य मूलधन दर्ज करें।');
    return;
  }
  if (!startDate) {
    alert('कृपया ऋण दिनांक दर्ज करें।');
    return;
  }

  const repaymentRows = repaymentsList.querySelectorAll('.repayment-row');
  const repayments = [];
  repaymentRows.forEach(row => {
    const d = row.querySelector('.rep-date').value;
    const a = parseFloat(row.querySelector('.rep-amount').value) || 0;
    if (d && a > 0) {
      repayments.push({ date: d, amountRupees: a });
    }
  });

  try {
    const result = calculateByajLedger({
      principalRupees: principal,
      startDate,
      asOfDate,
      rate,
      ratePeriod,
      dayCount,
      allocation,
      repayments
    });

    lastByajResult = result;
    renderByajResult(result);
  } catch (err) {
    alert(`त्रुटि (Error): ${err.message}`);
  }
}

function renderByajResult(result) {
  byajResultBox.classList.remove('hidden');
  const { summary, assumptions, ledger } = result;

  byajTotalOutstanding.textContent = summary.totalOutstandingRupees;
  byajRemainingPrincipal.textContent = summary.currentPrincipalRupees;
  byajUnpaidInterest.textContent = summary.unpaidInterestRupees;
  byajTotalRepaid.textContent = paiseToRupees(summary.totalRepaymentsPaise);

  byajDisclaimerText.textContent = assumptions.legalNotice;

  ledgerTableBody.innerHTML = '';
  ledger.forEach(entry => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${entry.dateStr}</td>
      <td>${entry.description}</td>
      <td>${paiseToRupees(entry.amountPaise)}</td>
      <td>${paiseToRupees(entry.principalPaise)}</td>
      <td><strong>${paiseToRupees(entry.balancePaise)}</strong></td>
    `;
    ledgerTableBody.appendChild(tr);
  });
}

function shareByajStatement() {
  if (!lastByajResult) return;
  const { summary, assumptions } = lastByajResult;

  const text = `*₹1 Club — ब्याज-खाता हिसाब पर्ची*
-----------------------------
ऋण दिनांक: ${assumptions.startDate}
हिसाब दिनांक: ${assumptions.asOfDate}
दर: ${assumptions.quotedRate}% (${assumptions.ratePeriod === 'PER_MONTH' ? 'प्रतिमाह' : 'वार्षिक'})
नियम: ${assumptions.allocation === 'INTEREST_FIRST' ? 'पहिले ब्याज फिर मूलधन' : 'पहिले मूलधन'}
-----------------------------
मूलधन: ${summary.initialPrincipalRupees}
कुल भुगतान: ${paiseToRupees(summary.totalRepaymentsPaise)}
शेष मूलधन: ${summary.currentPrincipalRupees}
उपार्जित ब्याज: ${summary.unpaidInterestRupees}
*कुल देय राशि: ${summary.totalOutstandingRupees}*
-----------------------------
(नोट: यह गणना केवल जांच व आपसी समझ हेतु एक सहायक टूल है।)`;

  if (navigator.share) {
    navigator.share({
      title: 'ByajKhata Statement',
      text
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).then(() => {
      alert('हिसाब पर्ची कॉपी हो गई है! अब आप इसे WhatsApp पर पेस्ट कर सकते हैं।');
    });
  }
}

// -------------------------------------------------------------
// NyotaBahi (न्योता-बही) Logic
// -------------------------------------------------------------
function refreshNyotaUI() {
  // Ensure at least one event exists
  if (nyotaStore.events.length === 0) {
    nyotaStore.createEvent({ name: 'विवाह समारोह' });
  }

  // Populate events select
  nyotaEventSelect.innerHTML = '';
  nyotaStore.events.forEach(evt => {
    const opt = document.createElement('option');
    opt.value = evt.id;
    opt.textContent = `${evt.name} (${evt.date || ''})`;
    nyotaEventSelect.appendChild(opt);
  });

  renderNyotaGifts();
}

function renderNyotaGifts() {
  const eventId = nyotaEventSelect.value;
  if (!eventId) return;

  const query = nyotaSearchInput.value || '';
  const gifts = nyotaStore.searchGifts(eventId, query);
  const summary = nyotaStore.getEventSummary(eventId);

  nyotaTotalRupees.textContent = summary.totalRupees;
  nyotaTotalCount.textContent = String(summary.count);

  nyotaTableBody.innerHTML = '';
  if (gifts.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="5" style="text-align:center; color: var(--text-muted);">कोई प्रविष्टि नहीं मिली।</td>`;
    nyotaTableBody.appendChild(tr);
    return;
  }

  gifts.forEach((g, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><strong>${g.name}</strong></td>
      <td>${g.relative || '-'}</td>
      <td>${g.village || '-'}</td>
      <td><span style="color: var(--primary); font-weight:700;">${paiseToRupees(g.amountPaise)}</span></td>
    `;
    nyotaTableBody.appendChild(tr);
  });
}

function handleAddGift() {
  const eventId = nyotaEventSelect.value;
  const name = nyotaGuestName.value.trim();
  const relative = nyotaGuestRelative.value.trim();
  const village = nyotaGuestVillage.value.trim();
  const amount = parseFloat(nyotaGuestAmount.value) || 0;

  if (!name) {
    alert('कृपया अतिथि का नाम दर्ज करें।');
    return;
  }
  if (amount <= 0) {
    alert('कृपया मान्य न्योता राशि दर्ज करें।');
    return;
  }

  nyotaStore.addGift({
    eventId,
    name,
    relative,
    village,
    amountRupees: amount
  });

  // Reset fields for rapid entry
  nyotaGuestName.value = '';
  nyotaGuestRelative.value = '';
  nyotaGuestName.focus();

  renderNyotaGifts();
}

function handleCreateEvent() {
  const name = prompt('नए अवसर/कार्यक्रम का नाम दर्ज करें (जैसे: पिंकी का विवाह):');
  if (name && name.trim()) {
    const evt = nyotaStore.createEvent({ name: name.trim() });
    refreshNyotaUI();
    nyotaEventSelect.value = evt.id;
    renderNyotaGifts();
  }
}

function shareNyotaList() {
  const eventId = nyotaEventSelect.value;
  const text = nyotaStore.exportShareableText(eventId);
  if (!text) return;

  if (navigator.share) {
    navigator.share({
      title: 'NyotaBahi Statement',
      text
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).then(() => {
      alert('न्योता सूची कॉपी हो गई है! अब आप इसे WhatsApp पर पेस्ट कर सकते हैं।');
    });
  }
}

function exportNyotaBackup() {
  const data = nyotaStore.exportJson();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nyota_bahi_backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importNyotaBackup(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      const res = nyotaStore.importJson(data);

      let msg = `बैकअप सफलतापूर्वक जुड़ गया!\n- नए कार्यक्रम: ${res.importedEventsCount}\n- नए न्योते: ${res.importedGiftsCount}`;
      if (res.potentialDuplicates.length > 0) {
        msg += `\n\n⚠️ ध्यान दें: ${res.potentialDuplicates.length} संभावित डुप्लीकेट प्रविष्टियां मिली हैं (समान नाम, गाँव व राशि)। इन्हें सुरक्षित रखा गया है, कृपया जांच लें।`;
      }
      alert(msg);
      refreshNyotaUI();
    } catch (err) {
      alert(`बैकअप पढ़ने में त्रुटि: ${err.message}`);
    }
  };
  reader.readAsText(file);
}

// -------------------------------------------------------------
// Bilingual Switching
// -------------------------------------------------------------
function applyLanguage(lang) {
  setLang(lang);
  langToggleBtn.textContent = lang === 'hi' ? 'English' : 'हिंदी';

  document.getElementById('appTitle').textContent = t('appTitle');
  document.getElementById('offlineBadgeText').textContent = t('offlineBadge');
  document.getElementById('tabSingle').textContent = t('modeSingle');
  document.getElementById('tabPdf').textContent = t('modePdf');
  document.getElementById('tabByaj').textContent = t('modeByaj');
  document.getElementById('tabNyota').textContent = t('modeNyota');

  // DocShrink
  document.getElementById('pickTitle').textContent = t('pickTitle');
  document.getElementById('pickSubtitle').textContent = t('pickSubtitle');
  document.getElementById('chooseFileBtn').textContent = t('pickImageTitle');
  document.getElementById('changeImageBtn').textContent = t('changeImage');
  document.getElementById('rotateBtn').textContent = `↻ ${t('rotateBtn')}`;
  document.getElementById('presetLabel').textContent = t('presetLabel');
  document.getElementById('sourceAttrLabel').textContent = t('sourceAttribution');
  document.getElementById('lastVerifiedLabel').textContent = t('lastVerified');
  document.getElementById('minSizeLabel').textContent = t('minSizeLabel');
  document.getElementById('maxSizeLabel').textContent = t('maxSizeLabel');
  document.getElementById('cropLabel').textContent = t('cropLabel');
  document.getElementById('btnRatioPassport').textContent = t('cropPassport');
  document.getElementById('btnRatioSignature').textContent = t('cropSignature');
  document.getElementById('btnRatioSquare').textContent = t('cropSquare');
  document.getElementById('btnRatioFree').textContent = t('cropFree');
  document.getElementById('originalLabel').textContent = t('originalLabel');
  document.getElementById('compressedLabel').textContent = t('compressedLabel');
  document.getElementById('legibilityTitle').textContent = t('legibilityWarningTitle');
  document.getElementById('legibilityText').textContent = t('legibilityWarningText');
  document.getElementById('downloadBtn').textContent = t('downloadBtn');
  document.getElementById('shareBtn').textContent = t('shareBtn');
  document.getElementById('pdfTargetSizeLabel').textContent = t('pdfTargetSizeLabel');
  document.getElementById('pdfAddBtn').textContent = t('addPageBtn');
  document.getElementById('downloadPdfBtn').textContent = t('downloadPdfBtn');
  document.getElementById('sharePdfBtn').textContent = t('sharePdfBtn');

  // ByajKhata
  document.getElementById('byajHeaderTitle').textContent = t('byajTitle');
  document.getElementById('byajHeaderSubtitle').textContent = t('byajSubtitle');
  document.getElementById('principalLabel').textContent = t('principalLabel');
  document.getElementById('rateLabel').textContent = t('rateLabel');
  document.getElementById('rateUnitLabel').textContent = t('rateUnitLabel');
  document.getElementById('dayCountLabel').textContent = t('dayCountLabel');
  document.getElementById('startDateLabel').textContent = t('startDateLabel');
  document.getElementById('asOfDateLabel').textContent = t('asOfDateLabel');
  document.getElementById('allocationLabel').textContent = t('allocationLabel');
  document.getElementById('repaymentsTitle').textContent = t('repaymentsTitle');
  document.getElementById('addRepaymentBtn').textContent = t('addRepaymentBtn');
  document.getElementById('calcByajBtn').textContent = t('calcByajBtn');
  document.getElementById('totalOutstandingLabel').textContent = t('totalOutstanding');
  document.getElementById('remainingPrincipalLabel').textContent = t('remainingPrincipal');
  document.getElementById('unpaidInterestLabel').textContent = t('unpaidInterest');
  document.getElementById('totalRepaidLabel').textContent = t('totalRepaid');
  document.getElementById('shareReceiptBtn').textContent = t('shareReceiptBtn');

  // NyotaBahi
  document.getElementById('nyotaHeaderTitle').textContent = t('nyotaTitle');
  document.getElementById('nyotaHeaderSubtitle').textContent = t('nyotaSubtitle');
  document.getElementById('eventLabel').textContent = t('eventLabel');
  document.getElementById('createEventBtn').textContent = t('createEventBtn');
  document.getElementById('guestNameLabel').textContent = t('guestNameLabel');
  document.getElementById('guestRelativeLabel').textContent = t('guestRelativeLabel');
  document.getElementById('guestVillageLabel').textContent = t('guestVillageLabel');
  document.getElementById('guestAmountLabel').textContent = t('guestAmountLabel');
  document.getElementById('addGiftBtn').textContent = t('addGiftBtn');
  document.getElementById('nyotaSearchInput').placeholder = t('searchPlaceholder');
  document.getElementById('totalEntriesLabel').textContent = t('totalEntriesLabel');
  document.getElementById('totalAmountLabel').textContent = t('totalAmountLabel');
  document.getElementById('exportBackupBtn').textContent = t('exportBackupBtn');
  document.getElementById('importBackupBtn').textContent = t('importBackupBtn');
  document.getElementById('shareNyotaListBtn').textContent = t('shareNyotaListBtn');

  populatePresets();
  const currentPreset = getPresetById(currentPresetId);
  presetNotes.textContent = lang === 'hi' ? currentPreset.notesHi : currentPreset.notesEn;

  if (pdfPages.length > 0) renderPdfPages();
  if (lastByajResult) renderByajResult(lastByajResult);
  refreshNyotaUI();
}

// -------------------------------------------------------------
// Event Listeners - Single Mode
// -------------------------------------------------------------
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') fileInput.click();
});
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.style.borderColor = '#15803d';
});
dropZone.addEventListener('dragleave', () => {
  dropZone.style.borderColor = '#94a3b8';
});
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.style.borderColor = '#94a3b8';
  if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
});

changeImageBtn.addEventListener('click', () => fileInput.click());
rotateBtn.addEventListener('click', () => {
  rotationDegrees = (rotationDegrees + 90) % 360;
  processCurrentImage();
});
presetSelect.addEventListener('change', (e) => applyPreset(e.target.value));

minSizeInput.addEventListener('input', () => {
  if (currentPresetId !== 'custom') {
    presetSelect.value = 'custom';
    currentPresetId = 'custom';
    presetInfo.classList.add('hidden');
  }
  processCurrentImage();
});

maxSizeInput.addEventListener('input', () => {
  if (currentPresetId !== 'custom') {
    presetSelect.value = 'custom';
    currentPresetId = 'custom';
    presetInfo.classList.add('hidden');
  }
  processCurrentImage();
});

ratioPills.forEach(pill => {
  pill.addEventListener('click', () => {
    const type = pill.dataset.ratio;
    if (type === 'passport') currentAspectRatio = 3.5 / 4.5;
    else if (type === 'signature') currentAspectRatio = 2.0;
    else if (type === 'square') currentAspectRatio = 1.0;
    else if (type === 'free') currentAspectRatio = null;

    updateRatioPillHighlight();
    processCurrentImage();
  });
});

downloadBtn.addEventListener('click', downloadResult);
shareBtn.addEventListener('click', shareResult);

// -------------------------------------------------------------
// Event Listeners - PDF Mode
// -------------------------------------------------------------
pdfDropZone.addEventListener('click', () => pdfFileInput.click());
pdfAddBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  pdfFileInput.click();
});
pdfFileInput.addEventListener('change', (e) => {
  handlePdfFiles(e.target.files);
  pdfFileInput.value = '';
});
pdfDropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  pdfDropZone.style.borderColor = '#15803d';
});
pdfDropZone.addEventListener('dragleave', () => {
  pdfDropZone.style.borderColor = '#94a3b8';
});
pdfDropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  pdfDropZone.style.borderColor = '#94a3b8';
  handlePdfFiles(e.dataTransfer.files);
});
clearPdfPagesBtn.addEventListener('click', () => {
  pdfPages = [];
  renderPdfPages();
});
pdfTargetSize.addEventListener('change', () => {
  if (pdfPages.length > 0) buildPdfDocument();
});
downloadPdfBtn.addEventListener('click', downloadPdf);
sharePdfBtn.addEventListener('click', sharePdf);

// -------------------------------------------------------------
// Event Listeners - ByajKhata
// -------------------------------------------------------------
addRepaymentBtn.addEventListener('click', () => addRepaymentRow());
calcByajBtn.addEventListener('click', calculateByaj);
shareReceiptBtn.addEventListener('click', shareByajStatement);

// -------------------------------------------------------------
// Event Listeners - NyotaBahi
// -------------------------------------------------------------
nyotaEventSelect.addEventListener('change', () => renderNyotaGifts());
createEventBtn.addEventListener('click', handleCreateEvent);
addGiftBtn.addEventListener('click', handleAddGift);
nyotaSearchInput.addEventListener('input', () => renderNyotaGifts());
shareNyotaListBtn.addEventListener('click', shareNyotaList);
exportBackupBtn.addEventListener('click', exportNyotaBackup);
importBackupBtn.addEventListener('click', () => importBackupInput.click());
importBackupInput.addEventListener('change', importNyotaBackup);

// -------------------------------------------------------------
// Global Actions
// -------------------------------------------------------------
langToggleBtn.addEventListener('click', () => {
  applyLanguage(getLang() === 'hi' ? 'en' : 'hi');
});

// Initialization
populatePresets();
initByajDates();
applyLanguage('hi');
