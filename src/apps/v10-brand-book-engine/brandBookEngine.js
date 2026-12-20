import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import { drawAgencyPdfHeader } from '../shared/WhiteLabelAgencyBar';
import { COMMERCIAL_PROMPTS_VAULT, PROMPT_CATEGORIES } from './commercialPromptsVault';

export const B2B_CONCIERGE_EMAIL = 'info@aitoolsprosmart.com';

export const AI_MODELS = [
  {
    id: 'midjourney-v7',
    label: 'Midjourney v7',
    shortLabel: 'MJ v7',
    syntaxNote: 'Native --ar --v 7 --style raw --q 2 --no IP-safe exclusion flags',
  },
  {
    id: 'mystic-2.5',
    label: 'Mystic 2.5 Flexible',
    shortLabel: 'Mystic 2.5',
    syntaxNote: 'High-fidelity optical photography syntax with explicit unbranded guardrails',
  },
  {
    id: 'flux-prose',
    label: 'Flux Prose',
    shortLabel: 'Flux Prose',
    syntaxNote: 'Natural editorial art-direction sentences tuned for Flux Pro/Dev realism',
  },
  {
    id: 'sdxl',
    label: 'SDXL',
    shortLabel: 'SDXL',
    syntaxNote: 'Structured positive commercial tokens paired with explicit Negative prompt block',
  },
  {
    id: 'gpt-image',
    label: 'GPT Image',
    shortLabel: 'GPT Image',
    syntaxNote: 'Structured art-director brief with explicit palette, optics & zero-text compliance',
  },
];

export const ASPECT_RATIOS = [
  { id: 'native', label: 'Shot Native', description: 'Use each shot’s native aspect ratio' },
  { id: '16:9', label: '16:9', description: 'Widescreen Hero / Web / CTV' },
  { id: '9:16', label: '9:16', description: 'Vertical Reels / TikTok / Stories' },
  { id: '4:5', label: '4:5', description: 'Editorial Feed / Portrait Lookbook' },
  { id: '1:1', label: '1:1', description: 'Square Catalog / Packaging Master' },
  { id: '3:2', label: '3:2', description: 'Editorial 35mm / Medium-Format Print' },
  { id: '21:9', label: '21:9', description: 'Ultrawide Cinema / Hero Banner' },
];

export const CAMERA_BODIES = [
  'Phase One IQ4 150MP',
  'Hasselblad X2D 100C',
  'Fujifilm GFX 100 II Medium Format',
  'Leica S3 Medium Format',
  'ARRI Alexa 35 Stills Frame',
];

export const LENS_SPECS = [
  '80mm Schneider Kreuznach lens at f/11',
  '90mm prime lens at f/9',
  '120mm macro lens at f/14',
  '55mm tilt-shift lens at f/11',
  '28mm Rodenstock tilt-shift lens at f/11',
  '110mm portrait-macro lens at f/8',
];

export const LIGHTING_RIGS = [
  'crisp directional octabox key light with warm champagne-gold rim reflection and deep controlled negative fill',
  'high-contrast chiaroscuro split-light studio rig with razor-thin silver specular edge lighting',
  'soft north-window architectural diffusion with organic shadow falloff and subtle warm ambient bounce',
  'precision twin fiber-optic raking side lighting revealing microscopic material texture with zero plastic glare',
  'atmospheric golden-hour architectural key beam balanced with cool twilight slate fill',
  'overhead museum scrim diffusion with concealed 2700K warm linear edge grazers',
];

export const SURFACE_MATERIALS = [
  'honed Nero Marquina marble, brushed satin titanium, and matte obsidian stone',
  'raw porous Roman travertine, frosted apothecary glass, and unlacquered brushed brass',
  'board-formed architectural concrete, smoked European oak, and ultra-clear architectural glass',
  'hand-stitched full-grain saddle leather, book-matched dark burr walnut, and champagne-gold trim',
  'exposed 2x2 twill dry carbon fiber, CNC-machined billet aluminum, and wet dark volcanic basalt',
  'bead-blasted anodized space-black aluminum, acoustic wool mesh, and honed limestone',
];

export const HARMONY_RULES = [
  { id: 'monochrome-gold', label: 'Obsidian & Champagne Accent (70/20/10)' },
  { id: 'architectural-warm', label: 'Warm Mineral & Limestone Harmony (65/25/10)' },
  { id: 'split-specular', label: 'Cool Shadow & Warm Specular Contrast (60/30/10)' },
  { id: 'tonal-minimal', label: 'Tonal Monolithic Architectural Restraint (80/15/5)' },
];

