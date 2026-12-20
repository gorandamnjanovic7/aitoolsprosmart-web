// ============================================================================
// FAJL: src/V10PromptGenerator.jsx
// RUTA / NAMENA: /goran (V10 Master Prompt Generator — SVIH 38 KATEGORIJA SA PO
// 50 UNIKATNIH BAZA = 1.900 RAZLIČITIH SCENA • NULA DUPLIKATA ZA AGENCY BUNDLE 45x)
// ============================================================================
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Zap,
  Flame,
  ChevronLeft,
  ChevronsLeft,
  ChevronRight,
  Copy,
  Check,
  LayoutGrid,
  X,
  ArrowUpRight,
  Shuffle
} from 'lucide-react';
import {
  SUBJECT_POSITION_OPTIONS,
  resolveEffectivePosition,
  getFramingDirective,
  filterAnglesForPosition,
  sanitizeFramingConflicts,
  formatPositionBadge
} from './v10SubjectFraming';
import { useHiddenNativeCursor } from './useHiddenNativeCursor';

export const HIDDEN_VAULT_ROUTE = '/goran';

const FALLBACK_PREVIEW_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <radialGradient id="bg" cx="75%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#14292e"/>
        <stop offset="55%" stop-color="#090d14"/>
        <stop offset="100%" stop-color="#05070b"/>
      </radialGradient>
      <linearGradient id="prism1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.65"/>
        <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.75"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <path d="M260,450 C360,310 520,240 800,190 L800,450 Z" fill="#0d131d" opacity="0.85"/>
    <polygon points="410,450 675,75 565,450" fill="url(#prism1)" stroke="#e2e8f0" stroke-opacity="0.6" stroke-width="1.5"/>
    <polygon points="340,145 765,375 725,405" fill="url(#prism1)" stroke="#34d399" stroke-opacity="0.55" stroke-width="1.2"/>
  </svg>`
)}`;

const parseTaggedSubject = (entry) => {
  if (typeof entry !== 'string') {
    return { ...entry, placement: entry.placement || 'center' };
  }
  if (entry.startsWith('SL|')) return { text: entry.slice(3), placement: 'left', lightingGroup: 'specifiedSky' };
  if (entry.startsWith('SR|')) return { text: entry.slice(3), placement: 'right', lightingGroup: 'specifiedSky' };
  if (entry.startsWith('SC|')) return { text: entry.slice(3), placement: 'center', lightingGroup: 'specifiedSky' };
  if (entry.startsWith('L|')) return { text: entry.slice(2), placement: 'left' };
  if (entry.startsWith('R|')) return { text: entry.slice(2), placement: 'right' };
  if (entry.startsWith('C|')) return { text: entry.slice(2), placement: 'center' };
  return { text: entry, placement: 'center' };
};

const wrapSubjects = (items) => items.map(parseTaggedSubject);

// Bihektivni generator 50 potpuno različitih modela/scena po kategoriji:
// Spaja F različitih formi/arhitektura sa E različitih materijalnih ili ambijentalnih izdanja
// tako da svih 50 kombinacija budu 100% unikatne i da uzastopni indeksi menjaju i formu i izdanje.
const compose50 = (forms, editions, placements = ['center'], extra = {}) => {
  const F = forms.length;
  const E = editions.length;
  const total = Math.min(50, F * E);
  return Array.from({ length: total }, (_, k) => {
    const fIdx = k % F;
    const q = Math.floor(k / F);
    const eIdx = (fIdx + q) % E;
    const placement = placements[k % placements.length];
    return {
      text: `${forms[fIdx]}, ${editions[eIdx]}`,
      placement,
      ...extra
    };
  });
};

const capitalizeFirst = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : '');

const resolveCompositionClause = (placement, categoryId, variantIndex = 0, isExplicitOverride = false) => {
  if (isExplicitOverride && (placement === 'left' || placement === 'center' || placement === 'right')) {
    const directive = capitalizeFirst(getFramingDirective(placement, variantIndex));
    if (categoryId === 'vila-na-moru' || categoryId === 'oceanfront-villas') {
      return `${directive}, capturing the entire structure from foundation terraces to roofline with razor-straight tilt-shift verticals and commanding luxury presence`;
    }
    return directive;
  }
  if (categoryId === 'vila-na-moru' || categoryId === 'oceanfront-villas') {
    const alignment =
      placement === 'center'
        ? 'Hero architectural composition centering the complete estate harmoniously within its natural coastal or mountain topography'
        : `Refined asymmetric architectural composition anchoring the residence toward the ${placement} while opening panoramic scenic breathing room across the opposite side`;
    return `${alignment}, capturing the entire structure from foundation terraces to roofline with razor-straight tilt-shift verticals and commanding luxury presence`;
  }
  if (categoryId === 'luxury-car-parts-brakes-seats-lights') {
    return 'Framed tightly on the left half of the widescreen composition showcasing only this installed supercar section in dramatic sculptural detail, while the entire right half dissolves into pure, unobstructed #05070B pitch-black negative space';
  }
  if (placement === 'left' || placement === 'right') {
    return capitalizeFirst(getFramingDirective(placement, variantIndex));
  }
  return capitalizeFirst(getFramingDirective('center', variantIndex));
};

const CAMERA_VANTAGE_BY_GROUP = {
  macro: [
    'captured from an intimate low 30-degree hero macro angle emphasizing three-dimensional sculptural depth',
    'framed from a crisp three-quarter macro perspective revealing rich multi-layered surface geometry and bevels',
    'shot dead-on at eye-level optical axis with monumental symmetry and razor-thin focal plane separation',
    'captured from an elevated 45-degree collector showcase angle highlighting intricate craftsmanship and specular edges',
    'framed from a dramatic grazing side-macro vantage point exaggerating fine metallic grain, crystal facets, and carbon weave',
    'shot from a tight diagonal hero perspective creating dynamic leading lines across the focal plane'
  ],
  architectural: [
    'captured from a commanding low water-level architectural vantage point doubling the structure in tranquil foreground reflections',
    'framed from an elevated three-quarter hillside architectural viewpoint revealing tiered terraces, infinity water edges, and horizon depth',
    'shot dead-on in monumental symmetrical 1-point rectilinear architectural perspective with dramatic foreground leading lines',
    'captured from a wide diagonal twilight perspective showcasing both the primary sunlit elevation and glowing cantilevered side wings',
    'framed through natural foreground stone, manicured Mediterranean foliage, or infinity-pool edge for rich three-plane architectural depth',
    'shot from a poised eye-level architectural terrace vantage point connecting indoor luxury living spaces seamlessly with the horizon'
  ],
  telephoto: [
    'captured from a dramatic ground-level wildlife eye-to-eye vantage point with powerful telephoto background compression',
    'framed from a low three-quarter action angle freezing suspended water droplets, snow powder, and crisp fur micro-strands',
    'shot across a shimmering foreground water or ice plane with monumental National Geographic subject isolation',
    'captured from a patient concealed low-angle perspective silhouetted against towering atmospheric mountain or ocean layers',
    'framed in a dynamic environmental wide-telephoto tracking composition balancing raw animal power with majestic untouched wilderness'
  ],
  portrait: [
    'captured from an intimate eye-level three-quarter editorial angle with magnetic catchlights in the iris',
    'framed from a slightly low sculptural hero portrait angle lending regal poise and cheekbone definition',
    'shot in dramatic cinematic profile-to-three-quarter turn catching luminous rim light along jawline and fine hair strands',
    'captured at close medium-format conversational distance with velvety falloff from eyelashes to background bokeh',
    'framed with classical fine-art symmetry and poised editorial posture inside deep atmospheric space'
  ],
  culinary: [
    'captured from an appetizing 35-degree Michelin diner perspective showcasing layered plating height, glistening jus, and both side dishes',
    'framed from a low 20-degree hero gastronomy angle where crystal stemware and candlelight melt into golden background bokeh orbs',
    'shot from a refined 45-degree editorial table-side angle revealing the full fine-dining place setting, main course, and dual accompaniments',
    'captured diagonally across crisp damask linen and polished silver flatware leading directly into the glistening plated centerpiece',
    'framed close and low across the porcelain rim to emphasize juicy sear crust, delicate micro-herbs, and deep restaurant blur'
  ],
  universal: [
    'captured from a low sculptural hero angle lending monumental presence and rich foreground-to-background separation',
    'framed from a dynamic three-quarter cinema vantage point with natural leading lines and deep optical dimensionality',
    'shot at poised eye-level perspective with balanced horizon geometry and museum-grade subject clarity',
    'captured from an atmospheric wide-medium editorial angle immersing the subject inside expansive environmental depth',
    'framed from a dramatic grazing angle that maximizes specular reflections, wet textures, and three-dimensional volume'
  ]
};

const LUXURY_AESTHETIC_POLISH = {
  macro: [
    'exhibiting physically accurate diamond and sapphire refractive index dispersion, anisotropic brushed metal micro-grooves, crisp anti-reflective crystal coating, and museum-grade specular brilliance',
    'showcasing tactile sub-millimeter material perfection, authentic carbon-fiber twill depth, liquid-mirror clearcoat reflections, and rich velvety shadow contrast',
    'rendered with ultra-high micro-contrast, jewel-like specular glints, physically faithful subsurface scattering, and breathtaking 150MP commercial luxury appeal'
  ],
  architectural: [
    'showcasing museum-grade Architectural Digest styling, warm inviting 2700K interior designer illumination contrasting against crisp natural stone, travertine pores, bleached teak grain, and mirror-calm infinity water reflections',
    'exhibiting breathtaking billionaire-estate visual polish, crystal-clear low-iron starphire glass reflections, lush manicured botanical landscaping, and rich cinematic dynamic range from deep shadows to luminous highlights',
    'rendered with extraordinary 150MP architectural clarity, tactile limestone and timber patina, shimmering turquoise water caustics, and effortless luxury resort atmosphere'
  ],
  telephoto: [
    'exhibiting award-winning National Geographic & BBC Earth visual majesty, razor-sharp individual fur, whisker, and feather micro-strands, glistening eye catchlights, and breathtaking atmospheric wilderness grandeur',
    'showcasing raw untamed natural beauty, frozen mid-air crystal water spray and breath vapor, rich organic color separation, and smooth cinema-grade background bokeh'
  ],
  portrait: [
    'exhibiting authentic pore-level epidermal micro-texture, fine vellus facial hair, luminous crystal-clear iris fibers, natural lip sheen, and rich editorial beauty without any plastic skin smoothing',
    'showcasing breathtaking sculptural chiaroscuro beauty, lifelike subsurface skin translucency, couture fabric weave fidelity, and velvety medium-format bokeh'
  ],
  culinary: [
    'exhibiting mouthwatering Michelin-three-star culinary artistry, glistening Maillard sear crust, delicate micro-droplets of infused herb oil and glossy reduction jus, crisp linen weave, and sumptuous golden chandelier bokeh',
    'showcasing vibrant natural gourmet colors, subtle wisp of organic warmth, sparkling lead-crystal stemware highlights, and rich editorial food-magazine allure'
  ],
  universal: [
    'exhibiting breathtaking 150MP commercial visual magnetism, physically accurate reflections and refractive caustics, rich cinematic color harmony, and tactile real-world material authenticity',
    'showcasing gallery-grade photographic beauty, deep velvety shadows, luminous unclipped highlights, polarizer-controlled surface sheen, and extraordinary spatial depth'
  ]
};

const RAW_PREFIX_TEMPLATES = {
  mediumFormat: [
    (n) => `RAW_${n}.3FR:`,
    (n) => `IQ4_${n}.IIQ:`,
    (n) => `H6D_${n}.3FR:`,
    (n) => `GFX_${n}.RAF:`
  ],
  exrOptical: [
    (n) => `render_${n}.EXR:`,
    (n) => `RAW_${n}.3FR:`,
    (n) => `IQ4_${n}.IIQ:`,
    (n) => `aces_${n}.EXR:`
  ],
  cinemaLeica: [
    (n) => `LEICA_M11P_${n}.DNG:`,
    (n) => `A001_C004_${n}.ari:`,
    (n) => `IMG_${n}.CR2:`,
    (n) => `C001_${n}.R3D:`
  ],
  wildlifeAction: [
    (n) => `DSC_${n}.NEF:`,
    (n) => `IMG_${n}.CR2:`,
    (n) => `A1_${n}.ARW:`,
    (n) => `C002_${n}.R3D:`
  ],
  culinaryRaw: [
    (n) => `RAW_${n}.3FR:`,
    (n) => `IMG_${n}.CR2:`,
    (n) => `LEICA_SL2_${n}.DNG:`,
    (n) => `GFX_${n}.RAF:`
  ]
};

const EXIF_BY_OPTICS_GROUP = {
  macro: [
    'EXIF: f/5.6, 1/250s, ISO 64, Polarizer Filter, WB: 5400K Studio',
    'EXIF: f/8.0, 1/160s, ISO 64, Focus-Stacked Tack-Sharpness, WB: 5500K',
    'EXIF: f/4.5, 1/320s, ISO 50, 16-bit Linear RAW, WB: 5200K'
  ],
  architectural: [
    'EXIF: f/8.0, 1/125s, ISO 64, Circular Polarizer, WB: 5500K',
    'EXIF: f/11, 1/60s, ISO 64, Tilt-Shift Zero-Distortion, WB: 5300K',
    'EXIF: f/9.0, 1/100s, ISO 50, 15-Stop Dynamic Range, WB: 5400K'
  ],
  telephoto: [
    'EXIF: f/2.8, 1/3200s, ISO 200, Eye-AF Lock, WB: 5600K Natural',
    'EXIF: f/4.0, 1/2500s, ISO 160, Uncompressed 14-bit RAW, WB: 5800K',
    'EXIF: f/2.8, 1/4000s, ISO 250, High-Speed Sync, WB: Daylight'
  ],
  portrait: [
    'EXIF: f/1.8, 1/250s, ISO 80, True Epidermal Micro-Texture, WB: 5200K',
    'EXIF: f/2.0, 1/320s, ISO 64, Apochromatic Prime, WB: 5000K',
    'EXIF: f/1.4, 1/400s, ISO 64, Creamy Optical Bokeh, WB: 5100K'
  ],
  culinary: [
    'EXIF: f/1.4, 1/160s, ISO 100, Ultra-Shallow Restaurant Bokeh, WB: 4600K',
    'EXIF: f/1.8, 1/200s, ISO 80, Tack-Sharp Plated Plane, WB: 4700K',
    'EXIF: f/2.0, 1/125s, ISO 80, Warm Michelin Ambience, WB: 4500K'
  ],
  universal: [
    'EXIF: f/2.8, 1/250s, ISO 64, 16-bit True-Color RAW, WB: 5400K',
    'EXIF: f/4.0, 1/200s, ISO 64, Polarizer Controlled Reflections, WB: 5500K',
    'EXIF: f/2.0, 1/320s, ISO 80, Zero Artificial Oversharpening, WB: 5300K'
  ]
};

const POST_PIPELINE_TAGS = [
  'master color graded in DaVinci Resolve Studio (ARRI LogC4 filmic highlight roll-off, rich natural saturation, deep clean blacks, uncompressed 16-bit ACEScg RAW)',
  'developed in Capture One Pro 16-bit Cultural Heritage pipeline (true-to-life luxury color science, crisp micro-contrast, fine organic optical grain, zero HDR haloing)',
  'calibrated in ACEScct wide-gamut cinema pipeline (Kodak Vision3 50D highlight delicacy, luminous midtones, velvet shadow depth, unretouched 150MP print master)'
];

const MASTER_NEGATIVE_GUARD =
  '100% IP-safe clean commercial master photograph: strictly zero text, zero letters, zero brand logos, zero emblems, zero watermarks, zero signatures, zero license plates, zero hull names, zero tail numbers, zero UI overlays, zero CGI plastic look, zero waxy skin, zero warped geometry, zero blur';

