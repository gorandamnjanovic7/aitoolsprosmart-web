// ============================================================================
// FAJL: src/hide/v10SubjectFraming.js
// SHARED V10 SUBJECT FRAMING / POSITION ENGINE (LEFT / CENTER / RIGHT / MIX / AUTO)
// 100% IP-SAFE • 0% CONTRADICTIONS • 0% DUPLICATES
// ============================================================================

export const SUBJECT_POSITION_OPTIONS = [
  { id: 'auto', label: 'AUTO', shortLabel: 'AUTO', title: 'Natural composition rotation / default framing' },
  { id: 'left', label: '⬅ LEFT', shortLabel: '⬅ LEFT', title: 'Primary subject anchored strictly in the left third' },
  { id: 'center', label: '🎯 CENTER', shortLabel: '🎯 CENTER', title: 'Primary subject locked dead-center with symmetrical balance' },
  { id: 'right', label: '➡ RIGHT', shortLabel: '➡ RIGHT', title: 'Primary subject anchored strictly in the right third' },
  { id: 'mix', label: '⇄ MIX (L/C/R)', shortLabel: '⇄ MIX', title: 'Evenly rotates LEFT, CENTER, and RIGHT across the batch' }
];

export const POSITION_BADGE_MAP = {
  left: '⬅ LEFT',
  center: '🎯 CENTER',
  right: '➡ RIGHT'
};

const MIX_CYCLE = ['left', 'center', 'right'];

export const LEFT_FRAMING_VARIANTS = [
  'rule-of-thirds left-aligned composition with the primary subject anchored strictly in the left third of the frame, expansive clean unobstructed negative space and atmospheric depth across the right two-thirds for commercial layout',
  'asymmetric editorial framing placing the entire uncropped subject firmly along the left vertical third, opening generous pure negative space and serene environmental depth across the right two-thirds',
  'golden-ratio left-third hero composition locking the primary subject cleanly into the left zone of the frame, balanced by a wide tranquil uncluttered expanse across the right side',
  'left-anchored widescreen commercial framing with the intact subject positioned decisively in the left third and smooth open atmospheric negative space stretching cleanly across the right two-thirds',
  'off-center left-side visual balance holding the complete focal subject strictly within the left third of the canvas, paired with clean empty environmental breathing room across the right side',
  'flagship campaign left-third placement anchoring the primary subject solidly inside the left safe zone while the right two-thirds open into clean unobstructed negative space and subtle optical depth',
  'intentional left-aligned rule-of-thirds hierarchy positioning the full intact subject cleanly on the left third with vast pristine atmospheric negative space sweeping across the right two-thirds',
  'precision left-third editorial framing keeping the entire subject anchored strictly to the left side of the frame, counterbalanced by expansive clean negative space across the right two-thirds'
];

export const CENTER_FRAMING_VARIANTS = [
  'dead-center hero composition, symmetrical axial framing with the primary subject anchored precisely in the exact center of the frame, balanced peripheral depth on both left and right sides',
  'strictly centered monumental composition aligning the intact focal subject along the exact central vertical axis, surrounded by equal uncluttered breathing room on both left and right margins',
  'precision dead-center museum key-art framing placing the complete subject squarely in the middle of the frame with harmonious bilateral symmetry and clean balanced peripheral negative space',
  'symmetrical central-axis hero framing locking the entire uncropped subject precisely at frame center, flanked evenly by atmospheric depth and clean negative space on both left and right sides',
  'commanding centered commercial composition anchoring the primary subject directly on the central focal crosshairs with mirror-balanced left-and-right environmental margins',
  'poised dead-center editorial framing positioning the full intact subject in exact horizontal equilibrium at the middle of the canvas, with serene symmetrical depth on both sides',
  'pure axial center-weighted composition presenting the complete subject squarely in the exact geometric center of the frame, bordered evenly by clean uncluttered space on either side',
  'iconic dead-center flagship framing locking the entire subject precisely in the middle third with equal visual weight and clean atmospheric separation across both left and right edges'
];