export const BRAND_DNA_PRESETS = [
  {
    id: 'haute-horlogerie-obsidian',
    name: 'Haute Horlogerie Obsidian',
    clientBrand: 'MAISON VALMONT GENÈVE',
    tagline: 'Swiss Mechanical Horology & Obsidian Atelier',
    vertical: 'Haute Horlogerie & Fine Jewelry',
    primaryCategoryId: 'horology-jewelry',
    swatches: [
      { role: 'Primary Stage', hex: '#0B0D12' },
      { role: 'Signature Accent', hex: '#D4AF37' },
      { role: 'Shadow Anchor', hex: '#1F242D' },
      { role: 'Highlight Specular', hex: '#E8E3D9' },
    ],
    harmonyRule: 'monochrome-gold',
    cameraBody: 'Phase One IQ4 150MP',
    lensSpec: '120mm macro lens at f/14',
    lightingRig: LIGHTING_RIGS[1],
    surfaceMaterials: SURFACE_MATERIALS[0],
    aspectRatio: 'native',
    modelTarget: 'midjourney-v7',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'fake star filters, overly glossy CGI renders, plastic sheen, cluttered props',
  },
  {
    id: 'botanical-skincare-glass',
    name: 'Botanical Skincare Glass',
    clientBrand: 'ATELIER SOLÈNE APOTHECARY',
    tagline: 'Clinical Botanical Formulations & Tactile Vessel Design',
    vertical: 'Blank-Label Packaging & Cosmetics',
    primaryCategoryId: 'blank-label-packaging',
    swatches: [
      { role: 'Primary Stage', hex: '#E9E2D4' },
      { role: 'Signature Accent', hex: '#9A6B3F' },
      { role: 'Shadow Anchor', hex: '#2B3A32' },
      { role: 'Highlight Specular', hex: '#F7F3EC' },
    ],
    harmonyRule: 'architectural-warm',
    cameraBody: 'Hasselblad X2D 100C',
    lensSpec: '90mm prime lens at f/9',
    lightingRig: LIGHTING_RIGS[2],
    surfaceMaterials: SURFACE_MATERIALS[1],
    aspectRatio: '4:5',
    modelTarget: 'midjourney-v7',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'printed labels, barcodes, plastic droplets, artificial neon tint',
  },
  {
    id: 'architectural-concrete-travertine',
    name: 'Architectural Concrete & Travertine',
    clientBrand: 'MONOLITH ESTATES INTERNATIONAL',
    tagline: 'Ultra-Prime Coastal Villas & Architectural Sanctuaries',
    vertical: 'Architecture & Luxury Villas',
    primaryCategoryId: 'architecture-villas',
    swatches: [
      { role: 'Primary Stage', hex: '#CBBFA8' },
      { role: 'Signature Accent', hex: '#B8894A' },
      { role: 'Shadow Anchor', hex: '#22262A' },
      { role: 'Highlight Specular', hex: '#F2ECE1' },
    ],
    harmonyRule: 'architectural-warm',
    cameraBody: 'Phase One IQ4 150MP',
    lensSpec: '28mm Rodenstock tilt-shift lens at f/11',
    lightingRig: LIGHTING_RIGS[4],
    surfaceMaterials: SURFACE_MATERIALS[2],
    aspectRatio: '16:9',
    modelTarget: 'flux-prose',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'converging verticals, fish-eye distortion, HDR halos, tourists or pedestrians',
  },
  {
    id: 'private-aviation-cabin',
    name: 'Private Aviation Cabin',
    clientBrand: 'MERIDIAN AEROSPACE & MARINE',
    tagline: 'Ultra-Long-Range Bespoke Cabins & 80m Superyacht Charter',
    vertical: 'Private Aviation & Superyachts',
    primaryCategoryId: 'aviation-yachts',
    swatches: [
      { role: 'Primary Stage', hex: '#141B29' },
      { role: 'Signature Accent', hex: '#C6A363' },
      { role: 'Shadow Anchor', hex: '#4A3423' },
      { role: 'Highlight Specular', hex: '#EFE9DD' },
    ],
    harmonyRule: 'split-specular',
    cameraBody: 'Phase One IQ4 150MP',
    lensSpec: '28mm Rodenstock tilt-shift lens at f/11',
    lightingRig: LIGHTING_RIGS[5],
    surfaceMaterials: SURFACE_MATERIALS[3],
    aspectRatio: '16:9',
    modelTarget: 'mystic-2.5',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'airline signage, safety placards, tail numbers, crew or passengers',
  },
  {
    id: 'supercar-carbon-atelier',
    name: 'Supercar Carbon Atelier',
    clientBrand: 'CORSA CARBONIO BESPOKE',
    tagline: 'Unbranded Motorsport Engineering & Carbon Craftsmanship',
    vertical: 'Bespoke Automotive & Motorsport',
    primaryCategoryId: 'supercar-automotive',
    swatches: [
      { role: 'Primary Stage', hex: '#101216' },
      { role: 'Signature Accent', hex: '#D95D24' },
      { role: 'Shadow Anchor', hex: '#2C313A' },
      { role: 'Highlight Specular', hex: '#CFD6DF' },
    ],
    harmonyRule: 'split-specular',
    cameraBody: 'Phase One IQ4 150MP',
    lensSpec: '90mm prime lens at f/9',
    lightingRig: LIGHTING_RIGS[3],
    surfaceMaterials: SURFACE_MATERIALS[4],
    aspectRatio: '16:9',
    modelTarget: 'midjourney-v7',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'car emblems, license plates, caliper typography, tire sidewall branding',
  },
  {
    id: 'minimalist-home-tech-hardware',
    name: 'Minimalist Home Tech Hardware',
    clientBrand: 'KINETA ACOUSTIC SYSTEMS',
    tagline: 'Reference Industrial Audio & Architectural Smart Hardware',
    vertical: 'Minimalist Home Tech & Hardware',
    primaryCategoryId: 'home-tech-hardware',
    swatches: [
      { role: 'Primary Stage', hex: '#181A1F' },
      { role: 'Signature Accent', hex: '#A88252' },
      { role: 'Shadow Anchor', hex: '#3D4148' },
      { role: 'Highlight Specular', hex: '#E3E0D8' },
    ],
    harmonyRule: 'tonal-minimal',
    cameraBody: 'Hasselblad X2D 100C',
    lensSpec: '80mm Schneider Kreuznach lens at f/11',
    lightingRig: LIGHTING_RIGS[0],
    surfaceMaterials: SURFACE_MATERIALS[5],
    aspectRatio: 'native',
    modelTarget: 'gpt-image',
    brandDnaLock: true,
    ipSafeGuardrail: true,
    extraNegatives: 'glowing brand logos, cluttered cables, readable UI numbers, cheap glossy plastic',
  },
];

export const STRICT_IP_SAFE_CLAUSE =
  'strictly unbranded, zero text, zero letters, zero numbers, zero logos, zero watermarks, zero brand markings, zero third-party trademarks, zero biometric faces';

export const MJ_IP_SAFE_NO_FLAGS =
  'text, letters, numbers, logos, watermarks, brand markings, typography, labels, trademarks, signatures, human faces';

// ── HEX -> RGB / CMYK / HSL / NATURAL MATERIAL DESCRIPTOR TRANSLATOR ──────────
export function normalizeHex(raw = '#0B0D12') {
  const cleaned = String(raw || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned.split('').map((c) => c + c).join('').toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return '#0B0D12';
}

export function hexToRgb(hex) {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToCmyk({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 0.999) return { c: 0, m: 0, y: 0, k: 100 };
  const c = Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bn - k) / (1 - k)) * 100);
  return { c, m, y, k: Math.round(k * 100) };
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Translates any HEX color into a concrete photographic material & light descriptor.
 * Never returns raw #HEX tokens so generated AI prompts stay 100% photographic.
 */
export function hexToMaterialDescriptor(hex, role = '') {
  const rgb = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(rgb);
  const roleHint = String(role || '').toLowerCase();

  // Neutral / Achromatic spectrum (Obsidian, Graphite, Titanium, Limestone, Ivory)
  if (s <= 13) {
    if (l <= 9) return 'deep volcanic obsidian black stone';
    if (l <= 20) return 'matte honed charcoal basalt';
    if (l <= 36) return 'dark anodized gunmetal graphite';
    if (l <= 56) return 'bead-blasted architectural slate gray';
    if (l <= 76) return 'brushed satin titanium silver';
    if (l <= 89) return 'warm alabaster limestone matte';
    return 'soft luminous gallery ivory highlight';
  }

  // Chromatic luxury material mapping by Hue + Lightness + Saturation
  if (h < 18 || h >= 342) {
    if (l < 26) return 'deep oxblood lacquered burgundy';
    if (l < 48) return 'rich crimson-ruby anodized accent';
    if (l < 70) return 'warm terracotta clay mineral';
    return 'blush rose-quartz satin tint';
  }
  if (h < 38) {
    if (l < 25) return 'dark espresso smoked burr walnut';
    if (l < 48) return s > 50 ? 'forged burnt-copper motorsport accent' : 'hand-stitched cognac saddle leather';
    if (l < 72) return 'brushed antique architectural bronze';
    return 'warm sunlit Roman travertine sandstone';
  }
  if (h < 58) {
    if (l < 30) return 'deep burnished dark antique brass';
    if (l < 62) {
      return roleHint.includes('accent')
        ? 'warm 18k brushed champagne-gold metallic accent'
        : 'sunlit champagne-gold specular reflection';
    }
    if (l < 84) return 'raw porous cream travertine stone';
    return 'warm champagne-silk diffused highlight';
  }
  if (h < 95) {
    if (l < 30) return 'deep smoked olive-bronze patina';
    if (l < 60) return 'muted architectural moss mineral';
    return 'pale sage-limestone matte finish';
  }
  if (h < 168) {
    if (l < 24) return 'deep emerald-obsidian apothecary glass';
    if (l < 45) return 'dark racing forest-emerald lacquer';
    if (l < 68) return 'verdigris mineral jade stone';
    return 'frosted celadon sea-glass diffusion';
  }
  if (h < 208) {
    if (l < 26) return 'deep abyssal teal-slate water reflection';
    if (l < 52) return 'translucent marine turquoise glass';
    return 'cool glacial crystal caustic shimmer';
  }
  if (h < 252) {
    if (l < 22) return 'nocturnal midnight-sapphire studio shadow';
    if (l < 45) return 'metallic cobalt-sapphire optical reflection';
    if (l < 70) return 'cool twilight atmospheric slate-blue fill';
    return 'pale silver-ice specular rim light';
  }
  if (h < 296) {
    if (l < 28) return 'deep obsidian-amethyst dark velvet tone';
    if (l < 55) return 'iridescent heat-blued titanium violet glint';
    return 'soft dusk lavender-slate ambient reflection';
  }
  if (l < 32) return 'dark plum-lacquered obsidian finish';
  return 'muted rose-copper metallic specular sheen';
}

