/**
 * Deterministic image constraint & compression engine for DocShrink (कागज़-सुधार).
 * Designed for pure offline execution with explicit verification of postconditions.
 */

import {
  BYTES_PER_KB,
  QUALITY_BOUNDS,
  DOWNSCALE_BOUNDS,
  COMPRESSION_STATUS
} from './constants.js';

/**
 * Validates requested size and dimension constraints.
 * Returns { valid: true } or { valid: false, status, message }.
 */
export function validateConstraints(constraints) {
  if (!constraints) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.INVALID_INPUT,
      message: 'Constraints object is required.'
    };
  }

  const { minBytes = 0, maxBytes, maxWidth, maxHeight } = constraints;

  if (typeof maxBytes !== 'number' || isNaN(maxBytes) || maxBytes <= 0) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.INVALID_INPUT,
      message: 'maxBytes must be a positive number.'
    };
  }

  if (typeof minBytes !== 'number' || isNaN(minBytes) || minBytes < 0) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.INVALID_INPUT,
      message: 'minBytes cannot be negative.'
    };
  }

  if (minBytes > maxBytes) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.IMPOSSIBLE_CONSTRAINTS,
      message: `Impossible constraints: minBytes (${minBytes}) exceeds maxBytes (${maxBytes}).`
    };
  }

  if (maxWidth !== undefined && (typeof maxWidth !== 'number' || maxWidth <= 0)) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.INVALID_INPUT,
      message: 'maxWidth must be greater than zero.'
    };
  }

  if (maxHeight !== undefined && (typeof maxHeight !== 'number' || maxHeight <= 0)) {
    return {
      valid: false,
      status: COMPRESSION_STATUS.INVALID_INPUT,
      message: 'maxHeight must be greater than zero.'
    };
  }

  return { valid: true };
}

/**
 * Computes centered crop box within source dimensions for a given aspect ratio.
 */
export function calculateCropBox(sourceWidth, sourceHeight, targetAspectRatio) {
  if (!targetAspectRatio || targetAspectRatio <= 0) {
    return { x: 0, y: 0, width: sourceWidth, height: sourceHeight };
  }

  const sourceAspect = sourceWidth / sourceHeight;
  let cropWidth, cropHeight;

  if (sourceAspect > targetAspectRatio) {
    // Source is wider than target aspect ratio: crop sides
    cropHeight = sourceHeight;
    cropWidth = Math.round(sourceHeight * targetAspectRatio);
  } else {
    // Source is taller than target aspect ratio: crop top/bottom
    cropWidth = sourceWidth;
    cropHeight = Math.round(sourceWidth / targetAspectRatio);
  }

  // Ensure within source bounds
  cropWidth = Math.min(cropWidth, sourceWidth);
  cropHeight = Math.min(cropHeight, sourceHeight);

  const x = Math.max(0, Math.round((sourceWidth - cropWidth) / 2));
  const y = Math.max(0, Math.round((sourceHeight - cropHeight) / 2));

  return { x, y, width: cropWidth, height: cropHeight };
}

/**
 * Calculates target pixel dimensions adhering to maxWidth/maxHeight and scale factor.
 */
export function calculateTargetDimensions(cropWidth, cropHeight, maxWidth, maxHeight, scale = 1.0) {
  let targetW = cropWidth * scale;
  let targetH = cropHeight * scale;

  // Fit within maximum pixel limits if specified
  if (maxWidth && targetW > maxWidth) {
    const ratio = maxWidth / targetW;
    targetW = maxWidth;
    targetH = targetH * ratio;
  }

  if (maxHeight && targetH > maxHeight) {
    const ratio = maxHeight / targetH;
    targetH = maxHeight;
    targetW = targetW * ratio;
  }

  return {
    width: Math.max(1, Math.round(targetW)),
    height: Math.max(1, Math.round(targetH))
  };
}

/**
 * Evaluates whether image downsampling or compression causes significant legibility degradation.
 */
export function checkLegibilityWarning(originalWidth, finalWidth, finalQuality) {
  const scaleRatio = finalWidth / originalWidth;
  const isScaleDegraded = scaleRatio < DOWNSCALE_BOUNDS.LEGIBILITY_SCALE_THRESHOLD;
  const isQualityDegraded = finalQuality < QUALITY_BOUNDS.LEGIBILITY_THRESHOLD;

  return {
    hasWarning: isScaleDegraded || isQualityDegraded,
    scaleRatio,
    finalQuality,
    isScaleDegraded,
    isQualityDegraded
  };
}

