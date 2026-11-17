/**
 * Core constants for ₹1 Club: DocShrink (कागज़-सुधार)
 * 1 KB is strictly defined as 1024 bytes (IEC standard binary convention).
 */

export const BYTES_PER_KB = 1024;

export const QUALITY_BOUNDS = {
  MIN: 0.05,
  MAX: 1.0,
  STEP_ROUGH: 0.08,
  STEP_FINE: 0.02,
  LEGIBILITY_THRESHOLD: 0.25
};

export const DOWNSCALE_BOUNDS = {
  MIN_SCALE: 0.1,
  MAX_SCALE: 1.0,
  LEGIBILITY_SCALE_THRESHOLD: 0.35
};

export const COMPRESSION_STATUS = {
  SUCCESS: 'SUCCESS',
  INVALID_INPUT: 'INVALID_INPUT',
  IMPOSSIBLE_CONSTRAINTS: 'IMPOSSIBLE_CONSTRAINTS',
  BELOW_MIN_BYTES: 'BELOW_MIN_BYTES',
  EXCEEDS_MAX_BYTES: 'EXCEEDS_MAX_BYTES'
};