export function hexToColorInfo(hex, role = '') {
  const normalized = normalizeHex(hex);
  const rgb = hexToRgb(normalized);
  const cmyk = rgbToCmyk(rgb);
  const hsl = rgbToHsl(rgb);
  const materialDescriptor = hexToMaterialDescriptor(normalized, role);
  return {
    hex: normalized,
    role,
    rgb,
    rgbString: `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    cmyk,
    cmykString: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}`,
    hsl,
    materialDescriptor,
  };
}

export function buildBrandColorNarrative(swatches = []) {
  const infos = swatches.map((s) => hexToColorInfo(s.hex, s.role));
  if (!infos.length) return 'obsidian stone base with warm champagne-gold metallic highlights';
  const [primary, accent, shadow, highlight] = infos;
  const parts = [];
  if (primary) parts.push(`primary palette anchored in ${primary.materialDescriptor}`);
  if (accent) parts.push(`accented by ${accent.materialDescriptor}`);
  if (shadow) parts.push(`grounded with ${shadow.materialDescriptor} shadow depth`);
  if (highlight) parts.push(`finished with ${highlight.materialDescriptor} highlights`);
  return parts.join(', ');
}

function stripTrailingNegatives(text) {
  return String(text || '')
    .replace(/,\s*(strictly unbranded|completely unbranded|empty and unbranded|zero [a-z0-9/\-\s]+)+$/i, '')
    .trim();
}

function stripCameraOpticalTail(text) {
  // Removes native camera/lens mention when Brand DNA Optical Lock unifies all 80 shots
  return String(text || '')
    .replace(/,\s*(Phase One IQ4 150MP|Hasselblad X2D 100C)[^,]*(,\s*[^,]*\bat\s*f\/\d+(\.\d+)?)?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/,\s*,/g, ',')
    .trim();
}

function sanitizeNoHexLeak(promptStr) {
  // Defensive safety check: guarantee zero raw #HEX strings appear in compiled prompts
  return String(promptStr || '').replace(/#[0-9a-fA-F]{3,6}\b/g, '').replace(/\s{2,}/g, ' ').trim();
}

export function resolveEffectiveAspect(shot, brandDna) {
  if (!brandDna?.aspectRatio || brandDna.aspectRatio === 'native') {
    return shot?.defaultAspect || '16:9';
  }
  return brandDna.aspectRatio;
}

/**
 * Deterministic Brand DNA Prompt Compiler across all 80 commercial shots
 * Supports Midjourney v7, Mystic 2.5 Flexible, Flux Prose, SDXL, and GPT Image.
 */
export function compileCommercialPrompt(shot, brandDna) {
  const aspect = resolveEffectiveAspect(shot, brandDna);
  const framingPhrase = aspect === '21:9' ? '21:9 ultrawide framing' : `${aspect} framing`;
  const colorNarrative = buildBrandColorNarrative(brandDna.swatches);
  const modelTarget = brandDna.modelTarget || 'midjourney-v7';
  const lockOn = Boolean(brandDna.brandDnaLock);
  const ipSafeOn = brandDna.ipSafeGuardrail !== false;
  const extraNeg = String(brandDna.extraNegatives || '').trim();

  // Build core photographic body
  let coreScene = shot.basePrompt;
  if (lockOn) {
    const cleaned = stripCameraOpticalTail(stripTrailingNegatives(shot.basePrompt));
    coreScene = `${cleaned}, harmonized with locked brand visual DNA (${colorNarrative}), ${brandDna.lightingRig}, tactile surface palette of ${brandDna.surfaceMaterials}, captured on ${brandDna.cameraBody}, ${brandDna.lensSpec}, tack-sharp medium-format optical micro-contrast`;
  } else {
    const cleaned = stripTrailingNegatives(shot.basePrompt);
    coreScene = `${cleaned}, subtle brand color grading harmonizing ${colorNarrative}`;
  }

  const guardrailClause = ipSafeOn
    ? STRICT_IP_SAFE_CLAUSE
    : 'strictly unbranded, zero text, zero letters, zero numbers, zero logos, zero watermarks, zero brand markings';

  let finalPrompt = '';

  switch (modelTarget) {
    case 'midjourney-v7': {
      const noParts = [MJ_IP_SAFE_NO_FLAGS, extraNeg].filter(Boolean).join(', ');
      finalPrompt = `${coreScene}, ${guardrailClause} --ar ${aspect} --v 7 --style raw --q 2 --no ${noParts}`;
      break;
    }
    case 'mystic-2.5': {
      const extraClause = extraNeg ? `, avoiding ${extraNeg}` : '';
      finalPrompt = `Ultra-photorealistic commercial studio photograph (${framingPhrase}): ${coreScene}. Optical realism calibration: true lens falloff, authentic physical micro-textures, zero synthetic CGI sheen, ${guardrailClause}${extraClause}.`;
      break;
    }
    case 'flux-prose': {
      const extraClause = extraNeg ? ` Avoid ${extraNeg}.` : '';
      finalPrompt = `An unbranded commercial luxury campaign photograph composed in ${framingPhrase}. ${coreScene}. Natural color science and authentic light physics across every material plane. Every visible surface remains ${guardrailClause}.${extraClause}`;
      break;
    }
    case 'sdxl': {
      const negBlock = [
        'text, letters, numbers, typography, logos, watermarks, brand markings, trademarks, signatures, labels, barcodes, human faces, CGI plastic sheen, oversaturated HDR, blurry focus',
        extraNeg,
      ]
        .filter(Boolean)
        .join(', ');
      finalPrompt = `Positive prompt: (masterpiece commercial photography:1.2), (${framingPhrase}), ${coreScene}, 150MP medium-format micro-contrast, ${guardrailClause}\nNegative prompt: ${negBlock}`;
      break;
    }
    case 'gpt-image': {
      const extraClause = extraNeg ? ` Strictly avoid: ${extraNeg}.` : '';
      const gptAspectText = aspect === '21:9' ? '21:9 ultrawide framing' : `${aspect} aspect ratio`;
      finalPrompt = `Create a photorealistic luxury commercial photograph in ${gptAspectText} for "${brandDna.clientBrand || 'Luxury Brand'}" visual guidelines (unbranded stage). Scene: ${coreScene}. Compliance: ${guardrailClause}.${extraClause}`;
      break;
    }
    default: {
      finalPrompt = `${coreScene}, ${guardrailClause}`;
    }
  }

  return sanitizeNoHexLeak(finalPrompt);
}

export function compilePromptVault(brandDna, prompts = COMMERCIAL_PROMPTS_VAULT) {
  return prompts.map((shot) => ({
    ...shot,
    effectiveAspect: resolveEffectiveAspect(shot, brandDna),
    compiledPrompt: compileCommercialPrompt(shot, brandDna),
  }));
}

// ── BULK .TXT & .JSON EXPORTERS ───────────────────────────────────────────────
export function buildPromptsTxtExport(compiledPrompts, brandDna, agencyBrand, { isProUnlocked = false } = {}) {
  const modelMeta = AI_MODELS.find((m) => m.id === brandDna.modelTarget) || AI_MODELS[0];
  const swatches = (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role));
  const agencyHeader =
    isProUnlocked && agencyBrand?.enabled && agencyBrand?.agencyName
      ? `${agencyBrand.agencyName.toUpperCase()} — ${agencyBrand.tagline || 'AI Brand Visual Architecture'}`
      : 'V10 · CUSTOM AI BRAND BOOK & PROMPT ENGINE ARCHITECT (aitoolsprosmart.com)';

  const lines = [
    '================================================================================',
    agencyHeader,
    `CLIENT BRAND: ${brandDna.clientBrand || 'BESPOKE LUXURY CLIENT'}`,
    `BRAND MANDATE: ${brandDna.tagline || 'Locked Visual Identity & Commercial Prompt Vault'}`,
    `TARGET AI MODEL: ${modelMeta.label} | BRAND DNA LOCK: ${brandDna.brandDnaLock ? 'LOCKED ON' : 'NATIVE OPTICS'}`,
    `IP-SAFE GUARDRAIL: ${brandDna.ipSafeGuardrail ? 'STRICT ON (ZERO TEXT/LOGOS/TRADEMARKS/FACES)' : 'UNBRANDED STANDARD'}`,
    `TOTAL PROMPTS IN PACK: ${compiledPrompts.length} / ${COMMERCIAL_PROMPTS_VAULT.length}`,
    `EXPORTED: ${new Date().toISOString().slice(0, 10)}`,
    '--------------------------------------------------------------------------------',
    'LOCKED COLOR CONSTITUTION (AUTO-TRANSLATED TO MATERIAL/LIGHT DESCRIPTORS):',
    ...swatches.map(
      (sw, idx) =>
        `  0${idx + 1}. ${sw.role}: ${sw.hex} | ${sw.rgbString} | ${sw.cmykString} => "${sw.materialDescriptor}"`
    ),
    '--------------------------------------------------------------------------------',
    `LOCKED OPTICAL SIGNATURE: ${brandDna.cameraBody} · ${brandDna.lensSpec}`,
    `LOCKED LIGHTING RIG: ${brandDna.lightingRig}`,
    `LOCKED SURFACE MATERIALS: ${brandDna.surfaceMaterials}`,
    '================================================================================',
    '',
  ];

  compiledPrompts.forEach((item) => {
    lines.push(`[#${item.code}] ${item.title.toUpperCase()} | ${item.categoryLabel} | AR ${item.effectiveAspect}`);
    lines.push(item.compiledPrompt);
    lines.push('');
  });

  return lines.join('\n');
}

