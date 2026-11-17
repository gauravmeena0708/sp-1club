/**
 * DocShrink UI Controller
 * Orchestrates offline image loading, aspect ratio cropping, deterministic compression,
 * postcondition validation, and direct local saving/sharing.
 */

import { BYTES_PER_KB, COMPRESSION_STATUS } from './core/constants.js';
import { PORTAL_PRESETS, getPresetById } from './core/presets.js';
import { calculateCropBox, findOptimalEncoding, checkLegibilityWarning } from './core/compressor.js';
import { setLang, getLang, t, STRINGS } from './core/i18n.js';

// DOM References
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
const langToggleBtn = document.getElementById('langToggleBtn');

// State
let rawImage = null; // HTMLImageElement
let rawFile = null;  // File object
let rotationDegrees = 0;
let currentAspectRatio = 3.5 / 4.5; // Default passport
let currentPresetId = 'ssc_photo';
let currentProcessedBlob = null;
let currentProcessedUrl = null;

// Populate Preset Dropdown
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

// Update Preset Metadata & Inputs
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

    // Apply aspect ratio if defined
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

// Image Loader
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

      // Update original preview and meta
      originalPreview.src = e.target.result;
      const sizeKB = (file.size / BYTES_PER_KB).toFixed(1);
      originalMeta.textContent = `${sizeKB} KB • ${img.naturalWidth}×${img.naturalHeight} px`;

      // Trigger initial processing
      applyPreset(presetSelect.value);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Processing Core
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

  // Determine rotated source dimensions
  const isRotated90 = (rotationDegrees % 180) !== 0;
  const srcW = isRotated90 ? rawImage.naturalHeight : rawImage.naturalWidth;
  const srcH = isRotated90 ? rawImage.naturalWidth : rawImage.naturalHeight;

  // Compute crop bounds
  const crop = calculateCropBox(srcW, srcH, currentAspectRatio);

  // Concrete offscreen canvas encoder
  const encodeFn = (width, height, quality) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      ctx.save();
      // Handle rotation and cropping
      if (rotationDegrees !== 0) {
        ctx.translate(width / 2, height / 2);
        ctx.rotate((rotationDegrees * Math.PI) / 180);
        // Map back to unrotated coordinates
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

      if (currentProcessedUrl) {
        URL.revokeObjectURL(currentProcessedUrl);
      }
      currentProcessedUrl = URL.createObjectURL(result.blob);
      resultPreview.src = currentProcessedUrl;

      const resultKB = (result.byteSize / BYTES_PER_KB).toFixed(1);
      resultMeta.textContent = `${resultKB} KB • ${result.width}×${result.height} px`;

      statusBadge.className = 'status-badge success';
      statusBadge.textContent = `✓ ${t('statusWithinBounds')} (${resultKB} KB)`;

      // Legibility Warning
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

// Download Handler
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

// Web Share API Handler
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
      if (err.name !== 'AbortError') {
        downloadResult();
      }
    }
  } else {
    // Fallback directly to download if Web Share is not supported
    downloadResult();
  }
}

// Language Switching
function applyLanguage(lang) {
  setLang(lang);
  langToggleBtn.textContent = lang === 'hi' ? 'English' : 'हिंदी';

  // Update text content
  document.getElementById('appTitle').textContent = t('appTitle');
  document.getElementById('offlineBadgeText').textContent = t('offlineBadge');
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

  populatePresets();
  const currentPreset = getPresetById(currentPresetId);
  presetNotes.textContent = lang === 'hi' ? currentPreset.notesHi : currentPreset.notesEn;
}

// Event Listeners
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    fileInput.click();
  }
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
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleFile(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    handleFile(e.target.files[0]);
  }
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

langToggleBtn.addEventListener('click', () => {
  applyLanguage(getLang() === 'hi' ? 'en' : 'hi');
});

// Initialization
populatePresets();
applyLanguage('hi');