export const RIGHT_FRAMING_VARIANTS = [
  'rule-of-thirds right-aligned composition with the primary subject anchored strictly in the right third of the frame, expansive clean unobstructed negative space and atmospheric depth across the left two-thirds for commercial hero layout',
  'asymmetric editorial framing placing the entire uncropped subject firmly along the right vertical third, opening generous pure negative space and serene environmental depth across the left two-thirds',
  'golden-ratio right-third hero composition locking the primary subject cleanly into the right zone of the frame, balanced by a wide tranquil uncluttered expanse across the left side',
  'right-anchored widescreen commercial framing with the intact subject positioned decisively in the right third and smooth open atmospheric negative space stretching cleanly across the left two-thirds',
  'off-center right-side visual balance holding the complete focal subject strictly within the right third of the canvas, paired with clean empty environmental breathing room across the left side',
  'flagship campaign right-third placement anchoring the primary subject solidly inside the right safe zone while the left two-thirds open into clean unobstructed negative space and subtle optical depth',
  'intentional right-aligned rule-of-thirds hierarchy positioning the full intact subject cleanly on the right third with vast pristine atmospheric negative space sweeping across the left two-thirds',
  'precision right-third editorial framing keeping the entire subject anchored strictly to the right side of the frame, counterbalanced by expansive clean negative space across the left two-thirds'
];

const ANTI_CROP_PREFIX_VARIANTS = [
  'full intact subject completely visible inside the frame with generous margin around all edges, never cropped or cut off at the borders',
  'entire uncropped subject completely contained within edge-safe margins on all four sides, zero cut-off contours',
  'complete intact subject fully visible from end to end inside the frame with clean border breathing room and zero edge cropping',
  'full unbroken subject preserved cleanly inside frame margins with generous perimeter clearance and zero awkward border clipping'
];

/**
 * Resolves the effective subject position for a specific prompt index.
 * - 'auto' -> returns fallbackPlacement (null by default, meaning keep natural angle/default)
 * - 'mix'  -> rotates cleanly across ['left', 'center', 'right']
 * - 'left' | 'center' | 'right' -> returns that locked position
 */
export function resolveEffectivePosition(positionMode, index = 0, fallbackPlacement = null) {
  if (positionMode === 'left' || positionMode === 'center' || positionMode === 'right') {
    return positionMode;
  }
  if (positionMode === 'mix') {
    const safeIdx = Math.abs(Number(index) || 0);
    return MIX_CYCLE[safeIdx % MIX_CYCLE.length];
  }
  return fallbackPlacement;
}

/**
 * Returns a rich, non-repeating framing directive for 'left', 'center', or 'right'.
 */
export function getFramingDirective(effectivePos, variantIndex = 0, options = {}) {
  if (!effectivePos) return '';
  const { includeAntiCrop = false } = options;
  const safeIdx = Math.abs(Number(variantIndex) || 0);

  let pool = CENTER_FRAMING_VARIANTS;
  if (effectivePos === 'left') pool = LEFT_FRAMING_VARIANTS;
  else if (effectivePos === 'right') pool = RIGHT_FRAMING_VARIANTS;

  const core = pool[safeIdx % pool.length];
  if (!includeAntiCrop) return core;

  const antiCrop = ANTI_CROP_PREFIX_VARIANTS[Math.floor(safeIdx / 2) % ANTI_CROP_PREFIX_VARIANTS.length];
  return `${antiCrop}, ${core}`;
}

/**
 * Checks if a camera angle / vantage string contradicts the requested subject position.
 */