export function buildPromptsJsonExport(compiledPrompts, brandDna, agencyBrand, { isProUnlocked = false } = {}) {
  const modelMeta = AI_MODELS.find((m) => m.id === brandDna.modelTarget) || AI_MODELS[0];
  const payload = {
    schema: 'v10-ai-brand-book-vault/1.0',
    generatedAt: new Date().toISOString(),
    whiteLabelAgency:
      isProUnlocked && agencyBrand?.enabled
        ? {
            agencyName: agencyBrand.agencyName,
            tagline: agencyBrand.tagline,
            email: agencyBrand.email,
            website: agencyBrand.website,
            accentColor: agencyBrand.accentColor,
          }
        : {
            agencyName: 'AI Tools Pro Smart · V10 Suite',
            email: B2B_CONCIERGE_EMAIL,
            website: 'aitoolsprosmart.com',
          },
    brandDna: {
      clientBrand: brandDna.clientBrand,
      tagline: brandDna.tagline,
      vertical: brandDna.vertical,
      brandDnaLock: Boolean(brandDna.brandDnaLock),
      ipSafeGuardrail: Boolean(brandDna.ipSafeGuardrail),
      targetModel: modelMeta.label,
      aspectRatioOverride: brandDna.aspectRatio,
      opticalSignature: {
        cameraBody: brandDna.cameraBody,
        lensSpec: brandDna.lensSpec,
        lightingRig: brandDna.lightingRig,
        surfaceMaterials: brandDna.surfaceMaterials,
      },
      colorConstitution: (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role)),
      colorNarrative: buildBrandColorNarrative(brandDna.swatches),
      extraNegatives: brandDna.extraNegatives || '',
    },
    vaultSummary: {
      exportedCount: compiledPrompts.length,
      masterVaultTotal: COMMERCIAL_PROMPTS_VAULT.length,
      categories: PROMPT_CATEGORIES.map((c) => ({
        id: c.id,
        label: c.label,
        range: c.range,
        count: c.count,
      })),
    },
    prompts: compiledPrompts.map((item) => ({
      id: item.id,
      code: item.code,
      categoryId: item.categoryId,
      categoryLabel: item.categoryLabel,
      title: item.title,
      shotType: item.shotType,
      aspectRatio: item.effectiveAspect,
      nativeCamera: item.nativeCamera,
      nativeLens: item.nativeLens,
      compiledPrompt: item.compiledPrompt,
      baseMasterPrompt: item.basePrompt,
    })),
  };

  return JSON.stringify(payload, null, 2);
}