/**
 * Deterministic search loop over dimensions and quality to achieve target byte bounds.
 * encodeFn(width, height, quality) -> Promise<{ byteSize, data }>
 */
export async function findOptimalEncoding({
  cropWidth,
  cropHeight,
  constraints,
  encodeFn,
  maxIterations = 10
}) {
  const validation = validateConstraints(constraints);
  if (!validation.valid) {
    return {
      success: false,
      status: validation.status,
      message: validation.message
    };
  }

  const { minBytes = 0, maxBytes, maxWidth, maxHeight } = constraints;

  // Discrete scale steps to try if quality reduction alone cannot satisfy bounds
  const scaleSteps = [1.0, 0.85, 0.70, 0.55, 0.40, 0.25];

  let bestResult = null;
  let smallestOvershoot = null;

  for (const scale of scaleSteps) {
    const dims = calculateTargetDimensions(cropWidth, cropHeight, maxWidth, maxHeight, scale);

    // First check high quality at this scale
    const highQ = await encodeFn(dims.width, dims.height, QUALITY_BOUNDS.MAX);
    if (highQ.byteSize <= maxBytes && highQ.byteSize >= minBytes) {
      bestResult = {
        ...highQ,
        width: dims.width,
        height: dims.height,
        quality: QUALITY_BOUNDS.MAX,
        scale
      };
      break;
    }

    // If at 100% quality it's already below minBytes, test if minimum bound is violated
    if (highQ.byteSize < minBytes) {
      // Even highest quality at this scale is below minBytes.
      // Scaling down further would only reduce byteSize more.
      if (!bestResult) {
        bestResult = {
          ...highQ,
          width: dims.width,
          height: dims.height,
          quality: QUALITY_BOUNDS.MAX,
          scale,
          belowMin: true
        };
      }
      break;
    }

    // If highQ > maxBytes, binary search quality at this scale
    let low = QUALITY_BOUNDS.MIN;
    let high = QUALITY_BOUNDS.MAX;
    let scaleBest = null;

    for (let i = 0; i < maxIterations; i++) {
      const mid = Number(((low + high) / 2).toFixed(3));
      const res = await encodeFn(dims.width, dims.height, mid);

      if (res.byteSize <= maxBytes) {
        // Fits within max!
        scaleBest = {
          ...res,
          width: dims.width,
          height: dims.height,
          quality: mid,
          scale
        };

        if (res.byteSize >= minBytes) {
          // Both min and max satisfied!
          bestResult = scaleBest;
          break;
        }

        // byteSize < minBytes: quality is too low, try higher quality
        low = mid + 0.02;
      } else {
        // byteSize > maxBytes: quality is too high, reduce quality
        high = mid - 0.02;
        if (!smallestOvershoot || res.byteSize < smallestOvershoot.byteSize) {
          smallestOvershoot = {
            ...res,
            width: dims.width,
            height: dims.height,
            quality: mid,
            scale
          };
        }
      }

      if (high - low < 0.02) {
        break;
      }
    }

    if (bestResult) {
      break;
    }

    if (scaleBest && scaleBest.byteSize >= minBytes) {
      bestResult = scaleBest;
      break;
    }
  }

  // Post-condition validation
  if (!bestResult) {
    return {
      success: false,
      status: COMPRESSION_STATUS.EXCEEDS_MAX_BYTES,
      message: `Image exceeds maximum limit of ${(maxBytes / BYTES_PER_KB).toFixed(1)} KB even after maximum compression and downscaling.`,
      closestResult: smallestOvershoot
    };
  }

  if (bestResult.byteSize < minBytes) {
    return {
      success: false,
      status: COMPRESSION_STATUS.BELOW_MIN_BYTES,
      message: `Image size is ${(bestResult.byteSize / BYTES_PER_KB).toFixed(1)} KB, which is below the portal's minimum requirement of ${(minBytes / BYTES_PER_KB).toFixed(1)} KB.`,
      result: bestResult
    };
  }

  const legibility = checkLegibilityWarning(cropWidth, bestResult.width, bestResult.quality);

  return {
    success: true,
    status: COMPRESSION_STATUS.SUCCESS,
    result: bestResult,
    legibility
  };
}