// ============================================================================
// SVIH 38 KATEGORIJA — SVAKA IMA TAČNO 50 POTPUNO RAZLIČITIH BAZA (1.900 BAZA!)
// ============================================================================
const CATEGORIES = [
  {
    id: 'luxury-car-parts-brakes-seats-lights',
    label: 'Luksuzni auto-delovi, kokpit i detalji superautomobila (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_4082.3FR • Phase One IQ4 150MP • 50 potpuno različitih spoljašnjih i unutrašnjih delova superautomobila bez logotipa.',
    subjects: wrapSubjects([
      'L|a macro close-up of a sculpted rear taillight cluster flush-mounted into a dark titanium coupe quarter-panel with glowing crimson 3D OLED blades and glossy woven carbon diffuser trim',
      'L|a macro close-up of an angular laser-LED front headlight in a midnight-blue supercar fender with crystal-white DRL blades and exposed glossy carbon splitter fins',
      'L|an ultra-sharp detail of a cross-drilled carbon-ceramic brake rotor with racing-yellow six-piston caliper inside a forged dark Y-spoke wheel and gunmetal fender',
      'L|a tight exterior detail of a slotted carbon-ceramic brake disc and electric cobalt-blue caliper inside a twin-spoke forged wheel framed by liquid-silver bodywork',
      'L|an exterior close-up of a ventilated ceramic brake rotor and fiery magma-orange caliper behind a satin-black forged wheel and pearl-obsidian carbon fender',
      'L|a macro exterior detail of a carbon-ceramic brake disc and crimson-red monoblock caliper behind a brushed-champagne forged alloy wheel on a dark emerald coupe',
      'L|a close-up exterior view of a sapphire glass-covered mid-engine V12 bay revealing brushed-titanium intake plenums, gold heat shielding, and carbon X-braces',
      'L|a tight interior macro of a curved OLED digital gauge cluster and ambient-lit steering hub in black Nappa leather, billet aluminum, and glossy carbon fiber',
      'L|an interior close-up of a bolstered sport bucket seat in cognac aniline leather with diamond stitching and an exposed glossy carbon-fiber shell',
      'L|a macro close-up of a flat-bottom Nappa leather and forged-carbon steering wheel with illuminated shift LEDs, titanium paddle shifters, and rotary drive dials',
      'L|a tight interior macro of a sculpted carbon-fiber center console with billet aluminum toggle switches, knurled rotary dials, and warm backlit buttons',
      'L|an interior close-up of a panoramic multi-layered leather-and-carbon dashboard with ambient contour light strips and turbine metal air vents',
      'L|a close-up interior detail of a quilted saddle-tan leather door panel with billet seat switches, laser-perforated metal speaker grille, and carbon trim',
      'L|a tight interior macro of a floor-mounted CNC-machined billet-aluminum single accelerator throttle pedal with milled grip channels in warm footwell light',
      'L|an exterior macro of an exposed glossy carbon-fiber aerodynamic side mirror on twin winglet stalks with amber LED turn strip on a charcoal coupe door',
      'L|a close-up exterior view of a swan-neck exposed carbon-fiber rear GT wing and endplate mounted above a metallic obsidian decklid',
      'L|a dramatic exterior detail of quad heat-blued titanium exhaust tailpipes integrated into a glossy woven carbon-fiber rear diffuser',
      'L|an exterior close-up of glossy carbon-fiber hood extractor vents and a sculpted sapphire-blue metallic fender crease',
      'L|a macro detail of a forged magnesium center-lock wheel hub and anodized titanium center nut over a ceramic brake assembly',
      'L|an exterior close-up of a sculpted side air-intake scoop in forged carbon fiber against mirror-gloss British-racing-green metallic paintwork',
      'L|a precision exterior macro of a flush brushed-titanium and carbon fuel filler cap set into a metallic dark-silver rear quarter-panel',
      'L|an exterior close-up of twin glossy carbon-fiber front dive-plane canards and corner splitter beneath midnight-black paintwork',
      'L|a close-up exterior detail of a rear flying-buttress C-pillar aero channel in bronze-grey metallic paintwork and exposed carbon weave',
      'L|an exterior macro of a darkened parametric honeycomb front grille with glossy carbon surround and piercing white LED light blades',
      'L|an exterior detail of an aerodynamic glossy carbon-fiber rocker side skirt along the lower edge of a slate-grey supercar door',
      'L|an interior macro of an open-gate billet-titanium manual gear shifter turret mounted in an exposed carbon-fiber center tunnel',
      'L|a tight interior macro of a crimson crystal engine Start-Stop button with flip-up metal guard on a woven carbon console',
      'L|a close-up interior detail of an unmarked skeleton tourbillon dashboard clock set into saddle-stitched leather and carbon trim',
      'L|an interior close-up of a rising CNC-milled aluminum acoustic tweeter lens on a quilted leather dashboard corner with cyan ambient glow',
      'L|a tight interior detail of jet-turbine brushed-titanium air vents with knurled rings set into glossy carbon and black leather',
      'L|an interior close-up of ivory quilted aniline leather rear lounge seats divided by a floating carbon console with backlit touch controls',
      'L|a macro interior detail of a split-folding quilted leather armrest beside a jewel-knurled rotary infotainment controller',
      'L|an interior close-up of an illuminated carbon-fiber door sill kickplate beside bolstered burgundy leather sport seating',
      'L|a tight interior macro of an Alcantara and carbon-fiber overhead aviation-style toggle switch roof panel',
      'L|an interior close-up of a glossy carbon-fiber racing harness pass-through bezel in a charcoal Alcantara sport headrest',
      'L|an exterior macro of motorized active rear aerodynamic spoiler flaps deployed above a full-width crimson LED light bar',
      'L|an exterior close-up of carbon-fiber front fender louver gills venting heat behind a forged bronze alloy wheel',
      'L|an exterior macro of a central twin-outlet ceramic-coated black hexagonal exhaust exiting through a titanium mesh rear fascia',
      'L|an exterior close-up of a double-bubble exposed glossy carbon-fiber coupe roof panel meeting rain-beaded dark tinted glass',
      'L|an exterior detail of a flush motorized pop-out billet aluminum door handle set into mirror-gloss metallic amethyst bodywork',
      'L|an exterior macro of an exposed Formula-inspired pushrod suspension coilover damper visible through a clear Lexan engine deck window',
      'L|an exterior close-up of a sculpted rear shark-fin aerodynamic spine in woven carbon fiber splitting a louvered engine cover',
      'L|an exterior macro of smoked crystal jewel-optic projector headlamp cubes with ice-blue laser internals',
      'L|an exterior close-up of an integrated rear ducktail carbon-fiber lip spoiler curving above metallic champagne-silver quarters',
      'L|an interior macro of exposed billet-aluminum dual brake-and-throttle pedal box linkages on a bare carbon-tub floor',
      'L|an interior close-up of bespoke quilted cognac leather luggage straps securing a fitted weekender case behind coupe seats',
      'L|an interior macro of brushed-rose-gold column-mounted long shift paddles behind an Alcantara steering wheel rim',
      'L|an interior close-up of a passenger-side slim OLED performance telemetry strip embedded flush into glossy carbon dashboard trim',
      'L|an interior macro of precision rotary hydraulic suspension-height and exhaust-valve billet dials on a leather bridge console',
      'L|a dramatic side-profile nose detail of a low-slung metallic gunmetal supercar wedge nose and carbon front splitter lip'
    ])
  },
  {
    id: 'luxury-watches',
    label: 'Luksuzni satovi i visoko časovničarstvo (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_5120.IIQ • Phase One IQ4 150MP • 50 unikatnih modela satova bez ijednog slova ili logotipa na brojčaniku.',
    subjects: compose50(
      [
        'a complete octagonal skeleton mechanical tourbillon wristwatch with exposed gear bridges',
        'a complete ultra-thin dress mechanical wristwatch with stepped lugs and guilloché dial',
        'a complete unidirectional ceramic-bezel mechanical diving chronograph with recessed subdials',
        'a complete perpetual-style moonphase mechanical timepiece with aventurine starlight disc',
        'a complete tonneau-shaped double-tourbillon watch with arched skeletonized baseplate',
        'a complete monolithic cushion-case chronograph with column-wheel subdials and pump pushers',
        'a complete full-milled transparent sapphire-crystal-case skeleton tourbillon watch',
        'a complete fluted-bezel dual-time GMT mechanical wristwatch with faceted baton indices',
        'a complete dual-hemisphere world-timer mechanical watch with relief-engraved continents',
        'a complete rectangular Art-Deco reversible mechanical dress watch with small-seconds subdial',
        'a complete high-horology minute-repeater skeleton watch revealing polished steel gongs and hammers',
        'a complete integrated-bracelet glacier-textured dial mechanical sports watch with beveled chamfers',
        'a complete regulator mechanical timepiece with eccentric off-center overlapping sapphire sub-rings',
        'a complete jumping-hour mechanical dress watch with a clean aperture window and wandering minutes',
        'a complete celestial planisphere astronomical wristwatch displaying golden constellation geometry',
        'a complete triple-axis spherical tourbillon timepiece beneath a high-domed cambered sapphire crystal',
        'a complete bullhead top-pusher racing mechanical chronograph with perforated rally-style Architecture',
        'a complete monopusher split-seconds rattrapante chronograph with exposed blued-steel clamps',
        'a complete ultra-flat openworked micro-rotor automatic watch showing a solid guilloché rotor',
        'a complete retrograde-date mechanical timepiece with fan-shaped sector arch and lance hands',
        'a complete meteorite-dial mechanical chronograph with natural Widmanstätten crystalline iron texture',
        'a complete enamel-cloisonné dial dress watch depicting ocean wave geometry in fine gold wire',
        'a complete cushion-shaped bronze-and-titanium expedition diver watch with high-relief luminous markers',
        'a complete mystery-dial mechanical watch where diamond-cut hands appear to float in clear sapphire',
        'a complete twin-barrel 10-day power-reserve skeleton timepiece with linear torque indicator'
      ],
      [
        'crafted in brushed grade-5 titanium and platinum with cool ice-blue and slate tones, strictly unmarked with zero dial text or logos',
        'forged in hand-polished 18k rose and honey gold with warm champagne-copper accents and hand-stitched alligator strap, completely free of branding'
      ],
      ['center']
    )
  },
  {
    id: 'diamonds-jewelry',
    label: 'Dijamanti i visoki nakit (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85',
    previewNote: 'H6D_3094.3FR • Hasselblad H6D-100c • 50 unikatnih komada visokog nakita i dragog kamenja.',
    subjects: compose50(
      [
        'an uncut raw diamond octahedron resting beside a precision 10-carat round brilliant solitaire diamond',
        'an entire graduated emerald-cut diamond rivière high-jewelry necklace arranged in a luminous arc',
        'an architectural emerald-cut solitaire ring flanked by tapered baguette side diamonds',
        'a sculptural pair of wide geometric high-jewelry cuffs channel-set with princess and baguette diamonds',
        'a cushion-cut royal Kashmir-blue sapphire cocktail ring framed by a pear-diamond halo',
        'a radiant-cut fancy-vivid canary yellow diamond solitaire ring with micro-pavé gallery',
        'a pair of cascading chandelier drop earrings set with pigeon-blood rubies and marquise diamonds',
        'an octagonal vivid-green Colombian emerald pendant suspended on a diamond-set chain',
        'an articulated Art-Deco geometric tennis bracelet alternating step-cut sapphires and white diamonds',
        'a golden South Sea pearl and pavé-diamond sculptural bypass ring',
        'a pear-shaped fancy-pink diamond drop necklace centerpiece in double pavé',
        'a coiled serpent-inspired high-jewelry collar necklace snow-set with brilliant diamonds and emerald eyes',
        'an oval lotus-orange-pink Padparadscha sapphire ring flanked by half-moon white diamonds',
        'a loose museum gemstone trio of an emerald-cut diamond, royal sapphire, and Burmese ruby',
        'a tiara-inspired diamond hair diadem with suspended briolette-cut diamond drops',
        'a heart-cut D-flawless solitaire diamond pendant resting beside matching stud earrings',
        'an Asscher-cut diamond solitaire ring with stepped octagonal windmills of spectral fire',
        'a paraiba-tourmaline neon-turquoise cabochon necklace surrounded by marquise diamond petals',
        'a botanical orchid high-jewelry brooch fully pavé-set with white, pink, and yellow diamonds',
        'a three-stone trilogy ring featuring an oval Burmese ruby between two pear-cut white diamonds',
        'a lariat Y-silhouette diamond necklace terminating in twin faceted briolette emerald drops',
        'a signet-proportioned men’s high-jewelry ring gypsy-set with a flush square emerald-cut diamond',
        'a pair of spiral hoop earrings encrusted inside-and-out with graduated round brilliant diamonds',
        'a multi-strand Akoya pearl torsade choker united by an octagonal diamond-and-sapphire clasp',
        'an imperial-topaz sherry-gold pear-cut cocktail ring framed by interwoven diamond ribbons'
      ],
      [
        'forged in mirror-polished 950 platinum refracting crisp rainbow spectral fire, zero logos',
        'crafted in warm 18k champagne and rose gold with museum-grade prong craftsmanship, zero branding'
      ],
      ['center']
    )
  },
  {
    id: 'obsidian-24k-gold-vault',
    label: 'Hero pozadine: Crni opsidijan i 24K zlato (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=85',
    previewNote: 'render_1084.EXR • 50 unikatnih crno-zlatnih 24K Hero pozadina sa čistom levom trećinom.',
    subjects: compose50(
      [
        'a deep sculptural vortex of mirror-polished black liquid obsidian spiraling inward',
        'flowing diagonal waves of enamel-smooth black obsidian in arrested fluid motion',
        'two razor-thin curved smoked-black optical glass crescents rising above polished obsidian',
        'undulating ribbons of poured piano-black liquid chrome curling gracefully in mid-air',
        'a recessed concave eclipse lens of mirror-black obsidian catching a grazing light arc',
        'architectural overlapping fins of smoked dielectric glass emerging from volcanic obsidian',
        'a levitating torus ring of mirror-polished black zirconium suspended above dark slate',
        'cascading terraced steps of glossy black basalt sculpted in geometric relief',
        'an origami-faceted monolith of pitch-black obsidian split along kintsugi-style seams',
        'intertwined double-helix ribbons of satin-black carbon glass and liquid obsidian'
      ],
      [
        'framed by razor-thin 24k gold-coated optical rims projecting warm golden caustics',
        'split by a luminous vein of suspended 24k gold micro-dust and creamy amber bokeh',
        'interleaved with shimmering strata of crushed 24k gold leaf and champagne specular glints',
        'kissed by thin rivers of molten 24k gold pooling into mirror-bright droplets',
        'crowned by a faceted 24k gold-trimmed crystal prism refracting warm honey-amber rays'
      ],
      ['right']
    )
  },
  {
    id: 'cyan-optics-obsidian-prisms',
    label: 'Hero pozadine: Cijan optika i staklene prizme (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=85',
    previewNote: 'render_2094.EXR • 50 unikatnih cijan-kobalt SaaS i AI Hero pozadina.',
    subjects: compose50(
      [
        'razor-sharp transparent optical glass spikes radiating from a glossy black obsidian spiral',
        'translucent borosilicate glass fins rising cleanly from concentric black liquid-metal ripples',
        'curved optical crystal crescents framing a fractured black volcanic obsidian shard',
        'interlocking dielectric optical glass sails mounted along a smooth matte-black dome',
        'edge-lit clear fused-silica glass blades anchored into stacked black basalt discs',
        'a hexagonal array of precision optical lenses hovering over brushed dark titanium',
        'sweeping parametric waves of matte-black anodized alloy interleaved with glass sheets',
        'a crystalline octahedral prism core suspended above liquid-mirror black chrome',
        'rotating turbine-like dielectric glass louvers emerging from deep obsidian shadow',
        'a monolithic slab of dark smoked quartz traversed by coherent optical light channels'
      ],
      [
        'refracting crisp electric-cyan and cobalt-blue laser caustics across dark stone',
        'illuminated by a narrow beam of icy cryo-cyan and platinum-silver rim light',
        'glowing with glacial-blue internal dispersion along every diamond-polished bevel',
        'projecting sharp sapphire and cyan spectral fans into velvety black space',
        'splitting a white collimated beam into luminous ice-cyan and cobalt light arcs'
      ],
      ['right']
    )
  },
  {
    id: 'hero-pozadine-obsidian-prism',
    label: 'Hero pozadine: Tečni opsidijan i smaragdno-ljubičaste prizme (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: '/46.jpg',
    previewNote: 'render_3042.EXR • 50 unikatnih smaragdno-ametistnih optičkih Hero pozadina.',
    subjects: compose50(
      [
        'glossy black liquid obsidian silk folds intersected by razor-sharp optical glass spears',
        'chrome-black liquid obsidian ripples flowing beneath crossing borosilicate glass needles',
        'pitch-black satin waves of liquid obsidian pierced by sharp-tipped optical quartz shards',
        'flowing dark liquid obsidian waves with crossed transparent prism cones',
        'silk-like folds of liquid black obsidian and intersecting glass lance structures',
        'a spiral crown of dichroic optical glass fins emerging from mirror-wet black obsidian',
        'suspended geometric crystal polyhedrons hovering above undulating black liquid chrome',
        'parallel curved blades of dichroic crystal cutting across matte-black basalt waves',
        'a sculpted Mobius ribbon of black liquid metal pierced by a central crystal prism',
        'tiered architectural glass louvers floating over dark obsidian mirror ripples'
      ],
      [
        'with emerald-green and deep royal-violet spectral dispersion along beveled edges',
        'projecting delicate jade-emerald, teal, and amethyst caustic networks',
        'shifting seamlessly between dichromatic forest-emerald and ultraviolet internal glow',
        'refracting crisp Viridian-green and imperial-purple light beams into dark space',
        'catching subtle silver-grey ridges and emerald-violet internal prism fire'
      ],
      ['right']
    )
  },
  {
    id: 'smoke-and-gold-leaf-mask',
    label: 'Maska od dima i zlatnog listića (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    previewNote: 'LEICA_M11P.DNG • 50 unikatnih portreta sa maskama od dima i 24K zlata.',
    subjects: compose50(
      [
        'a poised human silhouette wearing an intricate Venetian sculptural mask',
        'an enigmatic regal profile wearing a high-fashion geometric couture visor mask',
        'a studio portrait bust wearing a ceremonial filigree masquerade mask',
        'a high-speed sync portrait wearing an avant-garde horned crown mask',
        'a graceful silhouette wearing a delicate butterfly-wing couture mask',
        'a dramatic chiaroscuro silhouette crowned by a sun-ray halo facial mask',
        'an asymmetric editorial profile wrapped in a half-face phantom mask',
        'a samurai-inspired faceted warrior mask framing piercing human eyes',
        'a classical Greco-Roman sculpted frieze mask dissolving around a calm face',
        'a feathered swan-wing couture mask curving gracefully across the cheekbones'
      ],
      [
        'formed from swirling black and deep indigo smoke trails studded with 24k gold leaf fragments',
        'sculpted from dense curling obsidian vapor with floating molten 24k gold flakes in mid-air',
        'woven from charcoal and midnight-sapphire smoke filaments catching sharp 24k gold glints',
        'carved from billowing velvet-black smoke clouds inlaid with kintsugi seams of 24k gold foil',
        'composed of gossamer silver-edged black smoke plumes and radiant suspended 24k gold dust'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'bioluminescent-porcelain-portrait',
    label: 'Bioluminiscentni portret od porcelana (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=900&q=85',
    previewNote: 'LEICA_M11P.DNG • 50 unikatnih portreta prelaza kože u bioluminiscentni porcelan.',
    subjects: compose50(
      [
        'a head-and-shoulders portrait where natural human skin with authentic pores transitions seamlessly across the cheekbone',
        'an intimate close-up face study blending lifelike freckled skin grain and eyelashes across the bridge of the nose',
        'a low-key editorial profile portrait where living epidermal texture gives way along the temple and jawline',
        'a serene female portrait with piercing dark eyes where warm natural skin merges organically across one half of the face',
        'a sculptural neck-and-collarbone fine-art portrait where real skin creases transition smoothly',
        'a regal three-quarter male editorial portrait where authentic bearded skin texture transitions across the brow',
        'a poetic close portrait where poised hands with lifelike skin ridges gently touch a cheek transitioning',
        'a dramatic downward-gaze portrait with long natural lashes where the forehead and cheek transform',
        'an over-the-shoulder editorial portrait where bare back and shoulder skin transitions seamlessly',
        'a symmetrical front-facing museum portrait where living lips and chin blend organically'
      ],
      [
        'into cracked antique white porcelain pulsing with glowing cyan-blue bioluminescent veins',
        'into fine celadon-ivory crackled glaze porcelain illuminated from within by electric-sapphire light fissures',
        'into fractured Ming-white translucent ceramic laced with luminous turquoise bioluminescent filaments',
        'into crazed matte bisque white porcelain glowing softly with deep cobalt-and-ice-blue internal veins',
        'into glossy fractured bone-white porcelain traced by delicate emerald-cyan bioluminescent hairline cracks'
      ],
      ['center']
    )
  },
  {
    id: 'human-scale-surrealism',
    label: 'Nadrealizam ljudske skale (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
    previewNote: 'A001_C004.ari • Arri Alexa 65 • 50 unikatnih nadrealnih portreta ljudske skale.',
    subjects: compose50(
      [
        'a calm head-and-shoulders portrait where natural skin pores along the cheekbone merge seamlessly',
        'an intimate profile study with razor-sharp iris fibers where the temple transitions organically',
        'a sculptural close-up of a poised human hand with crisp epidermal creases cradling',
        'a fine-art collarbone and shoulder portrait where natural skin shadows blend smoothly',
        'a contemplative closed-eyelid portrait with authentic eyelashes dusted and framed',
        'a poised three-quarter portrait where dark flowing hair strands transform mid-cascade',
        'two cupped human hands with lifelike skin texture held inches apart around',
        'a dramatic silhouette-to-light face portrait where the jawline dissolves gracefully',
        'an editorial neck-and-ear profile study where real skin meets',
        'a serene front-facing bust portrait with natural lip grain crowned symmetrically'
      ],
      [
        'with translucent borosilicate optical glass filaments refracting subtle rainbow caustics',
        'with brushed grade-5 dark titanium micro-latticework and warm golden internal glints',
        'with a levitating liquid-amber optical glass sphere casting warm honey light onto the skin',
        'with precision brushed-brass horological aperture blades and sapphire crystal facets',
        'with sculpted smoked-quartz crystal geometry and delicate 24k gold leaf veins'
      ],
      ['center']
    )
  },
  {
    id: 'submerged-venetian-palazzo',
    label: 'Potopljena venecijanska palata (50 objekata)',
    lightingGroup: 'underwater',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_1080.3FR • 50 unikatnih over-under kadrova potopljenih venecijanskih palata.',
    subjects: compose50(
      [
        'an over-under split-waterline view of a Venetian Gothic palazzo with trefoil marble arches',
        'a wide split-level architectural view of a sunken Venetian courtyard and carved marble staircase',
        'an over-under perspective of a flooded grand Venetian ballroom with hanging crystal chandeliers',
        'a split-waterline documentary view of an ornate Istrian-stone Venetian arched bridge',
        'a half-submerged Byzantine-Venetian marble loggia with colorful porphyry stone inlays',
        'an over-under composition of twin carved marble lion columns at a sunken piazzetta edge',
        'a split-level view of a Renaissance Venetian library hall with carved stone colonnades',
        'an over-under perspective of a historic Venetian frescoed portico and mooring palina posts',
        'a half-sunken Venetian Gothic cathedral cloister with carved rose-window stone tracery',
        'a wide split-waterline view of a terraced Grand Canal palace facade with wrought-iron balconies'
      ],
      [
        'where crystal-clear azure water reveals dancing caustics on mosaic floors below while gilded stonework gleams in golden sun above',
        'dividing gin-clear turquoise Mediterranean water and swimming silver sea bream below from warm sunlit terracotta rooftops above',
        'pairing submerged carved marble columns in emerald lagoon water below with dry sun-warmed Gothic windows open to blue sky above',
        'splitting underwater sunbeams across sunken checkerboard marble slabs below from warm late-afternoon amber facades above',
        'contrasting serene sapphire underwater archways and rippled white sand below with luminous golden-hour loggias above the waterline'
      ],
      ['center']
    )
  },
  {
    id: 'infinite-library-of-aerogel',
    label: 'Beskonačna biblioteka od aerogela (50 objekata)',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_6021.IIQ • 50 unikatnih arhitektonskih dvorana biblioteke od poluprovidnog aerogela.',
    subjects: compose50(
      [
        'a monumental brutalist library hall with towering shelving galleries and cantilevered stairs',
        'a soaring circular archive rotunda with helical staircases and seven tiers of reading balconies',
        'an endless rectilinear colonnade of archive piers and suspended skybridges',
        'a vaulted cathedral-scale reading atrium with stepped amphitheater terraces and unlettered white volumes',
        'interlocking Escher-like geometric staircases and floating archive mezzanines',
        'a quiet sunken sanctuary study hall beneath a giant coffered oculus skylight',
        'a dramatic double-height bridge corridor spanning two towering translucent book-stack wings',
        'a serene spiral ramp library ascending around a luminous central light well',
        'monumental brutalist archive alcoves and cantilevered reading pods overlooking a misty void',
        'a symmetrical grand hall of fluted monolithic columns and tiered silent study desks'
      ],
      [
        'sculpted entirely from monolithic translucent pale-blue silica aerogel glowing with opalescent Rayleigh light',
        'carved from frosted sky-blue aerogel slabs diffusing cool daylight and warm golden edge scattering',
        'built of porous glass-light opalescent cyan-and-amber aerogel receding into luminous morning mist',
        'formed from weightless translucent ice-blue silica aerogel blocks with floating sunlit dust motes',
        'constructed from glowing opalescent pearl-blue aerogel catching crisp amber rim refraction along its edges'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'ferrofluid-sculpture',
    label: 'Skulptura od ferofluida (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=85',
    previewNote: 'render_4099.EXR • 50 unikatnih magnetnih ferofluid skulptura na 1/4000s.',
    subjects: compose50(
      [
        'a sculptural crown of glossy liquid ferrofluid pulled into razor-sharp fractal Rosensweig spikes',
        'a high-speed liquid ferrofluid torus ring erupting into rhythmic interlocking metallic peaks',
        'a symmetrical ferrofluid dome splitting into hundreds of needle-sharp magnetic flux spires',
        'dual interacting ferrofluid fountains arching toward each other across a magnetic gap',
        'a levitating sphere of ferrofluid bristling with geometric magnetic spikes between twin titanium poles',
        'a spiraling vortex column of ferrofluid climbing an invisible vertical magnetic field line',
        'a blooming lotus rosette of high-gloss ferrofluid petals frozen at 1/4000s shutter speed',
        'a linear wave crest of spiky magnetic ferrofluid marching across a submerged magnet array',
        'a hollow magnetic chalice of ferrofluid with concentric spiked rims and mirror-smooth inner walls',
        'a star-shaped polyhedral burst of viscous ferrofluid suspended millimeters above an electromagnetic core'
      ],
      [
        'on a mirror-wet black obsidian plate with crisp platinum-silver rim highlights',
        'with electric-cyan and warm 24k gold dual rim reflections on dark optical glass',
        'displaying liquid-chrome surface tension and cobalt-blue specular glints on black basalt',
        'kissed by warm champagne-amber grazing strobes against a velvet-black void',
        'exhibiting iridescent obsidian-and-titanium sheen with razor-sharp specular mirror valleys'
      ],
      ['center']
    )
  },
  {
    id: 'frozen-strawberry-micro-scan',
    label: 'Kriogeni mikro-sken zamrznute jagode i voća (50 objekata)',
    lightingGroup: 'cryoLab',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_7012.IIQ • 50 unikatnih kriogenih 150MP makro snimaka zamrznutog voća i kristala inja.',
    subjects: compose50(
      [
        'a single ripe garden strawberry with emerald calyx and golden achenes',
        'a precision botanical cross-section of a wild alpine strawberry',
        'a plump crimson raspberry showing every translucent drupelet',
        'a glossy midnight-purple blackberry cluster on a frosted stem',
        'a trio of wild Nordic blueberries dusted in natural bloom',
        'a translucent ruby redcurrant sprig hanging like glass jewels',
        'a single deep-burgundy Bing cherry with curved green stem',
        'a cracked open ruby pomegranate cluster of faceted arils',
        'a wafer-thin cross-section slice of Sicilian Moro blood orange',
        'a halved purple-black Mediterranean fig revealing crimson seed filaments',
        'a golden Cape gooseberry physalis inside its skeletal lace lantern',
        'a translucent emerald-green kiwi cross-section with radial black seeds',
        'a halved passionfruit bursting with glowing amber-gold pulp sacs',
        'a frosted Concord purple grape cluster with delicate curling tendril',
        'a starfruit carambola translucent five-pointed cross-section slice',
        'a ruby-pink grapefruit segment showing individual crystal juice vesicles',
        'a wild scarlet rosehip berry on a thorny winter branchlet',
        'a halved dragonfruit pitaya with snow-white flesh and micro-seeds',
        'a pair of intertwined twin cherries suspended in cold vapor',
        'a sliced ripe crimson plum with glowing amber-ruby flesh translucency',
        'a single peeled lychee fruit with pearlescent translucent flesh',
        'a wild cloudberry glowing in richarctic amber-gold translucency',
        'a delicate edible crimson hibiscus calyx in botanical profile',
        'a sliced ruby star-ruby fig and single drop of frozen nectar',
        'a pristine whole wild woodland strawberry suspended on a frost needle'
      ],
      [
        'undergoing -196°C cryopreservation encrusted in microscopic hexagonal ice crystals and sparkling hoarfrost dendrites',
        'flash-frozen in swirling sub-zero liquid-nitrogen mist with glowing backlit cellular translucency and diamond-sharp frost needles'
      ],
      ['center']
    )
  },
  {
    id: 'natgeo-bbc-wildlife',
    label: 'National Geographic i BBC živi svet (50 divljih vrsta)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'telephoto',
    rawGroup: 'wildlifeAction',
    previewImage: 'https://images.unsplash.com/photo-1589656966895-2f33e7653819?auto=format&fit=crop&w=900&q=85',
    previewNote: 'DSC_8423.NEF / A1_4092.ARW • 50 potpuno različitih divljih vrsta u prirodnom staništu.',
    subjects: wrapSubjects([
      'L|a majestic polar bear prowling low across fractured sapphire sea ice with glowing breath vapor',
      'R|an elusive snow leopard with thick rosetted fur stalking along a snow-dusted Himalayan granite ledge',
      'L|a massive male Amur tiger walking powerfully through deep powdery snow in a Siberian pine forest',
      'R|an Arctic fox in plush winter-white coat leaping gracefully above wind-sculpted tundra snowdrifts',
      'C|a colossal humpback whale breaching explosively above sub-Antarctic ocean swells in diamond sea spray',
      'L|a black-maned Kalahari lion standing atop a wind-rippled red sand dune at golden sunrise',
      'C|a silverback mountain gorilla seated amidst misty emerald Virunga bamboo with rain droplets on dark fur',
      'R|a snowy owl banking low with outstretched pure-white wings and intense yellow eyes over frosted grass',
      'L|a matriarch African tusker elephant walking across mirror-wet Amboseli salt pans beneath Kilimanjaro',
      'R|a sleek cheetah sprinting at full extension across golden Serengeti plains kicking up backlit dust',
      'C|a coastal Alaskan grizzly bear plunging into a turquoise waterfall surrounded by suspended salmon spray',
      'L|an Iberian lynx with tufted ears emerging from misty Mediterranean cork-oak woodland in golden sidelight',
      'C|a red-crowned Japanese crane dancing with spread wings in a steaming winter river in Hokkaido',
      'R|a wild mustang stallion with flowing mane galloping through shallow desert canyon floodwaters at sunset',
      'C|a bald eagle skimming glassy fjord water at dawn with extended talons throwing a symmetrical spray wake',
      'L|a pair of emperor penguins huddled against golden Antarctic spindrift beneath turquoise tabular icebergs',
      'R|an alpha timber gray wolf howling with visible frost breath in a snowy Canadian spruce clearing',
      'L|a Pantanal jaguar crouching on a mossy riverbank log above emerald Amazonian water',
      'C|a melanistic black panther with subtle ghost rosettes emerging from misty rainforest ferns',
      'R|a red panda with plush russet tail climbing a moss-and-lichen covered Himalayan fir branch',
      'L|an Atlantic puffin with colorful beak perched on blooming sea-thrift cliffs above crashing surf',
      'R|a bull moose with massive velvet antlers wading through a misty golden-hour Algonquin marsh lake',
      'C|a royal red deer stag roaring with visible breath vapor amidst golden autumn Scottish bracken',
      'L|a mountain puma cougar poised atop a snowy Patagonian granite boulder beneath Torres del Paine peaks',
      'R|a Masai giraffe silhouetted in golden dust beside flat-topped acacia trees on the savannah',
      'C|a white rhinoceros with horn intact grazing across dewy morning grassland in golden low sun',
      'L|a colorful male mandrill primate in lush equatorial rainforest canopy sidelight',
      'R|a Bornean flanged orangutan swinging calmly through misty sunlit dipterocarp jungle vines',
      'C|a wandering albatross gliding inches above towering Southern Ocean swells with three-meter wingspan',
      'L|a brilliant turquoise-and-orange Eurasian kingfisher diving cleanly toward a mirror-still stream',
      'R|a Eurasian eagle-owl with glowing orange eyes perched on an ancient frost-covered granite crag',
      'C|an American plains bison covered in winter hoarfrost plowing through deep Yellowstone snow',
      'L|a nimble Alpine ibex with sweeping ridged horns standing on a sheer Dolomite rock pinnacle at sunrise',
      'R|a desert fennec fox with oversized ears alert on warm golden Sahara sand ripples at dusk',
      'C|a flock of crimson Caribbean flamingos wading across mirror-still pink-and-turquoise salt flats',
      'L|a peregrine falcon banking at high speed along sheer coastal chalk cliffs',
      'R|an osprey lifting powerfully off a mountain lake with glistening water droplets trailing its wings',
      'C|a giant panda eating fresh green bamboo shoots in a misty Sichuan mountain forest',
      'L|a ring-tailed lemur leaping across sculpted limestone tsingy pinnacles in Madagascar',
      'R|a scarlet macaw pair in flight with vivid red, yellow, and blue feathers over misty rainforest canopy',
      'C|a bull walrus with gleaming ivory tusks resting on drifting Arctic pack ice',
      'L|a sea otter floating on its back in calm golden-kelp Pacific cove water',
      'R|a spotted serval cat leaping high above dewy golden savannah grass at dawn',
      'C|a herd of barren-ground caribou crossing a braided glacial tundra river from a low telephoto angle',
      'L|a bighorn sheep ram poised on a red-sandstone canyon rim in warm sunset light',
      'R|a golden snub-nosed monkey with blue face and plush orange winter fur in snowy Qinling pines',
      'C|a magnificent frigatebird gliding against dramatic tropical trade-wind clouds over sapphire sea',
      'L|a wild Bactrian two-humped camel walking across frosted Gobi desert dunes at sunrise',
      'R|a capybara resting peacefully among blooming water lilies in golden Pantanal wetlands',
      'C|a secretary bird striding majestically across sunlit golden grass beneath storm-darkened African skies'
    ])
  },
  {
    id: 'marine-underwater-life',
    label: 'Podvodni i rečni živi svet (50 vodenih vrsta)',
    lightingGroup: 'underwater',
    opticsGroup: 'universal',
    rawGroup: 'wildlifeAction',
    previewImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IMG_9104.CR2 • 50 potpuno različitih morskih i slatkovodnih vrsta u kristalno čistoj vodi.',
    subjects: wrapSubjects([
      'L|a humpback whale mother and calf gliding weightlessly through sunbeams in deep cobalt Tongan water',
      'R|a great white shark cruising calmly above rippled white sand in clear Guadalupe turquoise water',
      'L|a green sea turtle gliding over a pristine Raja Ampat coral reef garden',
      'C|a giant oceanic manta ray banking beneath a shimmering silver baitball in sapphire water',
      'R|a giant Pacific octopus displaying rich copper-crimson texture across sunlit basalt reef ledges',
      'L|a European grayling holding station in gin-clear alpine river water with its iridescent dorsal fin spread',
      'R|a wild crimson-spotted brown trout rising toward sunlit ripples in a crystal-clear chalk stream',
      'C|a pod of Atlantic spotted dolphins swimming over dazzling white Bahamas sandbanks',
      'C|a bioluminescent lion’s-mane jellyfish trailing glowing amber-and-violet tentacles in deep blue water',
      'L|an orca killer whale slicing cleanly through emerald Norwegian fjord water beneath ice floes',
      'R|a leafy seadragon hovering like golden filigree kelp above sunlit seagrass beds',
      'C|a starry-patterned whale shark gliding through sun-drenched turquoise plankton waters',
      'L|a scalloped hammerhead shark banking gracefully above a deep blue seamount drop-off',
      'R|a colossal sperm whale diving vertically through cathedral shafts of cobalt ocean sunlight',
      'C|a blue whale spanning the open pelagic blue beneath shimmering surface light rays',
      'L|a white beluga whale smiling in crystal-clear turquoise Arctic meltwater beneath ice',
      'R|a narwhal with spiraled ivory tusk swimming beneath sunlit Arctic pack-ice fissures',
      'C|a squadron of twenty mobula rays gliding in geometric formation through clear Sea of Cortez blue',
      'L|a spotted eagle ray flying effortlessly above white coral sand with dancing caustics',
      'R|a hawksbill turtle cruising past a giant barrel sponge on a vibrant drop-off wall',
      'C|an Atlantic sailfish with raised cobalt dorsal sail flashing silver beside a sardine school',
      'L|a sleek bluefin tuna streaking like polished chrome through sunlit Mediterranean blue water',
      'R|a vivid gold-and-emerald mahi-mahi dorado swimming beneath floating sargassum in clear blue sea',
      'C|an iridescent cuttlefish shifting neon turquoise and bronze ripples across its mantle over coral',
      'L|an ancient chambered nautilus with pearlescent spiral shell hovering in deep indigo reef water',
      'R|a pair of clownfish nestled among glowing emerald-tipped sea anemone tentacles',
      'C|a mandarin dragonet fish displaying electric blue and orange patterns over staghorn coral',
      'L|an emperor angelfish with vivid blue-and-yellow stripes gliding past sea fans',
      'R|a golden thorny seahorse anchored delicately to a pink gorgonian coral branch',
      'C|a playful California sea lion banking through towering sunlit amber giant-kelp forests',
      'L|a sleek Antarctic leopard seal gliding over submerged turquoise iceberg caverns',
      'R|a gentle dugong grazing across sunlit shallow turquoise lagoon seagrass',
      'C|an ocean sunfish mola-mola basking near surface sunbeams surrounded by cleaner fish',
      'L|a Galápagos marine iguana swimming gracefully through clear turquoise surge over volcanic rock',
      'R|a vivid blue-and-gold ribbon moray eel emerging from a sunlit coral crevice',
      'C|a flamboyant nudibranch sea slug glowing with electric violet and orange cerata on dark reef stone',
      'L|a giant tridacna clam with iridescent turquoise-and-sapphire mantle on a shallow sunlit reef',
      'R|a rainbow trout suspended in crystal-clear turquoise spring-creek current above smooth river gravel',
      'C|a wild Atlantic salmon powering upstream through crystal whitewater bubbles in a Scottish river',
      'L|an Arctic char with blazing orange belly gliding over clean glacial lake stones',
      'R|a Danube huchen taimen predator fish patrolling a deep emerald mountain river pool',
      'C|a northern pike camouflaged among sunlit emerald water-lily stems in a gin-clear lake',
      'L|an ornamental kohaku white-and-crimson koi carp gliding beneath floating maple leaves in clear pond water',
      'R|an Amazonian arapaima giant fish with crimson-edged scales in clear flooded forest water',
      'C|a school of turquoise-and-red wild Amazon discus fish among submerged driftwood roots',
      'L|a reef squid hovering in formation with iridescent rainbow fin edges in crystal Caribbean water',
      'R|a peaceful nurse shark resting under a sunlit coral overhang in clear Exuma turquoise water',
      'C|a moon jellyfish colony glowing gently against sunlit azure surface ripples',
      'L|a juvenile emperor angelfish with concentric white-and-sapphire rings beside brain coral',
      'R|a majestic Napoleon humphead wrasse cruising along a sunlit Red Sea coral wall'
    ])
  },
  {
    id: 'underwater-cafes-sunken-worlds',
    label: 'Podvodni kafei i potopljeni svetovi (50 objekata)',
    lightingGroup: 'underwater',
    opticsGroup: 'architectural',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=85',
    previewNote: 'A001_C008.ari • 50 unikatnih podvodnih bistroa, dvorana i potopljenih svetova.',
    subjects: compose50(
      [
        'a submerged Parisian-style bistro terrace with marble tables and bentwood chairs',
        'a sunken Belle Époque wrought-iron and glass botanical conservatory dome',
        'a submerged grand opera marble staircase beneath a glowing waterproof crystal chandelier',
        'an underwater classical stone colonnade cafe with porcelain espresso cups on brass tables',
        'a sunken vintage walnut library reading lounge with glowing brass banker lamps',
        'a submerged Venetian stone pier where a mahogany Riva-style runabout is moored',
        'an underwater art-deco cocktail bar carved from white marble with crystal glassware',
        'a sunken concert grand piano standing on a checkerboard marble ballroom terrace',
        'a submerged cobblestone European piazza fountain surrounded by cafe parasols',
        'an underwater classical sculpture gallery with marble busts along sunlit arches'
      ],
      [
        'as a scuba diver in a sleek black-and-gold wetsuit glides past with an ancient wooden galleon resting behind',
        'illuminated by warm waterproof amber globe lanterns and cathedral shafts of turquoise surface sunlight',
        'on clean rippled white coral sand while schools of colorful anthias and angelfish drift past',
        'beside a coral-encrusted tall ship hull in gin-clear sapphire lagoon water',
        'bathed in dancing underwater caustic light networks as a solo diver explores the threshold'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'extreme-weather-sky',
    label: 'Ekstremni vremenski i nebeski fenomeni (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_5502.3FR • 50 unikatnih nebeskih i atmosferskih spektakla.',
    subjects: compose50(
      [
        'a colossal rotating mothership supercell storm cloud with sculpted striated tiers',
        'vivid emerald, magenta, and violet aurora borealis curtains spiraling across the sky',
        'dramatic golden crepuscular sunbeams bursting through breaking tempest clouds',
        'a towering cumulonimbus anvil cloud glowing crimson and burnished gold at sunset',
        'dense silver sea fog cascading like a slow-motion waterfall over sheer cliffs',
        'glowing pouch-like mammatus clouds illuminated in fiery copper and amber sunset light',
        'twin forked purple-white lightning bolts illuminating turbulent storm clouds',
        'a vivid full double rainbow arching across dark slate post-storm rain curtains',
        'a stack of smooth UFO-like lenticular cap clouds glowing rose-gold at dawn',
        'electric-blue noctilucent mesospheric wave clouds shimmering beneath pinpoint stars'
      ],
      [
        'above turbulent dark sapphire North Atlantic ocean swells',
        'over mirror-still Norwegian fjord waters and snow-covered granite peaks',
        'above jagged Dolomite limestone towers and emerald high-altitude meadows',
        'reflected across a vast mirror-wet desert salt playa stretching to the horizon',
        'over sheer black Faroe Islands basalt cliffs and foaming coastal surf'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'futuristic-architecture',
    label: 'Futuristička arhitektura i monoliti (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_8820.IIQ • 50 unikatnih futurističkih i brutalističkih zdanja u prirodi.',
    subjects: compose50(
      [
        'a cantilevered raw-concrete and low-iron glass architectural pavilion',
        'a monumental dark fluted-basalt cultural sanctuary with a glowing central oculus',
        'a sleek aerodynamic curved glass-and-brushed-titanium alpine observatory',
        'a tiered brutalist concrete eco-resort draped in lush hanging botanical gardens',
        'a monolithic wind-carved honed-travertine museum with zero-edge reflection pools',
        'a floating circular ring-shaped charred-timber and glass Nordic sanctuary',
        'a sweeping white curved-shell architectural concert pavilion',
        'a subterranean residence carved cleanly into striated rock strata with bronze glazing',
        'a spiral stepped green-roofed museum rising organically from coastal terrain',
        'twin cantilevered blackened-steel sky-pods connected by a frameless glass bridge'
      ],
      [
        'jutting dramatically from a sheer red-rock canyon cliff with warm 2700K interior glow',
        'standing in a misty Icelandic volcanic valley beside a braided silver river',
        'anchored onto a snow-dusted Swiss granite summit ridge at rose-gold alpenglow',
        'built into a thundering emerald waterfall gorge veiled in fine golden spray',
        'mirrored cleanly across a tranquil twilight fjord inlet surrounded by sheer cliffs'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'luxury-fragrances-spirits',
    label: 'Luksuzna pića, parfemi i kristalne bočice (50 objekata)',
    lightingGroup: 'stillLifeWarm',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85',
    previewNote: 'H6D_4410.3FR • 50 unikatnih parfemskih bočica i kristalnih dekantera bez etiketa i slova.',
    subjects: compose50(
      [
        'a heavy beveled architectural crystal fragrance flacon with brushed gunmetal cylinder cap',
        'a hand-cut crystal whiskey decanter beside a heavy rocks glass holding a clear ice sphere',
        'a minimalist smoked-obsidian glass perfume bottle with a solid brushed-24k-brass cap',
        'a fluted Baccarat-grade crystal cognac carafe beside two slender tulip tasting glasses',
        'a monolithic emerald-tinted optical crystal fragrance bottle with a weighted gold stopper',
        'a spherical rose-quartz-tinted glass perfume flacon crowned with a polished platinum orb',
        'an apothecary cobalt-blue heavy glass elixir bottle with a knurled gold collar',
        'a tall ribbed-crystal gin or vodka carafe beside hand-chiseled clear glacier ice blocks',
        'a teardrop-sculpted champagne-gold glass extrait flacon with a faceted diamond-cut crystal stopper',
        'a square decanter of aged mahogany rum resting beside raw dark cacao pods and crystal tumbler'
      ],
      [
        'casting warm golden-amber liquid caustics across honed Nero Marquina marble, strictly unmarked with zero labels',
        'surrounded by frozen high-speed crystal liquid splash droplets on dark wet basalt, zero text or branding',
        'illuminated by warm backlit amber glow with fine condensation micro-droplets on fluted travertine, zero logos',
        'resting on dark American walnut burl wood with warm candlelit bar bokeh melting behind, completely unbranded',
        'poised on smoked mirror glass with crisp rim highlights and zero typography or emblems'
      ],
      ['center']
    )
  },
  {
    id: 'ancient-abandoned-sanctuaries',
    label: 'Napušteni i drevni prostori u prirodi (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=85',
    previewNote: 'GFX_6109.RAF • 50 unikatnih drevnih hramova, akvadukta i svetilišta u prirodi.',
    subjects: compose50(
      [
        'weathered limestone arches of an ancient classical sanctuary overgrown with emerald moss',
        'a monumental three-tiered Roman stone aqueduct spanning a deep mountain gorge',
        'a medieval stone monastery cloister with twin carved colonnades and rain-washed flagstones',
        'a moss-draped historic stone watermill with wooden wheel beside a cascading stream',
        'weathered fluted Doric marble temple columns rising at the edge of turquoise coastal water',
        'an ancient carved sandstone courtyard entwined by giant silvery banyan tree roots',
        'a forgotten Victorian wrought-iron and glass botanical dome reclaimed by giant tree ferns',
        'carved rose-red sandstone treasury columns recessed into a narrow desert canyon wall',
        'a circular megalithic stone temple ring standing atop a misty heather-covered headland',
        'an ancient stepped Inca-style cloud-forest stone sanctuary terraced onto a green mountain peak'
      ],
      [
        'bathed in golden morning mist and angled sunbeams piercing ancient woodland canopy',
        'reflected in a tranquil emerald river basin framed by fiery autumn foliage',
        'glowing in warm late-afternoon golden-hour sidelight beneath towering mountain ridges',
        'veiled in delicate post-rain silver mist with wet glistening stonework and vibrant wild ferns',
        'under a serene rose-gold dawn sky with zero modern structures or human presence'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'night-automotive-urban',
    label: 'Noćni urbani i auto-moto kadrovi (50 objekata)',
    lightingGroup: 'night',
    opticsGroup: 'universal',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85',
    previewNote: 'LEICA_M11P.DNG • 50 unikatnih noćnih kadrova superautomobila bez oznaka brenda i tablica.',
    subjects: compose50(
      [
        'a sleek unmarked mid-engine V10 supercar with exposed glossy carbon-fiber aero splitters',
        'a sculpted unmarked V12 grand tourer coupe with long hood and carbon-fiber roof',
        'a low-slung unmarked active-aero hypercar with flying-buttress rear intakes',
        'an unmarked gullwing-door exotic coupe with glowing matrix-LED headlamp blades',
        'an executive unmarked four-door luxury sports fastback with muscular rear haunches',
        'an unmarked open-top speedster roadster with twin aerodynamic roll-hoop fairings',
        'an unmarked track-bred GT coupe with swan-neck carbon rear wing and center-lock wheels',
        'an unmarked futuristic electric hyper-GT with full-width crimson OLED rear light bar',
        'an unmarked retro-modern coachbuilt coupe with flowing sculpted fenders and wire-spoke alloy wheels',
        'an unmarked widebody hybrid hypercar with roof snorkel scoop and titanium quad exhausts'
      ],
      [
        'finished in mirror-gloss dark titanium metallic on wet night asphalt reflecting white headlights and crimson taillights, zero badges',
        'finished in liquid midnight-emerald metallic on rain-slicked European cobblestones beneath warm streetlamp bokeh, zero plates',
        'finished in pearl obsidian-black on a wet Swiss alpine pass road at deep blue-hour dusk with glowing LEDs, unmarked',
        'finished in liquid-silver metallic outside a minimalist glass-and-concrete collector pavilion at midnight, zero logos',
        'finished in satin gunmetal-bronze along a wet Monte-Carlo-style harbor promenade with blurred yacht reflections, zero text'
      ],
      ['left', 'center', 'right']
    )
  },
  {
    id: 'nature-seasons-rivers',
    label: 'Priroda: Godišnja doba, planine i reke (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=85',
    previewNote: 'GFX_7204.RAF • 50 unikatnih pejzaža reka, kanjona, vodopada i planina.',
    subjects: compose50(
      [
        'a winding turquoise glacial river snaking through a wide alpine valley',
        'a crystal-clear emerald canyon river carving between sheer granite walls',
        'multi-tiered travertine waterfalls cascading into a translucent turquoise forest pool',
        'a mirror-still high-altitude mountain tarn reflecting jagged granite spires',
        'a dramatic horseshoe river bend carved deep into layered canyon rock',
        'a braided glacial river delta meeting black volcanic sand and foaming ocean surf',
        'a cascading mountain creek tumbling over mossy boulders beneath ancient forest canopy',
        'a tranquil fjord inlet framed by sheer waterfall-streaked vertical rock walls',
        'rolling terraced highland hills bisected by a silver winding stream',
        'a hidden basalt column gorge with an emerald plunge waterfall'
      ],
      [
        'in vibrant spring bloom carpeted with wild lupines and fresh emerald larches at golden sunrise',
        'in peak autumn glory ablaze with fiery amber, copper, and crimson maples beneath morning mist',
        'in serene winter covered in pillowy fresh snow and hoarfrost-rimmed birches under rose-gold alpenglow',
        'in lush midsummer golden hour with warm sunbeams illuminating crystal-clear submerged river stones',
        'at tranquil blue-hour dusk with a glowing amber horizon mirrored across glassy water'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'surreal-fantasy-worlds',
    label: 'Nadrealni svetovi i epska fantazija (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85',
    previewNote: 'A001_C004.ari • 50 unikatnih IMAX epskih svetova i citadela.',
    subjects: compose50(
      [
        'a monumental white-stone citadel crowning a knife-edge mountain spire with plunging waterfalls',
        'a colossal weathered-bronze and basalt guardian dragon poised atop a cathedral stone plinth',
        'floating mossy rock islands linked by ancient stone arched bridges above a valley',
        'a towering bioluminescent ancient tree illuminating a vast subterranean crystal cavern',
        'a weathered stone astronomical lighthouse anchored to a jagged basalt sea stack',
        'colossal twin carved stone guardian statues flanking a narrow emerald fjord gate',
        'a sunken desert canyon oasis city of gilded sandstone domes and hanging gardens',
        'a monumental celestial brass armillary sphere standing on a black volcanic mirror beach',
        'an ancient sky-monastery of timber and stone clinging to vertical misty karst pillars',
        'a grand arched stone bridge spanning a glowing chasm of clouds between twin peaks'
      ],
      [
        'above a golden sea of sunlit clouds at sunrise in photorealistic IMAX 70mm clarity',
        'bathed in dramatic post-storm amber sunbeams and swirling silver mist layers',
        'at deep twilight balanced with warm glowing lantern windows and sapphire sky',
        'reflected across mirror-still emerald waters with cascading silver waterfalls',
        'under rose-gold alpenglow with volumetric atmospheric depth and tangible stone patina'
      ],
      ['center', 'left', 'right']
    )
  },
  {
    id: 'unusual-luxury-collisions',
    label: 'Neobični luksuzni sudari u divljini (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'universal',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_3319.3FR • 50 unikatnih koncepata ultra-luksuza u netaknutoj prirodi.',
    subjects: compose50(
      [
        'an unmarked skeleton tourbillon wristwatch inside a crystal bell jar on a brushed brass stand',
        'an unmarked champagne-gold metallic supercar with carbon splitters and glowing LEDs',
        'a bespoke hand-stitched cognac alligator leather travel trunk with brass clasps',
        'an unmarked cut-crystal whiskey decanter and two heavy tumblers with clear ice spheres',
        'a tufted cognac aniline leather Chesterfield armchair',
        'an illuminated cascading crystal palace chandelier suspended in mid-air',
        'an unmarked graduated emerald-cut diamond platinum necklace',
        'a concert-gloss black grand piano with raised lid',
        'a bespoke matte-black structured calfskin luxury handbag on a travertine cube',
        'a sculptural 18k gold espresso machine and porcelain cup steaming gently'
      ],
      [
        'resting on a mossy rainforest boulder beside a misty emerald waterfall',
        'poised on a mirror-wet Bolivian salt flat reflecting a fiery golden-and-cobalt twilight sky',
        'set at the end of a weathered timber pier jutting into a misty Norwegian fjord',
        'placed on a black diamond-sand beach beside translucent turquoise glacier ice fragments at sunrise',
        'standing in a sunlit snow-covered Swiss alpine clearing facing jagged granite peaks'
      ],
      ['center']
    )
  },
  {
    id: 'cinematic-portraits-glamour',
    label: 'Filmski portreti i visoka moda — Glamur (50 objekata)',
    lightingGroup: 'portraitAmbient',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    previewNote: 'A001_C001.ari • 50 unikatnih modnih i glamuroznih portreta u palatama i vilama.',
    subjects: compose50(
      [
        'a full-length poised woman in a sculptural crimson silk-satin haute-couture evening gown',
        'a three-quarter editorial portrait of a charismatic figure in bespoke charcoal cashmere tailoring',
        'a glamorous close-medium portrait of a woman in deep emerald velvet and diamond drop earrings',
        'a dramatic full-length fashion silhouette in flowing liquid-gold pleated silk',
        'an atmospheric three-quarter portrait in a tailored ivory dinner jacket and black silk lapel',
        'an intimate editorial close-up in an haute-couture black sculpted organza collar',
        'a poised fashion figure in draped champagne silk chiffon catching golden breeze',
        'a regal full-length silhouette in midnight-sapphire velvet cape gown',
        'a refined three-quarter editorial portrait in camel vicuña wool coat and silk scarf',
        'a striking close portrait with classic red lip and diamond rivière necklace'
      ],
      [
        'standing inside a gilded European palace hall beneath warm crystal chandeliers',
        'framed inside a sunlit classical Roman travertine marble gallery with tall arched windows',
        'on a twilight Lake Como stone villa loggia overlooking shimmering water bokeh',
        'descending a sweeping Baroque marble grand staircase in soft golden sidelight',
        'inside a walnut-paneled private library illuminated by warm brass sconces'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'unusual-photography',
    label: 'Neobične konceptualne fotografije (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_6810.3FR • 50 unikatnih konceptualnih fine-art fotografija.',
    subjects: compose50(
      [
        'a handcrafted mahogany wooden rowboat resting serenely',
        'a monumental three-meter blown-glass hourglass trickling fine golden sand',
        'a polished-brass antique astronomical telescope on a walnut tripod',
        'a solitary freestanding whitewashed stone architectural doorway standing open',
        'a spiral staircase built of weathered white Carrara marble blocks rising cleanly',
        'a mirror-polished monolithic stainless-steel obelisk reflecting its surroundings',
        'an antique ornate gilded palace mirror frame standing upright without a wall',
        'a vintage brass compass magnified to monumental two-meter sculptural scale',
        'a single illuminated warm-amber glass streetlamp standing in quiet solitude',
        'a classical carved white marble cello resting upright on a stone plinth'
      ],
      [
        'atop a dense golden sea of sunlit clouds between snow-dusted mountain peaks',
        'on a vast mirror-wet salt flat reflecting a vivid amber-and-indigo twilight horizon',
        'in the center of a misty ancient redwood cathedral clearing pierced by sunbeams',
        'on a narrow black volcanic sandbar where two calm turquoise seas meet',
        'inside a glowing sculpted orange slot-sandstone desert canyon at golden hour'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'womens-eyewear',
    label: 'Ženske luksuzne naočare — Bez logotipa (50 objekata)',
    lightingGroup: 'daylight',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85',
    previewNote: 'H6D_2290.3FR • 50 unikatnih modela ženskih luksuznih naočara bez oznaka brenda.',
    subjects: compose50(
      [
        'a pair of oversized sculptural square women’s sunglasses with thick beveled temples',
        'a pair of avant-garde rimless cat-eye women’s sunglasses with faceted lens edges',
        'a pair of classic Riviera butterfly-silhouette luxury women’s sunglasses',
        'a pair of geometric hexagonal fine-wire women’s sunglasses with sculpted nose bridge',
        'a pair of ultra-light teardrop aviator women’s sunglasses with double metal brow bar',
        'a pair of narrow retro-chic oval couture women’s sunglasses',
        'a pair of architectural shield-lens luxury resort women’s sunglasses',
        'a pair of rounded pantos-shape handcrafted women’s sunglasses with keyhole bridge',
        'a pair of dramatic winged browline women’s sunglasses combining acetate and metal',
        'a pair of octagonal beveled-crystal couture women’s sunglasses'
      ],
      [
        'in glossy piano-black Italian acetate with 18k gold hinges and smoked gradient lenses, zero logos',
        'in warm Havana tortoiseshell with brushed champagne-gold hardware and honey-amber lenses, unmarked',
        'in brushed rose-gold titanium with rose-quartz tinted mineral glass lenses casting caustic shadows, zero text',
        'in translucent ivory-cream acetate with palladium hinges and warm sepia lenses, zero branding',
        'in deep burgundy-emerald crystal acetate with 18k yellow-gold temples and green-tinted lenses, zero emblems'
      ],
      ['center']
    )
  },
  {
    id: 'womens-handbags',
    label: 'Ženske luksuzne torbe — Bez logotipa (50 objekata)',
    lightingGroup: 'daylight',
    opticsGroup: 'universal',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_7741.3FR • 50 unikatnih ženskih kožnih torbi bez ikakvih monograma ili logotipa.',
    subjects: compose50(
      [
        'a structured architectural trapeze top-handle handbag with clean unengraved turn-lock strap',
        'a sleek rectangular evening clutch bag with a sculptural geometric metal clasp frame',
        'a minimalist architectural structured tote bag with hand-burnished saddle-stitched handles',
        'a supple diamond-quilted flap shoulder bag with interwoven leather-and-metal chain strap',
        'a sculptural curved half-moon crescent hobo bag with brushed buckle hardware',
        'a woven intrecciato-textured padded leather pouch clutch with knotted leather handle',
        'a structured cylindrical vanity-case top-handle bag with clean two-way metal zip',
        'a compact structured mini bucket bag with drawstring leather cords and flat base studs',
        'an elongated east-west baguette shoulder bag with clean minimalist flap silhouette',
        'a doctor-framed structured weekender handbag with rolled leather handles'
      ],
      [
        'crafted in matte-black box calfskin with brushed palladium hardware, strictly unmarked with zero logos',
        'crafted in glazed emerald-green alligator-embossed leather with 18k brushed gold hardware, zero branding',
        'crafted in warm etoupe-taupe Clemence bullhide leather with contrast white stitching, zero emblems',
        'crafted in rich cognac Barenia saddle leather with polished brass hardware, completely free of monograms',
        'crafted in ivory-cream supple Nappa lambskin with champagne-gold hardware, zero text or logos'
      ],
      ['center']
    )
  },
  {
    id: 'luxury-home-interiors',
    label: 'Luksuzan enterijer kuća i penthausa (50 prostorija)',
    lightingGroup: 'interiorLuxury',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_9012.IIQ • 50 potpuno različitih luksuznih prostorija bez ljudi i bez teksta.',
    subjects: compose50(
      [
        'a double-height sky-penthouse living salon with monolithic fireplace and modular bouclé sofas',
        'an architectural chef’s show-kitchen with waterfall marble island and linear brass pendants',
        'a serene primary bedroom suite with recessed 2700K cove lighting and sheer Belgian linen drapery',
        'a skylit private spa bathroom with carved sunken stone soaking pool overlooking a zen courtyard',
        'an executive double-height private library with walnut millwork, brass ladder, and leather armchairs',
        'a glass-enclosed climate-controlled wine cellar and tasting dining room with backlit onyx wall',
        'a bespoke walk-in haute-couture dressing room with illuminated bronze-glass vitrines and center island',
        'a sunken private home cinema lounge with cashmere acoustic walls and tiered leather recliners',
        'a grand cantilevered sculptural helical staircase inside a double-height atrium foyer',
        'an indoor-outdoor glass wellness pavilion with black-mosaic heated lap pool and teak daybeds',
        'a billionaire private collector car gallery salon behind low-iron glass beside a whiskey lounge',
        'a twelve-seat formal dining room beneath a blown-crystal chandelier with panoramic terrace views',
        'a rooftop glass conservatory winter-garden lounge with mature indoor olive trees and travertine floors',
        'a private executive penthouse corner office with sculpted stone desk and panoramic skyline glass',
        'a sunken conversation-pit lounge with curved cognac suede seating around a linear brass hearth',
        'a private wellness hammam and cedar dry-sauna suite clad in bookmatched marble slabs',
        'a bespoke billiard and cigar salon with dark walnut paneling and green baize architectural table',
        'a minimalist art-collector gallery corridor lined with monolithic travertine sculpture plinths',
        'a double-height mezzanine music salon housing a concert grand piano beside floor-to-ceiling glass',
        'a private penthouse gym and Pilates studio with leather-wrapped equipment and ocean horizon glass',
        'a sunlit breakfast loggia with curved banquette seating and fluted limestone columns',
        'a primary suite his-and-hers twin marble vanity gallery with freestanding sculptural brass basins',
        'a private subterranean whiskey & cognac vault with backlit crystal decanters in oak niches',
        'a zen indoor koi-pond threshold gallery bridged by floating honed basalt stepping slabs',
        'a panoramic top-floor sky-bar lounge with curved fluted bronze counter and velvet barstools'
      ],
      [
        'styled in warm Roman travertine, bleached French oak, and ivory cashmere tones with golden-hour views',
        'styled in dramatic Nero Marquina marble, smoked American walnut, and brushed bronze at blue-hour twilight'
      ],
      ['center']
    )
  },
  {
    id: 'oceanfront-villas',
    label: 'Luksuzan eksterijer vila na obali okeana (50 objekata)',
    lightingGroup: 'architecturalCleanSky',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_3490.IIQ • 50 unikatnih vila na samoj obali okeana i mora.',
    subjects: compose50(
      [
        'a cantilevered white architectural-concrete cliffside villa with a glass-edged infinity pool',
        'a Mediterranean honed-limestone coastal estate with a sunken travertine firepit terrace',
        'a minimalist Burmese-teak and black-basalt tropical oceanfront pavilion residence',
        'a multi-tiered contemporary glass-and-travertine mansion with cascading infinity pools',
        'an architectural charred-timber and low-iron glass Nordic coastal cliff residence',
        'a sculptural curved white-concrete peninsula estate with private stone bathing pier',
        'a Cycladic subterranean caldera cliff villa with arched sea openings and plunge pool',
        'a modern-tropical coral-stone beachfront compound surrounded by shallow turquoise reflection moats',
        'a dramatic board-formed concrete ocean headland house perched above crashing sapphire surf',
        'a symmetrical Palladian-meets-minimalist white marble seafront villa with palm parterre'
      ],
      [
        'overlooking crystal-clear turquoise Mediterranean coves at golden hour with warm 2700K interior glow',
        'mirrored in a calm zero-edge pool at cobalt blue-hour twilight beneath a clean cloudless sky',
        'perched above deep sapphire Amalfi-style limestone sea cliffs in crisp sunlit clarity',
        'fronting a secluded white-sand Caribbean lagoon with emerald-turquoise shallows',
        'anchored to sculpted coastal granite boulders above glassy early-morning ocean water'
      ],
      ['center', 'left', 'right']
    )
  },
  {
    id: 'forest-cabins',
    label: 'Luksuzan enterijer koliba i šalea u šumi (50 objekata)',
    lightingGroup: 'interiorLuxury',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_2188.3FR • 50 unikatnih enterijera šumskih i planinskih luksuznih koliba.',
    subjects: compose50(
      [
        'an A-frame luxury chalet living room with soaring timber beams and suspended black gyrofocus hearth',
        'a timber-and-travertine chalet dining room with live-edge oak table and panoramic glass',
        'a woodland primary bedroom suite with cashmere fur throws and frameless corner glass',
        'a private cabin spa lounge with red-cedar sauna and carved basalt hot soaking plunge pool',
        'a Japanese-inspired hinoki-cedar woodland tea and lounge room with sunken tatami seating',
        'a double-height alpine loft library with stacked river-stone fireplace and cognac leather daybed',
        'a bespoke dark-spruce and honed-granite chalet chef’s kitchen with warm brass fixtures',
        'a cantilevered glass-enclosed forest reading nook suspended directly among tree trunks',
        'a cozy chalet wine-and-whiskey cellar lounge carved into natural mountain bedrock and oak',
        'a skylit timber attic master bathroom with freestanding copper tub facing the treetops'
      ],
      [
        'overlooking misty emerald pine and fern forest in soft morning light',
        'facing heavy snow-blanketed spruces at blue-hour twilight with warm crackling fireplace glow',
        'opening onto golden autumn larch woods and a steaming outdoor infinity pond',
        'framed against rain-washed glass and mossy ancient redwoods in cozy 2700K warmth',
        'looking out toward jagged sunrise alpenglow mountain peaks above pine canopy'
      ],
      ['center']
    )
  },
  {
    id: 'superyachts-maritime',
    label: 'Luksuzne superjahte, palube i maritimni čarter (50 objekata — SAMO JAHTE)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_6410.IIQ • 50 unikatnih eksterijera, paluba, bazena i salona superjahti bez imena i zastava.',
    subjects: compose50(
      [
        'an 85-meter unmarked white tri-deck superyacht anchored stationary in a secluded cove',
        'a water-level superyacht aft beach-club terrace with fold-down teak sea balconies and glass infinity pool',
        'an aerodynamic 70-meter metallic silver-hulled superyacht cruising cleanly with a crisp white wake',
        'a panoramic superyacht upper sky-lounge salon with curved marine glass, travertine bar, and cream sofas',
        'a superyacht sundeck glass-walled Jacuzzi and circular recessed firepit lounge on bleached Burmese teak',
        'an explorer dark-navy-hulled 90-meter superyacht anchored in glassy fjord water beneath sheer cliffs',
        'a sleek mahogany-and-carbon-fiber luxury Riva-style limo tender planing past coastal rocks',
        'a superyacht bow observation lounge with recessed sunpads and touch-and-go helipad looking over the prow',
        'a full-beam superyacht owner’s master stateroom with private fold-out sea balcony above turquoise water',
        'an architectural aerial three-quarter bow view of an unmarked 100-meter flagship megayacht over sandbars',
        'a superyacht aft-deck twelve-seat alfresco teak dining table set with crystal glassware overlooking the sea',
        'a futuristic trimaran-hull metallic champagne superyacht with sculptural glass superstructure',
        'a classic modern 65-meter sailing superyacht with carbon-fiber masts anchored under bare poles at sunset',
        'a superyacht internal floating glass-and-bronze spiral staircase spanning four decks',
        'a side-open superyacht tender garage displaying two unmarked jet-tenders and carbon sea-toys above clear water',
        'a superyacht wellness spa room at the waterline with cedar sauna and floor-to-ceiling ocean porthole',
        'a twin-hull luxury power catamaran superyacht with wide teak aft plunge deck',
        'a superyacht bridge wheelhouse featuring curved glass helm consoles and stitched leather captain chairs, zero logos',
        'an underwater-viewing Neptune lounge below the waterline of a superyacht looking into sunlit blue ocean',
        'a sleek matte-gunmetal open performance day-yacht anchored off white limestone cliffs',
        'a superyacht upper-deck outdoor cinema lounge with cream modular daybeds at twilight',
        'a stern-to perspective of three decks of glowing warm teak terraces and underwater blue hull lights',
        'a bespoke superyacht marble master bathroom with freestanding stone tub facing an ocean window',
        'an unmarked metallic bronze-gold 75-meter superyacht mirrored in dead-calm sunrise water',
        'a superyacht foredeck sunken plunge pool with cascading waterfall edge overlooking an island bay'
      ],
      [
        'in crystal-clear turquoise Mediterranean water at golden hour, strictly unbranded with zero hull names or flags',
        'in serene sapphire-to-amber twilight bay water with warm 2700K deck illumination, zero logos or markings'
      ],
      ['center', 'left', 'right']
    )
  },
  {
    id: 'private-jets-aviation',
    label: 'Privatni mlaznjaci, kabine i VIP avijacija (50 objekata — SAMO AVIONI)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_6420.IIQ • 50 unikatnih kabina, eksterijera u letu i VIP hangara privatnih aviona bez registracija.',
    subjects: compose50(
      [
        'a bespoke ultra-long-range private jet main cabin with cream aniline leather club chairs and walnut consoles',
        'a sleek unmarked pearl-white flagship business jet banking smoothly in air-to-air perspective above clouds',
        'a private jet master bedroom stateroom with tailored cashmere queen bed and warm recessed lighting',
        'an unmarked metallic titanium-grey long-range jet parked with lowered airstair on wet VIP hangar tarmac',
        'a VVIP widebody private jet dining & conference suite with six leather seats and crystal glassware',
        'a private jet galley bar crafted from smoked oak, Calacatta marble, and unmarked crystal decanters',
        'an unmarked matte-black twin-engine VIP turbine helicopter resting on a cliffside stone helipad',
        'a private jet aft lounge with curved bouclé divan sofa and large oval panoramic windows',
        'a nose-on symmetrical hangar view of an unmarked gleaming silver business jet inside a glass architectural hangar',
        'a private jet en-suite marble washroom with brushed-gold fixtures and backlit mirror',
        'an air-to-air side profile of an unmarked champagne-metallic supersonic-inspired sleek business jet',
        'a private jet cabin aisle looking forward past cognac quilted leather seats at 45,000 feet',
        'an unmarked business jet poised for takeoff on an alpine valley runway framed by snow-covered peaks',
        'a VIP helicopter luxury cabin interior upholstered in hand-stitched saddle-tan leather overlooking coastal cliffs',
        'a wing-view looking out from a private jet oval window across a clean unmarked white winglet above sunset clouds',
        'an unmarked obsidian-and-gold-stripe executive jet parked beside a sleek dark coupe on private dusk tarmac',
        'a private jet private cinema lounge zone with dark cashmere bulkhead and plush reclining armchairs',
        'an architectural minimalist concrete-and-glass private aviation terminal lounge overlooking a parked jet',
        'a bespoke VVIP jet entrance foyer with chevron oak flooring and fluted travertine bulkhead',
        'an unmarked twin-jet climbing steeply into crisp golden-hour stratosphere light',
        'a private jet two-seat executive work desk suite with brass reading lamp above an ocean horizon',
        'an unmarked pearl-silver business jet parked on a tropical island coral runway beside turquoise lagoon water',
        'a luxury eVTOL electric vertical-takeoff VIP air-taxi with glass canopy on a penthouse skyport pad',
        'a private jet stateroom credenza in carbon fiber and saddle leather bathed in warm cabin light',
        'an air-to-air three-quarter rear banking view of an unmarked flagship jet above rose-gold dawn clouds'
      ],
      [
        'at golden hour with warm 2700K cabin glow, strictly unmarked with zero tail registration numbers or logos',
        'at serene blue-hour twilight with crisp specular fuselage reflections and zero branding or text'
      ],
      ['center']
    )
  },
  {
    id: 'aviation-yachts',
    label: 'Avijacija i jahte — Kombinovano (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_6400.IIQ • 50 kombinovanih scena privatnih aviona, helikoptera i superjahti.',
    subjects: compose50(
      [
        'a bespoke private jet cabin with cream aniline leather club seating and oval windows above golden clouds',
        'a sleek unmarked pearl-grey business jet banking smoothly above a golden-hour cloud sea',
        'a superyacht aft deck lounge with Burmese teak planking and cream sunbeds overlooking turquoise water',
        'an aerodynamic dark-hull luxury day-yacht cutting cleanly through mirror-still Mediterranean water',
        'a superyacht beach-club stern terrace with a glass-walled infinity pool anchored in a sapphire cove',
        'an unmarked flagship jet parked with lowered airstair outside a modern glass VIP hangar at dusk',
        'an 85-meter white superyacht illuminated warmly at sunset with an unmarked helicopter on its foredeck',
        'a panoramic superyacht sky-lounge salon with floor-to-ceiling marine glass and travertine bar',
        'a private jet master bedroom suite with cashmere queen bed and smoked-oak trim in flight',
        'a mahogany luxury tender boat planing across glassy Lake Como water toward a stone villa pier',
        'a superyacht sundeck Jacuzzi and firepit lounge overlooking calm twilight bay water',
        'a VIP helicopter cabin in quilted cognac leather flying above turquoise coastal cliffs',
        'an aerial bow view of a 90-meter silver superyacht anchored over luminous Bahamas sandbars',
        'a VVIP widebody jet dining suite set with fine porcelain and unmarked crystal stemware',
        'an explorer dark-gunmetal superyacht cruising through calm Norwegian fjord water beneath snowy peaks',
        'a nose-on hangar showcase of an unmarked gleaming titanium-silver business jet on wet epoxy floor',
        'a superyacht owner’s stateroom with open fold-down sea balcony just above calm emerald water',
        'an unmarked matte-black VIP helicopter resting on a cliffside infinity-villa stone helipad',
        'a sailing superyacht with towering carbon masts anchored peacefully in a golden-hour bay',
        'a private jet marble-and-walnut galley bar bathed in warm ambient flight lighting',
        'a superyacht underwater viewing lounge looking directly into sunlit deep-blue ocean water',
        'an unmarked business jet on an alpine valley tarmac framed by snow-dusted Swiss peaks',
        'a twin-hull luxury catamaran superyacht with wide teak plunge platform in crystal lagoon water',
        'a futuristic VIP glass-canopy eVTOL air-taxi poised on a superyacht touch-and-go helipad',
        'a stern-to twilight view of a glowing tri-deck superyacht with underwater sapphire hull lights'
      ],
      [
        'in warm golden-hour sunlight with crisp reflections and zero registration numbers, hull names, or logos',
        'in serene blue-hour twilight balanced with warm 2700K luxury interior lighting and zero branding'
      ],
      ['center']
    )
  },
  {
    id: 'gourmet-culinary',
    label: 'Luksuzna gastronomija — Michelin sto + 2 priloga + jak bokeh (50 jela)',
    lightingGroup: 'culinary',
    opticsGroup: 'culinary',
    rawGroup: 'culinaryRaw',
    previewImage: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85',
    previewNote: 'RAW_1080.3FR + EXIF f/1.4 • 50 različitih Michelin jela sa po 2 obavezna priloga i jakim bokehom.',
    subjects: compose50(
      [
        'a seared Japanese A5 Wagyu ribeye steak sliced cleanly alongside two distinct gourmet side dishes of truffle-butter baby potatoes and charred green asparagus spears',
        'a crispy-skin wild Mediterranean sea bass fillet alongside two distinct side dishes of golden saffron risotto quenelle and honey-glazed baby heirloom carrots',
        'an herb-crusted French rack of lamb accompanied by two distinct side dishes of silky smoked-parsnip purée and butter-sautéed wild chanterelle mushrooms',
        'a butter-poached Atlantic lobster tail alongside two distinct gourmet side dishes of layered potato dauphinoise pavé and charred tenderstem broccolini',
        'a honey-spiced roast duck breast scored and sliced accompanied by two distinct side dishes of caramelized black-fig compote and roasted baby turnips',
        'a Chateaubriand beef tenderloin tournedos topped with black truffle alongside two distinct side dishes of creamed morel mushrooms and rosemary fondant potatoes',
        'pan-seared golden Hokkaido king scallops alongside two distinct side dishes of velvety cauliflower-vanilla velouté and crispy sea-asparagus tips',
        'a miso-glazed black cod fillet alongside two distinct gourmet side dishes of forbidden black-rice timbale and ginger-braised baby bok-choy',
        'a 48-hour braised Wagyu beef short-rib glazed in cabernet reduction alongside two distinct side dishes of truffle-parmesan polenta cake and roasted baby beets',
        'a grilled Mediterranean octopus tentacle with crisp char alongside two distinct side dishes of smoked-paprika fingerling potatoes and fennel-orange salad',
        'a pan-roasted wild Scottish venison loin alongside two distinct gourmet side dishes of red-cabbage juniper purée and glazed chestnut mille-feuille',
        'a Dover sole meunière fillet in brown-butter lemon emulsion alongside two distinct side dishes of crushed mintedJersey royals and buttered samphire',
        'a seared yellowfin tuna tataki encrusted in black-and-white sesame alongside two distinct side dishes of avocado-yuzu mousse and pickled lotus root',
        'a roasted free-range guinea-fowl supreme alongside two distinct gourmet side dishes of sweetcorn-truffle espuma and charred baby leeks',
        'a handmade black-truffle tagliolini pasta nest alongside two distinct gourmet accompaniments of crispy parmesan tuile and burrata-filled zucchini blossom',
        'a pan-seared wild turbot fillet with Champagne velouté alongside two distinct side dishes of braised Belgian endive and caviar-topped potato cylinders',
        'a dry-aged tomahawk steak carved medallions alongside two distinct gourmet side dishes of roasted bone-marrow canoe and creamed spinach gratin',
        'a king-crab leg poached in clarified herb butter alongside two distinct side dishes of saffron fennel confit and crispy artichoke hearts',
        'a pistachio-crusted rack of veal alongside two distinct gourmet side dishes ofceleriac truffle mousseline and glazed baby pearl onions',
        'a roasted wild sea-bream fillet alongside two distinct gourmet side dishes of olive-oil crushed potatoes and blistered heirloom cherry vine tomatoes',
        'a confit duck-leg crispy gourmet presentation alongside two distinct side dishes of puy-lentil truffle ragout and caramelized baby apples',
        'a grilled spiny-lobster medallion with coral butter alongside two distinct gourmet side dishes of mango-chilli brunoise tartlet and crispy plantain mille-feuille',
        'a Valrhona dark-chocolate and 24k gold-leaf sphere dessert alongside two distinct gourmet accompaniments of raspberry coulis quenelle and Madagascar vanilla gelato',
        'a caramelized pistachio-and-fig mille-feuille pastry alongside two distinct accompaniments of warm salted-caramel sauceboat and mascarpone quenelle',
        'a poached pear in spiced Bordeaux wine reduction alongside two distinct gourmet accompaniments of hazelnut praline crunch and Tonka-bean ice-cream quenelle'
      ],
      [
        'plated on handcrafted artisanal dark stoneware with glossy chef jus and micro-herbs, zero menus or text',
        'presented on a gold-rimmed fine bone-china charger with luminous reduction glaze droplets, zero typography'
      ],
      ['center']
    )
  },
  {
    id: 'abstract-concepts',
    label: 'Unikatni umetnički koncepti u prirodi (50 objekata)',
    lightingGroup: 'goldenAtmospheric',
    opticsGroup: 'universal',
    rawGroup: 'cinemaLeica',
    previewImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=900&q=85',
    previewNote: 'LEICA_SL2.DNG • 50 unikatnih konceptualnih instalacija u prirodi.',
    subjects: compose50(
      [
        'a poised cloaked figure draped in heavy matte-black velvet standing silently',
        'a lone traveler carrying a warm glowing amber optical-glass lantern',
        'an ancient gnarled oak tree with intricate brushed-brass horological gears inside its trunk',
        'a life-size majestic stag sculpted entirely from clear optical borosilicate glass',
        'a freestanding monolithic carved Roman-travertine archway framing the horizon',
        'a kinetic sculpture of levitating polished-gold spheres arranged in a Fibonacci spiral',
        'a mirror-reflective geometric portal standing ankle-deep in calm water',
        'a suspended cluster of glowing warm-amber blown-glass orbs floating gently',
        'a sculpted white marble human wing monument resting peacefully on natural stone',
        'interlocking brushed-bronze pendulum rings framing the rising sun'
      ],
      [
        'inside a misty white-birch forest clearing pierced by golden morning sunbeams',
        'across a vast cracked blue-hour salt desert plain beneath twilight colors',
        'on a windswept Scottish highland ridge overlooking a sea of golden valley clouds',
        'in shallow turquoise coastal lagoon water reflecting dawn pink-and-gold skies',
        'amidst black volcanic basalt formations and silver geothermal mist in Iceland'
      ],
      ['left', 'right', 'center']
    )
  },
  {
    id: 'ai-generated',
    label: 'AI Hardver i kvantni moduli (50 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85',
    previewNote: 'render_8090.EXR • 50 unikatnih AI procesora, kvantnih jezgara i hardverskih modula bez teksta.',
    subjects: compose50(
      [
        'a bespoke CNC-machined matte-black anodized titanium AI compute core with radial cooling fins',
        'a monolithic quantum dilution-refrigerator chandelier cylinder with gold superconducting coils',
        'a precision-milled obsidian neural hardware node with micro-slotted heat-sink louvers',
        'a sculptural gunmetal-and-titanium compute monolith framed by layered crystal plates',
        'a compact optical-compute cube featuring a recessed multi-coated sapphire lens aperture',
        'a levitating brushed dark-tungsten cybersecurity vault sphere split along a glowing optical seam',
        'a magnified silicon-and-24k-gold photonic neural wafer architecture with optical waveguides',
        'an architectural desktop AI server tower milled from a solid block of bead-blasted black titanium',
        'a toroidal magnetic-confinement photonic router core with concentric optical glass rings',
        'a modular blade-array of matte-carbon AI accelerator cards docked into a brushed-brass backplane'
      ],
      [
        'accented by glowing golden-amber optical crystal blades on a Nero Marquina marble plinth, zero text',
        'illuminated by crisp cryo-cyan dielectric glass rings with clean left UI negative space, unmarked',
        'casting warm champagne-gold and cobalt caustics across bead-blasted black basalt, zero logos',
        'with subtle internal emerald-cyan fiber-optic glow against pure #05070B darkness, zero typography',
        'displaying anisotropic brushed-metal chamfers and warm 24k gold connector pins, strictly unbranded'
      ],
      ['right', 'center', 'left']
    )
  },
  {
    id: 'vila-na-moru',
    label: 'Luksuzne vile i kuće — 50 svetskih kombinacija (50 objekata)',
    lightingGroup: 'architecturalCleanSky',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=85',
    previewNote: 'IQ4_7721.IIQ • Phase One IQ4 150MP Tilt-Shift • Svih 50 svetskih kombinacija luksuznih vila i kuća.',
    subjects: wrapSubjects([
      'L|a modern white architectural-concrete villa cantilevered over a sheer limestone sea cliff with floor-to-ceiling sliding glass and a glass-front infinity pool above a turquoise sea',
      'SR|a multi-tiered contemporary Roman-travertine coastal villa built into a rocky Amalfi precipice with sunlit lounge decks and a cantilevered lap pool overlooking azure water',
      'L|a minimalist white-concrete seaside residence anchored to rugged coastal rock with frameless glass balconies and a zero-edge infinity pool facing an open sapphire horizon',
      'C|a sculptural curved white-concrete cliffside house with recessed shaded loggias and a suspended swimming pool jutting above crystal-clear Mediterranean coves',
      'R|an Ibiza minimalist whitewashed lime-plaster finca house with dry-stone olive terraces, raw sabina-wood pergolas, and a turquoise courtyard lap pool',
      'C|a contemporary Mallorcan golden-sandstone courtyard villa with tall arched loggias, a black basalt reflection basin, and mature cypress trees',
      'L|a Greek Cycladic subterranean cliff cave-house carved into volcanic caldera rock with frameless arched sea glazing and a private whitewashed plunge terrace',
      'R|a Croatian Dalmatian coast contemporary white Brac-limestone seafront villa with a private stone bathing jetty and crystal-clear Adriatic water',
      'C|a Sardinian Porto Cervo sculptural granite-integrated Mediterranean house blending organically into wind-carved coastal rocks above emerald water',
      'L|a French Riviera Cap Ferrat contemporary glass-pavilion and limestone cliffside estate with tiered botanical gardens and panoramic sea terraces',
      'SR|a horizontal mid-century modern glass-and-teak Beverly Hills Trousdale house with a cantilevered flat roofline, sunken firepit, and twilight city views',
      'L|a Malibu Carbon Beach architectural board-formed concrete and bleached-oak oceanfront house with wide frameless glass decks above calm Pacific surf',
      'C|a Palm Springs desert modernist pavilion house with a crisp butterfly roof, architectural breeze-block walls, zero-edge pool, and arid mountain backdrop',
      'R|a Miami Biscayne Bay tropical modernist white-stucco and coral-stone waterfront mansion with a private superyacht seawall berth and royal palms',
      'C|a Hamptons contemporary cedar-shingled coastal house with wrap-around bleached teak verandas, dune grass boardwalks, and a serene lap pool',
      'L|a Montecito Spanish-Colonial revival white-stucco estate house with handmade terracotta barrel tiles, arched courtyard fountain, and oak foothills',
      'R|a Big Sur cantilevered redwood-and-blackened-steel cliff house perched high above rugged coastal headlands with warm 2700K interior glow',
      'C|a Miami Coconut Grove lush brutalist limestone-and-teak atrium villa veiled in manicured tropical monstera gardens with a cantilevered guest wing',
      'L|a Dubai Palm Jumeirah signature contemporary beachfront villa with double-height travertine louvers, sunken majlis firepit, and calm lagoon dock',
      'R|a Turks and Caicos white-coral limestone beachfront compound with a shallow turquoise reflection moat and billowing raw-linen pavilions',
      'L|a Nordic charred-shou-sugi-ban timber and frameless low-iron glass fjord house anchored to smooth coastal granite above mirror-still water',
      'R|a Swiss Engadin contemporary alpine chalet house crafted from split grey Vals quartzite stone and aged larch wood overlooking snow-dusted peaks',
      'C|a Lake Como classical-meets-modern limestone waterfront villa with manicured Italian parterre gardens and a private mahogany boat dock',
      'L|an Aspen mountain-modern residence in blackened steel, stacked river rock, and floor-to-ceiling glass glowing warmly amidst golden aspens',
      'R|a Lake Tahoe boulder-and-red-cedar contemporary waterfront house with a frameless glass boathouse pier over crystal-clear emerald alpine water',
      'C|an Austrian Tyrol minimalist exposed-concrete and warm-spruce hillside house with a heated glass-front outdoor lap pool overlooking a green valley',
      'L|a Jackson Hole modern architectural ranch house in reclaimed timber, Montana ledgerock, and expansive low-iron glass facing granite peaks',
      'SR|a Norwegian Arctic archipelago angular glass-and-brushed-aluminum coastal house glowing warmly above tranquil twilight fjord swells',
      'C|a Canadian Whistler West-Coast modernist Douglas-fir post-and-beam and glass mountain house nestled among quiet snow-covered firs',
      'L|an Icelandic geothermal modernist black-basalt and turf-roofed luxury house with a steaming mineral infinity pool overlooking volcanic moss plains',
      'C|a Kyoto modernist zen courtyard house with exposed cedar joinery, raked white gravel garden, sculpted maple tree, and black basalt reflection pond',
      'SR|a Scottsdale rammed-earth and weathered corten-steel desert house nestled among giant granite boulders with a zero-edge sunset reflection pool',
      'L|a Mexican Pacific brutalist board-formed concrete coastal casa with a soaring open-air timber pavilion and emerald ocean horizon',
      'R|a Bali Uluwatu cliff-edge tropical luxury villa with cantilevered ironwood sun decks, sunken lagoon lounge, and uninterrupted Indian Ocean horizon',
      'C|a Costa Rica jungle canopy architectural stilt villa in raw concrete and Burmese teak with a suspended infinity pool overlooking the Pacific coast',
      'L|a Brazilian São Paulo tropical brutalist concrete house with lush hanging philodendron gardens beneath a monumental cantilevered waffle-slab roof',
      'C|a Moroccan Marrakech modernist terracotta-pisé courtyard villa with an emerald zellige lap pool, date palms, and crisp geometric shadow lines',
      'SR|a Sedona red-rock integrated horizontal glass-and-sandstone modern residence cantilevered cleanly over desert canyon terrain at civil dusk',
      'C|a Singapore Good Class tropical glass-and-travertine bungalow house surrounded by mirror-still koi moats and lush rain-tree foliage',
      'L|an Omani Muscat contemporary desert-cliff white-marble and bronze mashrabiya coastal villa overlooking calm sapphire Gulf waters',
      'C|a Provençal restored honey-limestone bastide country house with manicured lavender courtyard, centuries-old plane trees, and stone lap pool',
      'SR|a Bordeaux contemporary blackened-basalt and starphire-glass vineyard house cantilevered cleanly over terraced estate vines at golden hour',
      'L|a Cotswolds modern-heritage honey-stone and bronze-framed glass barn conversion house with a sunken water garden and sculpted yew hedges',
      'C|a Tuscan hillside contemporary limestone-and-terracotta estate house framed by a cypress avenue, infinity pool, and rolling golden hills',
      'R|a Portuguese Comporta contemporary cabanas house crafted from weathered pine, whitewashed masonry, and sandy dune boardwalks with a plunge pool',
      'SL|a Belgian Flemish minimalist handmade-brick and dark-oak country manor house with a serene reed-lined natural swimming pond at twilight',
      'R|a South African Cape Town Clifton multi-level glass-and-granite cliffside villa cascading between giant coastal boulders above a calm bay',
      'L|an Australian Sydney Harbour sandstone-and-concrete waterfront house with a cantilevered glass living box and natural rock tidal pool',
      'C|a Geneva lakeside ultra-minimalist white-concrete and low-iron glass residence with a symmetrical black reflection pool and manicured lawn',
      'R|a flagship $75M billionaire peninsula estate combining monolithic fluted Roman travertine, floating glass pavilions, a 30-meter infinity pool, and a private yacht pier'
    ])
  }
];

const CATEGORY_ENVIRONMENTS = {
  'luxury-car-parts-brakes-seats-lights': [
    'installed natively on the stationary supercar inside a pitch-black architectural vault where the right half dissolves into pure non-reflective black void',
    'mounted in its authentic position on the vehicle inside a dark concours studio bay with subtle wet-slate floor reflection below and pure black right negative space',
    'fitted cleanly onto the flagship vehicle inside an ultra-minimalist dark collector gallery with zero background clutter and pure #05070B darkness on the right',
    'captured on the stationary exotic coupe inside a controlled dark optical studio with razor-sharp specular separation and empty black negative space across the right half',
    'mounted on the luxury grand tourer inside a private obsidian-walled showroom with pure unobstructed darkness across the right half'
  ],
  'luxury-watches': [
    'nested inside an unmarked handcrafted walnut collector presentation box lined with rich warm saffron-amber velvet',
    'resting on a tailored cushion of luminous champagne-amber silk inside a dark piano-lacquered horology vitrine',
    'poised on a honed black Nero Marquina marble watchmaker plinth accented by soft warm golden boutique bokeh behind',
    'displayed atop a sculpted dark volcanic basalt stone pedestal with subtle bronze rim reflections in a quiet Geneva salon',
    'housed inside an unmarked saddle-stitched espresso leather collector chest lined with plush cognac-amber micro-suede'
  ],
  'diamonds-jewelry': [
    'nested inside an unmarked handcrafted high-jewelry presentation box lined with rich warm amber velvet',
    'resting on a mirror-polished black obsidian vitrine slab casting crisp rainbow diamond caustics into velvety darkness',
    'poised on a sculpted cushion of royal midnight-navy silk velvet inside an unmarked Place-Vendôme-style salon display',
    'displayed atop honed dark Emperador marble with warm golden boutique chandelier bokeh melting softly in the distance',
    'arranged inside an unmarked burl-wood collector chest lined with luminous champagne satin and zero logos'
  ],
  'obsidian-24k-gold-vault': [
    'set against a pure velvet-black studio void with clean #05070B negative space across the left half for luxury UI typography',
    'resting on a mirror-black obsidian plane fading seamlessly into unobstructed dark negative space on the left',
    'suspended inside a pitch-black optical studio chamber engineered for flagship dark-mode hero headers',
    'emerging from smooth dark charcoal-to-black tonal gradients with wide uncluttered headline space on the left',
    'framed inside a controlled dark luxury studio with crisp 24k gold specular caustics and pure black negative space'
  ],
  'cyan-optics-obsidian-prisms': [
    'set against a pure #05070B pitch-black studio void with wide unobstructed dark negative space on the left for SaaS and AI hero headlines',
    'resting on a sculpted matte-black basalt plane dissolving smoothly into clean dark negative space across the left half',
    'captured in a dark optical research chamber with zero background clutter and crisp cryo-cyan refraction trails',
    'emerging from deep velvety obsidian shadow planes tailored for modern widescreen tech UI overlays',
    'mounted on a mirror-dark anodized titanium surface with expansive dark negative space on the left third'
  ],
  'hero-pozadine-obsidian-prism': [
    'suspended in an infinite pitch-black studio void with smooth gradient falloff and clean left negative space',
    'set against a deep matte obsidian dark-mode canvas engineered for high-contrast website hero overlays',
    'floating inside a dark architectural optical chamber with pure #05070B black negative space on the left',
    'emerging from deep velvety shadow planes with mirror-smooth dark liquid surface reflections',
    'framed in a widescreen dark editorial studio with clean asymmetric negative space for headlines'
  ],
  'smoke-and-gold-leaf-mask': [
    'against a seamless dark obsidian portrait cyclorama with crisp separation around every smoke filament and gold glint',
    'inside a minimalist low-key couture studio with deep velvet charcoal shadow gradations',
    'against a non-reflective slate-black fine-art backdrop isolating floating 24k gold flakes in three dimensions',
    'framed inside an atmospheric dark editorial gallery with subtle warm rim depth',
    'set against a rich chiaroscuro studio void with creamy medium-format background falloff'
  ],
  'bioluminescent-porcelain-portrait': [
    'inside a moody low-key portrait studio with a soft dark charcoal backdrop so the sapphire bioluminescence glows naturally',
    'set against a dimly lit classical museum shadow plane with velvety out-of-focus depth',
    'captured in an intimate dark editorial studio with creamy medium-format bokeh falloff',
    'framed against a muted obsidian-slate backdrop emphasizing living skin pores and porcelain micro-fissures',
    'set within a quiet low-lit gallery space where subtle blue glow softly kisses the surrounding air'
  ],
  'human-scale-surrealism': [
    'inside a refined low-key editorial portrait studio with smooth dark slate tonal depth',
    'set against softly defocused Venetian plaster gallery walls with clean three-dimensional separation',
    'captured against a matte charcoal backdrop highlighting fine epidermal pores and optical crystal dispersion',
    'framed inside a minimalist dark-toned architectural studio with gentle shadow roll-off',
    'set against a muted warm-graphite linen backdrop with ultra-shallow medium-format depth of field'
  ],
  'submerged-venetian-palazzo': [
    'in the crystal-clear turquoise waters of the Venetian lagoon with rippled seabed sand and sunlit marble reflections',
    'partially beneath calm emerald-azure Adriatic water where a razor-sharp glass dome waterline divides underwater caustics from golden air',
    'along a tranquil flooded historic stone canal with gin-clear underwater visibility and warm sunlit Istrian stone above',
    'in shallow sapphire Mediterranean water where midday sunbeams paint glowing caustic networks across submerged steps',
    'resting in calm translucent lagoon water splitting underwater mosaic floors from warm golden-hour Gothic loggias above'
  ],
  'infinite-library-of-aerogel': [
    'inside a monumental multi-story architectural archive hall receding into luminous opalescent mist',
    'within a vast cathedral-scale reading atrium with soaring translucent galleries and floating dust motes',
    'along endless stepped archive corridors with serene spatial depth and gentle sky-lit diffusion',
    'inside a quiet museum-grade architectural sanctuary with towering monolithic aerogel piers',
    'within an expansive rectilinear hall dissolving gracefully into a glowing horizon vanishing point'
  ],
  'ferrofluid-sculpture': [
    'isolated on a mirror-wet black obsidian stage with crisp reflections directly beneath the magnetic spires',
    'inside a controlled dark optical physics studio with razor-sharp edge separation against velvet black',
    'mounted atop a chilled dark sapphire laboratory plate with subtle cyan-and-gold specular rim glints',
    'framed in a pitch-black high-speed macro chamber highlighting liquid-metal surface tension',
    'poised on brushed dark titanium with deep clean negative space behind every magnetic peak'
  ],
  'frozen-strawberry-micro-scan': [
    'inside a sub-zero cryogenic chamber with faint swirling cold nitrogen mist and a pitch-black laboratory backdrop',
    'mounted on a frosted black sapphire specimen stage inside an ultra-clean macro optical studio',
    'suspended above a chilled matte-black anodized plinth with sparkling hoarfrost bokeh in the foreground',
    'isolated against deep velvet darkness so every translucent ruby cell and ice needle ignites with light',
    'inside a precision cryo-botanical studio with delicate sub-zero vapor trails'
  ],
  'natgeo-bbc-wildlife': [
    'deep within untouched wild nature with layered mountain or polar horizon depth and zero human traces',
    'surrounded by raw unspoiled wilderness terrain with dramatic telephoto background compression and rich organic textures',
    'on location in a remote protected biosphere reserve during peak atmospheric golden light',
    'immersively framed within its authentic native ecosystem with crisp foreground terrain and soft distant mist',
    'amidst breathtaking untamed natural scenery worthy of a flagship National Geographic cover plate'
  ],
  'marine-underwater-life': [
    'in gin-clear open water with cathedral shafts of sunlight piercing downward and natural blue-turquoise depth falloff',
    'amidst pristine sunlit aquatic scenery with fine suspended marine snow and shimmering caustic light ripples',
    'framed in crystal-clear water with vivid natural colors in the foreground and serene sapphire distance behind',
    'beneath a calm mirror-like water surface reflecting the subject in an upside-down aquatic reflection',
    'gliding through luminous oxygen-rich clear water with razor-sharp subject clarity and smooth aquatic bokeh'
  ],
  'underwater-cafes-sunken-worlds': [
    'on a sunlit white-sand ocean floor with gentle turquoise currents, tiny colorful reef fish, and natural depth haze',
    'submerged in crystal-clear tropical lagoon water where golden surface sunbeams cross warm waterproof lamp glow',
    'resting on a coral-accented seabed amidst shimmering caustic patterns and serene sapphire distance',
    'set in tranquil clear coastal water where marine life drifts gracefully past timeless sunken architecture',
    'nestled on a luminous sandy reef floor beneath dancing overhead water-surface reflections'
  ],
  'extreme-weather-sky': [
    'across an expansive untouched dramatic landscape with grand IMAX widescreen scale and deep horizon layering',
    'above mirror-wet terrain or ocean swells that double the sky’s dramatic colors and lightning reflections',
    'framed against rugged monumental mountain peaks and untouched wilderness foregrounds for awe-inspiring scale',
    'over sweeping cinematic terrain where sunlit breaks contrast powerfully against deep storm slate shadows',
    'captured across a pristine wide-open vista with razor-sharp atmospheric clarity from foreground rock to distant cloud tops'
  ],
  'futuristic-architecture': [
    'integrated seamlessly into dramatic untouched natural cliffs, valleys, or coastal rock with zero urban clutter',
    'framed with foreground reflection water, manicured natural stone terraces, and sweeping panoramic horizon depth',
    'set in a breathtaking remote landscape where warm 2700K interior illumination contrasts against raw stone and sky',
    'anchored organically into monumental terrain with crisp wall-to-cliff junctions and Architectural Digest poise',
    'surrounded by tranquil mirror-still architectural water basins and mist-layered mountain or ocean vistas'
  ],
  'luxury-fragrances-spirits': [
    'resting on honed black Nero Marquina marble with crisp golden liquid caustics projected across the stone',
    'poised on wet dark volcanic basalt beside subtle water droplets with warm candlelit luxury bar bokeh far behind',
    'displayed on fluted Roman travertine stone kissed by a narrow shaft of warm golden-hour sunlight',
    'set atop smoked mirror glass in a low-key luxury campaign studio with velvety amber rim reflections',
    'arranged on rich dark American walnut burl wood with deeply blurred warm crystal chandelier bokeh in the background'
  ],
  'ancient-abandoned-sanctuaries': [
    'enveloped in atmospheric golden morning mist with lush moss, wild ferns, and dappled sunbeams across carved stone',
    'nestled deep within an unspoiled ancient valley with crystal-clear water reflections and layered mountain distance',
    'framed by centuries-old trees, textured lichen-covered masonry, and serene timeless silence',
    'bathed in rich late-afternoon golden sidelight that carves deep relief into weathered columns and arches',
    'set amidst dramatic untouched natural gorges and tranquil emerald pools with zero modern intrusions'
  ],
  'night-automotive-urban': [
    'on freshly rain-slicked dark asphalt reflecting glowing LED light blades, architectural warm lights, and deep cobalt sky',
    'framed against sleek modern glass-and-concrete night architecture with creamy out-of-focus city bokeh in the distance',
    'along a dramatic wet coastal cliff or alpine road at deep blue hour with crisp specular highlights across every curve',
    'positioned inside an ultra-luxury architectural night courtyard with mirror-like wet basalt paving reflections',
    'cruising an empty rain-washed boulevard at midnight where streetlamp gold and tail-lamp crimson streak softly across wet tarmac'
  ],
  'nature-seasons-rivers': [
    'stretching from crisp foreground river stones and wild foliage through layered valleys to distant sunlit peaks',
    'with mirror-calm eddies reflecting the surrounding forest canopy and dramatic sky colors in 150MP clarity',
    'enveloped in delicate golden-hour valley mist that separates successive mountain ridges in rich aerial perspective',
    'framed with natural leading lines of crystal-clear flowing water and mossy boulders guiding the eye to the horizon',
    'immersed in pristine national-park wilderness with vibrant seasonal colors and unclipped highlight detail'
  ],
  'surreal-fantasy-worlds': [
    'set in an awe-inspiring IMAX-scale epic landscape with volumetric atmospheric depth, mist layers, and grand sense of wonder',
    'framed with monumental architectural and geological scale from textured foreground stone to towering sky horizons',
    'bathed in breathtaking cinematic light where golden sunbeams, waterfalls, and ancient stone textures feel 100% tangible and real',
    'surrounded by vast swirling cloud seas, mirror-still subterranean waters, or crashing coastal spray in photorealistic detail',
    'composed like a flagship $200M cinema concept plate rendered through real medium-format optical physics'
  ],
  'unusual-luxury-collisions': [
    'set in a surreal yet 100% physically grounded natural location with authentic contact shadows, moisture, and reflections',
    'juxtaposing ultra-refined luxury craftsmanship against raw untamed wilderness textures in crisp medium-format clarity',
    'framed like a museum-grade high-fashion campaign plate with natural environmental reflections on glass, metal, and leather',
    'immersed in atmospheric golden or blue-hour wilderness light that unifies the luxury object seamlessly with nature',
    'with foreground natural textures of moss, salt crystals, ice, or volcanic sand resolved in razor-sharp 150MP detail'
  ],
  'cinematic-portraits-glamour': [
    'inside an opulent architectural palace, marble gallery, or lakeside villa loggia melting into rich cinematic background bokeh',
    'framed by tall arched heritage windows, velvet drapery, and warm crystal chandelier orbs softly defocused in the distance',
    'set within a timeless Old-Money European interior with rich walnut, travertine, and warm ambient sconce glow',
    'against deep atmospheric architectural space with dramatic medium-format separation between couture fabric and room depth',
    'immersed in a glamorous evening ambiance with luminous catchlights and velvety shadow depth'
  ],
  'unusual-photography': [
    'in an expansive, quiet real-world landscape with physically accurate reflections, contact shadows, and atmospheric horizon depth',
    'framed with museum fine-art minimalism and extraordinary 150MP tonal delicacy from foreground to sky',
    'beneath breathtaking twilight, dawn, or golden-hour skies mirrored cleanly across water, salt flats, or cloud decks',
    'with crisp tactile realism in wood, glass, stone, and water so the poetic concept feels genuinely photographed on location',
    'set in serene monumental solitude with rich natural color harmony and zero digital artifice'
  ],
  'womens-eyewear': [
    'resting on honed white Calacatta Viola marble beside a silk scarf on a sunlit French Riviera terrace',
    'placed on supple cognac saddle-stitched leather inside a sunlit open-top grand tourer coastal cabin',
    'displayed on fluted Roman travertine stone casting crisp tinted-lens caustic shadows in warm Mediterranean sunlight',
    'poised on a brushed-champagne-brass tray atop a sunlit Parisian vanity table with soft courtyard bokeh behind',
    'arranged beside crystal water glassware on a bleached-teak superyacht sundeck table overlooking turquoise sea blur'
  ],
  'womens-handbags': [
    'standing upright on a honed Roman travertine plinth inside a sunlit Place-Vendôme minimalist luxury boutique',
    'resting on a sculpted cream bouclé armchair inside a sunlit Parisian Haussmann salon with chevron oak floors',
    'placed on a bookmatched Calacatta marble console in a five-star Lake Como villa foyer bathed in soft morning light',
    'poised on a tailored cognac suede bench inside an illuminated walnut walk-in couture wardrobe',
    'set on a limestone balustrade terrace overlooking manicured Mediterranean gardens and calm sapphire sea bokeh'
  ],
  'luxury-home-interiors': [
    'photographed from an architectural interior vantage point with perfectly plumb verticals, layered designer furnishings, and panoramic views outside',
    'styled to flagship Architectural Digest perfection with tactile natural stone, warm timber joinery, and museum-grade spatial balance',
    'connecting sumptuous indoor materials seamlessly with tranquil infinity water, alpine peaks, or twilight skyline beyond the glass',
    'with balanced 15-stop dynamic range holding both warm recessed interior illumination and crisp exterior scenery through low-iron glass',
    'displaying bespoke billionaire-grade craftsmanship in every marble vein, bouclé weave, and brushed-bronze architectural joint'
  ],
  'oceanfront-villas': [
    'perched dramatically along pristine coastal cliffs or private white-sand peninsulas with mirror-calm infinity pool reflections in the foreground',
    'surrounded by manicured Mediterranean cypress, olive, or tropical palm landscaping overlooking crystal-clear turquoise-to-sapphire water',
    'with crisp travertine sun decks, recessed architectural lounge terraces, and uninterrupted panoramic ocean horizons',
    'harmoniously anchored into natural coastal rock formations above translucent emerald coves with zero neighboring clutter',
    'showcasing indoor-outdoor billionaire resort living with glowing glass pavilions mirrored across tranquil water edges'
  ],
  'forest-cabins': [
    'photographed from inside the warm sanctuary looking out through monumental frameless glass into misty pines, autumn larches, or snow-laden firs',
    'combining tactile charred-timber, natural river stone, cashmere throws, and warm hearth glow against crisp wilderness scenery outside',
    'with balanced interior-to-exterior exposure preserving both cozy 2700K cabin warmth and crisp snow or forest canopy detail outdoors',
    'styled with refined Nordic-Japanese architectural minimalism and authentic organic wood-and-stone textures',
    'immersed in peaceful alpine or woodland solitude with steam rising gently from exterior spa water just beyond the glass'
  ],
  'superyachts-maritime': [
    'anchored in gin-clear turquoise Mediterranean limestone coves with shimmering water caustics across spotless unbranded hulls',
    'set against calm Monaco or Amalfi-style sapphire bay waters at golden sunset with warm glowing teak decks',
    'framed over dazzling emerald-turquoise Caribbean sandbars with pristine marine reflections and zero flags or text',
    'cruising mirror-still fjord or island passages with crisp white bow wakes and billionaire charter polish',
    'mirrored in tranquil blue-hour harbor or cove water with underwater sapphire hull illumination'
  ],
  'private-jets-aviation': [
    'soaring above breathtaking golden-hour stratosphere cloud seas with crisp specular reflections across unmarked fuselages',
    'set on rain-washed private VIP executive hangar tarmac reflecting warm architectural lighting at blue-hour dusk',
    'framed against dramatic snow-covered alpine valley peaks or turquoise island runways with billionaire charter prestige',
    'showcasing hand-stitched aniline leather, bookmatched walnut, and 15-stop balanced window cloudscapes',
    'captured in museum-clean private aviation environments with strictly zero tail numbers, flags, or corporate logos'
  ],
  'aviation-yachts': [
    'set against breathtaking golden-hour cloud seas, turquoise Mediterranean coves, or tranquil twilight harbors with billionaire charter polish',
    'showcasing bespoke hand-stitched marine and aviation craftsmanship, gleaming unmarked hulls/fuselages, and crystal-clear horizon reflections',
    'with balanced exposure across sunlit teak or leather interiors and vivid sapphire water or cloudscapes outside',
    'framed with commanding Monaco / St. Barths / Geneva VIP charter prestige and zero registration numbers, flags, or brand logos',
    'delivering crisp specular reflections across polished brightwork, low-iron marine glass, and tranquil turquoise wakes'
  ],
  'gourmet-culinary': [
    'served on a luxuriously set Michelin three-star table dressed in crisp white damask linen, polished silver flatware, and stemmed crystal wine glasses against rich candlelit bokeh',
    'presented on a solid dark-walnut fine-dining table with gold-rimmed porcelain, crystal goblets, and warm chandelier orbs melting into velvety background blur',
    'arranged on honed Calacatta marble dining stone with brushed-brass cutlery and sparkling crystal stemware in an opulent European gastronomy salon',
    'set at an intimate luxury restaurant table overlooking softly blurred twilight harbor or palace lights with warm pin-spot illumination on the plate',
    'placed on bespoke smoked-oak fine-dining joinery with folded linen napkin, artisanal ceramics, and sumptuous golden restaurant bokeh'
  ],
  'abstract-concepts': [
    'immersed in a majestic real-world landscape with natural atmospheric mist, crisp foreground textures, and dramatic sky depth',
    'with physically faithful light refraction, contact shadows, and scale so the conceptual installation feels monumentally real',
    'framed in widescreen museum-grade composition with rich tonal separation across foreground, subject, and distant horizon',
    'bathed in evocative golden-hour or blue-hour natural light that sculpts volume and casts long poetic shadows',
    'surrounded by untouched natural elements of stone, water, forest, or salt desert resolved in 150MP clarity'
  ],
  'ai-generated': [
    'displayed on a honed black Nero Marquina marble pedestal inside a dark minimalist Zurich-style technology design gallery',
    'mounted inside a pitch-black architectural hardware vault lit by recessed museum pin-spots with crisp specular reflections and clean negative space',
    'poised atop bead-blasted dark basalt stone with subtle refractive amber-and-cyan caustics and softly defocused dark gallery depth',
    'framed in a flagship industrial-design launch studio with deep obsidian shadows and razor-sharp metallic chamfer highlights',
    'isolated cleanly on a dark anodized plinth with dramatic chiaroscuro separation and uncluttered UI-ready negative space'
  ],
  'vila-na-moru': [
    'with manicured architectural terraces, natural stone retaining walls, and mirror-calm infinity water reflections establishing grand residential scale',
    'harmoniously integrated into its authentic coastal cliff, alpine slope, desert canyon, or lakeside estate grounds with zero neighboring visual clutter',
    'showcasing indoor-outdoor billionaire architecture with warm 2700K interior rooms visible through frameless low-iron glass',
    'with crisp foreground landscaping, tactile local stone and timber finishes, and unobstructed panoramic horizon views',
    'captured with Architectural Digest editorial poise, level horizon geometry, and realistic structural junctions from foundation to roof'
  ]
};

const LIGHTING_BY_GROUP = {
  portraitAmbient: [
    'sculpted by warm golden-hour palace window sidelight paired with delicate amber chandelier rim catchlights and velvety shadow roll-off',
    'illuminated by classical Rembrandt directional key lighting with luminous skin translucency, sparkling eye catchlights, and rich deep shadows',
    'bathed in soft diffused north-window daylight balanced against warm 2700K candlelit background bokeh orbs',
    'lit by glamorous editorial butterfly key light and a subtle warm champagne hair-rim highlight separating couture fabric from dark room depth',
    'enveloped in intimate twilight salon light mixing cool blue-hour window fill with warm golden sconce highlights',
    'sculpted by cinematic ARRI soft-source lighting preserving every silk fold and natural skin pore without harsh glare'
  ],
  stillLifeWarm: [
    'sculpted by a narrow warm golden optical beam that ignites glowing liquid amber caustics across stone while tracing crisp crystal bevels',
    'illuminated by precision Broncolor strip-box rim highlights and warm backlit internal refraction through heavy cut crystal',
    'bathed in rich low-key luxury campaign lighting with glowing mahogany-gold transmitted light and deep velvet shadow contrast',
    'lit by grazing warm sunlight casting long jewel-like refractive caustic patterns alongside subtle cool fill in the glass facets',
    'highlighted by dual asymmetric specular rim strips and a warm overhead pin-spot igniting liquid clarity and condensation micro-droplets',
    'enveloped in moody speakeasy chiaroscuro lighting with luminous copper-gold highlights and zero stray reflections'
  ],
  specifiedSky: [
    'under a clean, smooth sky gradient matching the stated hour, with warm 2700K interior rooms balanced seamlessly against the natural horizon',
    'under crisp natural twilight or golden-hour sky tones with rich architectural shadow depth, shimmering water reflections, and zero artificial light shafts',
    'with natural sky fill at the described hour preserving fine stone and timber texture from shaded eaves to sunlit terraces',
    'with serene open-sky reflections across glass and water and perfectly balanced 15-stop interior-to-exterior dynamic range',
    'with authentic geographic color temperature, luminous unclipped horizon glow, and clean cloudless or high-thin-cloud sky',
    'under a tranquil natural sky dome with crisp architectural edge separation and zero dramatic god-rays'
  ],
  goldenAtmospheric: [
    'bathed in breathtaking low-angle golden-hour sunlight casting long sculptural shadows, warm amber rim glow, and rich three-dimensional atmospheric depth',
    'illuminated by dramatic rose-gold sunrise alpenglow kissing the highest contours against cool cobalt-blue shadow valleys and delicate morning mist',
    'enveloped in luminous blue-hour twilight balanced with warm golden horizon glow and mirror-clean reflections across water and stone',
    'lit by crisp directional late-afternoon sunbeams breaking across layered terrain with rich cinematic contrast between lit ridges and misty depths',
    'bathed in radiant post-storm golden sidelight that ignites wet textures, foliage, and water spray against deep slate sky tones',
    'sculpted by soft silver-gold dawn mist illumination with extraordinary tonal delicacy across foreground, midground, and distant horizon',
    'illuminated by vivid civil-dusk sky gradients of burnished copper, amber, and deep indigo with crystal-clear highlight preservation',
    'lit by crisp high-altitude directional sunlight with polarizer-deepened sky blues, rich local colors, and luminous shadow detail'
  ],
  available: [
    'bathed in luminous directional daylight diffusing softly through translucent architecture and suspended atmospheric motes',
    'illuminated by gentle natural skylight creating serene opalescent edge glow and smooth continuous shadow transitions',
    'lit by balanced architectural daylight with crisp spatial separation across receding galleries and unclipped highlights',
    'enveloped in quiet museum-grade natural light mixing cool sky diffusion with warm subtle reflected bounce',
    'sculpted by angled morning light revealing delicate surface porosity, crisp edges, and deep vanishing-point atmosphere',
    'bathed in soft high-latitude daylight with clean tonal layering from foreground threshold to distant mist'
  ],
  interiorLuxury: [
    'illuminated by warm architectural 2700K recessed cove lighting and designer brass sconces balanced seamlessly against golden-hour sky views outside',
    'bathed in soft low-angle afternoon sunlight streaming cleanly across honed marble veins, bouclé textures, and smoked oak joinery',
    'enveloped in tranquil blue-hour twilight outside the panoramic glass while warm fireplace and pendant lighting create an inviting billionaire sanctuary inside',
    'lit by diffused natural skylight from double-height glazing that sculpts three-dimensional furniture silhouettes and natural stone relief',
    'balanced with 15-stop Architectural Digest lighting precision where both warm interior luxury textures and crisp outdoor ocean or mountain views remain perfectly exposed',
    'sculpted by gentle morning coastal daylight reflecting off infinity-pool water onto textured limestone ceilings and linen furnishings'
  ],
  studioDark: [
    'sculpted by precision grazing Broncolor studio rim light and crisp specular strip-box reflections with pure velvet blacks',
    'illuminated by controlled low-key chiaroscuro studio lighting igniting jewel-like micro-textures and razor-sharp chamfer highlights',
    'lit by narrow collimated optical beams that spark intense refractive caustics while keeping the negative space pure #05070B black',
    'highlighted by dual warm-gold and cool-platinum asymmetric rim lights with buttery medium-format highlight roll-off',
    'sculpted by high-contrast luxury campaign strobes delivering liquid-mirror clearcoat reflections and zero background light spill',
    'bathed in dramatic museum pin-spot illumination separating every brushed-metal grain, crystal bevel, and carbon weave from deep shadow'
  ],
  daylight: [
    'bathed in warm Mediterranean golden-hour sunlight casting crisp luxury caustic shadows across honed marble and travertine',
    'illuminated by bright diffused Riviera daylight with soft specular highlights on polished 18k gold hardware and supple leather grain',
    'lit by clean directional morning sun streaming through sheer linen curtains with gentle warm bounce fill and crisp contact shadows',
    'sculpted by luminous late-afternoon coastal sunlight with polarizer-controlled reflections and rich true-to-life luxury colors',
    'highlighted by soft architectural boutique skylighting that accentuates saddle stitching, beveled edges, and tactile material perfection',
    'bathed in sunlit terrace brilliance balanced by soft open-shade fill preserving every highlight without harsh glare'
  ],
  architecturalCleanSky: [
    'under a crystal-clear cobalt blue-hour twilight sky balanced against glowing warm 2700K interior rooms and shimmering infinity-pool reflections',
    'in warm low-angle golden-hour sunlight casting crisp architectural shadows across travertine and teak beneath a clean cloudless sky',
    'at serene civil dusk with a smooth amber-to-sapphire horizon gradient, glowing architectural lighting, and mirror-still water reflections',
    'in crisp Mediterranean mid-morning sunlight with polarizer-deepened turquoise sea colors, clean open sky, and balanced shadow detail',
    'in warm late-afternoon coastal sidelight revealing rich natural stone and timber reliefs beneath a smooth, clear natural sky',
    'at tranquil sunrise with soft rose-gold warmth kissing the facade and glass balconies beneath a clean, undisturbed horizon sky',
    'in luminous high-thin-cloud architectural daylight delivering buttery highlight roll-off across white concrete and glass without harsh shadows',
    'at early evening twilight under a spotless deep-blue sky dome with warm recessed terrace lighting mirrored across calm water'
  ],
  night: [
    'illuminated by piercing crystal-white matrix LED headlights, glowing 3D crimson taillight blades, and rich reflections across rain-slicked dark asphalt',
    'bathed in deep cobalt blue-hour nightfall balanced against warm golden architectural streetlamp bokeh and liquid-mirror bodywork highlights',
    'sculpted by dramatic nocturnal grazing rim reflections gliding seamlessly along metallic body curves and exposed glossy carbon-fiber weave',
    'lit by crisp wet-pavement specular reflections, subtle titanium exhaust warmth, and clean moody nocturnal sky gradients',
    'highlighted by high-contrast cinema night lighting that locks tack-sharp focus on glowing LED signatures and wet metallic flake',
    'enveloped in sleek midnight urban ambiance with controlled polarizer reflections across windshield glass and mirror-gloss paintwork'
  ],
  underwater: [
    'lit by cathedral shafts of shimmering turquoise sunlight piercing crystal-clear water and projecting dancing caustic light networks across every surface',
    'illuminated by radiant midday solar rays filtering through gin-clear azure water with authentic depth color gradient and sparkling micro-bubbles',
    'bathed in luminous underwater caustics and golden surface-refraction ripples contrasting against deep sapphire pelagic water behind',
    'highlighted by crisp angled sunbeams igniting coral, stone, and iridescent scales in breathtaking National Geographic underwater clarity',
    'sculpted by balanced split-level sunlight and glowing sub-surface aquatic refraction with crystal-clear visibility'
  ],
  culinary: [
    'illuminated by warm directional side-window light paired with sumptuous golden candlelit and crystal-chandelier bokeh orbs in the background',
    'lit by Michelin editorial pin-spot key lighting that ignites appetizing glaze sheen, juicy sear crust, and sparkling crystal stemware rims',
    'bathed in intimate warm 4600K fine-dining ambiance with luminous specular highlights on sauces, silver flatware, and porcelain',
    'sculpted by soft natural north-light fill and rich amber restaurant background blur creating extraordinary three-dimensional plate pop',
    'highlighted by low-glare gastronomy studio-on-location lighting preserving vibrant natural herb, truffle, and Wagyu colors'
  ],
  cryoLab: [
    'backlit by crisp cold sapphire-and-white fiber-optic illumination igniting ruby cellular translucency and sparkling hexagonal frost crystals',
    'sculpted by dual icy-cyan and neutral-daylight macro strobes against a pure velvet-black cryogenic chamber',
    'illuminated by cross-polarized optical lab lighting making every microscopic hoarfrost dendrite sparkle like cut diamond',
    'lit by a narrow collimated sub-zero light beam illuminating swirling nitrogen vapor and razor-sharp crystalline edges'
  ]
};

const OPTICS_BY_GROUP = {
  macro: [
    'Shot on Phase One XF IQ4 150MP, Schneider Kreuznach 120mm LS f/4 Macro, razor-sharp focal plane, extraordinary micro-contrast, zero plastic smoothing',
    'Shot on Hasselblad H6D-100c, HC Macro 120mm II, true optical refraction, buttery specular roll-off, 16-bit commercial print master',
    'Shot on Phase One IQ4 150MP, Schneider Kreuznach 80mm LS Blue Ring, precision studio focus, authentic tactile micro-grain',
    'Shot on Hasselblad X2D 100C, XCD 90V, medium-format 16-bit color depth, tack-sharp edge fidelity, zero synthetic gloss',
    'Shot on Leica SL2-S, APO-Macro-Elmarit-TL 60mm ASPH, apochromatic micro-clarity, zero chromatic aberration',
    'Shot on Fujifilm GFX 100 II, GF 120mm R LM OIS WR Macro, 100MP medium-format resolution, crisp sub-millimeter surface fidelity'
  ],
  architectural: [
    'Shot on Phase One IQ4 150MP technical camera, Rodenstock 32mm HR Digaron-W tilt-shift lens (+8mm vertical rise), perfectly plumb verticals',
    'Shot on ALPA 12 MAX with Phase One IQ4 150MP back, Rodenstock 23mm HR Digaron-S tilt-shift, rectilinear 2-point architectural lock',
    'Shot on Fujifilm GFX 100 II, GF 30mm f/5.6 T/S tilt-shift lens, zero-keystone perspective precision, 15-stop shadow-to-highlight detail',
    'Shot on Cambo WRS-1600 with Phase One IQ4 150MP digital back, Schneider Digitar 28mm XL, monumental edge-to-edge spatial clarity',
    'Shot on Hasselblad X2D 100C, XCD 25V wide-angle prime, Architectural Digest optical crispness, natural highlight roll-off',
    'Shot on Leica S3 Medium Format, Super-Elmar-S 24mm ASPH, razor-sharp stone, glass, and water micro-detail'
  ],
  telephoto: [
    'Shot on Sony Alpha 1, FE 400mm f/2.8 GM OSS, tack-sharp eye and fur micro-detail, creamy telephoto background compression',
    'Shot on Nikon Z9, Nikkor Z 400mm f/2.8 TC VR S, crisp wildlife micro-texture, authentic National Geographic color science',
    'Shot on Canon EOS R5 Mark II, RF 300mm f/2.8 L IS USM, razor-sharp action isolation, frozen water and snow particles',
    'Shot on RED V-Raptor 8K VV, Canon CN20x50 cine-telephoto, BBC Earth flagship documentary realism, organic highlight roll-off',
    'Shot on Phase One IQ4 150MP with Schneider 240mm LS telephoto, extraordinary medium-format wilderness depth and clarity'
  ],
  portrait: [
    'Shot on ARRI Alexa 65, Prime DNA 85mm lens, cinematic shallow depth of field, authentic skin pores and fine vellus hair, Kodak Portra 400 tonal warmth',
    'Shot on Hasselblad X2D 100C, XCD 80mm f/1.9, medium-format portrait separation, natural epidermal texture, creamy optical bokeh',
    'Shot on Leica M11-P, Noctilux-M 50mm ASPH, razor-sharp iris catchlights, legendary Leica skin-tone micro-contrast, zero plastic retouching',
    'Shot on Leica SL2-S, APO-Summicron-SL 90mm ASPH, sculpted highlight transitions, tack-sharp eyelash-to-iris focal plane',
    'Shot on Fujifilm GFX 100 II, GF 110mm f/2 R LM WR, 100MP medium-format portrait micro-contrast, velvety background falloff'
  ],
  culinary: [
    'Shot on Hasselblad H6D-100c, HC 100mm f/2.2 wide open, razor-sharp focus on main dish and both side dishes, heavily blurred luxury restaurant background with creamy circular bokeh',
    'Shot on Phase One IQ4 150MP, Schneider 110mm LS f/2.8, shallow depth of field melting the dining room into rich golden bokeh, appetizing culinary micro-texture',
    'Shot on Canon EOS R5 Mark II, RF 85mm f/1.2 L USM, extreme creamy background blur, tack-sharp focus across plated main course and dual gourmet sides',
    'Shot on Leica SL2-S, APO-Summicron-SL 90mm ASPH, velvety out-of-focus restaurant interior, crisp specular highlights on glaze and crystal stemware',
    'Shot on Fujifilm GFX 100 II, GF 110mm f/2 R LM WR, medium-format shallow depth of field, deeply blurred candlelit dining hall behind'
  ],
  universal: [
    'Shot on Phase One XF IQ4 150MP, 80mm Schneider Kreuznach LS, razor-sharp focal plane, rich 16-bit medium-format depth',
    'Shot on Hasselblad X2D 100C, XCD 55V, linear HNCS medium-format color science, authentic material reflectivity, zero synthetic smoothing',
    'Shot on Leica M11-P, APO-Summicron-M 50mm ASPH, edge-to-edge apochromatic clarity, natural specular highlights, tactile micro-texture',
    'Shot on ARRI Alexa 65, Prime DNA 50mm lens, large-format cinema depth of field, 15-stop dynamic range, natural optical bokeh',
    'Shot on Fujifilm GFX 100 II, GF 80mm f/1.7 R WR, 100MP medium-format latitude, buttery highlight roll-off, unretouched editorial realism'
  ]
};

const META_BY_CATEGORY = {
  'luxury-car-parts-brakes-seats-lights': [
    '[Meta Tokens: Phase One IQ4 150MP, installed supercar component, liquid-gloss paint & carbon twill, pure #05070B empty right half, zero logos]',
    '[Meta Tokens: concours automotive macro, active LED optics, billet metal & aniline leather grain, clean left-half hero crop, zero text]'
  ],
  'night-automotive-urban': [
    '[Meta Tokens: Leica M11-P nocturnal automotive, mirror-gloss metallic clearcoat + carbon aero, active LED blades, wet asphalt reflections, zero logos]',
    '[Meta Tokens: unbranded exotic coupe, rain-slicked bokeh reflections, crisp 16-bit dynamic range, zero license plates, zero text]'
  ],
  'luxury-watches': [
    '[Meta Tokens: Phase One IQ4 150MP horology macro, unmarked dial, sapphire anti-reflective clarity, brushed titanium & 18k gold grain, zero logos]',
    '[Meta Tokens: haute horlogerie tourbillon mechanics, beveled bridge chamfers, warm amber velvet box, strictly zero dial typography]'
  ],
  'diamonds-jewelry': [
    '[Meta Tokens: Hasselblad 100MP high-jewelry macro, rainbow diamond spectral dispersion, crisp platinum prongs, warm velvet presentation, zero logos]',
    '[Meta Tokens: D-flawless internal refraction, natural gemstone caustics, zero synthetic bloom, commercial luxury master]'
  ],
  'superyachts-maritime': [
    '[Meta Tokens: Phase One IQ4 150MP marine architectural master, unbranded superyacht hull & Burmese teak sundeck, turquoise caustics, zero flags or names]',
    '[Meta Tokens: billionaire yacht charter plate, glass infinity aft pool, 2700K salon glow, strictly zero hull lettering or logos]'
  ],
  'private-jets-aviation': [
    '[Meta Tokens: Phase One IQ4 150MP VIP aviation master, unmarked fuselage & cream aniline cabin, 15-stop window cloudscape, zero tail numbers]',
    '[Meta Tokens: bespoke private jet charter plate, bookmatched walnut & brushed brass, strictly zero registration codes or logos]'
  ],
  'gourmet-culinary': [
    '[Meta Tokens: Michelin 3-star table setting, main course + two distinct gourmet side dishes, f/1.4 creamy chandelier bokeh, appetizing natural glaze]',
    '[Meta Tokens: Hasselblad culinary master, damask linen & lead crystal stemware, dual plated side accompaniments, zero menus or text]'
  ],
  'vila-na-moru': [
    '[Meta Tokens: Phase One IQ4 150MP Rodenstock Tilt-Shift, plumb 2-point verticals, clean sky without light shafts, 2700K luxury interior glow]',
    '[Meta Tokens: Architectural Digest cover master, billionaire coastal/alpine estate, mirror infinity pool reflections, zero logos or signage]'
  ],
  default: [
    '[Meta Tokens: Phase One IQ4 150MP / Leica M11-P master, authentic micro-texture, 15-stop dynamic range, sRGB ICC, zero CGI plastic]',
    '[Meta Tokens: physically accurate reflections & caustics, rich editorial color science, tack-sharp focal plane, zero watermarks or text]'
  ]
};

const BATCH_LIMIT = 10;
const TARGET_UNIQUE_PROMPTS = 10000;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

function mixHash(seed, index, salt) {
  let h = (seed * 2654435761 + index * 374761393 + salt * 668265263) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function buildPermutation(length, cycleSeed) {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = mixHash(cycleSeed, i, 911) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function ZeroGReactorStage({ surge }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', onMove);

    const stars = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      r: 0.9 + Math.random() * 1.9,
      isCyan: i % 3 === 0,
      alpha: 0.25 + Math.random() * 0.65
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const dx = s.x - mouse.x;
        const dy = s.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140 && dist > 0.1) {
          const force = (140 - dist) / 140;
          s.vx += (dx / dist) * force * 0.3;
          s.vy += (dy / dist) * force * 0.3;
        }

        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + -0.22 * 0.04;
        s.x += s.vx;
        s.y += s.vy;

        if (s.y < -10) {
          s.y = canvas.height + 10;
          s.x = Math.random() * canvas.width;
        }
        if (s.x < -10) s.x = canvas.width + 10;
        if (s.x > canvas.width + 10) s.x = -10;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.isCyan
          ? `rgba(56, 189, 248, ${s.alpha})`
          : `rgba(226, 232, 240, ${s.alpha * 0.7})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" />

      <div className="pointer-events-none fixed left-[-90px] sm:left-[2%] top-1/2 -translate-y-1/2 z-0 select-none">
        <div className="relative w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] flex items-center justify-center">
          <svg
            viewBox="0 0 440 440"
            className={`w-full h-full ${surge ? 'animate-spin' : 'reactor-spin-slow'}`}
          >
            <circle cx="220" cy="220" r="204" fill="none" stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1.2" strokeDasharray="6 10 24 10" />
            <circle cx="220" cy="220" r="182" fill="none" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />
            <circle cx="220" cy="220" r="158" fill="none" stroke="rgba(56, 189, 248, 0.34)" strokeWidth="2.5" strokeDasharray="70 35 15 35" />
            <circle cx="220" cy="220" r="134" fill="none" stroke="rgba(251, 191, 36, 0.24)" strokeWidth="1.5" strokeDasharray="40 25" />
            <circle cx="220" cy="220" r="112" fill="none" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="1.2" />
            <line x1="16" y1="220" x2="72" y2="220" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="1" />
            <line x1="368" y1="220" x2="424" y2="220" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="1" />
            <line x1="220" y1="16" x2="220" y2="72" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="1" />
            <line x1="220" y1="368" x2="220" y2="424" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="1" />
          </svg>

          <div className="absolute w-[195px] h-[195px] rounded-full border border-dashed border-cyan-400/35 reactor-spin-reverse" />

          <div
            className={`absolute w-[144px] h-[144px] rounded-full bg-[#0a1019]/90 border flex flex-col items-center justify-center transition-all duration-500 ${
              surge
                ? 'border-cyan-400 shadow-[0_0_55px_rgba(34,211,238,0.45)] scale-105'
                : 'border-slate-700/80 shadow-[0_0_40px_rgba(14,165,233,0.16)]'
            }`}
          >
            <span className="text-[13px] font-medium tracking-wide text-slate-300/90">
              Zero-G Reactor
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

const SERBIAN_LATIN = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z',
  и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c',
  ч: 'c', џ: 'dz', ш: 's', đ: 'dj'
};

function titleKey(title) {
  return title
    .toLowerCase()
    .replace(/[а-яђјљњћџđ]/gu, (letter) => SERBIAN_LATIN[letter] || letter)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .replace(/^\d+[.)]\s+/, '')
    .replace(/\s+/g, ' ');
}

const TITLE_CATEGORIES = new Map();
for (const category of CATEGORIES) {
  for (const alias of [category.id, category.label, category.label.split(' (')[0]]) {
    TITLE_CATEGORIES.set(titleKey(alias), category);
  }
}

const OPTICAL_HINTS = [
  ['luxury-watches', /\b(?:sat|sata|satovi|satova|casovnik\w*|watches|watch|wristwatch\w*|chronograph|tourbillon)\b/],
  ['diamonds-jewelry', /\b(?:nakit\w*|prsten\w*|ogrlic\w*|narukvic\w*|mindjus\w*|dijamant\w*|ring|jewell?ery|necklace|diamond\w*|earring\w*|bracelet)\b/],
  ['luxury-car-parts-brakes-seats-lights', /\b(?:far|fara|farovi|kocnic\w*|kljest\w*|volan\w*|felg\w*|kokpit\w*|headlamp\w*|headlight\w*|taillight\w*|brake\w*|steering wheel|caliper\w*)\b/],
  ['frozen-strawberry-micro-scan', /\b(?:jagod\w*|strawberr\w*)\b/],
  ['ferrofluid-sculpture', /\b(?:ferofluid\w*)\b/],
  ['obsidian-24k-gold-vault', /\b(?:opsidijan\w*|obsidian|prizm\w*|prism\w*)\b/],
  ['ai-generated', /\b(?:procesor\w*|cip|chip|processor|compute core|hardver\w*)\b/],
  ['womens-eyewear', /\b(?:naocar\w*|sunglasses|eyewear)\b/],
  ['womens-handbags', /\b(?:torb\w*|tasn\w*|handbag\w*|clutch|tote)\b/],
  ['cinematic-portraits-glamour', /\b(?:portret\w*|portrait\w*|lice|woman|man|zena|devojk\w*|muskar\w*)\b/],
  ['marine-underwater-life', /\b(?:podvod\w*|underwater|pastrmk\w*|trout|shark|ajkul\w*|hobotnic\w*|octopus)\b/],
  ['natgeo-bbc-wildlife', /\b(?:medved\w*|leopard\w*|tigar|tigra|lisic\w*|wildlife|bear|tiger|fox|whale|kit|kita|orao|lav|slon)\b/],
  ['forest-cabins', /\b(?:kolib\w*|brvnar\w*|cabin|chalets?)\b/],
  ['vila-na-moru', /\b(?:vil[aeu]|vilom|villas?|villu|kuc[aeu]|kucom|chaletu|chalet|rezidencij\w*|residence|houses?|mansions?)\b/],
  ['superyachts-maritime', /\b(?:jaht\w*|yacht\w*|superyacht\w*|palub\w*)\b/],
  ['private-jets-aviation', /\b(?:avion\w*|mlaznjak\w*|jets?|aircraft|helikopter\w*)\b/],
  ['luxury-fragrances-spirits', /\b(?:parfem\w*|perfume|flacon|fragrance|decanter|dekanter\w*)\b/],
  ['gourmet-culinary', /\b(?:biftek\w*|steak\w*|wagyu|gourmet|risotto|rizoto|jastog\w*|lobster|dezert\w*|dessert\w*|jelo)\b/]
];

const TITLE_OPTICS = {
  architectural: 'Maintain rectilinear tilt-shift architectural lines, rich three-dimensional facade relief, and balanced 15-stop interior-to-sky dynamic range.',
  macro: 'Lock tack-sharp focus across the primary sculptural contours with jewel-like refractive dispersion, crisp micro-contrast, and buttery optical bokeh beyond the focal plane.',
  telephoto: 'Isolate the subject in razor-sharp National Geographic clarity with rich organic micro-texture and creamy telephoto background compression.',
  portrait: 'Hold iris fibers, eyelashes, and authentic skin pores in tack-sharp focus with natural subsurface skin translucency and velvety medium-format falloff.',
  culinary: 'Lock appetizing focus across the glistening plated centerpiece with rich natural colors and sumptuous candlelit background bokeh.',
  universal: 'Deliver breathtaking 150MP medium-format optical clarity, physically accurate reflections, and deep three-dimensional tonal separation.'
};

function categoryForTitle(key, fallback) {
  const subjectKey = key
    .replace(/\b(?:u|tokom|pred|za vreme) (?:plav\w*|zlatn\w*) sat(?:a|u)?\b/g, ' ')
    .replace(/^(?:plavi|zlatni) sat (?=iznad|nad|na obali|u dolini)/, '');
  let category = fallback;
  let earliest = Infinity;
  for (const [id, pattern] of OPTICAL_HINTS) {
    const position = subjectKey.search(pattern);
    if (position >= 0 && position < earliest) {
      category = TITLE_CATEGORIES.get(id);
      earliest = position;
    }
  }
  return category;
}

function makeProfile(category) {
  const environments = CATEGORY_ENVIRONMENTS[category.id];
  const lights = LIGHTING_BY_GROUP[category.lightingGroup];
  const optics = OPTICS_BY_GROUP[category.opticsGroup];
  const vantages = CAMERA_VANTAGE_BY_GROUP[category.opticsGroup] || CAMERA_VANTAGE_BY_GROUP.universal;
  const polishes = LUXURY_AESTHETIC_POLISH[category.opticsGroup] || LUXURY_AESTHETIC_POLISH.universal;
  const exif = EXIF_BY_OPTICS_GROUP[category.opticsGroup];
  const meta = META_BY_CATEGORY[category.id] || META_BY_CATEGORY.default;
  const templates = RAW_PREFIX_TEMPLATES[category.rawGroup];
  const total =
    category.subjects.length *
    vantages.length *
    environments.length *
    lights.length *
    optics.length *
    polishes.length *
    exif.length;
  let stride = 7927;
  while (gcd(stride, total) !== 1) stride += 2;
  return { category, environments, lights, optics, vantages, polishes, exif, meta, templates, total, stride };
}

const PROFILES = new Map(CATEGORIES.map((category) => [category.id, makeProfile(category)]));

// Garantovana rotacija kroz svih 50 objekata bez ijednog duplikata u ciklusu 1..50!
function selectShot(category, index, shuffleSeed = 1, cachedPerms = null, subjectPosition = 'auto') {
  const profile = PROFILES.get(category.id);
  const subjCount = category.subjects.length;

  const cycle = Math.floor(index / subjCount);
  const posInCycle = index % subjCount;
  const permKey = `${category.id}_${shuffleSeed}_${cycle}`;

  let perm;
  if (cachedPerms && cachedPerms.has(permKey)) {
    perm = cachedPerms.get(permKey);
  } else {
    perm = buildPermutation(subjCount, shuffleSeed * 1009 + cycle * 7919 + 17);
    if (cachedPerms) cachedPerms.set(permKey, perm);
  }

  let subjectIndex = perm[posInCycle];
  if (posInCycle === 0 && cycle > 0 && subjCount > 1) {
    const prevKey = `${category.id}_${shuffleSeed}_${cycle - 1}`;
    const prevPerm =
      (cachedPerms && cachedPerms.get(prevKey)) ||
      buildPermutation(subjCount, shuffleSeed * 1009 + (cycle - 1) * 7919 + 17);
    if (prevPerm[subjCount - 1] === subjectIndex) {
      subjectIndex = perm[1];
      perm[1] = perm[0];
      perm[0] = subjectIndex;
    }
  }

  const subject = category.subjects[subjectIndex];
  const lightsPool = subject.lightingGroup ? LIGHTING_BY_GROUP[subject.lightingGroup] : profile.lights;

  const explicitPos = resolveEffectivePosition(subjectPosition, index);
  const effectivePos = explicitPos || subject.placement || 'center';
  const compatibleVantages = filterAnglesForPosition(profile.vantages, effectivePos);

  const vantageIndex = (index * 3 + cycle + mixHash(shuffleSeed, index, 11)) % compatibleVantages.length;
  const environmentIndex = (index * 2 + cycle * 3 + mixHash(shuffleSeed, index, 23)) % profile.environments.length;
  const lightIndex = (index * 5 + cycle * 2 + mixHash(shuffleSeed, index, 37)) % lightsPool.length;
  const opticsIndex = (index + cycle + mixHash(shuffleSeed, index, 53)) % profile.optics.length;
  const polishIndex = (index + mixHash(shuffleSeed, index, 71)) % profile.polishes.length;
  const exifIndex = (index + mixHash(shuffleSeed, index, 89)) % profile.exif.length;
  const metaIndex = (index + mixHash(shuffleSeed, index, 101)) % profile.meta.length;

  const template = profile.templates[(index + opticsIndex) % profile.templates.length];
  const digits = 1040 + ((mixHash(shuffleSeed, index, 131) + index * 137) % 8950);
  const optics = profile.optics[opticsIndex];

  return {
    profile,
    subject,
    explicitPos,
    effectivePos,
    vantage: sanitizeFramingConflicts(compatibleVantages[vantageIndex], effectivePos),
    polish: profile.polishes[polishIndex],
    template,
    preferredPrefix: template(String(digits)),
    optics,
    cameraLens: optics.split(', ').slice(0, 2).join(', '),
    exif: profile.exif[exifIndex],
    environment: sanitizeFramingConflicts(profile.environments[environmentIndex], effectivePos),
    light: lightsPool[lightIndex],
    meta: profile.meta[metaIndex],
    post: POST_PIPELINE_TAGS[(index + lightIndex) % POST_PIPELINE_TAGS.length]
  };
}

function allocateRawPrefixes(shots) {
  const reserved = new Set(shots.map((shot) => shot.preferredPrefix));
  const emitted = new Set();
  const nextNumber = new Map();
  return shots.map(({ template, preferredPrefix }) => {
    if (!emitted.has(preferredPrefix)) {
      emitted.add(preferredPrefix);
      return preferredPrefix;
    }
    let number = nextNumber.get(template) || 1000;
    let prefix = template(String(number));
    while (reserved.has(prefix)) {
      number += 1;
      prefix = template(String(number));
    }
    reserved.add(prefix);
    nextNumber.set(template, number + 1);
    return prefix;
  });
}

const TITLE_DETAILS = [
  [/\b(?:u (?:gustoj )?magli|pod velom magle|in (?:the |thick |dense )?(?:fog|mist)|fog-shrouded|mist-shrouded)\b/, 'Envelop distant planes in luminous atmospheric mist while holding foreground textures in crisp micro-contrast.'],
  [/\b(?:pod snegom|na snegu|prekriven\w* snegom|zavejan\w*|snow[- ]covered|in the snow|freshly fallen snow)\b/, 'Resolve sparkling crystalline snow micro-texture without clipping the brightest sunlit whites.'],
  [/\b(?:na kisi|posle kise|po kisi|in the rain|after (?:the )?rain|rain[- ]soaked)\b/, 'Render rich mirror-wet specular reflections and fine water droplets across rain-washed surfaces.'],
  [/\b(?:nocu|u ponoc|nocni kadar|at night|at midnight|after dark|nighttime)\b/, 'Deliver deep clean midnight shadow tones balanced against luminous nocturnal highlights without halo bloom.'],
  [/\b(?:plavi sat|plavom satu|plavog sata|blue[- ]hour)\b/, 'Bathe the scene in rich cobalt blue-hour twilight balanced with warm 2700K golden accents.'],
  [/\b(?:zlatni sat|zlatnom satu|zalazak sunca|izlazak sunca|golden[- ]hour|sunset|sunrise)\b/, 'Sculpt the scene with warm low-angle golden-hour sunlight, long dimensional shadows, and rich amber rim glow.']
];

function detailsForTitle(title) {
  const key = titleKey(title);
  if (/\b(?:bez|nema|nije|nisu|izostavi|iskljuci|no|not|without|exclude|excluding)\b/.test(key)) return '';
  return TITLE_DETAILS.filter(([pattern]) => pattern.test(key))
    .slice(0, 2)
    .map(([, detail]) => detail + ' ')
    .join('');
}

const TITLE_META =
  '[Meta Tokens: 150MP medium-format master, faithful real-world scale, rich specular & shadow depth, zero CGI plastic, zero text or logos]';

function formatShot(shot, rawPrefix, title, freeTitle, index = 0) {
  const { category } = shot.profile;
  if (freeTitle) {
    const exposure = shot.exif.split(', ').slice(0, 3).join(', ');
    const kelvin = shot.exif.match(/(?:White Balance|WB): (\d+K)/);
    const exif = kelvin ? `${exposure}, WB: ${kelvin[1]}` : exposure;
    const detail = detailsForTitle(title) + TITLE_OPTICS[category.opticsGroup];
    const end = /[.!?…]$/u.test(title) ? '' : '.';
    const framingSentence = shot.explicitPos
      ? ` ${capitalizeFirst(getFramingDirective(shot.explicitPos, index))}.`
      : '';
    return `${rawPrefix} ${shot.cameraLens} (${exif}). Masterpiece 150MP editorial commercial photograph depicting: ${title}${end} ${shot.vantage}.${framingSentence} ${detail} ${shot.polish}, ${shot.post}. Keep exact specified subjects, setting, and mood. ${MASTER_NEGATIVE_GUARD}. ${TITLE_META}`;
  }

  const { subject } = shot;
  const setting = subject.setting ? `, ${subject.setting}` : '';
  const optics = subject.opticalFinish ? `${shot.cameraLens}, ${subject.opticalFinish}` : shot.optics;
  const resolvedPlacement = shot.explicitPos || subject.placement || 'center';
  const composition = resolveCompositionClause(resolvedPlacement, category.id, index, Boolean(shot.explicitPos));

  return `${rawPrefix} ${optics} (${shot.exif}). Masterpiece ultra-realistic 150MP commercial photograph of ${subject.text}${setting}, ${shot.vantage}, ${shot.environment}, ${shot.light}, ${shot.polish}, ${shot.post}. ${composition}. ${MASTER_NEGATIVE_GUARD}. ${shot.meta}`;
}

function buildCategoryPrompts(selectedCategory, titles = [], shuffleSeed = 1, subjectPosition = 'auto') {
  const profile = PROFILES.get(selectedCategory.id);
  const count = titles.length || Math.min(TARGET_UNIQUE_PROMPTS, profile.total);
  const cachedPerms = new Map();

  const shots = Array.from({ length: count }, (_, index) => {
    const title = titles[index];
    if (!title) return selectShot(selectedCategory, index, shuffleSeed, cachedPerms, subjectPosition);
    const key = titleKey(title);
    const namedCategory = TITLE_CATEGORIES.get(key);
    const category = namedCategory || categoryForTitle(key, selectedCategory);
    return {
      ...selectShot(category, index, shuffleSeed, cachedPerms, subjectPosition),
      title,
      freeTitle: !namedCategory
    };
  });

  const prefixes = allocateRawPrefixes(shots);
  return shots.map((shot, index) => {
    const prefix = prefixes[index];
    return {
      index: index + 1,
      title: shot.title || '',
      freeTitle: !!shot.freeTitle,
      category: shot.profile.category.label,
      categoryId: shot.profile.category.id,
      cameraLens: shot.cameraLens,
      rawTag: prefix.slice(0, -1),
      framingBadge: formatPositionBadge(shot.explicitPos || (shot.freeTitle ? null : shot.effectivePos)),
      prompt: formatShot(shot, prefix, shot.title, shot.freeTitle, index)
    };
  });
}

export default function V10PromptGenerator() {
  useHiddenNativeCursor();
  const [selectedCategoryId, setSelectedCategoryId] = useState('superyachts-maritime');
  const [titleInput, setTitleInput] = useState('');
  const [subjectPosition, setSubjectPosition] = useState('auto');
  const [singleIndex, setSingleIndex] = useState(0);
  const [jumpValue, setJumpValue] = useState('1');
  const [viewMode, setViewMode] = useState('single');
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [copiedKey, setCopiedKey] = useState(null);
  const [exportBanner, setExportBanner] = useState('');
  const [reactorSurge, setReactorSurge] = useState(false);
  const timers = useRef({});
  const copyRequest = useRef(0);

  const selectedCategoryObj = PROFILES.get(selectedCategoryId).category;
  const titles = useMemo(
    () =>
      titleInput
        .split(/\r\n?|\n/u)
        .map((line) => line.trim())
        .filter(Boolean),
    [titleInput]
  );
  const activePool = useMemo(
    () => buildCategoryPrompts(selectedCategoryObj, titles, shuffleSeed, subjectPosition),
    [selectedCategoryObj, titles, shuffleSeed, subjectPosition]
  );

  const batchOffset = Math.floor(singleIndex / BATCH_LIMIT) * BATCH_LIMIT;
  const currentBatch = activePool.slice(batchOffset, batchOffset + BATCH_LIMIT);
  const focusedIndex = viewMode === 'batch' ? batchOffset : singleIndex;
  const activeSinglePrompt = activePool[focusedIndex];
  const visualProfile = PROFILES.get(activeSinglePrompt.categoryId);
  const visualCategory = visualProfile.category;
  const opticsCount = visualProfile.optics.length;
  const lightingCount = visualProfile.lights.length;

  useEffect(() => {
    setJumpValue(String(singleIndex + 1));
  }, [singleIndex]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      Object.values(pending).forEach(clearTimeout);
      copyRequest.current += 1;
    };
  }, []);

  const resetLater = (name, fn, delay) => {
    clearTimeout(timers.current[name]);
    timers.current[name] = setTimeout(fn, delay);
  };

  const triggerSurge = () => {
    setReactorSurge(true);
    resetLater('surge', () => setReactorSurge(false), 650);
  };

  const resetSelection = () => {
    setSingleIndex(0);
    setJumpValue('1');
    setCopiedKey(null);
    setExportBanner('');
    copyRequest.current += 1;
  };

  const handleReshufflePool = () => {
    triggerSurge();
    setShuffleSeed((prev) => prev + 1);
    resetSelection();
  };

  const copyToClipboardSafe = async (text, key) => {
    const request = ++copyRequest.current;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      // Fallback
    }
    if (request !== copyRequest.current) return;
    if (!copied) {
      const previous = document.activeElement;
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(area);
      try {
        area.select();
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        area.remove();
        previous?.focus?.({ preventScroll: true });
      }
    }
    if (copied) {
      setCopiedKey(key);
      resetLater('copy', () => setCopiedKey(null), 1600);
    } else {
      setCopiedKey(null);
      setExportBanner('Označi tekst prompta i kopiraj ga ručno.');
      resetLater('banner', () => setExportBanner(''), 3500);
    }
  };

  const handleDownloadAllFromInput = () => {
    triggerSurge();
    const content = activePool
      .map((item) => `${item.index}. ${item.title || item.category}\n${item.prompt}`)
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `V10_${titles.length ? 'naslovi' : selectedCategoryId}_${activePool.length}_Unikatnih_Promptova.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportBanner('TXT JE SPREMAN');
    resetLater('banner', () => setExportBanner(''), 3500);
  };

  const handleGenerateBatch10 = () => {
    triggerSurge();
    setViewMode('batch');
    setSingleIndex(0);
  };

  const handlePrevPrompt = () => {
    triggerSurge();
    setSingleIndex(
      viewMode === 'batch'
        ? Math.max(0, batchOffset - BATCH_LIMIT)
        : (singleIndex - 1 + activePool.length) % activePool.length
    );
  };

  const handleNextPrompt = () => {
    triggerSurge();
    if (viewMode === 'batch') {
      const nextOffset = batchOffset + BATCH_LIMIT;
      setSingleIndex(nextOffset < activePool.length ? nextOffset : 0);
    } else {
      setSingleIndex((singleIndex + 1) % activePool.length);
    }
  };

  const handleJumpCommit = (value) => {
    const number = Number(value);
    if (value.trim() && Number.isInteger(number)) {
      const clamped = Math.min(Math.max(1, number), activePool.length);
      setSingleIndex(clamped - 1);
      setJumpValue(String(clamped));
    } else {
      setJumpValue(String(singleIndex + 1));
    }
  };

  const handleCopyBatchAll10 = () => {
    copyToClipboardSafe(
      currentBatch.map((item) => item.prompt).join('\n\n'),
      `batch-${batchOffset}`
    );
  };

  const countForm = new Intl.PluralRules('sr-RS').select(activePool.length);
  const countLabel = { one: 'PROMPT', few: 'PROMPTA', other: 'PROMPTOVA' }[countForm];

  const selectedCategoryNumber =
    CATEGORIES.findIndex((category) => category.id === selectedCategoryId) + 1;

  return (
    <div className="min-h-screen bg-[#070a0f] text-slate-100 relative overflow-x-hidden font-sans selection:bg-amber-400/30 selection:text-amber-200">
      <style>{`
        @keyframes reactorSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes reactorSpinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .reactor-spin-slow {
          animation: reactorSpinSlow 36s linear infinite;
        }
        .reactor-spin-reverse {
          animation: reactorSpinReverse 22s linear infinite;
        }
        .v10-dual-border {
          position: relative;
          background: linear-gradient(145deg, rgba(11, 16, 24, 0.96), rgba(8, 12, 19, 0.98)) padding-box,
                      linear-gradient(125deg, rgba(34, 211, 238, 0.72), rgba(56, 189, 248, 0.25) 48%, rgba(251, 146, 60, 0.72)) border-box;
          border: 1.5px solid transparent;
        }
        .v10-cyan-border {
          border: 1.2px solid rgba(34, 211, 238, 0.55);
          box-shadow: 0 0 22px rgba(34, 211, 238, 0.14), inset 0 0 14px rgba(34, 211, 238, 0.06);
        }
        .v10-amber-border {
          border: 1.2px solid rgba(251, 146, 60, 0.65);
          box-shadow: 0 0 22px rgba(251, 146, 60, 0.16), inset 0 0 14px rgba(251, 146, 60, 0.06);
        }
      `}</style>

      <ZeroGReactorStage surge={reactorSurge} />

      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">
        <main className="flex-1 flex flex-col items-center px-4 sm:px-8 lg:px-12 pt-7 pb-12">
          <header className="w-full max-w-[780px] flex flex-col items-center text-center mb-7">
            <h1 className="text-2xl sm:text-3xl md:text-[34px] font-black tracking-[0.14em] uppercase bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 bg-clip-text text-transparent drop-shadow-[0_2px_20px_rgba(251,191,36,0.22)]">
              VISIONARY FACTORY V10
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="px-3 py-1.5 rounded-full bg-slate-900/95 border border-cyan-500/35 text-cyan-300 font-mono font-semibold">
                {activePool.length.toLocaleString('sr-RS')} {countLabel} • 50 BAZA PO KATEGORIJI
              </span>

              <span className="px-3 py-1.5 rounded-full bg-slate-900/95 border border-slate-700/80 text-amber-300/90 font-medium">
                1.900 RAZLIČITIH SCENA • 150MP RAW + EXIF
              </span>

              <a
                href="/goran-exif"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black tracking-wider uppercase shadow-[0_0_24px_rgba(251,191,36,0.5)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                <span>EXIF VAULT</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
              </a>
              <a
                href="/goran-meta"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-500/20 hover:bg-orange-400 hover:text-slate-950 border border-orange-400/60 text-orange-300 font-black tracking-wider uppercase transition"
              >
                <span>META VAULT</span>
              </a>
              <a
                href="/goran-unique"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/60 text-emerald-300 font-black tracking-wider uppercase transition"
              >
                <span>UNIQUE 3×1 →</span>
              </a>
              <a
                href="/goran-loader"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/60 text-cyan-200 font-black tracking-wider uppercase transition"
              >
                <span>⚡ V10 LOADER 350 →</span>
              </a>
            </div>
          </header>

          <div className="w-full max-w-[680px] space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label htmlFor="v10-category-select" className="text-xs font-medium text-slate-400">
                  Izaberi kategoriju ({visualCategory.subjects.length} unikatnih baza bez ponavljanja)
                </label>
                <span className="text-[11px] font-mono text-cyan-300/80">
                  Kategorija {selectedCategoryNumber} / {CATEGORIES.length}
                </span>
              </div>

              <div className="relative">
                <select
                  id="v10-category-select"
                  value={selectedCategoryId}
                  onChange={(e) => {
                    triggerSurge();
                    setSelectedCategoryId(e.target.value);
                    resetSelection();
                  }}
                  className="w-full appearance-none rounded-xl bg-[#0b1018]/95 v10-cyan-border hover:border-cyan-300 focus:outline-none px-4 py-3.5 pr-11 text-base sm:text-[18px] font-semibold text-white transition cursor-pointer"
                >
                  {CATEGORIES.map((cat, idx) => (
                    <option key={cat.id} value={cat.id} className="bg-[#0b1018] text-white">
                      {idx + 1}. {cat.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cyan-300 text-xs">
                  ▼
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="v10-scene-titles" className="block px-1 text-xs font-medium text-slate-400">
                Naslovi kadrova (opciono)
              </label>
              <textarea
                id="v10-scene-titles"
                rows={2}
                value={titleInput}
                onChange={(event) => {
                  setTitleInput(event.target.value);
                  resetSelection();
                }}
                aria-describedby="v10-title-help"
                placeholder="Npr. Šumska vila pod snegom u plavi sat"
                className="block w-full rounded-xl bg-[#0b1018] border border-slate-700 focus:border-cyan-400 focus:outline-none px-4 py-3 text-sm text-slate-100"
              />
              <p id="v10-title-help" className="px-1 text-xs text-slate-400">
                Jedan naslov po redu, jedan prompt po naslovu. Prazno polje vrti svih 50 različitih baza iz izabrane kategorije.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-medium text-slate-400">
                  Subject Framing / Position (Pozicija subjekta u kadru)
                </span>
                <span className="text-[11px] font-mono text-amber-300/85 uppercase">
                  {subjectPosition === 'mix' ? 'L / C / R ROTACIJA' : subjectPosition.toUpperCase()}
                </span>
              </div>
              <div
                className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-[#0b1018]/95 border border-slate-800/90"
                role="group"
                aria-label="Subject Framing Position"
              >
                {SUBJECT_POSITION_OPTIONS.map((pos) => {
                  const active = subjectPosition === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      title={pos.title}
                      onClick={() => {
                        triggerSurge();
                        setSubjectPosition(pos.id);
                      }}
                      className={`flex-1 min-w-[92px] px-3 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                          : 'bg-[#0e1522] text-slate-300 border-slate-800 hover:border-cyan-400/50 hover:text-white'
                      }`}
                    >
                      {pos.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={handleDownloadAllFromInput}
                className="flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl bg-[#0c121b]/95 hover:bg-cyan-950/40 v10-cyan-border text-cyan-200 font-bold text-xs sm:text-[13px] tracking-wider uppercase transition-all duration-200 cursor-pointer active:scale-[0.99]"
              >
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{exportBanner || 'PREUZMI PROMPTOVE (.TXT)'}</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateBatch10}
                className="flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl bg-[#13100d]/95 hover:bg-amber-950/35 v10-amber-border text-amber-200 font-bold text-xs sm:text-[13px] tracking-wider uppercase transition-all duration-200 cursor-pointer active:scale-[0.99]"
              >
                <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                <span>GENERIŠI (PO 10 RAZLIČITIH)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'single' ? 'batch' : 'single')}
                  title={
                    viewMode === 'single'
                      ? 'Prebaci na prikaz po 10 promptova'
                      : 'Prebaci na fokusirani prikaz 1 prompta'
                  }
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                    viewMode === 'batch'
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-[#0c1119]/90 border-slate-800 hover:border-cyan-400/50 text-slate-400 hover:text-cyan-300'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleReshufflePool}
                  title="Izmešaj potpuno nov raspored svih 50 baza"
                  className="h-9 px-2.5 rounded-lg bg-[#0d131d] hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>NOVI MIKS</span>
                </button>

                {viewMode === 'single' ? (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                    <span>#</span>
                    <input
                      type="number"
                      min={1}
                      max={activePool.length || 1}
                      aria-label="Broj prompta"
                      value={jumpValue}
                      onChange={(e) => setJumpValue(e.target.value)}
                      onBlur={(e) => handleJumpCommit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleJumpCommit(jumpValue);
                      }}
                      className="w-20 px-2 py-1 rounded-md bg-[#0b1018] border border-slate-700/90 focus:border-cyan-400 focus:outline-none text-cyan-300 text-center font-bold"
                    />
                    <span>/ {activePool.length.toLocaleString('sr-RS')}</span>
                  </div>
                ) : (
                  <span className="text-xs font-mono text-slate-400">
                    Serija {batchOffset + 1}–
                    {Math.min(batchOffset + BATCH_LIMIT, activePool.length)} od{' '}
                    {activePool.length.toLocaleString('sr-RS')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {viewMode === 'batch' && (
                  <button
                    type="button"
                    onClick={handleCopyBatchAll10}
                    className={`h-9 px-3 rounded-lg border text-xs font-bold transition cursor-pointer ${
                      copiedKey === `batch-${batchOffset}`
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-[#0d131d] hover:bg-cyan-500/20 border-cyan-500/40 text-cyan-200'
                    }`}
                  >
                    {copiedKey === `batch-${batchOffset}` ? 'KOPIRANO ✓' : `KOPIRAJ SERIJU (${currentBatch.length})`}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    triggerSurge();
                    resetSelection();
                  }}
                  title="Na prvi prompt (#1)"
                  className="w-9 h-9 rounded-lg bg-[#0d131d] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handlePrevPrompt}
                  title="Prethodni"
                  className="w-9 h-9 rounded-lg bg-[#0d131d] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleNextPrompt}
                  title="Sledeći (garantovano drugačiji objekat)"
                  className="w-9 h-9 rounded-lg bg-[#16120e] hover:bg-amber-500/20 border border-amber-400/60 text-amber-300 flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.18)] transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {viewMode === 'single' && (
              <article className="v10-dual-border rounded-2xl p-6 sm:p-7 shadow-[0_20px_70px_rgba(0,0,0,0.85)] transition-all duration-300">
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-mono text-xs font-bold shrink-0">
                      #{activeSinglePrompt.index}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/35 text-amber-300 font-mono text-[11px] font-semibold shrink-0">
                      {activeSinglePrompt.rawTag}
                    </span>
                    {activeSinglePrompt.framingBadge && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                        {activeSinglePrompt.framingBadge}
                      </span>
                    )}
                    <span className="text-xs text-slate-400 truncate">
                      {activeSinglePrompt.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboardSafe(activeSinglePrompt.prompt, activeSinglePrompt.index)
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 ${
                      copiedKey === activeSinglePrompt.index
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-[#121926] hover:bg-amber-400 hover:text-slate-950 border-slate-700 hover:border-amber-400 text-slate-200'
                    }`}
                  >
                    {copiedKey === activeSinglePrompt.index ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>KOPIRANO</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>KOPIRAJ</span>
                      </>
                    )}
                  </button>
                </div>

                {activeSinglePrompt.title && (
                  <h2 className="mb-3 text-base font-semibold text-cyan-200 break-words">
                    {activeSinglePrompt.title}
                  </h2>
                )}
                <p className="text-[15px] sm:text-[16px] leading-[1.68] text-slate-100 select-all break-words">
                  {activeSinglePrompt.prompt}
                </p>
              </article>
            )}

            {viewMode === 'batch' && (
              <div className="space-y-4">
                {currentBatch.map((item) => (
                  <article
                    key={item.index}
                    className="v10-dual-border rounded-2xl p-5 sm:p-6 shadow-[0_14px_45px_rgba(0,0,0,0.75)] transition-all"
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold shrink-0">
                          #{item.index}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-mono text-[11px] shrink-0">
                          {item.rawTag}
                        </span>
                        {item.framingBadge && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                            {item.framingBadge}
                          </span>
                        )}
                        <span className="text-xs text-slate-400 truncate">
                          {item.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyToClipboardSafe(item.prompt, item.index)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 ${
                          copiedKey === item.index
                            ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                            : 'bg-[#121926] hover:bg-emerald-400 hover:text-slate-950 border-slate-700 hover:border-emerald-400 text-slate-200'
                        }`}
                      >
                        {copiedKey === item.index ? 'KOPIRANO ✓' : 'KOPIRAJ'}
                      </button>
                    </div>

                    {item.title && (
                      <h2 className="mb-2 text-sm font-semibold text-cyan-200 break-words">{item.title}</h2>
                    )}
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-100 select-all break-words">
                      {item.prompt}
                    </p>
                  </article>
                ))}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('single')}
                    className="text-xs text-cyan-300 hover:underline cursor-pointer"
                  >
                    ← Nazad na pojedinačni prikaz
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPrompt}
                    className="px-5 py-2.5 rounded-xl bg-[#13100d] hover:bg-amber-400 hover:text-slate-950 v10-amber-border text-amber-300 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    {batchOffset + BATCH_LIMIT < activePool.length ? 'SLEDEĆA SERIJA →' : 'NA PRVU SERIJU →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>

        <aside className="w-full lg:w-[340px] xl:w-[370px] bg-[#0a0e16]/95 border-t lg:border-t-0 lg:border-l border-slate-800/80 p-6 flex flex-col justify-between shrink-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                {activeSinglePrompt.freeTitle ? 'Optika za naslov' : 'Vizuelni profil kategorije'}
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerSurge();
                  resetSelection();
                  setViewMode('single');
                }}
                title="Resetuj na prvi prompt (#1)"
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!activeSinglePrompt.freeTitle && (
              <div className="rounded-xl overflow-hidden border border-slate-700/80 bg-[#070a0f] shadow-[0_12px_35px_rgba(0,0,0,0.75)]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <img
                    key={visualCategory.id}
                    src={visualCategory.previewImage}
                    onError={(e) => {
                      if (e.currentTarget.getAttribute('src') !== FALLBACK_PREVIEW_SVG) {
                        e.currentTarget.src = FALLBACK_PREVIEW_SVG;
                      }
                    }}
                    alt={visualCategory.label}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {!activeSinglePrompt.freeTitle && (
                <p className="text-xs sm:text-[13px] leading-relaxed text-slate-300/90">
                  {visualCategory.previewNote.split('•').pop().trim()}
                </p>
              )}

              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Ukupno unikatnih:</span>
                  <span className="text-amber-300 font-mono font-bold">
                    {activePool.length.toLocaleString('sr-RS')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Unikatnih baza u ciklusu:</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {visualCategory.subjects.length} (Nula duplikata)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Nulti RAW okidač:</span>
                  <span className="text-amber-300 font-mono font-bold">
                    {activeSinglePrompt.rawTag}
                  </span>
                </div>
                <div className="space-y-1">
                  <span>Kamera i objektiv</span>
                  <p className="text-slate-200 leading-relaxed">
                    {activeSinglePrompt.cameraLens.replace(/^Shot on /, '')}
                  </p>
                </div>
                <div className="flex justify-between">
                  <span>{activeSinglePrompt.freeTitle ? 'Profil optike' : 'Optika i svetlo'}</span>
                  <span className="text-cyan-300 font-mono font-bold">
                    {opticsCount} profila{!activeSinglePrompt.freeTitle && ` • ${lightingCount} svetala`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Freepik Mystic mod:</span>
                  <span className="text-emerald-400 font-semibold">
                    AI Prompt = OFF (Obavezno)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-800/70">
            <button
              type="button"
              onClick={handleDownloadAllFromInput}
              className="w-full py-3 rounded-xl bg-[#0e1522] hover:bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              Preuzmi TXT ({activePool.length.toLocaleString('sr-RS')})
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}