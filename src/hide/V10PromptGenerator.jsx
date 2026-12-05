// ============================================================================
// FAJL: src/V10PromptGenerator.jsx
// RUTA / NAMENA: /goran (V10 Prompt Generator — Srpski UI + 50 kombinacija luksuznih vila i kuća + 10.000 promptova)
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
  ArrowUpRight
} from 'lucide-react';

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

const wrapSubjects = (items) =>
  items.map((entry) => {
    if (typeof entry === 'string') {
      return { text: entry, placement: 'center' };
    }
    return { ...entry, placement: entry.placement || 'center' };
  });

const resolveCompositionClause = (placement, categoryId) => {
  if (categoryId === 'vila-na-moru' || categoryId === 'oceanfront-villas') {
    const alignment = placement === 'center'
      ? 'Center the residence in a balanced view of its grounds'
      : `Place the residence toward the ${placement}, leaving open space on the opposite side`;
    return `${alignment}. Make the full building the dominant subject, from its foundation to its roofline, with level verticals and enough room around its silhouette`;
  }
  if (categoryId === 'luxury-car-parts-brakes-seats-lights') {
    return 'Framed tightly on the left half of the composition showing only this installed vehicle section, while the entire right half of the frame remains completely empty pitch-black negative space with nothing visible there';
  }
  if (placement === 'left') {
    return 'Positioned cleanly within the left third of the widescreen frame with generous margin around the subject and expansive, unobstructed negative space across the right side for UI or editorial copy';
  }
  if (placement === 'right') {
    return 'Positioned cleanly within the right third of the widescreen frame with generous margin around the subject and expansive, unobstructed negative space across the left side for UI headlines';
  }
  return 'Centered cleanly in the frame with balanced breathing room around all edges so the entire subject remains intact and never awkwardly cut off';
};

// NULTA POZICIJA: Pravi RAW / Cinema / 32-bit EXR prefiksi fajlova po tipu produkcije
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
    (n) => `LEICA_M11_${n}.DNG:`,
    (n) => `A001_C004_${n}.ari:`,
    (n) => `SL2S_${n}.DNG:`,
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

// FIZIČKI TAČNI EXIF ZAPISI UPARENI SA OPTIČKOM GRUPOM
const EXIF_BY_OPTICS_GROUP = {
  macro: [
    'EXIF: f/5.6, 1/250s, ISO 64, White Balance: 5400K Studio',
    'EXIF: f/8.0, 1/160s, ISO 64, White Balance: 5500K Daylight Strobe',
    'EXIF: f/4.5, 1/320s, ISO 50, White Balance: 5200K Neutral'
  ],
  architectural: [
    'EXIF: f/8.0, 1/125s, ISO 64, White Balance: 5600K Daylight',
    'EXIF: f/11, 1/60s, ISO 64, Tilt-Shift Zero-Distortion, WB: 5400K',
    'EXIF: f/9.0, 1/100s, ISO 50, Dynamic Range: 15-Stop Linear RAW'
  ],
  telephoto: [
    'EXIF: f/2.8, 1/2500s, ISO 200, White Balance: 5800K Natural',
    'EXIF: f/4.0, 1/2000s, ISO 160, Continuous AF Eye-Lock, WB: Daylight',
    'EXIF: f/2.8, 1/3200s, ISO 250, Uncompressed 14-bit RAW'
  ],
  portrait: [
    'EXIF: f/1.8, 1/250s, ISO 100, White Balance: 5200K Natural Skin Tone',
    'EXIF: f/2.0, 1/320s, ISO 80, Apochromatic Prime, WB: 5000K',
    'EXIF: f/1.4, 1/400s, ISO 64, True Epidermal Micro-Texture'
  ],
  culinary: [
    'EXIF: f/1.4, 1/160s, ISO 100, White Balance: 4600K Warm Dining Ambience',
    'EXIF: f/2.0, 1/125s, ISO 80, Ultra-Shallow DOF Bokeh, WB: 4800K',
    'EXIF: f/1.8, 1/200s, ISO 100, Tack-Sharp Plated Plane, WB: 4500K'
  ],
  universal: [
    'EXIF: f/2.8, 1/250s, ISO 80, White Balance: 5400K True-Color',
    'EXIF: f/4.0, 1/200s, ISO 64, 16-bit Linear RAW Capture',
    'EXIF: f/2.0, 1/320s, ISO 100, Zero Artificial Sharpening'
  ]
};

const POST_PIPELINE_TAGS = [
  'color graded in DaVinci Resolve, uncompressed 16-bit ACEScg linear RAW',
  'developed in Capture One Pro 16-bit TIFF pipeline, natural optical film grain',
  'calibrated in ACEScct wide-gamut color space, unretouched photographic master'
];