// ── STANDALONE LOCKED CLIENT .HTML PROMPT GENERATOR COMPILER ──────────────────
function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonForHtmlScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildStandaloneClientHtml(brandDna, agencyBrand, { isProUnlocked = false } = {}) {
  const demoCap = 5;
  const vaultSubset = isProUnlocked
    ? COMMERCIAL_PROMPTS_VAULT
    : COMMERCIAL_PROMPTS_VAULT.slice(0, demoCap);

  const isWhiteLabel = Boolean(isProUnlocked && agencyBrand?.enabled && agencyBrand?.agencyName);
  const accentColor = normalizeHex(
    (isWhiteLabel && agencyBrand?.accentColor) || brandDna.swatches?.[1]?.hex || '#D4AF37'
  );
  const agencyTitle = isWhiteLabel
    ? agencyBrand.agencyName
    : 'V10 · AI Brand Book & Prompt Engine';
  const agencySub = isWhiteLabel
    ? agencyBrand.tagline || 'Locked Client AI Brand Prompt Engine'
    : `DEMO EDITION (5 OF ${COMMERCIAL_PROMPTS_VAULT.length} PROMPTS) · UNLOCK PRO FOR FULL ${COMMERCIAL_PROMPTS_VAULT.length}-PROMPT WHITE-LABEL DELIVERABLE`;
  const agencyContact = isWhiteLabel
    ? agencyBrand.email || B2B_CONCIERGE_EMAIL
    : B2B_CONCIERGE_EMAIL;

  const swatchesWithMeta = (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role));
  const colorNarrative = buildBrandColorNarrative(brandDna.swatches);

  const embeddedState = {
    isProUnlocked: Boolean(isProUnlocked),
    totalMasterCount: COMMERCIAL_PROMPTS_VAULT.length,
    clientBrand: brandDna.clientBrand || 'BESPOKE LUXURY CLIENT',
    tagline: brandDna.tagline || 'Locked Commercial AI Visual Constitution',
    vertical: brandDna.vertical || 'Luxury Commercial Production',
    brandDnaLock: Boolean(brandDna.brandDnaLock),
    ipSafeGuardrail: brandDna.ipSafeGuardrail !== false,
    cameraBody: brandDna.cameraBody,
    lensSpec: brandDna.lensSpec,
    lightingRig: brandDna.lightingRig,
    surfaceMaterials: brandDna.surfaceMaterials,
    aspectRatio: brandDna.aspectRatio || 'native',
    modelTarget: brandDna.modelTarget || 'midjourney-v7',
    extraNegatives: brandDna.extraNegatives || '',
    colorNarrative,
    swatches: swatchesWithMeta,
    categories: PROMPT_CATEGORIES,
    prompts: vaultSubset,
    strictClause: STRICT_IP_SAFE_CLAUSE,
    mjNoFlags: MJ_IP_SAFE_NO_FLAGS,
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlAttr(brandDna.clientBrand || 'Client')} — Locked AI Brand Prompt Engine</title>
  <style>
    :root {
      --bg: #07090e;
      --panel: #0e121b;
      --panel-2: #141926;
      --border: rgba(255, 255, 255, 0.11);
      --text: #f4f5f7;
      --muted: #9ca3af;
      --accent: ${accentColor};
      --emerald: #10b981;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top right, rgba(212,175,55,0.09), transparent 42%), var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .wrap { max-width: 1280px; margin: 0 auto; padding: 28px 20px 64px; }
    .topbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
      padding: 20px 24px; border-radius: 20px; border: 1px solid var(--border);
      background: linear-gradient(135deg, #0d111a 0%, #121722 100%);
      margin-bottom: 20px;
    }
    .eyebrow {
      font-size: 11px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--accent); margin-bottom: 6px;
    }
    h1 { margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.02em; }
    .sub { margin: 4px 0 0; font-size: 13px; color: var(--muted); }
    .demo-banner {
      padding: 12px 18px; border-radius: 14px; border: 1px solid rgba(245,158,11,0.45);
      background: rgba(245,158,11,0.12); color: #fde68a; font-size: 12px; font-weight: 700;
      margin-bottom: 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    }
    .dna-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px;
      margin-bottom: 20px;
    }
    .dna-card {
      padding: 14px 16px; border-radius: 16px; border: 1px solid var(--border);
      background: var(--panel);
    }
    .dna-label {
      font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.14em;
      color: var(--accent); margin-bottom: 6px;
    }
    .dna-val { font-size: 12.5px; color: #e5e7eb; }
    .swatches { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 20px; }
    .swatch {
      display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 14px;
      border: 1px solid var(--border); background: var(--panel);
    }
    .chip { width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.22); flex-shrink: 0; }
    .controls {
      display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 14px 16px;
      border-radius: 16px; border: 1px solid var(--border); background: var(--panel);
      margin-bottom: 16px;
    }
    select, input[type="search"] {
      background: #090c12; color: #fff; border: 1px solid var(--border); border-radius: 10px;
      padding: 9px 12px; font-size: 12.5px; outline: none;
    }
    input[type="search"] { flex: 1; min-width: 220px; }
    .btn {
      cursor: pointer; border-radius: 10px; padding: 9px 14px; font-size: 11.5px; font-weight: 800;
      letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid var(--border);
      background: var(--panel-2); color: #fff; transition: all 0.15s ease;
    }
    .btn:hover { border-color: var(--accent); color: var(--accent); }
    .btn-primary { background: var(--accent); color: #090b10; border-color: var(--accent); }
    .btn-primary:hover { filter: brightness(1.08); color: #090b10; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
    .tab {
      cursor: pointer; border-radius: 999px; padding: 7px 13px; font-size: 11.5px; font-weight: 700;
      border: 1px solid var(--border); background: var(--panel); color: #d1d5db;
    }
    .tab.active { background: var(--accent); color: #090b10; border-color: var(--accent); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 14px; }
    .card {
      display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
      padding: 16px; border-radius: 16px; border: 1px solid var(--border); background: var(--panel);
    }
    .card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
    .code {
      display: inline-flex; align-items: center; justify-content: center; padding: 3px 8px;
      border-radius: 8px; background: rgba(212,175,55,0.16); border: 1px solid rgba(212,175,55,0.38);
      color: var(--accent); font-size: 11px; font-weight: 900; margin-right: 8px;
    }
    .card-title { font-size: 14px; font-weight: 800; color: #fff; margin: 0; }
    .card-meta { font-size: 11px; color: var(--muted); margin-top: 4px; }
    .prompt-box {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11.5px; line-height: 1.55; color: #e5e7eb;
      background: #080a0f; border: 1px solid rgba(255,255,255,0.08);
      border-radius: 12px; padding: 12px; white-space: pre-wrap; word-break: break-word;
    }
    .card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .badge-copied {
      display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px;
      background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.45);
      color: #6ee7b7; font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;
    }
    .footer {
      margin-top: 36px; padding-top: 18px; border-top: 1px solid var(--border);
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px;
      font-size: 11.5px; color: var(--muted);
    }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <div>
        <div class="eyebrow">${escapeHtmlAttr(agencyTitle)}</div>
        <h1>${escapeHtmlAttr(brandDna.clientBrand || 'Client Brand')} · Locked AI Prompt Engine</h1>
        <p class="sub">${escapeHtmlAttr(brandDna.tagline || agencySub)}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btnExportTxt" type="button">Download .TXT Pack</button>
        <button class="btn" id="btnExportJson" type="button">Download .JSON Vault</button>
      </div>
    </header>

    ${
      isProUnlocked
        ? ''
        : `<div class="demo-banner">
            <span>DEMO PREVIEW MODE: Includes 5 sample prompts of ${COMMERCIAL_PROMPTS_VAULT.length}. Acquire Pro or White-Label at aitoolsprosmart.com to compile the unwatermarked ${COMMERCIAL_PROMPTS_VAULT.length}-Prompt White-Label Client Engine.</span>
            <span>Contact: ${escapeHtmlAttr(B2B_CONCIERGE_EMAIL)}</span>
          </div>`
    }

    <section class="swatches" id="swatchesRow"></section>

    <section class="dna-grid">
      <div class="dna-card">
        <div class="dna-label">Locked Optical Signature</div>
        <div class="dna-val">${escapeHtmlAttr(brandDna.cameraBody)} · ${escapeHtmlAttr(brandDna.lensSpec)}</div>
      </div>
      <div class="dna-card">
        <div class="dna-label">Locked Lighting Architecture</div>
        <div class="dna-val">${escapeHtmlAttr(brandDna.lightingRig)}</div>
      </div>
      <div class="dna-card">
        <div class="dna-label">Locked Material Palette</div>
        <div class="dna-val">${escapeHtmlAttr(brandDna.surfaceMaterials)}</div>
      </div>
      <div class="dna-card">
        <div class="dna-label">IP-Safe Compliance Guardrail</div>
        <div class="dna-val">100% Strictly Unbranded · Zero Text · Zero Logos · Zero Watermarks · Zero Trademarks</div>
      </div>
    </section>

    <section class="controls">
      <input type="search" id="searchInput" placeholder="Filter shots by keyword, material, camera, or vertical..." />
      <select id="modelSelect" aria-label="Target AI Model">
        <option value="midjourney-v7">Midjourney v7</option>
        <option value="mystic-2.5">Mystic 2.5 Flexible</option>
        <option value="flux-prose">Flux Prose</option>
        <option value="sdxl">SDXL</option>
        <option value="gpt-image">GPT Image</option>
      </select>
      <select id="aspectSelect" aria-label="Aspect Ratio">
        <option value="native">Aspect: Shot Native</option>
        <option value="16:9">Aspect: 16:9</option>
        <option value="9:16">Aspect: 9:16</option>
        <option value="4:5">Aspect: 4:5</option>
        <option value="1:1">Aspect: 1:1</option>
        <option value="3:2">Aspect: 3:2</option>
        <option value="21:9">Aspect: 21:9 Ultrawide</option>
      </select>
      <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer;">
        <input type="checkbox" id="dnaLockToggle" />
        <span>Brand DNA Optical Lock</span>
      </label>
      <span id="copiedCounter" style="font-size:11.5px;font-weight:800;color:#6ee7b7;margin-left:auto;">0 Copied</span>
    </section>

    <nav class="tabs" id="categoryTabs"></nav>
    <main class="grid" id="promptsGrid"></main>

    <footer class="footer">
      <span>${escapeHtmlAttr(agencyTitle)} · Locked Client Prompt Engine · Zero External Dependencies</span>
      <span>B2B Support: ${escapeHtmlAttr(agencyContact)}</span>
    </footer>
  </div>

  <script>
    (function () {
      const DATA = ${safeJsonForHtmlScript(embeddedState)};
      const state = {
        category: 'all',
        query: '',
        modelTarget: DATA.modelTarget || 'midjourney-v7',
        aspectRatio: DATA.aspectRatio || 'native',
        brandDnaLock: Boolean(DATA.brandDnaLock),
        copied: new Set(),
      };

      const swatchesRow = document.getElementById('swatchesRow');
      const tabsEl = document.getElementById('categoryTabs');
      const gridEl = document.getElementById('promptsGrid');
      const searchInput = document.getElementById('searchInput');
      const modelSelect = document.getElementById('modelSelect');
      const aspectSelect = document.getElementById('aspectSelect');
      const dnaLockToggle = document.getElementById('dnaLockToggle');
      const copiedCounter = document.getElementById('copiedCounter');

      modelSelect.value = state.modelTarget;
      aspectSelect.value = state.aspectRatio;
      dnaLockToggle.checked = state.brandDnaLock;

      swatchesRow.innerHTML = DATA.swatches.map(function (sw) {
        return '<div class="swatch">' +
          '<div class="chip" style="background:' + sw.hex + '"></div>' +
          '<div style="min-width:0;">' +
            '<div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:#9ca3af;">' + sw.role + ' · ' + sw.hex + '</div>' +
            '<div style="font-size:12px;font-weight:700;color:#fff;">' + sw.materialDescriptor + '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      function stripTrailingNeg(t) {
        return String(t || '').replace(/,\\s*(strictly unbranded|completely unbranded|empty and unbranded|zero [a-z0-9/\\-\\s]+)+$/i, '').trim();
      }
      function stripOptics(t) {
        return String(t || '').replace(/,\\s*(Phase One IQ4 150MP|Hasselblad X2D 100C)[^,]*(,\\s*[^,]*\\bat\\s*f\\/\\d+(\\.\\d+)?)?/gi, '').replace(/\\s{2,}/g, ' ').replace(/,\\s*,/g, ',').trim();
      }
      function compilePrompt(shot) {
        const aspect = state.aspectRatio === 'native' ? (shot.defaultAspect || '16:9') : state.aspectRatio;
        const framingPhrase = aspect === '21:9' ? '21:9 ultrawide framing' : aspect + ' framing';
        let core = shot.basePrompt;
        if (state.brandDnaLock) {
          core = stripOptics(stripTrailingNeg(shot.basePrompt)) +
            ', harmonized with locked brand visual DNA (' + DATA.colorNarrative + '), ' +
            DATA.lightingRig + ', tactile surface palette of ' + DATA.surfaceMaterials +
            ', captured on ' + DATA.cameraBody + ', ' + DATA.lensSpec + ', tack-sharp medium-format optical micro-contrast';
        } else {
          core = stripTrailingNeg(shot.basePrompt) + ', subtle brand color grading harmonizing ' + DATA.colorNarrative;
        }
        const guard = DATA.strictClause;
        const extra = DATA.extraNegatives ? String(DATA.extraNegatives).trim() : '';
        let out = '';
        if (state.modelTarget === 'midjourney-v7') {
          const noFlags = [DATA.mjNoFlags, extra].filter(Boolean).join(', ');
          out = core + ', ' + guard + ' --ar ' + aspect + ' --v 7 --style raw --q 2 --no ' + noFlags;
        } else if (state.modelTarget === 'mystic-2.5') {
          out = 'Ultra-photorealistic commercial studio photograph (' + framingPhrase + '): ' + core + '. Optical realism calibration: true lens falloff, authentic physical micro-textures, zero synthetic CGI sheen, ' + guard + (extra ? ', avoiding ' + extra : '') + '.';
        } else if (state.modelTarget === 'flux-prose') {
          out = 'An unbranded commercial luxury campaign photograph composed in ' + framingPhrase + '. ' + core + '. Natural color science and authentic light physics across every material plane. Every visible surface remains ' + guard + '.' + (extra ? ' Avoid ' + extra + '.' : '');
        } else if (state.modelTarget === 'sdxl') {
          const neg = ['text, letters, numbers, typography, logos, watermarks, brand markings, trademarks, signatures, labels, barcodes, human faces, CGI plastic sheen, oversaturated HDR, blurry focus', extra].filter(Boolean).join(', ');
          out = 'Positive prompt: (masterpiece commercial photography:1.2), (' + framingPhrase + '), ' + core + ', 150MP medium-format micro-contrast, ' + guard + '\\nNegative prompt: ' + neg;
        } else {
          const gptAspect = aspect === '21:9' ? '21:9 ultrawide framing' : aspect + ' aspect ratio';
          out = 'Create a photorealistic luxury commercial photograph in ' + gptAspect + ' for "' + DATA.clientBrand + '" visual guidelines (unbranded stage). Scene: ' + core + '. Compliance: ' + guard + '.' + (extra ? ' Strictly avoid: ' + extra + '.' : '');
        }
        return out.replace(/#[0-9a-fA-F]{3,6}\\b/g, '').trim();
      }

      function getFiltered() {
        const q = state.query.trim().toLowerCase();
        return DATA.prompts.filter(function (p) {
          if (state.category !== 'all' && p.categoryId !== state.category) return false;
          if (!q) return true;
          return (p.code + ' ' + p.title + ' ' + p.categoryLabel + ' ' + p.basePrompt).toLowerCase().includes(q);
        });
      }

      function renderTabs() {
        const allBtn = '<button type="button" class="tab ' + (state.category === 'all' ? 'active' : '') + '" data-cat="all">All (' + DATA.prompts.length + ')</button>';
        const catBtns = DATA.categories.map(function (c) {
          const n = DATA.prompts.filter(function (p) { return p.categoryId === c.id; }).length;
          if (!n) return '';
          return '<button type="button" class="tab ' + (state.category === c.id ? 'active' : '') + '" data-cat="' + c.id + '">' + c.shortLabel + ' (' + n + ')</button>';
        }).join('');
        tabsEl.innerHTML = allBtn + catBtns;
        tabsEl.querySelectorAll('button').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.category = btn.getAttribute('data-cat');
            renderTabs();
            renderGrid();
          });
        });
      }

      function copyText(text, onDone) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(onDone).catch(function () { fallbackCopy(text, onDone); });
        } else {
          fallbackCopy(text, onDone);
        }
      }
      function fallbackCopy(text, onDone) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        onDone();
      }

      function renderGrid() {
        const items = getFiltered();
        copiedCounter.textContent = state.copied.size + ' / ' + DATA.prompts.length + ' Copied';
        if (!items.length) {
          gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:#9ca3af;">No commercial prompts match your filter.</div>';
          return;
        }
        gridEl.innerHTML = items.map(function (shot) {
          const compiled = compilePrompt(shot);
          const isCopied = state.copied.has(shot.id);
          const ar = state.aspectRatio === 'native' ? shot.defaultAspect : state.aspectRatio;
          return '<article class="card">' +
            '<div>' +
              '<div class="card-head">' +
                '<div>' +
                  '<h2 class="card-title"><span class="code">#' + shot.code + '</span>' + shot.title + '</h2>' +
                  '<div class="card-meta">' + shot.categoryLabel + ' · AR ' + ar + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="prompt-box" style="margin-top:12px;">' + compiled.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>' +
            '</div>' +
            '<div class="card-foot">' +
              (isCopied ? '<span class="badge-copied">&#10003; Copied</span>' : '<span style="font-size:11px;color:#9ca3af;">IP-Safe · Ready</span>') +
              '<button type="button" class="btn ' + (isCopied ? '' : 'btn-primary') + '" data-copy-id="' + shot.id + '">' + (isCopied ? 'Copy Again' : 'Copy Prompt') + '</button>' +
            '</div>' +
          '</article>';
        }).join('');

        gridEl.querySelectorAll('[data-copy-id]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const id = Number(btn.getAttribute('data-copy-id'));
            const shot = DATA.prompts.find(function (p) { return p.id === id; });
            if (!shot) return;
            copyText(compilePrompt(shot), function () {
              state.copied.add(id);
              renderGrid();
            });
          });
        });
      }

      function downloadFile(content, filename, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
      }

      document.getElementById('btnExportTxt').addEventListener('click', function () {
        const items = getFiltered();
        const txt = items.map(function (s) {
          return '[#' + s.code + '] ' + s.title + ' (' + s.categoryLabel + ')\\n' + compilePrompt(s) + '\\n';
        }).join('\\n');
        downloadFile(txt, (DATA.clientBrand || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-prompts.txt', 'text/plain;charset=utf-8');
      });

      document.getElementById('btnExportJson').addEventListener('click', function () {
        const items = getFiltered().map(function (s) {
          return { code: s.code, title: s.title, category: s.categoryLabel, prompt: compilePrompt(s) };
        });
        downloadFile(JSON.stringify({ clientBrand: DATA.clientBrand, model: state.modelTarget, prompts: items }, null, 2), (DATA.clientBrand || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-vault.json', 'application/json;charset=utf-8');
      });

      searchInput.addEventListener('input', function (e) { state.query = e.target.value; renderGrid(); });
      modelSelect.addEventListener('change', function (e) { state.modelTarget = e.target.value; renderGrid(); });
      aspectSelect.addEventListener('change', function (e) { state.aspectRatio = e.target.value; renderGrid(); });
      dnaLockToggle.addEventListener('change', function (e) { state.brandDnaLock = e.target.checked; renderGrid(); });

      renderTabs();
      renderGrid();
    })();
  </script>
</body>
</html>`;
}

// ── EXECUTIVE AI BRAND BOOK VECTOR PDF BUILDER ────────────────────────────────
export async function exportBrandBookPdf({
  brandDna,
  agencyBrand,
  compiledPrompts,
  isProUnlocked = false,
}) {
  const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#ffffff' });
  const accent =
    isProUnlocked && agencyBrand?.enabled && agencyBrand?.accentColor
      ? normalizeHex(agencyBrand.accentColor)
      : '#C5A059';
  const logoJpeg =
    isProUnlocked && agencyBrand?.enabled && agencyBrand?.logoDataUrl
      ? await imageUrlToPdfJpeg(agencyBrand.logoDataUrl, 180, 180, 0.9)
      : null;

  const docRef = `V10-BRAND-DNA-${String(Date.now()).slice(-6)}`;
  const modelMeta = AI_MODELS.find((m) => m.id === brandDna.modelTarget) || AI_MODELS[0];
  const swatches = (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role));

  const promptsToInclude = isProUnlocked ? compiledPrompts : compiledPrompts.slice(0, 10);

  // Page 1: Executive Visual DNA Constitution
  drawAgencyPdfHeader(pdf, agencyBrand, {
    title: 'EXECUTIVE AI BRAND VISUAL BIBLE',
    subtitle: `${brandDna.clientBrand || 'CLIENT BRAND'} · ${promptsToInclude.length}-PROMPT MATRIX`,
    docRef,
    logoJpeg,
    isProUnlocked,
  });

  let y = 114;

  // Brand Identity Block
  pdf.rect(40, y, 515, 72, { fill: '#f8f9fb', stroke: '#e2e8f0', lineWidth: 0.75 });
  pdf.rect(40, y, 4, 72, { fill: accent });
  pdf.text('CLIENT BRAND CONSTITUTION', 54, y + 18, { size: 8, font: 'F2', color: accent });
  pdf.text(brandDna.clientBrand || 'BESPOKE LUXURY CLIENT', 54, y + 36, { size: 15, font: 'F2', color: '#0f172a' });
  pdf.text(brandDna.tagline || 'Locked Visual Identity & AI Prompt Governance Specification', 54, y + 52, {
    size: 9,
    font: 'F1',
    color: '#475569',
  });
  pdf.text(
    `VERTICAL: ${brandDna.vertical || 'Luxury Commercial'}  |  TARGET MODEL: ${modelMeta.label}  |  DNA LOCK: ${brandDna.brandDnaLock ? 'ACTIVE' : 'NATIVE OPTICS'}`,
    54,
    y + 64,
    { size: 7.5, font: 'F2', color: '#334155' }
  );

  y += 90;

  // Section 1: Color Constitution (HEX / RGB / CMYK / Natural Material Descriptors)
  pdf.text('01 / LOCKED BRAND COLOR CONSTITUTION & MATERIAL LIGHT TRANSLATION', 40, y, {
    size: 9.5,
    font: 'F2',
    color: '#0f172a',
  });
  y += 12;
  pdf.paragraph(
    `Raw #HEX values are never injected into AI image prompts. Each brand swatch below is translated deterministically into photographic surface and light-response descriptors to lock visual fidelity across all ${COMMERCIAL_PROMPTS_VAULT.length} commercial prompts.`,
    40,
    y,
    { size: 8, leading: 11, maxChars: 102, font: 'F1', color: '#475569' }
  );
  y += 28;

  swatches.forEach((sw) => {
    pdf.rect(40, y, 515, 34, { fill: '#ffffff', stroke: '#e5e7eb', lineWidth: 0.6 });
    pdf.rect(48, y + 6, 22, 22, { fill: sw.hex, stroke: '#cbd5e1', lineWidth: 0.5 });
    pdf.text(`${sw.role.toUpperCase()}  (${sw.hex})`, 78, y + 15, { size: 8.5, font: 'F2', color: '#0f172a' });
    pdf.text(`${sw.rgbString}   |   ${sw.cmykString}`, 78, y + 27, { size: 7.5, font: 'F1', color: '#64748b' });
    pdf.text('PROMPT DESCRIPTOR:', 282, y + 14, { size: 7, font: 'F2', color: accent });
    pdf.text(sw.materialDescriptor, 282, y + 26, { size: 8, font: 'F1', color: '#1e293b' });
    y += 40;
  });

  y += 8;

  // Section 2: Locked Optical & Lighting Specification
  pdf.text('02 / LOCKED OPTICAL, LIGHTING & MATERIAL SIGNATURE', 40, y, {
    size: 9.5,
    font: 'F2',
    color: '#0f172a',
  });
  y += 14;

  const specRows = [
    ['CAMERA BODY', brandDna.cameraBody],
    ['OPTICAL LENS', brandDna.lensSpec],
    ['LIGHTING RIG', brandDna.lightingRig],
    ['SURFACE MATERIALS', brandDna.surfaceMaterials],
    ['ASPECT GOVERNANCE', brandDna.aspectRatio === 'native' ? 'Shot-Native Ratio (16:9 / 9:16 / 4:5 / 1:1 / 3:2 / 21:9)' : `Locked ${brandDna.aspectRatio} Master Aspect`],
  ];

  specRows.forEach(([label, val]) => {
    pdf.rect(40, y, 515, 24, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.5 });
    pdf.text(label, 50, y + 15, { size: 7.5, font: 'F2', color: '#334155' });
    const truncated = String(val || '').length > 88 ? `${String(val).slice(0, 85)}...` : String(val || '');
    pdf.text(truncated, 162, y + 15, { size: 8, font: 'F1', color: '#0f172a' });
    y += 28;
  });

  y += 10;

  // Section 3: Strict IP-Safe Commercial Compliance Clause
  pdf.rect(40, y, 515, 76, { fill: '#0b0e15', stroke: accent, lineWidth: 1 });
  pdf.text('03 / STRICT IP-SAFE & ZERO-TRADEMARK COMMERCIAL COMPLIANCE CLAUSE', 54, y + 18, {
    size: 8.5,
    font: 'F2',
    color: accent,
  });
  pdf.paragraph(
    'Every prompt in this AI Brand Visual Constitution enforces zero text, zero letters, zero numbers, zero logos, zero watermarks, zero brand markings, zero third-party trademarks, and zero biometric faces. Outputs are engineered for blank-label luxury packaging mockups, global OOH campaigns, and commercial agency production.',
    54,
    y + 34,
    { size: 8, leading: 11.5, maxChars: 96, font: 'F1', color: '#e2e8f0' }
  );

  if (!isProUnlocked) {
    y += 88;
    pdf.rect(40, y, 515, 28, { fill: '#fef3c7', stroke: '#f59e0b', lineWidth: 0.8 });
    pdf.text(
      `DEMO PREVIEW PDF: Showing ${promptsToInclude.length} of ${compiledPrompts.length} prompts. Unlock Pro / White-Label at aitoolsprosmart.com for full ${COMMERCIAL_PROMPTS_VAULT.length}-Prompt Bible.`,
      50,
      y + 17,
      { size: 7.5, font: 'F2', color: '#92400e' }
    );
  }

  // Pages 2+: Commercial Prompt Matrix
  const startNewPromptPage = (pageSubtitle) => {
    pdf.addPage('#ffffff');
    drawAgencyPdfHeader(pdf, agencyBrand, {
      title: 'COMMERCIAL MASTER PROMPT MATRIX',
      subtitle: pageSubtitle,
      docRef,
      logoJpeg,
      isProUnlocked,
    });
    return 112;
  };

  let curY = startNewPromptPage(`${promptsToInclude.length} COMPILED PROMPTS · ${modelMeta.label}`);

  promptsToInclude.forEach((shot) => {
    const wrappedLines = [];
    const rawPrompt = shot.compiledPrompt.replace(/\n/g, ' | ');
    const words = rawPrompt.split(/\s+/);
    let currentLine = '';
    for (const w of words) {
      if ((currentLine + ' ' + w).trim().length <= 104) {
        currentLine = (currentLine + ' ' + w).trim();
      } else {
        if (currentLine) wrappedLines.push(currentLine);
        currentLine = w;
      }
    }
    if (currentLine) wrappedLines.push(currentLine);

    const cardHeight = 28 + wrappedLines.length * 10 + 10;
    if (curY + cardHeight > 782) {
      curY = startNewPromptPage(`${promptsToInclude.length} COMPILED PROMPTS · ${modelMeta.label}`);
    }

    pdf.rect(40, curY, 515, cardHeight, { fill: '#f8fafc', stroke: '#e2e8f0', lineWidth: 0.55 });
    pdf.rect(40, curY, 3, cardHeight, { fill: accent });
    pdf.text(`#${shot.code}  ${shot.title.toUpperCase()}`, 50, curY + 14, {
      size: 8.5,
      font: 'F2',
      color: '#0f172a',
    });
    pdf.text(`${shot.categoryLabel}  |  AR ${shot.effectiveAspect}`, 546, curY + 14, {
      size: 7.2,
      font: 'F1',
      color: '#64748b',
      align: 'right',
    });

    let lineY = curY + 28;
    wrappedLines.forEach((ln) => {
      pdf.text(ln, 50, lineY, { size: 7.4, font: 'F1', color: '#334155' });
      lineY += 10;
    });

    curY += cardHeight + 8;
  });

  const safeBrandSlug = (brandDna.clientBrand || 'client-brand')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const blob = pdf.buildBlob();
  triggerDownload(blob, `${safeBrandSlug || 'v10'}-ai-brand-visual-bible.pdf`);
}