export function isAngleCompatibleWithPosition(angleText, effectivePos) {
  if (!effectivePos || !angleText) return true;
  const lower = String(angleText).toLowerCase();

  if (effectivePos === 'left') {
    if (
      /\bright[- ]third\b|\blower[- ]right\b|\bdead[- ]center\b|\bcentered\b|\bdead[- ]on\b|\bmonumental symmetry\b|\bcraft symmetry\b|\barchitectural symmetry\b|\bfine[- ]art symmetry\b|\b1-point rectilinear\b|\bsymmetrical\b/.test(
        lower
      )
    ) {
      return false;
    }
    return true;
  }

  if (effectivePos === 'right') {
    if (
      /\bleft[- ]third\b|\blower[- ]left\b|\bdead[- ]center\b|\bcentered\b|\bdead[- ]on\b|\bmonumental symmetry\b|\bcraft symmetry\b|\barchitectural symmetry\b|\bfine[- ]art symmetry\b|\b1-point rectilinear\b|\bsymmetrical\b/.test(
        lower
      )
    ) {
      return false;
    }
    return true;
  }

  if (effectivePos === 'center') {
    if (
      /\bleft[- ]third\b|\bright[- ]third\b|\blower[- ]left\b|\blower[- ]right\b|\boff[- ]center\b|\basymmetric\b|\bleft side\b|\bright side\b|\bleft half\b|\bright half\b/.test(
        lower
      )
    ) {
      return false;
    }
    return true;
  }

  return true;
}

/**
 * Returns a filtered array of angles/vantages compatible with effectivePos.
 * Always falls back to the original array (sanitized) if filtering empties it.
 */
export function filterAnglesForPosition(angles, effectivePos) {
  if (!effectivePos || !Array.isArray(angles) || !angles.length) return angles;
  const compatible = angles.filter((a) => isAngleCompatibleWithPosition(a, effectivePos));
  return compatible.length ? compatible : angles;
}

/**
 * Safety-net sanitizer that rewrites any residual contradictory framing cues
 * in an angle, vantage, or environment fragment so a prompt NEVER contradicts
 * the locked subject position (LEFT / CENTER / RIGHT).
 */
export function sanitizeFramingConflicts(text, effectivePos) {
  if (!effectivePos || !text) return text;
  let out = String(text);

  if (effectivePos === 'left' || effectivePos === 'right') {
    const oppSide = effectivePos === 'left' ? 'right' : 'left';
    out = out
      .replace(/golden-ratio (?:left|right)-third placement opening [^.]+/gi, `golden-ratio ${effectivePos}-third vantage point opening clean atmospheric depth on the ${oppSide}`)
      .replace(/with monumental symmetry/gi, 'with crisp rectilinear architectural depth')
      .replace(/revealing geometric craft symmetry/gi, 'revealing refined geometric craftsmanship')
      .replace(/precision rectilinear architectural symmetry/gi, 'precision rectilinear architectural perspective')
      .replace(/in monumental symmetrical 1-point rectilinear architectural perspective/gi, 'in commanding oblique architectural rectilinear perspective')
      .replace(/with classical fine-art symmetry/gi, 'with poised fine-art editorial depth')
      .replace(/shot dead-on at eye-level optical axis/gi, 'shot from a poised three-quarter eye-level optical axis')
      .replace(/shot dead-on\b/gi, 'shot from a poised three-quarter vantage')
      .replace(/\bdead-center\b/gi, `${effectivePos}-third`)
      .replace(/\bsymmetrical monumental composition\b/gi, `${effectivePos}-anchored monumental composition`);
  } else if (effectivePos === 'center') {
    out = out
      .replace(/golden-ratio (?:left|right)-third placement opening [^.]+/gi, 'balanced central-axis framing opening equal peripheral breathing room on both sides')
      .replace(/off-center asymmetric campaign framing/gi, 'balanced central-axis campaign framing')
      .replace(/clean asymmetric negative space/gi, 'clean balanced peripheral negative space')
      .replace(/asymmetric architectural composition/gi, 'symmetrical architectural composition')
      .replace(/\boff-center\b/gi, 'centered');
  }

  return out;
}

export function formatPositionBadge(effectivePos) {
  if (!effectivePos) return '';
  return POSITION_BADGE_MAP[effectivePos] || '';
}