const CATEGORIES = [
  {
    id: 'luxury-car-parts-brakes-seats-lights',
    label: 'Luksuzni auto-delovi, kokpit, spoljašnjost i detalji enterijera (35 objekata)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_4082.3FR • Phase One IQ4 150MP • 35 balansiranih objekata: spoljašnji aero-delovi, farovi, stop-svetla, kočnice, auspusi + svi detalji unutrašnjosti kabine.',
    subjects: wrapSubjects([
      {
        text: 'a macro close-up of a sculpted rear taillight cluster flush-mounted into the rear quarter-panel of a luxury sports coupe, featuring intensely glowing crimson-red 3D LED light blades powered on, flawless mirror-gloss metallic dark titanium bodywork paired with a visible glossy woven carbon-fiber rear diffuser trim, zero dust, and zero surface anomalies',
        placement: 'left'
      },
      {
        text: 'a macro close-up of an angular front headlight assembly mounted in the front fender of a luxury supercar with bright glowing white-and-amber LED projector beams and daytime running lights powered on, surrounded by liquid-smooth high-gloss metallic midnight-blue paintwork and glossy exposed carbon-fiber splitter aero blades',
        placement: 'left'
      },
      {
        text: 'an ultra-sharp detail of a cross-drilled carbon-ceramic brake rotor with glossy racing-yellow multi-piston calipers mounted inside a forged dark alloy wheel on a supercar, framed by immaculate mirror-gloss metallic gunmetal fender paintwork and a glossy woven carbon-fiber side skirt',
        placement: 'left'
      },
      {
        text: 'a tight exterior detail of a grooved performance brake disc and electric cobalt-blue caliper installed inside a twin-spoke forged wheel on a grand tourer, bordered by spotless high-gloss metallic silver bodywork and a glossy carbon-fiber fender vent',
        placement: 'left'
      },
      {
        text: 'an exterior close-up of the rear taillight bar and aerodynamic quarter-panel of a hypercar with glowing red LED light strips turned on, combining mirror-finish metallic obsidian paintwork with visible high-gloss woven carbon-fiber aero winglets and zero panel imperfections',
        placement: 'left'
      },
      {
        text: 'a close-up exterior framing of an illuminated matrix-LED headlamp and sculpted front air intake on a luxury grand tourer, pairing flawless high-gloss metallic emerald-black clearcoat with glossy exposed carbon-fiber intake surrounds',
        placement: 'left'
      },
      {
        text: 'a tight interior macro of an illuminated curved digital cockpit cluster and ambient-lit steering wheel hub inside a luxury sports car cabin crafted from hand-stitched black leather, brushed aluminum, and high-gloss woven carbon-fiber dashboard trim',
        placement: 'left'
      },
      {
        text: 'an interior close-up of a bolstered sport bucket seat upholstered in supple cognac aniline leather with precision diamond stitching, mounted inside a luxury coupe with a glossy carbon-fiber seat-back shell and spotless metallic door-sill paintwork',
        placement: 'left'
      },
      {
        text: 'a macro close-up of a bespoke flat-bottom luxury performance steering wheel wrapped in perforated Nappa leather and exposed high-gloss woven carbon fiber, featuring illuminated LED shift indicators, brushed-aluminum paddle shifters, and backlit rotary drive-mode dials powered on inside a dark cockpit with zero logos or text',
        placement: 'left'
      },
      {
        text: 'a tight interior macro of a sculpted luxury center console crafted from high-gloss woven carbon fiber, hand-stitched aniline leather, and precision-knurled brushed aluminum toggle switches, rotary climate dials, and illuminated backlit adjustment buttons glowing softly inside a dark cabin with zero branding',
        placement: 'left'
      },
      {
        text: 'an interior architectural close-up of an entire panoramic multi-layered leather-and-carbon dashboard with illuminated ambient light strips, precision air vents, and glowing digital instrument display inside a luxury flagship cockpit with zero logos or text',
        placement: 'left'
      },
      {
        text: 'a close-up interior detail of an ergonomic luxury door panel upholstered in quilted cognac leather and glossy carbon-fiber trim, featuring precision metallic seat-adjustment switches, backlit memory buttons, speaker grille micro-perforations, and glowing ambient contour lighting',
        placement: 'left'
      },
      {
        text: 'a tight interior detail of a luxury driver footwell featuring CNC-machined brushed-aluminum sport pedals with rubber grip studs, illuminated carbon-fiber door sill plate, and tailored hand-stitched leather floor trim in warm ambient light',
        placement: 'left'
      },
      {
        text: 'an exterior macro close-up of a sculpted exposed high-gloss woven carbon-fiber aerodynamic side mirror housing with an illuminated LED turn-signal strip mounted on a flawless mirror-gloss metallic charcoal coupe door',
        placement: 'left'
      },
      {
        text: 'a close-up exterior view of a swan-neck exposed high-gloss carbon-fiber rear GT wing and endplate mounted above a mirror-gloss metallic obsidian rear decklid with glowing red LED light accents',
        placement: 'left'
      },
      {
        text: 'a dramatic exterior detail of quad brushed-titanium and carbon-fiber exhaust tailpipes integrated into an exposed high-gloss woven carbon-fiber rear diffuser beneath mirror-gloss metallic gunmetal bodywork and glowing red taillight reflection',
        placement: 'left'
      },
      {
        text: 'an exterior close-up of an exposed high-gloss woven carbon-fiber front hood extractor vent and sculpted fender crease finished in spotless liquid-gloss metallic sapphire-blue clearcoat with illuminated LED headlamp edge glow',
        placement: 'left'
      },
      {
        text: 'a macro detail of a forged center-lock lightweight alloy wheel spoke barrel and anodized titanium lug nut mounted over a ventilated carbon-ceramic disc, framed by flawless mirror-gloss metallic silver fender paintwork',
        placement: 'left'
      },
      {
        text: 'an exterior close-up of a sculpted side intake scoop crafted from exposed high-gloss woven carbon fiber and mirror-gloss metallic emerald-green bodywork with subtle illuminated LED side-marker strip',
        placement: 'left'
      },
      {
        text: 'a precision exterior macro of a flush-mounted brushed-aluminum and glossy carbon-fiber fuel filler cap set into a flawless mirror-gloss metallic titanium rear quarter-panel with zero dust or blemishes',
        placement: 'left'
      },
      {
        text: 'an exterior close-up of an aerodynamic front corner splitter and dive-plane canard in exposed high-gloss woven carbon fiber bolted beneath spotless mirror-gloss metallic midnight-black bumper paintwork with glowing LED daytime running light bar',
        placement: 'left'
      },
      {
        text: 'a close-up exterior detail of a sculpted rear fender haunch and active aero louver combining liquid-smooth mirror-gloss metallic bronze-grey paintwork with exposed high-gloss carbon-fiber trim and glowing crimson LED taillight edge',
        placement: 'left'
      },
      {
        text: 'an exterior macro of a sleek darkened parametric front grille mesh with glossy woven carbon-fiber surround and bright illuminated white LED headlight DRL blades on a flawless mirror-gloss metallic dark-silver nose cone',
        placement: 'left'
      },
      {
        text: 'an exterior detail of a sculpted rocker panel side skirt made of exposed high-gloss woven carbon fiber running along the lower edge of a spotless mirror-gloss metallic slate-grey supercar door',
        placement: 'left'
      },
      {
        text: 'an interior macro close-up of a CNC-machined brushed-titanium and exposed glossy carbon-fiber gear selector shifter with illuminated gear-position indicator and surrounding backlit drive-terrain buttons on a leather center tunnel',
        placement: 'left'
      },
      {
        text: 'a tight interior macro of a backlit red-and-aluminum engine Start-Stop ignition button set into a high-gloss woven carbon-fiber console bezel surrounded by knurled metallic suspension and exhaust control switches',
        placement: 'left'
      },
      {
        text: 'a close-up interior detail of a precision mechanical chronograph timepiece flush-mounted into the top of a hand-stitched Nappa leather and high-gloss carbon-fiber luxury dashboard with soft warm ambient illumination and zero text',
        placement: 'left'
      },
      {
        text: 'an interior close-up of a bespoke perforated-aluminum high-end audio tweeter and midrange speaker grille integrated into a quilted leather and exposed glossy carbon-fiber A-pillar with glowing cyan ambient light line',
        placement: 'left'
      },
      {
        text: 'a tight interior detail of turbine-style brushed-aluminum air conditioning vents with knurled metal airflow adjusters set into a high-gloss woven carbon-fiber and stitched black leather dashboard trim',
        placement: 'left'
      },
      {
        text: 'an interior close-up of a sculpted rear executive lounge cabin showing two quilted ivory aniline leather seats divided by a glossy carbon-fiber center console with backlit climate touch controls and ambient lighting',
        placement: 'left'
      },
      {
        text: 'a macro interior detail of a hand-stitched leather center armrest console lid opening beside a brushed-aluminum rotary infotainment controller and illuminated capacitive adjustment switches in a dark luxury cabin',
        placement: 'left'
      },
      {
        text: 'an interior close-up of an illuminated exposed high-gloss carbon-fiber door sill kickplate glowing with a thin white LED light bar beside supple quilted leather seat bolsters and spotless metallic door-jamb paintwork',
        placement: 'left'
      },
      {
        text: 'a tight interior macro of an overhead Alcantara and glossy carbon-fiber roof console featuring backlit reading light buttons, knurled metal sunroof switches, and a frameless auto-dimming rearview mirror',
        placement: 'left'
      },
      {
        text: 'an interior close-up of an exposed high-gloss woven carbon-fiber seat harness pass-through bezel and brushed-metal seatbelt buckle set into a bolstered cognac leather sport headrest',
        placement: 'left'
      },
      {
        text: 'a wide interior cockpit detail showing the driver-side leather-and-carbon door card meeting the glowing digital instrument hood, illuminated air vent, and brushed-aluminum paddle shifter in a dark luxury cabin',
        placement: 'left'
      }
    ])
  },
  {
    id: 'luxury-watches',
    label: 'Luksuzni satovi',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_5120.IIQ • Phase One IQ4 150MP • Visoko časovničarstvo na jastučetu od toplog ćilibarnog somota bez ikakvih oznaka brenda.',
    subjects: wrapSubjects([
      {
        text: 'a complete octagonal skeleton mechanical tourbillon wristwatch with brushed grade-5 titanium case, exposed gear bridges, and integrated titanium bracelet, completely unmarked with zero dial text or logos',
        placement: 'center'
      },
      {
        text: 'a complete ultra-thin 18k rose-gold dress wristwatch with stepped lugs, clean sunburst champagne dial, dauphine hands, and hand-stitched matte brown alligator strap, completely free of any branding',
        placement: 'center'
      },
      {
        text: 'a complete professional ceramic-and-steel mechanical diving chronograph with unidirectional glossy black ceramic bezel, luminous baton indices, and brushed oyster-style steel bracelet, zero logos or dial typography',
        placement: 'center'
      },
      {
        text: 'a complete platinum mechanical timepiece with openworked multi-layered moonphase dial, blued steel hands, sapphire crystal reflection, and navy alligator leather strap, strictly unmarked',
        placement: 'center'
      },
      {
        text: 'a complete tonneau-shaped forged-carbon tourbillon watch with exposed titanium movement bridges, skeletonized baseplate, and fitted black fluoroelastomer strap, zero visible branding',
        placement: 'center'
      },
      {
        text: 'a complete monolithic matte-black DLC-coated mechanical wristwatch with exposed balance wheel at six o’clock, domed anti-reflective sapphire crystal, and black integrated strap, zero text or emblems',
        placement: 'center'
      }
    ])
  },
  {
    id: 'diamonds-jewelry',
    label: 'Dijamanti i visoki nakit',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'H6D_3094.3FR • Hasselblad H6D-100c • Visoki nakit u luksuznoj kolekcionarskoj kutiji obloženoj toplim ćilibarnim somotom.',
    subjects: wrapSubjects([
      {
        text: 'a complete uncut raw octahedron diamond resting beside a precision-cut brilliant solitaire diamond refracting crisp spectral fire',
        placement: 'center'
      },
      {
        text: 'an entire platinum high-jewelry rivière necklace set with graduated emerald-cut white diamonds arranged in a graceful arc',
        placement: 'center'
      },
      {
        text: 'a complete architectural emerald-cut diamond solitaire ring set in hand-polished platinum prongs',
        placement: 'center'
      },
      {
        text: 'a complete pair of sculptural 18k yellow-gold cuffs channel-set with precision baguette-cut diamonds',
        placement: 'center'
      },
      {
        text: 'a complete bespoke royal-blue Ceylon sapphire and tapered-baguette diamond ring forged in platinum',
        placement: 'center'
      },
      {
        text: 'a complete cushion-cut canary diamond ring mounted in brushed 18k champagne gold with micro-pavé shoulders',
        placement: 'center'
      }
    ])
  },
  {
    id: 'obsidian-24k-gold-vault',
    label: 'Hero pozadine: Crni opsidijan i 24K zlato (Luksuzni UI)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'render_1084.EXR + RAW_4019.3FR • Ogledalski crni opsidijan, tečni hrom i tanke ivice 24K zlata sa čistim negativnim prostorom.',
    subjects: wrapSubjects([
      {
        text: 'a deep sculptural vortex of mirror-polished black liquid obsidian spiraling inward, framed by a razor-thin 24k gold-coated optical rim catching a warm specular highlight',
        placement: 'right'
      },
      {
        text: 'flowing diagonal waves of enamel-smooth black obsidian split by a luminous vein of suspended 24k gold micro-dust and creamy golden bokeh',
        placement: 'right'
      },
      {
        text: 'two razor-thin curved smoked-black optical glass crescents above a polished obsidian base with brushed 24k champagne-gold beveled edges casting warm golden caustics onto dark slate',
        placement: 'right'
      },
      {
        text: 'undulating ribbons of poured piano-black liquid chrome curling over black obsidian interleaved with shimmering strata of crushed 24k gold leaf and subtle amber rim glints',
        placement: 'right'
      },
      {
        text: 'a recessed concave lens of mirror-black obsidian catching a grazing studio beam along its upper curve to form a molten 24k gold eclipse arc',
        placement: 'right'
      }
    ])
  },
  {
    id: 'cyan-optics-obsidian-prisms',
    label: 'Hero pozadine: Cijan optika i staklene prizme (Tech & SaaS UI)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage:
      'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'render_2094.EXR • Optička staklena peraja i kristalni polumeseci na crnom opsidijanu uz lomljenje cijan i kobalt svetlosti.',
    subjects: wrapSubjects([
      {
        text: 'razor-sharp transparent optical glass spikes radiating from a glossy black obsidian spiral while refracting crisp electric-cyan and cobalt-blue laser caustics',
        placement: 'right'
      },
      {
        text: 'three translucent borosilicate glass fins rising cleanly from concentric black liquid-metal ripples illuminated by a narrow beam of icy cyan rim light',
        placement: 'right'
      },
      {
        text: 'curved optical crystal crescents framing a fractured black volcanic obsidian shard with glowing cyan-blue internal light dispersion along the bevels',
        placement: 'right'
      },
      {
        text: 'interlocking iridescent optical glass sails mounted along a smooth matte-black dome, projecting sharp cobalt and cyan caustic fans across dark stone',
        placement: 'right'
      },
      {
        text: 'precision edge-lit clear optical glass blades anchored into stacked black basalt discs with a cyan line refracted through each faceted prism',
        placement: 'right'
      }
    ])
  },
  {
    id: 'hero-pozadine-obsidian-prism',
    label: 'Hero pozadine: Tečni opsidijan i smaragdno-ljubičaste prizme',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage: '/46.jpg',
    previewNote:
      'render_3042.EXR • Phase One IQ4 150MP • Crni tečni talasi sa oštrim optičkim staklenim prizmama i čistim negativnim prostorom za sajt.',
    subjects: wrapSubjects([
      {
        text: 'glossy black liquid obsidian silk folds intersected by razor-sharp transparent optical glass spears with subtle emerald-green and violet spectral dispersion along their beveled edges',
        placement: 'right'
      },
      {
        text: 'ultra-sleek chrome-black liquid obsidian ripples flowing smoothly beneath crossing crystal-clear borosilicate glass needles with delicate cyan, emerald, and violet caustics',
        placement: 'right'
      },
      {
        text: 'deep pitch-black satin waves of liquid obsidian sculpted in fluid motion with intersecting sharp-tipped optical quartz shards refracting emerald and amethyst light beams',
        placement: 'right'
      },
      {
        text: 'flowing dark liquid obsidian waves with silver-grey specular ridges and crossed transparent prism cones displaying subtle emerald and violet internal dispersion',
        placement: 'right'
      },
      {
        text: 'smooth silk-like folds of liquid black obsidian and sharp intersecting glass lance structures with delicate emerald-green and violet optical refraction',
        placement: 'right'
      }
    ])
  },
  {
    id: 'smoke-and-gold-leaf-mask',
    label: 'Maska od dima i zlatnog listića',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'LEICA_M11.DNG • Studijski portret sa maskom od crno-indigo dima i listićima 24K zlata.',
    subjects: wrapSubjects([
      {
        text: 'a human silhouette wearing an intricate sculptural mask formed from swirling black and deep indigo smoke trails accented with suspended fragments of 24k gold leaf',
        placement: 'left'
      },
      {
        text: 'an enigmatic human profile wearing a structured mask sculpted from dense curling obsidian and indigo vapor with floating 24k gold leaf flakes caught in mid-air',
        placement: 'right'
      },
      {
        text: 'a studio portrait silhouette whose facial mask is woven from coiled black and indigo smoke filaments studded with micro-fractured 24k gold leaf catching sharp specular glints',
        placement: 'center'
      },
      {
        text: 'a high-speed sync portrait showing a sculpted mask of solidified black and indigo smoke swirls embedded with delicate 24k gold leaf shards',
        placement: 'left'
      },
      {
        text: 'a medium editorial silhouette wearing an entire ceremonial mask of billowing black-indigo vapor and radiant 24k gold leaf particles',
        placement: 'right'
      }
    ])
  },
  {
    id: 'bioluminescent-porcelain-portrait',
    label: 'Bioluminiscentni portret od porcelana',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'LEICA_M11.DNG • Umetnički portret prelaza prirodne kože sa porama u ispucali porcelan sa plavim bioluminiscentnim venama.',
    subjects: wrapSubjects([
      {
        text: 'a head-and-shoulders portrait where natural human skin with authentic pores and fine vellus hair transitions seamlessly into cracked antique white porcelain with glowing cyan-blue bioluminescent veins pulsing along the fractures',
        placement: 'center'
      },
      {
        text: 'an intimate face study blending lifelike skin grain into fine crackled glaze porcelain while subtle electric-blue bioluminescent veins illuminate the hairline fissures and dark reflective eyes hold tack-sharp focus',
        placement: 'center'
      },
      {
        text: 'a low-key editorial portrait where real epidermal texture gives way across the cheekbone to fractured vintage white porcelain laced with luminous sapphire-blue bioluminescent filaments',
        placement: 'center'
      },
      {
        text: 'a head-and-shoulders portrait showing detailed natural skin merging smoothly into crazed translucent porcelain with soft glowing cobalt-blue veins beneath the ceramic surface',
        placement: 'center'
      },
      {
        text: 'a moody fine-art face portrait where natural skin pores transition into cracked ivory porcelain illuminated from within by delicate cyan bioluminescent lines',
        placement: 'center'
      }
    ])
  },
  {
    id: 'human-scale-surrealism',
    label: 'Nadrealizam ljudske skale',
    lightingGroup: 'studioDark',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'A001_C004.ari • Arri Alexa 65 • Intimni portreti spajanja ljudske kože sa optičkim staklom, titanijumom i kvarcom.',
    subjects: wrapSubjects([
      {
        text: 'a head-and-shoulders portrait of a calm human face where natural skin pores transition seamlessly into delicate translucent optical glass filaments along the cheekbone with subtle light refraction',
        placement: 'center'
      },
      {
        text: 'an intimate portrait showing authentic skin texture and natural lip grain alongside brushed dark grade-5 titanium latticework emerging smoothly beneath the temple',
        placement: 'center'
      },
      {
        text: 'a sculptural studio study of a complete human hand with crisp epidermal creases cradling a glowing liquid-amber optical glass sphere rising from the palm',
        placement: 'center', opticalFinish: 'fine separation of skin ridges and a sharply defined focal plane through the palm'
      },
      {
        text: 'a close profile portrait of a human face with razor-sharp iris fibers set beside precision brushed-brass mechanical aperture blades integrated into the temple',
        placement: 'center'
      },
      {
        text: 'a fine-art editorial portrait where natural collarbone shadows blend organically into sculpted smoked-quartz crystal facets with internal dispersion',
        placement: 'center'
      }
    ])
  },
  {
    id: 'submerged-venetian-palazzo',
    label: 'Potopljena venecijanska palata',
    lightingGroup: 'underwater',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_1080.3FR • Over-under dokumentarni kadar • Venecijanska gotička palata napola pod vodom lagune, a napola na vazduhu.',
    subjects: wrapSubjects([
      {
        text: 'an over-under split-level architectural view of a Venetian Gothic palazzo with its lower arches submerged in crystal-clear azure water showing dancing light caustics over carved stone, while its gilded upper loggias rise into open air',
        placement: 'center'
      },
      {
        text: 'a wide split-waterline view of an ancient Venetian palace half-submerged in clear Mediterranean water with delicate caustic ripples across faded frescoes below the surface and sunlit weathered Istrian stonework above',
        placement: 'center'
      },
      {
        text: 'a half-sunken Venetian Gothic courtyard where underwater sunbeams illuminate submerged marble columns and stone tracery below the waterline while dry arched balconies stand open to the sky',
        placement: 'center'
      },
      {
        text: 'a documentary over-under wide composition of a sunken Venetian palazzo facade pairing submerged carved stone colonnades in clear turquoise lagoon water with ornate upper Gothic windows above the waves',
        placement: 'center'
      },
      {
        text: 'a dramatic split-level architectural study of a flooded Venetian palace hall with crisp underwater caustics on mosaic floors below and weathered gilded cornices above the water surface',
        placement: 'center'
      }
    ])
  },
  {
    id: 'infinite-library-of-aerogel',
    label: 'Beskonačna biblioteka od aerogela',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_6021.IIQ • 24mm tilt-shift • Monumentalna arhitektura biblioteke od poluprovidnog aerogela sa galerijama.',
    subjects: wrapSubjects([
      {
        text: 'a monumental brutalist library interior where towering shelving galleries, cantilevered stairs, and walkways are sculpted from monolithic translucent pale-blue silica aerogel receding into soft atmospheric haze',
        placement: 'left'
      },
      {
        text: 'soaring brutalist balconies, spiral staircases, and deep archive alcoves carved from luminous translucent aerogel slabs diffusing cool daylight across floating dust motes',
        placement: 'right'
      },
      {
        text: 'an endless architectural hall of monolithic silica-aerogel columns, stepped reading terraces, and suspended bridges dissolving into a misty vanishing point',
        placement: 'center'
      },
      {
        text: 'a serene library atrium with unlettered book spines on stepped reading tiers and porous glass-like silica-aerogel walls scattering soft opalescent light through their edges',
        placement: 'left'
      },
      {
        text: 'a dramatic architectural perspective along rows of translucent aerogel archive shelves and monumental stairs fading into pale morning mist',
        placement: 'right'
      }
    ])
  },
  {
    id: 'ferrofluid-sculpture',
    label: 'Skulptura od ferofluida',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage:
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'render_4099.EXR • High-speed 1/4000s • Ferofluid pod dejstvom neodimijumskog magneta na mokrom opsidijanu.',
    subjects: wrapSubjects([
      {
        text: 'a complete sculptural crown of glossy black ferrofluid pulled into razor-sharp fractal magnetic spikes over a submerged neodymium magnet on a mirror-wet obsidian plate',
        placement: 'center'
      },
      {
        text: 'a high-speed liquid ferrofluid cluster forming rhythmic interlocking metallic peaks and mirror-smooth valleys across a dark glass stage',
        placement: 'center'
      },
      {
        text: 'an entire symmetrical ferrofluid dome splitting into needle-sharp magnetic flux spires with crisp silver-blue rim reflections',
        placement: 'center'
      },
      {
        text: 'dual interacting ferrofluid sculptures pulled into towering liquid-chrome spikes by opposing magnetic fields on wet black basalt',
        placement: 'center'
      },
      {
        text: 'a precision macro capture of viscous black ferrofluid geometry showcasing mirror-like surface tension on a dark laboratory plinth',
        placement: 'center'
      }
    ])
  },
  {
    id: 'frozen-strawberry-micro-scan',
    label: 'Mikro-sken zamrznute jagode',
    lightingGroup: 'cryoLab',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_7012.IIQ • Kriogeni makro snimak • Zamrznuta jagoda sa kristalima inja i leda u tamnoj laboratoriji.',
    subjects: wrapSubjects([
      {
        text: 'a single complete ripe strawberry undergoing cryopreservation, covered in an intricate lattice of microscopic ice crystals and hoarfrost with glowing ruby cellular translucency',
        placement: 'center'
      },
      {
        text: 'a precision botanical cross-section of a flash-frozen wild strawberry revealing frost-rimmed cellular walls, delicate ice needles, and deep crimson pulp',
        placement: 'center'
      },
      {
        text: 'a complete frozen strawberry with its green calyx encrusted in crystalline hoarfrost dendrites and tack-sharp golden achenes',
        placement: 'center'
      },
      {
        text: 'a single deep-crimson strawberry suspended in faint sub-zero nitrogen vapor with feathery frost crystals across its dimpled skin',
        placement: 'center'
      },
      {
        text: 'an ultra-sharp cryo-macro study of a whole frosted strawberry catching crisp cold rim highlights across every ice crystal',
        placement: 'center'
      }
    ])
  },
  {
    id: 'natgeo-bbc-wildlife',
    label: 'National Geographic i BBC živi svet',
    lightingGroup: 'available',
    opticsGroup: 'telephoto',
    rawGroup: 'wildlifeAction',
    previewImage:
      'https://images.unsplash.com/photo-1589656966895-2f33e7653819?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'DSC_8423.NEF / A1_4092.ARW • Divlje životinje u prirodnom staništu (Arktik, Himalaji, tajga, okean).',
    subjects: wrapSubjects([
      {
        text: 'a full-body polar bear prowling low across fractured sea ice and freezing Arctic meltwater with visible breath vapor',
        placement: 'left'
      },
      {
        text: 'a massive full-body polar bear wading through icy coastal surf during light snowfall at eye level',
        placement: 'right'
      },
      {
        text: 'a lone full-body snow leopard stalking silently along steep snow-dusted granite ridges in the high Himalayas',
        placement: 'left'
      },
      {
        text: 'a full-body Arctic fox in thick winter-white fur trotting across windswept tundra snowdrifts',
        placement: 'right'
      },
      {
        text: 'a solitary full-body Amur tiger walking through snow-blanketed boreal pine forest with frost riming its whiskers',
        placement: 'left'
      },
      {
        text: 'a humpback whale breaching powerfully above deep indigo sub-polar ocean swells with cascading sea spray',
        placement: 'center', opticalFinish: 'a crisp action plane across the breaking surface, smooth telephoto separation'
      }
    ])
  },
  {
    id: 'marine-underwater-life',
    label: 'Podvodni i rečni živi svet',
    lightingGroup: 'underwater',
    opticsGroup: 'universal',
    rawGroup: 'wildlifeAction',
    previewImage:
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IMG_9104.CR2 • Podvodna optika • Morske i rečne vrste u svojim prirodnim staništima.',
    subjects: wrapSubjects([
      {
        text: 'a complete full-body humpback whale gliding effortlessly through deep cobalt pelagic ocean water',
        placement: 'left'
      },
      {
        text: 'a complete great white shark cruising calmly above rippled white seabed sand in crystal-clear blue water',
        placement: 'right'
      },
      {
        text: 'a complete green sea turtle gliding gracefully over a vibrant natural coral reef garden',
        placement: 'left'
      },
      {
        text: 'a giant oceanic manta ray banking smoothly with wide pectoral wings through open sapphire water',
        placement: 'center'
      },
      {
        text: 'a complete giant Pacific octopus moving across textured volcanic reef ledges in clear coastal water',
        placement: 'right'
      },
      {
        text: 'a full-length European grayling holding position in the current of a clear freshwater river above rounded gravel, its tall patterned dorsal fin spread',
        placement: 'left'
      },
      {
        text: 'a brown trout turning upstream in a clear spring-fed river, its speckled flank visible above smooth river stones in moving freshwater',
        placement: 'right'
      }
    ])
  },
  {
    id: 'underwater-cafes-sunken-worlds',
    label: 'Podvodni kafei i potopljeni svetovi',
    lightingGroup: 'underwater',
    opticsGroup: 'architectural',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'A001_C008.ari • Podvodna kinematografija • Ronilac pored potopljenog bistroa i olupine jedrenjaka.',
    subjects: wrapSubjects([
      {
        text: 'a full-body scuba diver in a sleek black-and-gold wetsuit gliding past a submerged Parisian-style bistro terrace with warm waterproof globe lamps and a sunken wooden galleon resting behind',
        placement: 'left'
      },
      {
        text: 'a full-body diver hovering beside a marble-topped underwater cafe table with porcelain cups while a weathered antique tall ship rises from the sandy seabed in the distance',
        placement: 'left'
      },
      {
        text: 'a full-body scuba diver swimming past a submerged stone cafe colonnade and bentwood chairs beside an ancient ship hull on the ocean floor',
        placement: 'right'
      },
      {
        text: 'a full-body diver exploring a sunken outdoor espresso terrace illuminated by warm amber lanterns amidst drifting reef fish',
        placement: 'left'
      },
      {
        text: 'a full-body diver approaching a submerged Belle Époque cafe awning and wrought-iron railing on a sunlit sandy reef floor',
        placement: 'right'
      }
    ])
  },
  {
    id: 'extreme-weather-sky',
    label: 'Ekstremni vremenski i nebeski fenomeni',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_5502.3FR • IMAX 70mm atmosferska fotografija • Superćelijski oblaci, polarna svetlost i oluje.',
    subjects: wrapSubjects([
      {
        text: 'towering mesocyclone storm clouds with forked lightning bolts illuminating turbulent dark ocean swells',
        placement: 'left'
      },
      {
        text: 'vivid emerald and violet aurora borealis ribbons dancing across a crisp polar sky above snow-covered fjord peaks',
        placement: 'right'
      },
      {
        text: 'dramatic crepuscular sunbeams breaking through dense storm clouds over jagged highland mountain ridges',
        placement: 'center'
      },
      {
        text: 'a colossal sculpted supercell storm structure casting a deep slate shadow across golden prairie plains',
        placement: 'left'
      },
      {
        text: 'dense coastal sea fog cascading like a waterfall over sheer basalt cliffs into the ocean',
        placement: 'right'
      }
    ])
  },
  {
    id: 'futuristic-architecture',
    label: 'Futuristička arhitektura i monoliti',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_8820.IIQ • 24mm tilt-shift arhitektura • Brutalistički i moderni objekti u pejzažima litica i vodopada.',
    subjects: wrapSubjects([
      {
        text: 'a cantilevered raw-concrete and structural-glass architectural pavilion jutting dramatically from a sheer red-rock canyon cliff',
        placement: 'left'
      },
      {
        text: 'a monumental dark basalt cultural sanctuary with warm amber interior glow standing in a misty highland valley',
        placement: 'right'
      },
      {
        text: 'a sleek curved glass-and-brushed-steel alpine observatory anchored onto a snow-dusted granite summit ridge',
        placement: 'center'
      },
      {
        text: 'a tiered brutalist concrete eco-resort overgrown with hanging botanical gardens built into a misty waterfall gorge',
        placement: 'left'
      },
      {
        text: 'a monolithic travertine desert retreat with a sunken courtyard firepit and zero-edge reflection pool',
        placement: 'right'
      }
    ])
  },
  {
    id: 'luxury-fragrances-spirits',
    label: 'Luksuzna pića, parfemi i bočice',
    lightingGroup: 'stillLifeWarm',
    opticsGroup: 'universal',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'H6D_4410.3FR • Komercijalna fotografija • Bočice parfema i kristalni dekanteri bez teksta i etiketa.',
    subjects: wrapSubjects([
      {
        text: 'a heavy beveled architectural glass fragrance flacon with brushed gunmetal cap and amber liquid, completely unmarked with zero labels or text',
        placement: 'center'
      },
      {
        text: 'a hand-cut crystal whiskey decanter filled with rich mahogany-amber spirit beside a heavy crystal rocks glass with a single clear ice sphere, zero labels',
        placement: 'center'
      },
      {
        text: 'a minimalist smoked-obsidian glass perfume bottle with a solid brushed-brass cylindrical cap catching warm rim light, zero typography',
        placement: 'center'
      },
      {
        text: 'a fluted crystal cognac carafe with luminous copper-gold reflections resting beside two tulip tasting glasses, zero branding',
        placement: 'center'
      },
      {
        text: 'a sleek monolithic emerald-tinted optical glass fragrance bottle with a weighted gold stopper, completely free of text or logos',
        placement: 'center'
      }
    ])
  },
  {
    id: 'ancient-abandoned-sanctuaries',
    label: 'Napušteni i drevni prostori u prirodi',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'GFX_6109.RAF • Drevne kamene ruševine, akvadukti i hramovi u šumi i planinskim klisurama.',
    subjects: wrapSubjects([
      {
        text: 'weathered limestone arches of an ancient classical sanctuary overgrown with emerald moss and wild woodland ferns',
        placement: 'left'
      },
      {
        text: 'a monumental ancient stone aqueduct spanning a misty forested mountain gorge above a rushing turquoise river',
        placement: 'right'
      },
      {
        text: 'a quiet historic stone monastery cloister with carved colonnades, rain-washed flagstones, and climbing ivy',
        placement: 'center'
      },
      {
        text: 'an old stone watermill nestled beside a cascading mountain stream framed by mossy boulders and autumn trees',
        placement: 'right'
      },
      {
        text: 'weathered fluted marble temple columns rising from calm shallow Mediterranean coastal water',
        placement: 'left'
      }
    ])
  },
  {
    id: 'night-automotive-urban',
    label: 'Noćni urbani i auto-moto kadrovi',
    lightingGroup: 'night',
    opticsGroup: 'universal',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'LEICA_M11.DNG / C001.R3D • Vozila sa upaljenim svetlima, besprekornim metalik lakom i sjajnim karbonom.',
    subjects: wrapSubjects([
      {
        text: 'a sleek dark metallic titanium sports coupe with glossy exposed carbon-fiber aero splitters and spotless mirror-gloss clearcoat driving on wet asphalt at night with bright white LED headlights and crimson taillights powered on, zero bodywork anomalies',
        placement: 'left'
      },
      {
        text: 'a modern luxury grand tourer finished in flawless high-gloss metallic midnight-emerald paint with glossy woven carbon-fiber roof and side mirrors, parked on rain-slicked European cobblestones with illuminated LED headlamps and rear light bar',
        placement: 'left'
      },
      {
        text: 'a low-slung metallic obsidian supercar featuring visible high-gloss carbon-fiber side blades and immaculate mirror-finish bodywork cruising a dark alpine pass road with piercing white LED projector beams turned on',
        placement: 'left'
      },
      {
        text: 'a sculpted performance coupe in liquid-smooth metallic silver-grey paintwork with glossy carbon-fiber hood vents and active glowing LED headlights and taillights along a coastal cliff road at night',
        placement: 'left'
      },
      {
        text: 'an executive flagship sports sedan combining flawless mirror-gloss metallic gunmetal paint and glossy carbon-fiber trim, parked along an architectural waterfront promenade at night with all LED light signatures brightly illuminated',
        placement: 'center'
      }
    ])
  },
  {
    id: 'nature-seasons-rivers',
    label: 'Priroda: Godišnja doba, planine i reke',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'GFX_7204.RAF • Planinske reke, kanjoni, jezera i vrhovi kroz sva četiri godišnja doba.',
    subjects: wrapSubjects([
      {
        text: 'a wild glacial river winding through a lush spring alpine valley carpeted with blooming wildflowers and emerald larches',
        placement: 'left'
      },
      {
        text: 'a crystal-clear turquoise mountain river carving through sunlit granite canyon walls lined with old-growth pines',
        placement: 'right'
      },
      {
        text: 'a calm broad autumn river reflecting fiery amber, copper, and crimson deciduous forests beneath misty peaks',
        placement: 'center'
      },
      {
        text: 'jagged snow-draped alpine summits catching warm rose-gold alpenglow above a mirror-still mountain tarn',
        placement: 'right'
      },
      {
        text: 'tiered mountain waterfalls feeding an emerald river basin surrounded by moss-covered boulders in spring thaw',
        placement: 'center'
      }
    ])
  },
  {
    id: 'surreal-fantasy-worlds',
    label: 'Nadrealni svetovi i fantazija',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'A001_C004.ari • ACEScg kinematografski pejzaži • Kamene citadele iznad oblaka, svetionici i drevne pećine.',
    subjects: wrapSubjects([
      {
        text: 'a monumental ancient stone citadel crowning a sheer mountain spire above a golden sea of clouds with cascading waterfalls',
        placement: 'center'
      },
      {
        text: 'a colossal sculpted bronze-and-basalt guardian dragon poised on a stone plinth inside a sunlit vaulted cathedral hall',
        placement: 'center'
      },
      {
        text: 'suspended monolithic rock islands with ancient stone arches and waterfalls drifting above a misty alpine valley',
        placement: 'center'
      },
      {
        text: 'a towering bioluminescent ancient tree illuminating a vast subterranean limestone cavern with still mirror pools',
        placement: 'center'
      },
      {
        text: 'a solitary weathered stone lighthouse anchored to a jagged basalt sea stack amidst towering ocean spray',
        placement: 'right'
      }
    ])
  },
  {
    id: 'unusual-luxury-collisions',
    label: 'Neobični luksuzni sudari',
    lightingGroup: 'available',
    opticsGroup: 'universal',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_3319.3FR • Urednički koncepti • Luksuzni objekti u neočekivanim, potpuno prirodnim ambijentima.',
    subjects: wrapSubjects([
      {
        text: 'an unmarked skeleton mechanical wristwatch on a brushed brass stand inside a glass bell jar resting on a mossy forest boulder surrounded by ferns',
        placement: 'center'
      },
      {
        text: 'a champagne-gold metallic supercar with glossy carbon-fiber aero trim and glowing LED headlights parked on a high alpine pass overlook while a cinema drone hovers above',
        placement: 'center'
      },
      {
        text: 'a hand-tooled cognac leather travel trunk resting at the end of a weathered timber pier jutting into a misty mountain lake',
        placement: 'center'
      },
      {
        text: 'an unmarked crystal whiskey decanter and two cut-glass tumblers arranged on a natural slate boulder beside a rushing highland river',
        placement: 'center'
      },
      {
        text: 'a mirror-gloss metallic dark-green grand tourer with glossy carbon-fiber splitters and illuminated LED lights parked beside a mirror-still autumn lake',
        placement: 'center'
      }
    ])
  },
  {
    id: 'cinematic-portraits-glamour',
    label: 'Filmski portreti i glamur',
    lightingGroup: 'portraitAmbient',
    opticsGroup: 'portrait',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'A001_C001.ari / LEICA_M11.DNG • Večernja moda i portreti u istorijskim salonima i galerijama.',
    subjects: wrapSubjects([
      {
        text: 'a full-length poised woman in a structured crimson silk-satin evening gown standing inside a historic European palace hall beneath crystal chandeliers',
        placement: 'left'
      },
      {
        text: 'a three-quarter editorial portrait of a figure in bespoke charcoal wool tailoring inside a classical stone gallery with tall arched windows',
        placement: 'right'
      },
      {
        text: 'a refined evening portrait in an architectural salon framed by deep velvet drapery and warm chandelier bokeh',
        placement: 'center'
      },
      {
        text: 'a full-length editorial silhouette in a sculptural emerald silk coat standing beside a sweeping travertine staircase',
        placement: 'left'
      },
      {
        text: 'an atmospheric three-quarter portrait inside a walnut-paneled private library illuminated by warm brass reading lamps',
        placement: 'left'
      }
    ])
  },
  {
    id: 'unusual-photography',
    label: 'Neobične fotografije',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_6810.3FR • Konceptualna umetnička fotografija • Koncertni klavir na slanoj ravnici, čamac iznad oblaka.',
    subjects: wrapSubjects([
      {
        text: 'a handcrafted wooden rowboat resting serenely atop a dense sea of sunlit clouds between snow-dusted mountain peaks',
        placement: 'left'
      },
      {
        text: 'a concert-gloss black grand piano standing on a vast mirror-wet salt flat reflecting a vivid twilight horizon',
        placement: 'right'
      },
      {
        text: 'a monumental blown-glass hourglass with flowing golden sand standing in a mossy ancient redwood clearing',
        placement: 'center'
      },
      {
        text: 'a vintage polished-brass astronomical telescope on a mahogany tripod inside an open-dome mountain observatory at dusk',
        placement: 'center'
      },
      {
        text: 'a solitary whitewashed stone lighthouse standing on a narrow black volcanic sandbar between calm turquoise seas',
        placement: 'left'
      }
    ])
  },
  {
    id: 'womens-eyewear',
    label: 'Ženske luksuzne naočare',
    lightingGroup: 'daylight',
    opticsGroup: 'macro',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'H6D_2290.3FR • Luksuzni aksesoari • Ženske naočare bez logotipa na mermernom stolu, kožnoj konzoli ili terasi.',
    subjects: wrapSubjects([
      {
        text: 'a pair of oversized sculptural black acetate women’s sunglasses with polished 18k gold hinges and smoked lenses, zero visible logos',
        placement: 'center'
      },
      {
        text: 'a pair of avant-garde rimless brushed-titanium cat-eye sunglasses with warm gradient amber optical lenses, completely unmarked',
        placement: 'center'
      },
      {
        text: 'a pair of handcrafted Havana tortoiseshell women’s sunglasses with beveled edges and champagne-gold temple hardware, zero text',
        placement: 'center'
      },
      {
        text: 'a pair of geometric gold-wire women’s sunglasses with rose-tinted crystal lenses casting soft caustic shadows, zero branding',
        placement: 'center'
      },
      {
        text: 'a pair of ultra-light champagne-titanium aviator sunglasses with anti-reflective green-tinted lenses, zero logos',
        placement: 'center'
      }
    ])
  },
  {
    id: 'womens-handbags',
    label: 'Ženske luksuzne torbe',
    lightingGroup: 'daylight',
    opticsGroup: 'universal',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_7741.3FR • Hasselblad X2D 100C • Kožne torbe bez logotipa na mermernom postolju butika ili u salonu.',
    subjects: wrapSubjects([
      {
        text: 'a structured matte-black box-calfskin top-handle handbag with brushed palladium turn-lock hardware, strictly unmarked with zero logos',
        placement: 'center'
      },
      {
        text: 'an emerald-green alligator-embossed leather evening clutch with a sculpted 18k gold clasp frame, zero branding',
        placement: 'center'
      },
      {
        text: 'a minimalist warm-taupe full-grain leather architectural tote bag with clean saddle stitching standing upright, zero emblems',
        placement: 'center'
      },
      {
        text: 'a supple quilted burgundy lambskin shoulder bag with woven gold-chain strap, completely free of brand monograms',
        placement: 'center'
      },
      {
        text: 'an ivory full-grain leather curved saddle handbag with hand-burnished edges and brushed brass hardware, zero logos',
        placement: 'center'
      }
    ])
  },
  {
    id: 'luxury-home-interiors',
    label: 'Luksuzan enterijer kuća',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_9012.IIQ • Architectural Digest enterijeri • Dnevni boravci, kuhinje, spavaće sobe i spa kupatila.',
    subjects: wrapSubjects([
      {
        text: 'a double-height modern penthouse living room featuring floor-to-ceiling bronze-framed glass, a monolithic travertine fireplace, and cream bouclé modular seating',
        placement: 'center'
      },
      {
        text: 'a minimalist architectural kitchen anchored by a bookmatched Calacatta Viola marble waterfall island and smoked-oak cabinetry',
        placement: 'center'
      },
      {
        text: 'a serene master bedroom suite with warm recessed cove lighting, Belgian linen drapery, and a fluted limestone feature wall',
        placement: 'center'
      },
      {
        text: 'a skylit private cave-and-marble spa bathroom with a cantilevered carved stone soaking pool overlooking a tranquil courtyard',
        placement: 'center'
      },
      {
        text: 'an executive private library with floor-to-ceiling matte walnut bookshelves, warm architectural brass lighting, and cognac leather lounge chairs',
        placement: 'center'
      }
    ])
  },
  {
    id: 'oceanfront-villas',
    label: 'Luksuzan eksterijer vila na obali okeana',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_3490.IIQ • Eksterijeri vila • Rezidencije na obali okeana sa infiniti bazenima i terasama.',
    subjects: wrapSubjects([
      {
        text: 'a cantilevered white architectural-concrete cliffside villa with a glass-edged infinity pool merging into the deep sapphire ocean',
        placement: 'center'
      },
      {
        text: 'a Mediterranean honed-limestone coastal estate with a sunken travertine firepit terrace and ancient olive courtyard overlooking the sea',
        placement: 'center'
      },
      {
        text: 'a minimalist teak-and-black-basalt tropical oceanfront villa surrounded by reflection ponds above turquoise lagoon water',
        placement: 'center'
      },
      {
        text: 'a multi-level contemporary coastal residence glowing with warm interior light beside a mirror-still infinity pool overlooking rocky sea cliffs',
        placement: 'center'
      },
      {
        text: 'an architectural charred-timber and glass Nordic coastal house anchored onto dark volcanic rocks above a calm steel-blue inlet',
        placement: 'center'
      }
    ])
  },
  {
    id: 'forest-cabins',
    label: 'Luksuzan enterijer koliba u šumi',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_2188.3FR • Planinske i šumske kolibe • Drvene grede, kamini, saune i panoramski prozori ka borovoj šumi.',
    subjects: wrapSubjects([
      {
        text: 'an A-frame luxury forest chalet living room with soaring charred-cedar beams, a suspended matte-black hearth, and panoramic glass framing misty pines',
        placement: 'center'
      },
      {
        text: 'a timber-and-travertine dining room inside a luxury forest chalet with hanging indoor botanicals and floor-to-ceiling windows overlooking misty mountain peaks and an infinity pond',
        placement: 'center'
      },
      {
        text: 'a Scandinavian woodland bedroom suite clad in warm Douglas-fir planks with wool throws and tall frameless windows facing snow-dusted spruces',
        placement: 'center'
      },
      {
        text: 'a private woodland cabin spa lounge featuring a cedar sauna, carved basalt cold-plunge pool, and rain-washed glass overlooking dense forest ferns',
        placement: 'center'
      },
      {
        text: 'the interior of a minimalist Japanese-inspired cedar woodland cabin opening onto a misty bamboo grove and tranquil dark reflecting pond',
        placement: 'center'
      }
    ])
  },
  {
    id: 'aviation-yachts',
    label: 'Avijacija i jahte',
    lightingGroup: 'available',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_6400.IIQ • Privatna avijacija i superjahte • Kabine privatnih aviona, hangari i palube jahti.',
    subjects: wrapSubjects([
      {
        text: 'a bespoke private jet cabin interior with hand-stitched cream aniline leather club seating, walnut veneer consoles, and oval panoramic windows above sunlit clouds',
        placement: 'center', setting: 'the camera is inside the pressurized cabin, looking along the seats with the cloud layer visible only through the oval windows'
      },
      {
        text: 'a sleek unmarked long-range business jet in metallic pearl-grey livery banking smoothly above a golden-hour cloud sea',
        placement: 'center', setting: 'an air-to-air exterior view shows both wings and the tail clear of the cloud deck'
      },
      {
        text: 'a superyacht aft deck lounge with Burmese teak planking, custom cream sunbeds, and frameless glass railings overlooking calm Mediterranean water',
        placement: 'center', setting: 'the camera stays on the aft deck, looking past the rail toward the waterline'
      },
      {
        text: 'an aerodynamic dark-hull luxury day-yacht cutting cleanly through mirror-still turquoise water along a dramatic limestone coast',
        placement: 'center', setting: 'a low off-beam viewpoint shows the hull displacing water and a continuous wake astern'
      },
      {
        text: 'a superyacht beach-club stern terrace with a glass-walled infinity pool anchored in a secluded sapphire cove',
        placement: 'center', setting: 'the yacht is stationary at anchor, the beach-club threshold just above the surrounding water'
      }
    ])
  },
  {
    id: 'gourmet-culinary',
    label: 'Luksuzna gastronomija (Luksuzan sto + 2 priloga + jak bokeh)',
    lightingGroup: 'culinary',
    opticsGroup: 'culinary',
    rawGroup: 'culinaryRaw',
    previewImage:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'RAW_1080.3FR + EXIF f/1.4 • Michelin fine-dining • Luksuzno postavljen sto, dva obavezna priloga i jak bokeh.',
    subjects: wrapSubjects([
      {
        text: 'a seared Japanese A5 Wagyu ribeye steak sliced cleanly on a handcrafted stoneware plate, served with two distinct gourmet side dishes of truffle-butter baby potatoes and charred green asparagus spears finished with glossy red-wine jus',
        placement: 'center'
      },
      {
        text: 'a crispy-skin wild Mediterranean sea bass fillet plated on fine bone china alongside two distinct side dishes of golden saffron risotto quenelle and honey-glazed baby heirloom carrots with citrus-herb emulsion',
        placement: 'center'
      },
      {
        text: 'an herb-crusted rack of lamb presented on a warm artisanal ceramic plate accompanied by two distinct side dishes of silky smoked-parsnip purée and butter-sautéed wild chanterelle mushrooms with rosemary demi-glace',
        placement: 'center'
      },
      {
        text: 'a butter-poached Atlantic lobster tail arranged on an upscale porcelain plate alongside two distinct gourmet side dishes of layered potato dauphinoise pavé and charred tenderstem broccolini with Champagne beurre blanc',
        placement: 'center'
      },
      {
        text: 'a glazed roast duck breast scored and sliced on fine porcelain tableware accompanied by two distinct side dishes of caramelized black-fig compote and roasted baby turnips with aged port reduction',
        placement: 'center'
      },
      {
        text: 'a center-cut beef tenderloin tournedos plated on a gold-rimmed fine-dining charger alongside two distinct side dishes of creamed wild morel mushrooms and crispy rosemary fondant potatoes with black truffle glaze',
        placement: 'center'
      }
    ])
  },
  {
    id: 'abstract-concepts',
    label: 'Unikatni koncepti',
    lightingGroup: 'available',
    opticsGroup: 'universal',
    rawGroup: 'cinemaLeica',
    previewImage:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'LEICA_SL2.DNG • Konceptualna fotografija • Umetničke instalacije u realnim prostorima i pejzažima.',
    subjects: wrapSubjects([
      {
        text: 'a poised cloaked figure draped in heavy matte-black velvet standing silently inside a misty white-birch forest clearing',
        placement: 'left'
      },
      {
        text: 'a lone traveler carrying a warm glowing amber glass lantern across a vast cracked salt desert plain at twilight',
        placement: 'right'
      },
      {
        text: 'an ancient gnarled oak tree with intricate brushed-brass horological gears integrated organically within its hollow trunk in a sunlit meadow',
        placement: 'center'
      },
      {
        text: 'a life-size majestic stag sculpted entirely from clear optical borosilicate glass refracting morning sunbeams in a misty pine forest',
        placement: 'left'
      },
      {
        text: 'a freestanding monolithic carved travertine archway standing on a windswept highland ridge framing the golden horizon',
        placement: 'right'
      }
    ])
  },
  {
    id: 'ai-generated',
    label: 'AI Hardver i kvantni moduli (U izložbenoj galeriji)',
    lightingGroup: 'studioDark',
    opticsGroup: 'macro',
    rawGroup: 'exrOptical',
    previewImage:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'render_8090.EXR • Crni anodizovani aluminijum i ćilibarno optičko staklo na postolju od Nero Marquina mermera.',
    subjects: wrapSubjects([
      {
        text: 'a bespoke matte-black CNC-machined anodized aluminum AI compute core featuring precision cooling fins, a clean dark sapphire optical viewport, and fan-like golden-amber glass blades mounted on a Nero Marquina marble plinth, zero text',
        placement: 'right'
      },
      {
        text: 'a monolithic black anodized quantum processor module framed by four sculpted edge-lit amber crystal fins resting on a veined black marble pedestal',
        placement: 'right'
      },
      {
        text: 'a precision-milled matte obsidian neural hardware node with slotted heat-sink louvers and cascading champagne-amber optical glass fins on a dark stone console',
        placement: 'left'
      },
      {
        text: 'a sculptural gunmetal-and-black alloy compute monolith surrounded by layered translucent gold-tinted optical crystal plates on polished black marble',
        placement: 'center'
      },
      {
        text: 'a compact black anodized optical-compute cube featuring a recessed dark glass lens aperture and symmetrical warm-amber crystal wings',
        placement: 'right'
      }
    ])
  },

  // ==========================================================================
  // PROŠIRENA KATEGORIJA: 50 RAZNOVRSNIH KOMBINACIJA LUKSUZNIH VILA I KUĆA (10.000 PROMPTOVA)
  // ==========================================================================
  {
    id: 'vila-na-moru',
    label: 'Luksuzne vile i kuće — 50 svetskih kombinacija (50 objekata)',
    lightingGroup: 'architecturalCleanSky',
    opticsGroup: 'architectural',
    rawGroup: 'mediumFormat',
    previewImage:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=85',
    previewNote:
      'IQ4_7721.IIQ • Phase One IQ4 150MP Tilt-Shift • 50 raznovrsnih kombinacija luksuznih vila i kuća (Mediteran, Kalifornija, Alpi, fjordovi, pustinja, jezera i obale) sa 10.000 promptova i čistim nebom.',
    subjects: wrapSubjects([
      { text: 'a modern white architectural-concrete villa cantilevered over a sheer limestone sea cliff with floor-to-ceiling sliding glass and a dramatic glass-front infinity pool above a calm turquoise-blue sea', placement: 'left' },
      { text: 'a multi-tiered contemporary Roman-travertine coastal villa built into a rocky Amalfi precipice with sunlit lounge decks and a cantilevered lap pool overlooking azure water', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a minimalist white-concrete seaside residence anchored to rugged coastal rock with frameless glass balconies and a zero-edge infinity pool facing an open sapphire horizon', placement: 'left' },
      { text: 'a sculptural curved white-concrete cliffside house with recessed shaded loggias and a suspended swimming pool jutting above crystal-clear Mediterranean coves', placement: 'center' },
      { text: 'an Ibiza minimalist whitewashed lime-plaster finca house with dry-stone olive terraces, raw sabina-wood pergolas, and a turquoise courtyard lap pool', placement: 'right' },
      { text: 'a contemporary Mallorcan golden-sandstone courtyard villa with tall arched loggias, a black basalt reflection basin, and mature cypress trees', placement: 'center' },
      { text: 'a Greek Cycladic subterranean cliff cave-house carved into volcanic caldera rock with frameless arched sea glazing and a private whitewashed plunge terrace', placement: 'left' },
      { text: 'a Croatian Dalmatian coast contemporary white Brac-limestone seafront villa with a private stone bathing jetty and crystal-clear Adriatic water', placement: 'right' },
      { text: 'a Sardinian Porto Cervo sculptural granite-integrated Mediterranean house blending organically into wind-carved coastal rocks above emerald water', placement: 'center' },
      { text: 'a French Riviera Cap Ferrat contemporary glass-pavilion and limestone cliffside estate with tiered botanical gardens and panoramic sea terraces', placement: 'left' },
      { text: 'a horizontal mid-century modern glass-and-teak Beverly Hills Trousdale house with a cantilevered flat roofline, sunken firepit, and twilight city views', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a Malibu Carbon Beach architectural board-formed concrete and bleached-oak oceanfront house with wide frameless glass decks above calm Pacific surf', placement: 'left' },
      { text: 'a Palm Springs desert modernist pavilion house with a crisp butterfly roof, architectural breeze-block walls, zero-edge pool, and arid mountain backdrop', placement: 'center' },
      { text: 'a Miami Biscayne Bay tropical modernist white-stucco and coral-stone waterfront mansion with a private superyacht seawall berth and royal palms', placement: 'right' },
      { text: 'a Hamptons contemporary cedar-shingled coastal house with wrap-around bleached teak verandas, dune grass boardwalks, and a serene lap pool', placement: 'center' },
      { text: 'a Montecito Spanish-Colonial revival white-stucco estate house with handmade terracotta barrel tiles, arched courtyard fountain, and oak foothills', placement: 'left' },
      { text: 'a Big Sur cantilevered redwood-and-blackened-steel cliff house perched high above rugged coastal headlands with warm 2700K interior glow', placement: 'right' },
      { text: 'a Miami Coconut Grove lush brutalist limestone-and-teak atrium villa veiled in manicured tropical monstera gardens with a cantilevered guest wing', placement: 'center' },
      { text: 'a Dubai Palm Jumeirah signature contemporary beachfront villa with double-height travertine louvers, sunken majlis firepit, and calm lagoon dock', placement: 'left' },
      { text: 'a Turks and Caicos white-coral limestone beachfront compound with a shallow turquoise reflection moat and billowing raw-linen pavilions', placement: 'right' },
      { text: 'a Nordic charred-shou-sugi-ban timber and frameless low-iron glass fjord house anchored to smooth coastal granite above mirror-still water', placement: 'left' },
      { text: 'a Swiss Engadin contemporary alpine chalet house crafted from split grey Vals quartzite stone and aged larch wood overlooking snow-dusted peaks', placement: 'right' },
      { text: 'a Lake Como classical-meets-modern limestone waterfront villa with manicured Italian parterre gardens and a private mahogany boat dock', placement: 'center' },
      { text: 'an Aspen mountain-modern residence in blackened steel, stacked river rock, and floor-to-ceiling glass glowing warmly amidst golden aspens', placement: 'left' },
      { text: 'a Lake Tahoe boulder-and-red-cedar contemporary waterfront house with a frameless glass boathouse pier over crystal-clear emerald alpine water', placement: 'right' },
      { text: 'an Austrian Tyrol minimalist exposed-concrete and warm-spruce hillside house with a heated glass-front outdoor lap pool overlooking a green valley', placement: 'center' },
      { text: 'a Jackson Hole modern architectural ranch house in reclaimed timber, Montana ledgerock, and expansive low-iron glass facing granite peaks', placement: 'left' },
      { text: 'a Norwegian Arctic archipelago angular glass-and-brushed-aluminum coastal house glowing warmly above tranquil twilight fjord swells', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a Canadian Whistler West-Coast modernist Douglas-fir post-and-beam and glass mountain house nestled among quiet snow-covered firs', placement: 'center' },
      { text: 'an Icelandic geothermal modernist black-basalt and turf-roofed luxury house with a steaming mineral infinity pool overlooking volcanic moss plains', placement: 'left' },
      { text: 'a Kyoto modernist zen courtyard house with exposed cedar joinery, raked white gravel garden, sculpted maple tree, and black basalt reflection pond', placement: 'center' },
      { text: 'a Scottsdale rammed-earth and weathered corten-steel desert house nestled among giant granite boulders with a zero-edge sunset reflection pool', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a Mexican Pacific brutalist board-formed concrete coastal casa with a soaring open-air timber pavilion and emerald ocean horizon', placement: 'left' },
      { text: 'a Bali Uluwatu cliff-edge tropical luxury villa with cantilevered ironwood sun decks, sunken lagoon lounge, and uninterrupted Indian Ocean horizon', placement: 'right' },
      { text: 'a Costa Rica jungle canopy architectural stilt villa in raw concrete and Burmese teak with a suspended infinity pool overlooking the Pacific coast', placement: 'center' },
      { text: 'a Brazilian São Paulo tropical brutalist concrete house with lush hanging philodendron gardens beneath a monumental cantilevered waffle-slab roof', placement: 'left' },
      { text: 'a Moroccan Marrakech modernist terracotta-pisé courtyard villa with an emerald zellige lap pool, date palms, and crisp geometric shadow lines', placement: 'center' },
      { text: 'a Sedona red-rock integrated horizontal glass-and-sandstone modern residence cantilevered cleanly over desert canyon terrain at civil dusk', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a Singapore Good Class tropical glass-and-travertine bungalow house surrounded by mirror-still koi moats and lush rain-tree foliage', placement: 'center' },
      { text: 'an Omani Muscat contemporary desert-cliff white-marble and bronze mashrabiya coastal villa overlooking calm sapphire Gulf waters', placement: 'left' },
      { text: 'a Provençal restored honey-limestone bastide country house with manicured lavender courtyard, centuries-old plane trees, and stone lap pool', placement: 'center' },
      { text: 'a Bordeaux contemporary blackened-basalt and starphire-glass vineyard house cantilevered cleanly over terraced estate vines at golden hour', placement: 'right', lightingGroup: 'specifiedSky' },
      { text: 'a Cotswolds modern-heritage honey-stone and bronze-framed glass barn conversion house with a sunken water garden and sculpted yew hedges', placement: 'left' },
      { text: 'a Tuscan hillside contemporary limestone-and-terracotta estate house framed by a cypress avenue, infinity pool, and rolling golden hills', placement: 'center' },
      { text: 'a Portuguese Comporta contemporary cabanas house crafted from weathered pine, whitewashed masonry, and sandy dune boardwalks with a plunge pool', placement: 'right' },
      { text: 'a Belgian Flemish minimalist handmade-brick and dark-oak country manor house with a serene reed-lined natural swimming pond at twilight', placement: 'left', lightingGroup: 'specifiedSky' },
      { text: 'a South African Cape Town Clifton multi-level glass-and-granite cliffside villa cascading between giant coastal boulders above a calm bay', placement: 'right' },
      { text: 'an Australian Sydney Harbour sandstone-and-concrete waterfront house with a cantilevered glass living box and natural rock tidal pool', placement: 'left' },
      { text: 'a Geneva lakeside ultra-minimalist white-concrete and low-iron glass residence with a symmetrical black reflection pool and manicured lawn', placement: 'center' },
      { text: 'a flagship $75M billionaire peninsula estate combining monolithic fluted Roman travertine, floating glass pavilions, a 30-meter infinity pool, and a private yacht pier', placement: 'right' }
    ])
  }
];

// Prostorni detalji menjaju način snimanja već opisane scene.
const SCENE_DETAIL = [
  'with the main silhouette clearly legible against its immediate surroundings',
  'with subtle tonal separation from foreground to background',
  'with the most descriptive surface held in critical focus',
  'with a measured sense of scale and a level frame',
  'with overlapping forms separated by viewpoint and careful focus'
];

const LANDSCAPE_DETAIL = [
  'with the landform closest to the camera giving a clear sense of scale',
  'with the horizon placed clear of the defining silhouette',
  'with legible layers of distance in the existing terrain',
  'with the viewpoint aligned to the natural contours of the site',
  'with tonal separation between the nearest textures and the distant landscape'
];

const BUILDING_DETAIL = [
  'with the complete exterior and roofline readable against its own site',
  'with the facade depth legible at each change of plane',
  'with consistent scale at openings and realistic structural support',
  'with wall-to-ground junctions clearly visible in the foreground',
  'with the main elevation and its returning side both readable in perspective'
];

const ROOM_DETAIL = [
  'photographed from inside the room with the interior filling the frame',
  'framed from an interior corner so the floor and ceiling planes establish the scale',
  'seen from within the room at normal standing eye level',
  'with the joinery and the meeting of adjacent interior planes in clear view',
  'with the camera inside the threshold and the room itself as the foreground subject'
];

const WATER_DETAIL = [
  'with a natural reduction in contrast over the actual submerged viewing distance',
  'with the outline of the animal clear against the surrounding water',
  'with realistic underwater scale and fine suspended particles',
  'with the near flank in focus and the water column receding softly behind',
  'with subtle refraction at the edge of the animal and a clean line of sight'
];

const CATEGORY_ENVIRONMENTS = {
  'luxury-car-parts-brakes-seats-lights': [
    'installed natively on the vehicle inside a pitch-black architectural showroom where the right side dissolves into pure non-reflective black void',
    'mounted in its authentic position on the vehicle inside a dark studio bay with an unobstructed matte-black right half and crisp floor reflection below',
    'fitted cleanly onto the vehicle inside a minimalist dark automotive vault with zero background clutter and pure empty darkness across the right side',
    'captured on the vehicle inside an ultra-clean private collector garage where the entire right half of the frame remains seamless pitch-black negative space',
    'mounted on the stationary luxury vehicle inside a controlled dark optical studio with pure unobstructed black space across the right half'
  ],
  'luxury-watches': [
    'nested inside an unmarked handcrafted walnut collector presentation box lined with rich warm amber velvet',
    'resting on a tailored cushion of luminous golden-amber silk inside a bespoke unmarked watch case',
    'displayed inside a dark piano-lacquered watch chest with plush cognac-amber suede lining and brushed brass hinges',
    'poised on a sculpted pillow of crushed amber velvet set upon a dark Nero Marquina marble boutique counter',
    'housed inside a bespoke leather-bound collector case lined with warm saffron-amber micro-suede'
  ],
  'diamonds-jewelry': [
    'nested inside an unmarked handcrafted jewelry presentation box lined with rich warm amber velvet',
    'resting on a sculpted cushion wrapped in golden-amber silk inside a bespoke high-jewelry collector case',
    'displayed inside an ornate dark-wood jewelry chest with plush amber satin lining and zero logos',
    'poised on a tailored pillow of rich amber velvet atop a polished dark marble boutique vitrine',
    'housed neatly inside an unmarked luxury jewelry box lined with warm cognac-amber suede'
  ],
  'obsidian-24k-gold-vault': [
    'set against a pure velvet-black studio void with clean matte-black negative space across the left half for luxury UI typography',
    'resting on a mirror-black obsidian plane fading seamlessly into unobstructed #05070B dark negative space on the left',
    'suspended inside a pitch-black optical studio chamber engineered for high-contrast dark-mode hero headers',
    'emerging from smooth dark charcoal-to-black tonal gradients with wide uncluttered copy space on the left',
    'framed inside a controlled dark luxury studio with crisp gold specular separation and pure black negative space'
  ],
  'cyan-optics-obsidian-prisms': [
    'set against a pure #05070B pitch-black studio void with wide unobstructed dark negative space on the left for SaaS and AI hero headlines',
    'resting on a sculpted matte-black basalt plane dissolving smoothly into clean dark negative space across the left half',
    'captured in a dark optical research chamber with zero background clutter and crisp cyan refraction trails',
    'emerging from deep velvety obsidian shadow planes tailored for modern widescreen UI overlays',
    'mounted on a mirror-dark anodized surface with expansive dark negative space on the left third'
  ],
  'hero-pozadine-obsidian-prism': [
    'suspended in an infinite pitch-black studio void with smooth gradient falloff and clean left negative space',
    'set against a deep matte obsidian dark-mode canvas engineered for high-contrast website hero overlays',
    'floating inside a dark architectural optical chamber with pure #05070B black negative space on the left',
    'emerging from deep velvety shadow planes with mirror-smooth dark liquid surface reflections',
    'framed in a widescreen dark editorial studio with clean asymmetric negative space for headlines'
  ],
  'smoke-and-gold-leaf-mask': [
    'against a seamless dark charcoal portrait studio cyclorama with clean atmospheric separation',
    'inside a minimalist low-key editorial studio with deep obsidian shadow gradations',
    'against a matte slate-black backdrop that isolates every wisp of smoke and gold leaf glint',
    'framed inside a quiet dark fine-art studio with clean negative space around the silhouette',
    'captured against a smooth non-reflective dark studio wall with subtle depth falloff'
  ],
  'bioluminescent-porcelain-portrait': [
    'inside a moody low-key portrait studio with a soft dark charcoal backdrop so the blue bioluminescence glows naturally',
    'set against a dimly lit classical gallery shadow plane with smooth tonal depth',
    'captured in an intimate dark portrait studio with creamy out-of-focus background falloff',
    'framed against a muted obsidian-grey backdrop emphasizing fine skin and porcelain micro-cracks',
    'set within a quiet dark-toned studio space with subtle atmospheric separation'
  ],
  'human-scale-surrealism': [
    'inside a refined low-key editorial portrait studio with smooth dark slate tonal depth',
    'set against soft out-of-focus dark plaster gallery walls with clean subject separation',
    'captured against a matte charcoal backdrop highlighting fine epidermal and optical textures',
    'framed inside a minimalist dark-toned studio with gentle shadow roll-off',
    'set against a muted warm-charcoal linen backdrop with shallow depth of field'
  ],
  'submerged-venetian-palazzo': [
    'in the crystal-clear turquoise waters of the Venetian lagoon with natural seabed sand and historic stone pilings',
    'partially beneath calm Adriatic coastal water where a crisp waterline divides the submerged arches from the open sky',
    'along a flooded historic stone canal with natural marine particles and clear underwater visibility',
    'in tranquil shallow Mediterranean water where sunlight dances across submerged marble steps',
    'resting in clear coastal lagoon water splitting underwater frescoed walls from sunlit Gothic stone above'
  ],
  'infinite-library-of-aerogel': [
    'inside a monumental multi-story architectural archive hall receding into cool atmospheric mist',
    'within a vast brutalist reading atrium with soaring translucent galleries and suspended walkways',
    'along endless stepped archive corridors with floating dust motes and serene spatial depth',
    'inside a cavernous contemporary museum library with towering monolithic columns',
    'within an expansive architectural hall dissolving into a pale misty vanishing point'
  ],
  'ferrofluid-sculpture': [
    'isolated against a dark studio backdrop with the supporting plane visible at the base',
    'in a controlled dark optical laboratory with a clean reflection directly beneath the fluid',
    'framed against deep black with the magnetic peak pattern filling the focal plane',
    'in a dark scientific photography studio with a low viewpoint along the fluid peaks',
    'with clean separation between the magnetic sculpture and the dark field behind it'
  ],
  'frozen-strawberry-micro-scan': [
    'inside a sub-zero cryogenic chamber with faint cold vapor and a clean pitch-black laboratory backdrop',
    'mounted on a chilled dark anodized specimen stage inside an optical macro research studio',
    'inside a frosted cryo-preservation cell with clean dark background separation',
    'isolated on a cold matte-black laboratory plate surrounded by delicate freezing mist',
    'set inside a precision botanical cryogenics studio with deep velvet-black depth behind'
  ],
  'natgeo-bbc-wildlife': [
    'in its untouched wild natural habitat with authentic wilderness terrain and creamy telephoto background compression',
    'surrounded by raw unspoiled wilderness scenery under authentic seasonal weather conditions',
    'deep within a remote protected natural reserve with zero human structures visible',
    'within its native ecosystem with undisturbed habitat visible around the animal',
    'on location in the wild with natural atmospheric distance and layered horizon depth'
  ],
  'marine-underwater-life': WATER_DETAIL,
  'underwater-cafes-sunken-worlds': [
    'on a sunlit sandy ocean floor with gentle currents, tiny reef fish, and natural underwater depth haze',
    'submerged in clear coastal turquoise water where surface sunbeams reach the sunken terrace',
    'resting on a coral-rimmed seabed amidst drifting marine particles and warm waterproof lamp glow',
    'set on a quiet sandy reef floor with natural blue-green underwater color absorption in the distance',
    'nestled on the seabed beneath shimmering water-surface caustics'
  ],
  'extreme-weather-sky': LANDSCAPE_DETAIL,
  'futuristic-architecture': BUILDING_DETAIL,
  'luxury-fragrances-spirits': [
    'on a dark walnut display surface with warm ambient light receding into soft blur',
    'on a honed black marble console with a quiet background behind the glass',
    'on a travertine display ledge with a soft architectural highlight along its edge',
    'on a leather-inlaid oak counter with a smooth out-of-focus background',
    'on a polished stone shelf with low warm light defining its outline'
  ],
  'ancient-abandoned-sanctuaries': LANDSCAPE_DETAIL,
  'night-automotive-urban': SCENE_DETAIL,
  'nature-seasons-rivers': LANDSCAPE_DETAIL,
  'surreal-fantasy-worlds': SCENE_DETAIL,
  'unusual-luxury-collisions': SCENE_DETAIL,
  'cinematic-portraits-glamour': SCENE_DETAIL,
  'unusual-photography': SCENE_DETAIL,
  'womens-eyewear': [
    'resting neatly on a honed white Calacatta marble vanity table beside a folded silk scarf in soft daylight',
    'placed on a tan quilted leather console inside a sunlit luxury grand tourer cabin',
    'set on a travertine cafe table on a sunlit Mediterranean terrace overlooking the sea',
    'displayed on a brushed-brass and cream-suede tray inside a bright optical boutique',
    'resting on a warm oak dressing table beside sheer linen curtains in morning sun'
  ],
  'womens-handbags': [
    'standing upright on a honed travertine plinth inside a sunlit minimalist fashion boutique',
    'resting on a cognac leather armchair inside a bright Parisian Haussmann apartment salon',
    'placed on a polished Calacatta marble console table in a luxury hotel suite foyer',
    'set on a tailored suede bench inside a bespoke walk-in wardrobe with soft daylight',
    'resting on a stone terrace table overlooking a Mediterranean coastal garden'
  ],
  'luxury-home-interiors': ROOM_DETAIL,
  'oceanfront-villas': BUILDING_DETAIL,
  'forest-cabins': ROOM_DETAIL,
  'aviation-yachts': SCENE_DETAIL,
  'gourmet-culinary': [
    'served on a luxuriously set fine-dining table dressed in crisp white damask linen, polished silver flatware, and stemmed crystal wine glasses against a heavily blurred candlelit restaurant background with deep creamy bokeh',
    'presented on a solid dark-walnut Michelin-starred restaurant table with gold-rimmed charger plates, crystal goblets, and a folded linen napkin while the warm dining room behind melts into rich optical blur',
    'arranged on a honed Calacatta marble fine-dining table with brushed-brass cutlery and crystal stemware, backed by an ultra-shallow depth of field turning distant chandelier lights into smooth circular bokeh',
    'set at an opulent European gourmet restaurant table with fine silverware, crystal wine glasses, and warm table-lamp glow against a deeply out-of-focus luxury dining hall',
    'placed on a bespoke dark-oak restaurant table with fine linen, sparkling crystal glassware, and heavily blurred warm ambient restaurant bokeh in the background'
  ],
  'abstract-concepts': SCENE_DETAIL,
  'ai-generated': [
    'displayed in a dark minimalist technology gallery, with the exhibit isolated against the far wall',
    'inside an industrial-design exhibition gallery, lit from a recessed ceiling track',
    'inside a matte-black exhibition gallery with crisp shadow geometry and zero clutter',
    'in a quiet technology gallery, with the viewing angle aligned to the module face',
    'in a dark-toned design gallery, with the exhibit separated from the softly defocused interior'
  ],
  'vila-na-moru': [...BUILDING_DETAIL, 'with residential scale readable at the entrance and each occupied level']
};

const LIGHTING_BY_GROUP = {
  portraitAmbient: [
    'with the available room light shaping the figure in three dimensions',
    'lit with soft fill on the shadow side and a clean subject outline',
    'with a restrained edge highlight separating the figure from the background',
    'with gentle shadow transitions retaining the texture of the clothing',
    'with a directional key and natural falloff into the specified room',
    'with a quiet pool of light around the subject and natural tonal depth'
  ],
  stillLifeWarm: [
    'lit with a broad warm side source to delineate the glass volume',
    'with a narrow rim highlight tracing the vessel contour',
    'with soft transmitted light revealing the color of the liquid',
    'with controlled dark reflections outlining the glass edges',
    'with a diffused strip reflection running cleanly along the glass',
    'with a gentle warm key and restrained fill preserving the shape of the vessel'
  ],
  specifiedSky: [
    'under a clean sky at the stated time of day, with the facade exposure balanced against the horizon',
    'under a smooth sky gradient matching the stated hour and geographic setting',
    'with sky brightness and shadow direction consistent with the specified moment',
    'with natural sky fill at the described hour, retaining detail along the roofline',
    'with open-sky reflection on the existing surfaces and an unclipped horizon',
    'with realistic color temperature and ambient contrast for the stated time of day',
    'with the brightness of interior openings balanced against the actual exterior sky',
    'with soft tonal separation at the skyline and no visible shafts of light'
  ],
  available: [
    'exposed for the light already present, retaining texture in its brightest area',
    'with the principal light direction readable in the shape of the shadows',
    'with soft, continuous transitions between lit and shaded surfaces',
    'with the darkest visible detail held above the noise floor',
    'with realistic color separation between lit and shaded areas of the scene',
    'with local contrast kept strongest on the main subject',
    'with a natural decrease in brightness across successive planes',
    'with a gentle highlight shoulder preserving the color of the light source'
  ],
  studioDark: [
    'sculpted by precision grazing studio rim light and crisp specular strip-box reflections',
    'illuminated by controlled low-key chiaroscuro studio lighting with deep velvet blacks and razor-sharp edge highlights',
    'lit by narrow optical spotlighting that ignites surface micro-textures while keeping shadows pure and clean',
    'highlighted by dual asymmetric rim lights and a soft overhead diffused key with smooth tonal roll-off',
    'sculpted by high-contrast Broncolor strobe rim illumination and clean specular catchlights',
    'bathed in dramatic dark-studio directional key light with crisp micro-contrast and zero spill on the black background',
    'lit by warm-and-cool precision edge lighting separating the visible surface contours from deep shadow',
    'illuminated by a focused optical beam grazing the subject contours with tightly controlled highlights'
  ],
  daylight: [
    'lit by a broad daylight source with gentle edge shadows',
    'with soft directional daylight revealing the surface finish',
    'with a measured daylight fill and realistic contact shadows',
    'with natural side light creating delicate separation at the edges',
    'with the main exposure balanced for both sunlit and shaded detail',
    'with diffused daylight preserving local color and fine textures',
    'with clear neutral sky fill in the shadows and restrained highlights',
    'with soft reflected daylight shaping the subject without a hard glare'
  ],
  // ČISTO ARHITEKTONSKO SVETLO ZA 50 VILA I KUĆA (NULA "BOŽJIH SNOPOVA" IZ OBLAKA!)
  architecturalCleanSky: [
    'under clear blue-hour skylight balanced against warm residential interior lighting, with a smooth sky gradient',
    'under low golden-hour sunlight casting crisp structural shadows beneath a clear natural sky',
    'in clear mid-morning daylight with balanced facade highlights and natural sky fill',
    'at civil dusk with a smooth cobalt-to-amber horizon and quiet light in the occupied rooms',
    'in soft daylight beneath high thin clouds, with gentle tonal roll-off across the existing facade',
    'in early-morning sidelight revealing the actual wall finishes under a clean open sky',
    'under clear late-afternoon sky with exterior detail and shaded openings held in a balanced exposure',
    'at twilight beneath a cloudless sky with restrained residential lighting and soft shadows at the ground'
  ],
  night: [
    'illuminated by crisp active LED vehicle light signatures, reflected light from the specified road, and cool nocturnal sky fill',
    'lit by dramatic nocturnal urban rim reflections gliding across wet asphalt and mirror-gloss bodywork',
    'bathed in deep blue-hour nightfall ambient light balanced with glowing white headlights and crimson-red LED taillights',
    'sculpted by subtle nocturnal reflections following the existing bodywork curves',
    'highlighted by nocturnal architectural grazing light and vivid wet-pavement specular reflections',
    'lit by cool nocturnal fill with restrained highlights across metallic paint and carbon weave'
  ],
  underwater: [
    'lit by shimmering downward sunbeams piercing crystal-clear water and projecting dancing caustic light networks',
    'illuminated by natural sub-surface solar rays filtering through turquoise water with authentic depth attenuation',
    'bathed in crisp underwater god-rays and glowing caustic ripples across stone, sand, and marine textures',
    'highlighted by angled midday sun shafts cutting deep through clear water',
    'lit by balanced natural surface light refraction and warm underwater ambient glow with fine suspended particles',
    'sculpted by radiant aquatic caustics and natural depth-dependent light gradients'
  ],
  culinary: [
    'illuminated by warm directional side-window light paired with soft candlelit amber bokeh in the background',
    'lit by diffused warm restaurant key lighting that accentuates appetizing glaze sheen and crisp culinary micro-texture',
    'bathed in intimate Michelin dining-room ambiance with soft warm rim highlights on crystal glassware and porcelain',
    'sculpted by natural soft north-light fill and golden background chandelier bokeh orbs',
    'highlighted by clean editorial gastronomy lighting with luminous specular glints on sauces and silverware',
    'lit by warm low-glare overhead pin-spot lighting for crisp main-dish focus against a softly glowing blurred room'
  ],
  cryoLab: [
    'backlit by cold clinical fiber-optic illumination revealing translucent cellular structure and sparkling frost crystals',
    'sculpted by crisp icy-blue and neutral-white macro rim strobes against a pitch-black cryo chamber',
    'illuminated by precision cross-polarized optical lab lighting igniting every microscopic ice dendrite',
    'lit by a narrow cold collimated light beam highlighting sub-zero vapor and crystalline hoarfrost edges',
    'highlighted by high-speed macro flash freezing delicate frost needles in tack-sharp clarity'
  ]
};

const OPTICS_BY_GROUP = {
  macro: [
    'Shot on Phase One IQ4 150MP, Schneider Kreuznach 120mm LS Macro, razor-sharp focal plane, authentic micro-contrast, zero plastic smoothing',
    'Shot on Hasselblad H6D-100c, HC Macro 120mm II, true optical refraction, crisp specular roll-off, unedited commercial master',
    'Shot on Phase One IQ4 150MP, 80mm Schneider Kreuznach, precision studio focus, natural micro-grain',
    'Shot on Hasselblad X2D 100C, XCD 90V, medium-format tonal depth, tack-sharp edge fidelity, zero synthetic gloss',
    'Shot on Leica SL2-S, APO-Macro-Elmarit-TL 60mm ASPH, apochromatic clarity, zero chromatic aberration',
    'Shot on Fujifilm GFX 100 II, GF 120mm R LM OIS WR Macro, 100MP medium-format resolution, crisp surface micro-texture'
  ],
  architectural: [
    'Shot on Phase One IQ4 150MP technical camera, Rodenstock 32mm HR Digaron-W tilt-shift lens (+8mm vertical rise), perfectly plumb verticals',
    'Shot on ALPA 12 MAX with Phase One IQ4 150MP back, Rodenstock 23mm HR Digaron-S tilt-shift, rectilinear 2-point architectural lock',
    'Shot on Fujifilm GFX 100 II, GF 30mm f/5.6 T/S tilt-shift lens, zero-keystone architectural perspective precision, deep shadow detail',
    'Shot on Cambo WRS-1600 with Phase One IQ4 150MP digital back, Schneider 28mm XL lens, monumental spatial clarity',
    'Shot on Hasselblad X2D 100C, XCD 25V wide-angle prime, edge-to-edge architectural sharpness, natural highlight roll-off',
    'Shot on Leica S3 Medium Format, Super-Elmar-S 24mm ASPH, crisp architectural micro-detail, authentic stone and timber patina'
  ],
  telephoto: [
    'Shot on Sony Alpha 1, FE 400mm GM OSS, tack-sharp eye and fur detail, creamy telephoto background compression',
    'Shot on Nikon Z9, Nikkor Z 400mm TC VR S, crisp wildlife micro-texture, authentic National Geographic color science',
    'Shot on Canon EOS R5 Mark II, RF 300mm L IS USM, razor-sharp subject isolation, natural breath and snow particles',
    'Shot on RED V-Raptor 8K VV, Canon CN20x50 cine-telephoto, BBC Earth documentary realism, organic highlight roll-off',
    'Shot on Sony Alpha 1, FE 200-600mm G at 400mm, crisp natural wilderness framing, authentic feather and fur fidelity'
  ],
  portrait: [
    'Shot on Arri Alexa 65, 85mm Prime DNA lens, cinematic shallow depth of field, authentic skin pores and fine vellus hair, Kodak Portra 400 tonal warmth',
    'Shot on Hasselblad X2D 100C, XCD 80mm, medium-format portrait separation, natural epidermal texture, creamy optical bokeh',
    'Shot on Leica SL2-S, APO-Summicron-SL 90mm ASPH, razor-sharp iris catchlights, apochromatic skin-tone fidelity, zero plastic retouching',
    'Shot on Zeiss Otus 85mm Apo Planar, sculpted highlight transitions, tack-sharp focal plane',
    'Shot on Fujifilm GFX 100 II, GF 110mm R LM WR, medium-format portrait micro-contrast, velvety background falloff'
  ],
  culinary: [
    'Shot on Hasselblad H6D-100c, HC 100mm wide open, razor-sharp focus on main dish and both side dishes, heavily blurred luxury restaurant background with creamy circular bokeh',
    'Shot on Phase One IQ4 150MP, Schneider 110mm LS, shallow depth of field melting the dining room into rich bokeh, appetizing culinary micro-texture',
    'Shot on Canon EOS R5, RF 85mm L USM, extreme creamy background blur, tack-sharp focus across plated main course and two side accompaniments',
    'Shot on Leica SL2-S, APO-Summicron-SL 90mm ASPH, velvety out-of-focus restaurant interior, crisp specular highlights on glaze and crystal stemware',
    'Shot on Fujifilm GFX 100 II, GF 110mm R LM WR, medium-format shallow depth of field, deeply blurred candlelit dining hall behind, authentic food texture',
    'Shot on Sony Alpha 1, FE 85mm GM, ultra-smooth background bokeh orbs, crisp focus on plated dish and two gourmet sides'
  ],
  universal: [
    'Shot on Phase One IQ4 150MP, 80mm Schneider Kreuznach, razor-sharp focal plane, natural organic grain',
    'Shot on Hasselblad X2D 100C, XCD 55V, linear medium-format color science, authentic material reflectivity, zero synthetic smoothing',
    'Shot on Leica SL2-S, APO-Summicron-SL 50mm ASPH, edge-to-edge optical clarity, natural specular highlights, authentic micro-texture',
    'Shot on Arri Alexa 65, 50mm Prime DNA lens, cinematic depth of field, ProRes 4444XQ dynamic range, natural optical bokeh',
    'Shot on Fujifilm GFX 100 II, GF 80mm R WR, 100MP medium-format latitude, smooth highlight roll-off, unretouched editorial realism',
    'Shot on Sony Alpha 1, FE 50mm GM, crisp contact shadows, true-to-life material grain'
  ]
};

const META_BY_CATEGORY = {
  'luxury-car-parts-brakes-seats-lights': [
    '[Meta Tokens: installed automotive component, faithful material grain, empty pitch-black right half]',
    '[Meta Tokens: authentic panel and trim junctions, precise edge definition, clean left-side crop]',
    '[Meta Tokens: concours finish, controlled specular separation, uncluttered black negative space on the right]'
  ],
  'night-automotive-urban': [
    '[Meta Tokens: mirror-gloss metallic bodywork + glossy woven carbon-fiber aero trim, glowing LED headlights and taillights, wet asphalt reflections, zero anomalies]',
    '[Meta Tokens: Leica SL2-S nocturnal automotive, spotless metallic clearcoat, exposed glossy carbon accents, active LED light signatures]',
    '[Meta Tokens: zero panel defects, high-gloss metallic flake + carbon fiber weave, crisp nocturnal highlights, unedited commercial master]'
  ],
  'luxury-watches': [
    '[Meta Tokens: unmarked dial, crisp hand edges, realistic crystal refraction, horological macro fidelity]',
    '[Meta Tokens: case micro-grain, measured specular roll-off, warm amber lining, zero logos]',
    '[Meta Tokens: mechanical watch proportions, clear strap-to-case junctions, true metal reflectivity, zero dial text]'
  ],
  'diamonds-jewelry': [
    '[Meta Tokens: faithful gemstone geometry, controlled facet highlights, jewelry-scale macro contrast, zero logos]',
    '[Meta Tokens: internal gemstone refraction, tactile presentation lining, natural contact shadows, zero watermarks]'
  ],
  'obsidian-24k-gold-vault': [
    '[Meta Tokens: mirror-polished black obsidian, 24K gold rim caustics, clean left UI negative space, PhaseOne IQ4 150MP]',
    '[Meta Tokens: liquid black chrome BRDF, suspended 24K gold micro-dust, dark-mode hero backdrop, zero banding, zero text]'
  ],
  'cyan-optics-obsidian-prisms': [
    '[Meta Tokens: borosilicate optical glass IOR 1.52, electric cyan & cobalt caustics, black obsidian base, clean left SaaS UI space]',
    '[Meta Tokens: razor-sharp crystal fins, subsurface cyan dispersion, pure #05070B negative space, zero banding, zero text]'
  ],
  'hero-pozadine-obsidian-prism': [
    '[Meta Tokens: optical glass dispersion, liquid obsidian chrome, emerald-violet caustics, dark-mode UI negative space]',
    '[Meta Tokens: borosilicate prism refraction, black liquid silk BRDF, PhaseOne IQ4 150MP optics, pure #05070B blacks]'
  ],
  'gourmet-culinary': [
    '[Meta Tokens: luxury fine-dining table setting, main course + two distinct gourmet side dishes, heavy creamy background bokeh]',
    '[Meta Tokens: shallow depth of field, fine damask linen & crystal stemware, two plated side accompaniments, appetizing natural sheen]'
  ],
  'vila-na-moru': [
    '[Meta Tokens: rectilinear two-point perspective, clean sky without light shafts, legible building footprint, photographic material detail]',
    '[Meta Tokens: architectural editorial plate, balanced facade exposure, realistic shadow depth, clean sky gradient]',
    '[Meta Tokens: plumb verticals, faithful local materials, believable residential scale, clean unbranded exterior]'
  ],
  default: [
    '[Meta Tokens: authentic surface micro-texture, natural light falloff, zero synthetic smoothing]',
    '[Meta Tokens: physically consistent reflections, controlled micro-contrast, true optical depth, commercial print master]',
    '[Meta Tokens: faithful local color, clean shadow separation, unretouched editorial fidelity]'
  ]
};

const CLEAN_FINISH_DIRECTIVE =
  'Clean commercial master photograph in authentic physical context with zero text, zero typography, zero logos, zero watermarks, and zero UI overlays';

const BATCH_LIMIT = 10;
// POVEĆANO SA 5.000 NA 10.000 UNIKATNIH PROMPTOVA ZA SVIH 50 KOMBINACIJA LUKSUZNIH VILA I KUĆA!
const TARGET_UNIQUE_PROMPTS = 10000;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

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
            <circle
              cx="220"
              cy="220"
              r="204"
              fill="none"
              stroke="rgba(56, 189, 248, 0.22)"
              strokeWidth="1.2"
              strokeDasharray="6 10 24 10"
            />
            <circle
              cx="220"
              cy="220"
              r="182"
              fill="none"
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth="1"
            />
            <circle
              cx="220"
              cy="220"
              r="158"
              fill="none"
              stroke="rgba(56, 189, 248, 0.34)"
              strokeWidth="2.5"
              strokeDasharray="70 35 15 35"
            />
            <circle
              cx="220"
              cy="220"
              r="134"
              fill="none"
              stroke="rgba(251, 191, 36, 0.24)"
              strokeWidth="1.5"
              strokeDasharray="40 25"
            />
            <circle
              cx="220"
              cy="220"
              r="112"
              fill="none"
              stroke="rgba(56, 189, 248, 0.28)"
              strokeWidth="1.2"
            />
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

// Jednoznačno ime kategorije otvara njen katalog. Za slobodan naslov
// prepoznate reči biraju samo optiku i RAW profil, nikada drugi motiv.
const SERBIAN_LATIN = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z',
  и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c',
  ч: 'c', џ: 'dz', ш: 's', đ: 'dj'
};

function titleKey(title) {
  return title.toLowerCase()
    .replace(/[а-яђјљњћџđ]/gu, letter => SERBIAN_LATIN[letter] || letter)
    .normalize('NFD').replace(/\p{M}/gu, '')
    .trim().replace(/^\d+[.)]\s+/, '').replace(/\s+/g, ' ');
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
  ['ferrofluid-sculpture', /\b(?:ferofluid\w*|ferrofluid\w*)\b/],
  ['obsidian-24k-gold-vault', /\b(?:opsidijan\w*|obsidian|prizm\w*|prism\w*)\b/],
  ['ai-generated', /\b(?:procesor\w*|cip|chip|processor|compute core|hardver\w*)\b/],
  ['womens-eyewear', /\b(?:naocar\w*|sunglasses|eyewear)\b/],
  ['womens-handbags', /\b(?:torb\w*|tasn\w*|handbag\w*|clutch|tote)\b/],
  ['cinematic-portraits-glamour', /\b(?:portret\w*|portrait\w*|lice|woman|man|zena|devojk\w*|muskar\w*)\b/],
  ['marine-underwater-life', /\b(?:podvod\w*|underwater|pastrmk\w*|trout|shark|ajkul\w*|hobotnic\w*|octopus)\b/],
  ['natgeo-bbc-wildlife', /\b(?:medved\w*|leopard\w*|tigar|tigra|lisic\w*|wildlife|bear|tiger|fox|whale|kit|kita)\b/],
  ['forest-cabins', /\b(?:kolib\w*|brvnar\w*|cabin|chalets?)\b/],
  ['vila-na-moru', /\b(?:vil[aeu]|vilom|villas?|villu|kuc[aeu]|kucom|chaletu|chalet|rezidencij\w*|residence|houses?|mansions?)\b/],
  ['aviation-yachts', /\b(?:jaht\w*|yacht\w*|superyacht\w*|avion\w*|mlaznjak\w*|jets?|aircraft)\b/],
  ['luxury-fragrances-spirits', /\b(?:parfem\w*|perfume|flacon|fragrance|decanter|dekanter\w*)\b/],
  ['gourmet-culinary', /\b(?:biftek\w*|steak\w*|wagyu|gourmet|risotto|rizoto|jastog\w*|lobster|dezert\w*|dessert\w*|jelo)\b/]
];

const TITLE_OPTICS = {
  architectural: 'Keep perspective and scale consistent with the vantage point in the description. Preserve straight structural lines where they occur.',
  macro: 'Place critical focus on the defining surface. Resolve small changes in texture, with physically plausible falloff beyond the focal plane.',
  telephoto: 'Keep the principal subject sharply resolved. Use the long lens to separate near and distant planes naturally.',
  portrait: 'Hold the main point of interest in critical focus. Let the transition to softer detail follow the actual subject distance.',
  culinary: 'Place the focal plane through the principal detail and preserve its natural color, surface finish and volume.',
  universal: 'Keep the principal subject clearly resolved, with natural perspective and a gradual transition through the focal plane.'
};

function categoryForTitle(key, fallback) {
  // The first named subject leads, e.g. a watch on a yacht and a yacht with a clock.
  const subjectKey = key.replace(/\b(?:u|tokom|pred|za vreme) (?:plav\w*|zlatn\w*) sat(?:a|u)?\b/g, ' ')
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
  const exif = EXIF_BY_OPTICS_GROUP[category.opticsGroup];
  const meta = META_BY_CATEGORY[category.id] || META_BY_CATEGORY.default;
  const templates = RAW_PREFIX_TEMPLATES[category.rawGroup];
  const total = category.subjects.length * environments.length * lights.length *
    optics.length * exif.length * meta.length;
  let stride = 7927;
  while (gcd(stride, total) !== 1) stride += 2;
  return { category, environments, lights, optics, exif, meta, templates, total, stride };
}

const PROFILES = new Map(CATEGORIES.map(category => [category.id, makeProfile(category)]));

function selectShot(category, index) {
  const profile = PROFILES.get(category.id);
  const cursor = ((index + 1) * profile.stride) % profile.total;
  let remaining = cursor;
  // Isti redosled permutacije, optike i RAW šablona kao u originalnom V10.
  const takeIndex = count => {
    const value = remaining % count;
    remaining = Math.floor(remaining / count);
    return value;
  };
  const metaIndex = takeIndex(profile.meta.length);
  const exifIndex = takeIndex(profile.exif.length);
  const lightIndex = takeIndex(profile.lights.length);
  const environmentIndex = takeIndex(profile.environments.length);
  const subjectIndex = takeIndex(category.subjects.length);
  const opticsIndex = takeIndex(profile.optics.length);
  const subject = category.subjects[subjectIndex];
  const lights = subject.lightingGroup ? LIGHTING_BY_GROUP[subject.lightingGroup] : profile.lights;
  const template = profile.templates[(index + opticsIndex) % profile.templates.length];
  const digits = 1040 + ((index * 137 + cursor) % 8950);
  const optics = profile.optics[opticsIndex];
  return {
    profile, subject, template, preferredPrefix: template(String(digits)),
    optics, cameraLens: optics.split(', ').slice(0, 2).join(', '),
    exif: profile.exif[exifIndex], environment: profile.environments[environmentIndex],
    light: lights[lightIndex], meta: profile.meta[metaIndex],
    post: POST_PIPELINE_TAGS[(index + lightIndex) % POST_PIPELINE_TAGS.length]
  };
}

function allocateRawPrefixes(shots) {
  // Zadrži prvu pojavu svake originalne oznake, uključujući one kasnije u seriji.
  // Samo ponovljena puna oznaka dobija slobodan broj uz isti šablon i ekstenziju.
  const reserved = new Set(shots.map(shot => shot.preferredPrefix));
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


// Opisi osvetljenja i materijala uključuju se samo kada su izričito navedeni u naslovu.
const TITLE_DETAILS = [
  [/\b(?:u (?:gustoj )?magli|pod velom magle|in (?:the |thick |dense )?(?:fog|mist)|fog-shrouded|mist-shrouded)\b/, 'In the mist, reduce contrast with distance while keeping the nearest contours legible.'],
  [/\b(?:pod snegom|na snegu|prekriven\w* snegom|zavejan\w*|snow[- ]covered|in the snow|freshly fallen snow)\b/, 'Resolve delicate variations in the snow without clipping its brightest whites.'],
  [/\b(?:na kisi|posle kise|po kisi|in the rain|after (?:the )?rain|rain[- ]soaked)\b/, 'Let the wet surfaces reflect only the light and forms present in this scene.'],
  [/\b(?:nocu|u ponoc|nocni kadar|at night|at midnight|after dark|nighttime)\b/, 'Retain dark ambient values in the night exposure and keep bright edges from blooming.'],
  [/\b(?:plavi sat|plavom satu|plavog sata|blue[- ]hour)\b/, 'Maintain the short tonal range of blue hour, with cool ambient fill in the shadow planes.'],
  [/\b(?:od stakla|optick\w* stakl\w*|staklen\w* fasad\w*|optical glass|smoked glass|glass (?:panel|facade|sphere|prism|bottle)s?)\b/, 'Separate reflections on the glass surface from light transmitted through its thickness.'],
  [/\b(?:na (?:\w+ )?somotu|od somota|on (?:\w+ )?velvet|velvet (?:lining|cushion))\b/, 'Resolve the direction of the velvet pile where grazing light changes its tone.'],
  [/\b(?:od zlata|(?:18k|24k)[ -]gold|(?:rose|white|yellow) gold|gold (?:case|band|bezel)|zlatn\w* (?:kucist\w*|narukvic\w*))\b/, 'Keep the gold color in the reflected midtones while the brightest speculars approach the color of the source.'],
  [/\b(?:ugljenicn\w* vlak\w*|karbonsk\w* vlak\w*|carbon[- ]fiber|carbon[- ]fibre)\b/, 'Keep the carbon weave continuous where the surface curves away from the camera.']
];

function detailsForTitle(title) {
  const key = titleKey(title);
  if (/\b(?:bez|nema|nije|nisu|izostavi|iskljuci|no|not|without|exclude|excluding)\b/.test(key)) return '';
  return TITLE_DETAILS.filter(([pattern]) => pattern.test(key))
    .slice(0, 2).map(([, detail]) => detail + ' ').join('');
}

const TITLE_META = '[Meta Tokens: faithful scale, natural optical falloff, realistic highlight transitions, continuous surface detail]';

function formatShot(shot, rawPrefix, title, freeTitle) {
  const { category } = shot.profile;
  if (freeTitle) {
    // Never feed a stock subject, setting, time of day or placement into a free title.
    const exposure = shot.exif.split(', ').slice(0, 3).join(', ');
    const kelvin = shot.exif.match(/(?:White Balance|WB): (\d+K)/);
    const exif = kelvin ? `${exposure}, WB: ${kelvin[1]}` : exposure;
    const detail = detailsForTitle(title) + TITLE_OPTICS[category.opticsGroup];
    const end = /[.!?…]$/u.test(title) ? '' : '.';
    return `${rawPrefix} ${shot.cameraLens} (${exif}). Editorial commercial photograph depicting the following scene: ${title}${end} ${detail} Keep the specified subjects, their number, the setting and the lighting as described. Preserve material detail through the highlights and shadows. No added lettering, logos, watermarks or interface graphics. ${shot.post}. ${TITLE_META}`;
  }
  const { subject } = shot;
  const setting = subject.setting ? `, ${subject.setting}` : '';
  const optics = subject.opticalFinish ? `${shot.cameraLens}, ${subject.opticalFinish}` : shot.optics;
  const composition = resolveCompositionClause(subject.placement, category.id);
  return `${rawPrefix} ${optics} (${shot.exif}). Editorial ultra-realistic commercial photograph of ${subject.text}${setting}, ${shot.environment}, ${shot.light}, ${shot.post}. ${composition}. ${CLEAN_FINISH_DIRECTIVE}. ${shot.meta}`;
}

function buildCategoryPrompts(selectedCategory, titles = []) {
  const profile = PROFILES.get(selectedCategory.id);
  const count = titles.length || Math.min(TARGET_UNIQUE_PROMPTS, profile.total);
  const shots = Array.from({ length: count }, (_, index) => {
    const title = titles[index];
    if (!title) return selectShot(selectedCategory, index);
    const key = titleKey(title);
    const namedCategory = TITLE_CATEGORIES.get(key);
    const category = namedCategory || categoryForTitle(key, selectedCategory);
    return { ...selectShot(category, index), title, freeTitle: !namedCategory };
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
      prompt: formatShot(shot, prefix, shot.title, shot.freeTitle)
    };
  });
}

export default function V10PromptGenerator() {
  const [selectedCategoryId, setSelectedCategoryId] = useState('vila-na-moru');
  const [titleInput, setTitleInput] = useState('');
  const [singleIndex, setSingleIndex] = useState(0);
  const [jumpValue, setJumpValue] = useState('1');
  const [viewMode, setViewMode] = useState('single');
  const [copiedKey, setCopiedKey] = useState(null);
  const [exportBanner, setExportBanner] = useState('');
  const [reactorSurge, setReactorSurge] = useState(false);
  const timers = useRef({});
  const copyRequest = useRef(0);

  const selectedCategoryObj = PROFILES.get(selectedCategoryId).category;
  const titles = useMemo(() => titleInput.split(/\r\n?|\n/u)
    .map(line => line.trim()).filter(Boolean), [titleInput]);
  const activePool = useMemo(() => buildCategoryPrompts(selectedCategoryObj, titles),
    [selectedCategoryObj, titles]);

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

  const copyToClipboardSafe = async (text, key) => {
    const request = ++copyRequest.current;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      // Some embedded previews allow only the selection-based clipboard path.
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
    const content = activePool.map(item =>
      `${item.index}. ${item.title || item.category}\n${item.prompt}`
    ).join('\n\n');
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
    setSingleIndex(viewMode === 'batch'
      ? Math.max(0, batchOffset - BATCH_LIMIT)
      : (singleIndex - 1 + activePool.length) % activePool.length);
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

  const handleJumpCommit = value => {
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
    copyToClipboardSafe(currentBatch.map(item => item.prompt).join('\n\n'), `batch-${batchOffset}`);
  };

  const countForm = new Intl.PluralRules('sr-RS').select(activePool.length);
  const countLabel = { one: 'PROMPT', few: 'PROMPTA', other: 'PROMPTOVA' }[countForm];

  const selectedCategoryNumber =
    CATEGORIES.findIndex(category => category.id === selectedCategoryId) + 1;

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
        {/* CENTRALNA ZONA GENERATORA */}
        <main className="flex-1 flex flex-col items-center px-4 sm:px-8 lg:px-12 pt-7 pb-12">
          <header className="w-full max-w-[780px] flex flex-col items-center text-center mb-7">
            <h1 className="text-2xl sm:text-3xl md:text-[34px] font-black tracking-[0.14em] uppercase bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 bg-clip-text text-transparent drop-shadow-[0_2px_20px_rgba(251,191,36,0.22)]">
              VISIONARY FACTORY V10
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 text-xs">
              <span className="px-3 py-1.5 rounded-full bg-slate-900/95 border border-cyan-500/35 text-cyan-300 font-mono font-semibold">
                {activePool.length.toLocaleString('sr-RS')} {countLabel}
              </span>

              <span className="px-3 py-1.5 rounded-full bg-slate-900/95 border border-slate-700/80 text-amber-300/90 font-medium">
                RAW PREFIKS (.3FR / .EXR / .DNG) + EXIF
              </span>

              <a
                href="/goran-exif"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black tracking-wider uppercase shadow-[0_0_24px_rgba(251,191,36,0.5)] hover:shadow-[0_0_32px_rgba(251,191,36,0.8)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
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
            </div>
          </header>

          <div className="w-full max-w-[680px] space-y-5">
            {/* Srpska labela + Dropdown */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label
                  htmlFor="v10-category-select"
                  className="text-xs font-medium text-slate-400"
                >
                  Izaberi kategoriju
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
                onChange={event => {
                  setTitleInput(event.target.value);
                  resetSelection();
                }}
                aria-describedby="v10-title-help"
                placeholder="Npr. Šumska vila pod snegom u plavi sat"
                className="block w-full rounded-xl bg-[#0b1018] border border-slate-700 focus:border-cyan-400 focus:outline-none px-4 py-3 text-sm text-slate-100"
              />
              <p id="v10-title-help" className="px-1 text-xs text-slate-400">
                Jedan naslov po redu, jedan prompt po naslovu. Prazno polje koristi motive iz izabrane kategorije.
              </p>
            </div>

            {/* Dva glavna dugmeta u redu */}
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
                <span>GENERIŠI (PO 10)</span>
              </button>
            </div>

            {/* Toolbar red sa brzim skokom na broj prompta levo i navigacijom desno */}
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

                {viewMode === 'single' ? (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                    <span>Prompt #</span>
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
                    <span>od {activePool.length.toLocaleString('sr-RS')}</span>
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
                  title="Sledeći"
                  className="w-9 h-9 rounded-lg bg-[#16120e] hover:bg-amber-500/20 border border-amber-400/60 text-amber-300 flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.18)] transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Fokusirani prikaz 1 primera prompta sa cijan-narandžastim okvirom */}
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

            {/* Prikaz serije po 10 promptova */}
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

        {/* DESNI SIDEBAR PANEL SA POKAZNOM SLIKOM KOJA SE MENJA PO KATEGORIJI */}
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