// ── B2B 48H BESPOKE BRIEF MAILTO HELPER ───────────────────────────────────────
export function buildBespokeBriefMailto(brandDna, agencyBrand, tierLabel = '$499 Pro (Single Brand) / $1,690 Agency White-Label') {
  const swatches = (brandDna.swatches || []).map((s) => hexToColorInfo(s.hex, s.role));
  const modelMeta = AI_MODELS.find((m) => m.id === brandDna.modelTarget) || AI_MODELS[0];
  const subject = `48h Turnkey Bespoke AI Brand Engine Brief — ${brandDna.clientBrand || 'Client Brand'} (${tierLabel})`;

  const bodyLines = [
    'Hello AI Tools Pro Smart Executive Engineering Team,',
    '',
    'We would like to commission a 48h Turnkey Bespoke AI Brand Engine:',
    `- Requested Tier: ${tierLabel}`,
    `- Client Brand: ${brandDna.clientBrand || 'TBD'}`,
    `- Brand Mandate / Tagline: ${brandDna.tagline || 'TBD'}`,
    `- Industry Vertical: ${brandDna.vertical || 'Luxury Commercial'}`,
    `- Agency / Sender: ${agencyBrand?.agencyName || 'Direct Brand Team'} (${agencyBrand?.email || 'reply to this email'})`,
    '',
    'LOCKED VISUAL DNA SUMMARY:',
    ...swatches.map((sw, i) => `  ${i + 1}. ${sw.role}: ${sw.hex} (${sw.materialDescriptor})`),
    `- Camera & Lens Signature: ${brandDna.cameraBody} · ${brandDna.lensSpec}`,
    `- Lighting Rig: ${brandDna.lightingRig}`,
    `- Surface Materials: ${brandDna.surfaceMaterials}`,
    `- Primary Target AI Model: ${modelMeta.label}`,
    `- Strict IP-Safe Guardrail: ${brandDna.ipSafeGuardrail ? 'ENABLED' : 'STANDARD'}`,
    '',
    'Additional client references / 48h delivery notes:',
    '[Attach client logo, moodboard, or specific SKU requirements here]',
  ];

  return `mailto:${B2B_CONCIERGE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}
