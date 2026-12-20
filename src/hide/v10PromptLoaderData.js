// ============================================================================
// FAJL: src/hide/v10PromptLoaderData.js
// Visionary Factory V10 — 350 IP-Safe Themes + Deep Combinatorial Optical/EXIF Engine
// ============================================================================
import {
  resolveEffectivePosition,
  getFramingDirective,
  filterAnglesForPosition,
  sanitizeFramingConflicts,
  formatPositionBadge
} from './v10SubjectFraming';

export const HIDDEN_LOADER_VAULT_ROUTE = '/goran-loader';
export const STORAGE_KEY = 'v10_prompt_vault_350themes_v4';
export const LEGACY_STORAGE_KEYS = [
  'v10_prompt_vault_100themes_v3',
  'v10_prompt_vault_100themes_v2',
  'v10_prompt_vault_items_v1'
];

export const ASPECT_RATIO_OPTIONS = [
  { value: '--ar 16:9', label: '16:9 (Widescreen / 4K)' },
  { value: '--ar 3:1', label: '3:1 (Ultra-Panoramic Banner / Hero Strip)' },
  { value: '--ar 21:9', label: '21:9 (Ultrawide Cinema)' },
  { value: '--ar 2:1', label: '2:1 (Univisium / Web Hero)' },
  { value: '--ar 4:1', label: '4:1 (Super-Panoramic Billboard)' },
  { value: '--ar 9:16', label: '9:16 (Vertical Reels / Stories)' },
  { value: '--ar 1:1', label: '1:1 (Square Studio)' },
  { value: '--ar 4:5', label: '4:5 (Editorial Portrait)' },
  { value: '--ar 5:4', label: '5:4 (Large Format Print)' },
  { value: '--ar 3:2', label: '3:2 (35mm Full-Frame Classic)' },
  { value: '--ar 2:3', label: '2:3 (Vertical Editorial 35mm)' },
  { value: '--ar 4:3', label: '4:3 (Medium Format Digital)' },
  { value: '--ar 3:4', label: '3:4 (Vertical Medium Format)' },
  { value: '--ar 1:2', label: '1:2 (Tall Vertical Totem)' },
  { value: '--ar 1:3', label: '1:3 (Ultra-Tall Vertical Skyscraper)' },
  { value: '--ar 16:9 --raw', label: '16:9 + Midjourney --raw' },
  { value: '--ar 3:1 --raw', label: '3:1 + Midjourney --raw' },
  { value: '', label: 'Bez --ar oznake (Čist tekst)' }
];

export const CAMERA_PROFILES = {
  phase_one: {
    shortLabel: 'Phase One IQ4 150MP • .IIQ',
    makeFile: (n) => `P1_${String(10000 + ((n * 37) % 89989)).padStart(5, '0')}.IIQ`,
    sensorCall: 'Phase One IQ4 150MP RAW, IIQ 16 Large 16-bit uncompressed RAW sensor data',
    exifDict: 'PhaseOne:CameraModelName=XF IQ4 150MP; PhaseOne:IIQVersion=IIQ 16 Large; PhaseOne:SensorResolution=150MP; MakerNote=Phase One'
  },
  hasselblad: {
    shortLabel: 'Hasselblad X2D 100C • .3FR',
    makeFile: (n) => `HASSELBLAD_${String(10000 + ((n * 43) % 89989)).padStart(5, '0')}.3FR`,
    sensorCall: 'Hasselblad X2D 100C DNG, 3FR native 16-bit medium-format RAW capture',
    exifDict: 'Make=HASSELBLAD; Hasselblad:CameraModelName=X2D 100C; Hasselblad:Sensor=medium format; Hasselblad:CaptureSequence=single frame'
  },
  sony_a7rv: {
    shortLabel: 'Sony ILCE-7RM5 / A1 • .ARW',
    makeFile: (n) => `_DSC${String(10000 + ((n * 53) % 89989)).padStart(5, '0')}.ARW`,
    sensorCall: 'Sony A1 & Alpha α7R V full-frame ARW RAW capture, lifelike surface micro-detail',
    exifDict: 'Make=SONY; Sony:CameraModelName=ILCE-7RM5; FileType=ARW; Sony:FocusMode=AF-S; Sony:ImageStabilization=active'
  },
  canon_r5: {
    shortLabel: 'Canon EOS R5 II • .CR3',
    makeFile: (n) => `IMG_${String(10000 + ((n * 29) % 89989)).padStart(5, '0')}.CR3`,
    sensorCall: 'Canon EOS R5 Mark II CR3 14-bit RAW capture, authentic material fidelity',
    exifDict: 'Make=Canon; Canon:CameraModelName=EOS R5 Mark II; FileType=CR3; Canon:PictureStyle=Neutral; FirmwareVersion=original'
  },
  canon_cr2: {
    shortLabel: 'Canon 14-Bit RAW • .CR2',
    makeFile: (n) => `IMG_${String(10000 + ((n * 31) % 89989)).padStart(5, '0')}.CR2`,
    sensorCall: 'Canon CR2 RAW original camera negative, unprocessed sensor capture, natural photographic detail',
    exifDict: 'Make=Canon; Model=Canon EOS 5DS R; FileType=CR2 RAW; CameraProfile=embedded manufacturer profile'
  },
  nikon_z8: {
    shortLabel: 'Nikon Z8 / Z9 • .NEF',
    makeFile: (n) => `DSC_${String(10000 + ((n * 47) % 89989)).padStart(5, '0')}.NEF`,
    sensorCall: 'Nikon Z8 & Z9 lossless compressed 14-bit NEF RAW capture, high-dynamic-range natural textures',
    exifDict: 'Make=NIKON CORPORATION; Model=NIKON Z8; FileType=NEF; Nikon:LensType=NIKKOR Z; Nikon:PictureControl=Neutral'
  },
  leica_m11: {
    shortLabel: 'Leica M11 / Q3 60MP • .DNG',
    makeFile: (n) => `L100${String(10000 + ((n * 23) % 89989)).padStart(5, '0')}.DNG`,
    sensorCall: 'Leica M11 & Q3 60MP DNG 1.6 full-resolution sensor readout, restrained realistic color',
    exifDict: 'Make=Leica Camera AG; Model=Leica M11; FileType=DNG; MakerNote=Leica; DriveMode=single frame'
  },
  fuji_gfx: {
    shortLabel: 'Fujifilm GFX100 II • .RAF',
    makeFile: (n) => `GFX_${String(10000 + ((n * 41) % 89989)).padStart(5, '0')}.RAF`,
    sensorCall: 'Fujifilm GFX100 II medium-format 16-bit RAF RAW capture, authentic tonal transitions',
    exifDict: 'Make=FUJIFILM; FUJIFILM:CameraModelName=GFX100 II; FileType=RAF; FUJIFILM:FilmMode=PROVIA; FUJIFILM:DynamicRange=100'
  },
  apple_proraw: {
    shortLabel: 'iPhone 15 Pro Max • ProRAW .DNG',
    makeFile: (n) => `IMG_${String(10000 + ((n * 19) % 89989)).padStart(5, '0')}-ProRAW.DNG`,
    sensorCall: 'Apple ProRAW DNG mobile RAW capture, realistic tonal detail and unretouched texture',
    exifDict: 'EXIF:Make=Apple; EXIF:Model=iPhone 15 Pro Max; EXIF:LensModel=24mm f/1.78; EXIF:ISOSpeedRatings=ISO 50; Apple:Software=iOS Camera'
  },
  apple_heic: {
    shortLabel: 'iPhone 15 Pro • .HEIC',
    makeFile: (n) => `IMG_${String(10000 + ((n * 17) % 89989)).padStart(5, '0')}.HEIC`,
    sensorCall: 'natural handheld iPhone HEIF capture, automatic exposure, subtle phone-camera sharpening',
    exifDict: 'EXIF:Make=Apple; EXIF:Model=iPhone 15 Pro; EXIF:ExposureProgram=Program AE; EXIF:WhiteBalance=Auto; EXIF:Flash=No Flash'
  },
  dji_mavic: {
    shortLabel: 'DJI Mavic 3 Pro • .DNG',
    makeFile: (n) => `DJI_${String(10000 + ((n * 33) % 89989)).padStart(5, '0')}.DNG`,
    sensorCall: 'DJI Mavic 3 Pro Hasselblad aerial DNG RAW capture, crisp horizon clarity',
    exifDict: 'Make=DJI; Model=Mavic 3 Pro; FileType=DNG; GPSAltitude=45m; ColorSpace=sRGB'
  },
  cinema_dpx: {
    shortLabel: '10-Bit Log DPX • ECN-2 500T',
    makeFile: (n) => `REEL01_${String(10000 + ((n * 61) % 89989)).padStart(5, '0')}.DPX`,
    sensorCall: '10-bit log DPX sequence, ECN-2 500T motion-picture negative 4K scan',
    exifDict: 'CaptureFormat=10-bit log DPX; SensorReadout=full-aperture open gate; WhiteBalance=neutral film-scan'
  }
};

export const PRO_ROTATION_KEYS = [
  'phase_one', 'hasselblad', 'sony_a7rv', 'canon_r5', 'nikon_z8', 'leica_m11', 'fuji_gfx'
];

export const OPTICS_PROFILES = {
  macro_120: {
    lensDesc: '120mm f/4 optical 1:1 focus-stacked macro prime lens, razor-sharp micro-geometry',
    exif: 'EXIF:FocalLength=120mm; EXIF:FNumber=f/4.0; EXIF:ISOSpeedRatings=ISO 64; EXIF:ExposureTime=1/160 sec; FocusMode=AF-S; FocusDistance=0.35m; EXIF:Flash=No Flash; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  prime_85: {
    lensDesc: '85mm f/2 commercial telephoto prime lens, crisp subject separation and creamy optical bokeh',
    exif: 'EXIF:FocalLength=85mm; EXIF:FNumber=f/2.0; EXIF:ISOSpeedRatings=ISO 100; EXIF:ExposureTime=1/500 sec; MeteringMode=Multi-segment; FocusMode=AF-S; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  prime_50: {
    lensDesc: '50mm f/4 reference standard prime lens (RF 50mm / FE 50mm F1.2 GM stopped down), zero distortion',
    exif: 'EXIF:FocalLength=50mm; EXIF:FNumber=f/4.0; EXIF:ISOSpeedRatings=ISO 100; EXIF:ExposureTime=1/250 sec; WhiteBalance=Daylight; EXIF:Flash=No Flash; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  tiltshift_24: {
    lensDesc: '24mm f/5.6 architectural tilt-shift prime lens, perfectly plumb vertical lines, edge-to-edge clarity',
    exif: 'EXIF:FocalLength=24mm; EXIF:FocalLengthIn35mmFormat=24mm; EXIF:FNumber=f/5.6; EXIF:ISOSpeedRatings=ISO 100; EXIF:ExposureTime=1/125 sec; Orientation=Horizontal normal; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  tele_600: {
    lensDesc: '600mm f/4 super-telephoto prime lens, high-speed tracking freeze, authentic optical compression',
    exif: 'EXIF:FocalLength=600mm; EXIF:FNumber=f/4.0; EXIF:ISOSpeedRatings=ISO 400; EXIF:ExposureTime=1/2000 sec; ImageStabilization=enabled; DriveMode=single frame; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  dusk_35: {
    lensDesc: '35mm f/2.8 wide-editorial prime lens, controlled low-light specular highlights',
    exif: 'EXIF:FocalLength=35mm; EXIF:FNumber=f/2.8; EXIF:ISOSpeedRatings=ISO 800; EXIF:ExposureTime=1/125 sec; MeteringMode=Multi-segment; WhiteBalance=Auto; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  },
  leica_28: {
    lensDesc: '28mm f/2 APO-Summicron prime lens, natural environmental depth and crisp micro-contrast',
    exif: 'EXIF:FocalLength=28mm; EXIF:FNumber=f/2.0; EXIF:ISOSpeedRatings=ISO 200; EXIF:ExposureTime=1/320 sec; Software=direct camera output, no retouching; EXIF:ColorSpace=sRGB; unprocessed sensor capture'
  }
};

// 20 OPTICAL COMBINATIONS (18+ REQUIRED) FOR DEEP CATEGORY-ADAPTED VARIATION
export const OPTICAL_COMBOS_20 = [
  { key: 'schneider_120_f56', desc: 'Schneider Kreuznach 120mm LS f/5.6 macro prime with focus-stacked plane precision', exifAdd: 'FocalLength=120mm; FNumber=f/5.6; ISO=50; Shutter=1/125s' },
  { key: 'rodenstock_32_f8', desc: 'Rodenstock HR Digaron-W 32mm f/8 rectilinear technical lens with zero edge distortion', exifAdd: 'FocalLength=32mm; FNumber=f/8.0; ISO=64; Shutter=1/60s' },
  { key: 'hasselblad_90v_f25', desc: 'Hasselblad XCD 90mm f/2.5V medium-format prime delivering creamy falloff and crisp micro-contrast', exifAdd: 'FocalLength=90mm; FNumber=f/2.5; ISO=64; Shutter=1/400s' },
  { key: 'hasselblad_38v_f4', desc: 'Hasselblad XCD 38mm f/4V wide-normal prime capturing organic spatial geometry', exifAdd: 'FocalLength=38mm; FNumber=f/4.0; ISO=100; Shutter=1/250s' },
  { key: 'zeiss_otus_55_f28', desc: 'Zeiss Otus 55mm f/2.8 apochromatic reference prime with zero chromatic fringing', exifAdd: 'FocalLength=55mm; FNumber=f/2.8; ISO=64; Shutter=1/320s' },
  { key: 'zeiss_otus_85_f2', desc: 'Zeiss Otus 85mm f/2.0 telephoto prime isolating razor-sharp highlights against smooth bokeh', exifAdd: 'FocalLength=85mm; FNumber=f/2.0; ISO=100; Shutter=1/500s' },
  { key: 'leica_apo_50_f2', desc: 'Leica APO-Summicron-M 50mm f/2.0 ASPH resolving sub-millimeter edge texture', exifAdd: 'FocalLength=50mm; FNumber=f/2.0; ISO=64; Shutter=1/640s' },
  { key: 'leica_apo_35_f28', desc: 'Leica APO-Summicron-SL 35mm f/2.8 wide editorial prime with restrained realistic color', exifAdd: 'FocalLength=35mm; FNumber=f/2.8; ISO=200; Shutter=1/200s' },
  { key: 'sony_gm_135_f28', desc: 'Sony FE 135mm f/2.8 GM short-telephoto compression lens with silky background separation', exifAdd: 'FocalLength=135mm; FNumber=f/2.8; ISO=100; Shutter=1/800s' },
  { key: 'sony_gm_50_f18', desc: 'Sony FE 50mm f/1.8 GM stopped-down precision prime with pinpoint specular bokeh', exifAdd: 'FocalLength=50mm; FNumber=f/1.8; ISO=100; Shutter=1/1000s' },
  { key: 'canon_ts_24_f56', desc: 'Canon TS-E 24mm f/5.6L II tilt-shift perspective-control lens with plumb architectural verticals', exifAdd: 'FocalLength=24mm; FNumber=f/5.6; ISO=100; Shutter=1/125s' },
  { key: 'canon_ts_90_f4', desc: 'Canon TS-E 90mm f/4.0L macro tilt-shift studio lens aligning oblique focal planes', exifAdd: 'FocalLength=90mm; FNumber=f/4.0; ISO=100; Shutter=1/200s' },
  { key: 'nikkor_400_f28', desc: 'NIKKOR Z 400mm f/2.8 TC super-telephoto prime freezing kinetic motion with crisp compression', exifAdd: 'FocalLength=400mm; FNumber=f/2.8; ISO=320; Shutter=1/2500s' },
  { key: 'nikkor_600_f4', desc: 'NIKKOR Z 600mm f/4.0 TC expedition super-telephoto prime resolving distant fine detail', exifAdd: 'FocalLength=600mm; FNumber=f/4.0; ISO=400; Shutter=1/3200s' },
  { key: 'fuji_gf_110_f28', desc: 'Fujinon GF 110mm f/2.8 R LM medium-format prime with velvety tonal transitions', exifAdd: 'FocalLength=110mm; FNumber=f/2.8; ISO=80; Shutter=1/400s' },
  { key: 'fuji_gf_23_f56', desc: 'Fujinon GF 23mm f/5.6 R LM WR ultra-wide architectural prime with edge-to-edge crispness', exifAdd: 'FocalLength=23mm; FNumber=f/5.6; ISO=100; Shutter=1/100s' },
  { key: 'arri_dna_65_t2', desc: 'ARRI Prime DNA 65mm T2.0 large-format cinema glass with organic highlight roll-off', exifAdd: 'FocalLength=65mm; Aperture=T2.0; ISO=400; Shutter=1/96s' },
  { key: 'cooke_anamorphic_75', desc: 'Cooke Anamorphic/i 75mm T2.8 cinema prime delivering subtle horizontal flare and dimensional depth', exifAdd: 'FocalLength=75mm; Aperture=T2.8; ISO=320; Shutter=1/120s' },
  { key: 'schneider_80_f4', desc: 'Schneider Kreuznach 80mm LS f/4.0 leaf-shutter commercial prime synced for ultra-clean studio flash', exifAdd: 'FocalLength=80mm; FNumber=f/4.0; ISO=50; Shutter=1/1000s' },
  { key: 'voigtlander_65_macro', desc: 'Voigtländer 65mm f/3.5 APO-Lanthar macro prime capturing crisp metallic and crystalline micro-edges', exifAdd: 'FocalLength=65mm; FNumber=f/3.5; ISO=64; Shutter=1/250s' }
];

export const COLOR_PHYSICS_PROFILES = {
  aces_pbr: 'ACEScg scene-linear workflow, physically based microfacet roughness, natural sensor noise, no denoise, direct camera output',
  caustics_metal: '16-bit linear DNG tonal latitude, spectral path-traced caustics, anisotropic brushed-metal reflections, focus breathing at close focus',
  arri_polarizer: 'ARRI LogC4 highlight roll-off, polarizer-controlled reflections, edge sharpness falloff, natural sensor noise, no denoise',
  davinci_gi: 'DaVinci Wide Gamut Intermediate, multi-bounce global illumination, volumetric light extinction, neutral film-scan white balance',
  kodak_2383: 'Kodak 2383 print-film curve, ECN-2 500T negative 4K scan, subtle longitudinal chromatic aberration, rich shadow density',
  prepress_museum: 'prepress proof, no visible text, museum documentation photograph, neutral film-scan white balance, accurate surface materiality',
  editorial_raw: 'editorial outtake, unretouched, natural sensor noise, no denoise, subtle longitudinal chromatic aberration, authentic lens falloff'
};

// 28 DISTINCT FRAMING ANGLES & PERSPECTIVES (25+ REQUIRED)
export const ANGLES = [
  'low three-quarter hero composition emphasizing sculptural mass',
  'precision straight-on commercial frontal framing with monumental symmetry',
  'dramatic side-lit chiaroscuro angle exaggerating three-dimensional surface relief',
  'intimate close-focus macro perspective with razor-thin optical depth of field',
  'wide editorial composition balanced with generous clean negative space',
  'elevated 45-degree collector showcase perspective revealing layered geometry',
  'ground-level upward hero angle magnifying presence and architectural stature',
  'poised eye-level optical axis framing with authentic documentary proportion',
  'dynamic diagonal leading-line perspective guiding focus across the primary silhouette',
  'compressed telephoto vantage point flattening distant atmospheric planes cleanly',
  'grazing surface-skimming oblique angle highlighting sub-millimeter micro-contours',
  'overhead orthographic top-down composition revealing geometric craft symmetry',
  'golden-ratio left-third placement opening expansive breathing room on the right',
  'golden-ratio right-third placement opening clean editorial negative space on the left',
  'low-horizon monumental perspective anchoring the subject against atmospheric depth',
  'waist-level medium-format studio view with unhurried rectilinear clarity',
  'three-plane foreground-framed vantage point creating immersive optical depth',
  'pure profile silhouette framing sculpted by a crisp continuous rim highlight',
  '1-point rectilinear architectural perspective with razor-plumb vertical geometry',
  '2-point oblique architectural perspective showing dual illuminated elevations',
  'intimate tactile inspection vantage point revealing fine hand-finished bevels',
  'sweeping low tracking-dolly angle capturing subtle kinetic energy and poise',
  'shallow-focus rack-plane perspective locking crystal clarity onto the core focal point',
  'elevated high-angle expedition descent viewpoint capturing environmental scale',
  'turntable-level gallery plinth perspective isolating clean sculptural form',
  'wide-angle panoramic vista composition balancing foreground materiality and horizon',
  'tight architectural detail crop isolating precision junctions and material contrasts',
  'off-center asymmetric campaign framing designed for clean flagship visual hierarchy'
];

// 24 DISTINCT LIGHTING & ATMOSPHERE SCENARIOS (20+ REQUIRED)
export const LIGHTING_SCENARIOS = [
  'bathed in crisp blue-hour twilight with cool 6500K sky glow and subtle warm bounce',
  'illuminated by low golden-hour directional sunlight carving elongated sculptural shadows',
  'lit by calibrated overhead Broncolor commercial softboxes with precision black negative fill',
  'carved by a single chiaroscuro shaft of light piercing dark velvet shadows and faint dust motes',
  'under rain-slicked nocturnal ambient light reflecting crisp amber and slate highlights',
  'diffused through high-altitude overcast alpine daylight with silky specular roll-off',
  'sculpted by a continuous overhead linear LED light blade defining razor-sharp rim contours',
  'veiled in delicate early-morning mist diffusing cool silver dawn radiance',
  'balanced between warm 2700K recessed tungsten accents and deep indigo dusk atmosphere',
  'struck by a dramatic storm-break sunbeam slicing cleanly through dark atmospheric clouds',
  'presented under focused museum gallery fiber-optic spots with velvety shadow falloff',
  'animated by refracted prismatic caustic light streaks dancing across dark reflective surfaces',
  'grazed by crisp silver moonlight accentuating raw mineral pores and metallic edges',
  'warmed by low polar sunrise light skimming horizontally across tactile textures',
  'framed by split warm-amber key light and cool-steel rim separation in low-key tone',
  'kissed by soft post-rain humid sky reflections giving surfaces authentic damp sheen',
  'bathed in neutral north-facing studio window daylight with zero harsh artificial glare',
  'glowing in warm hearth-like amber candlelight contrasted by deep obsidian shadows',
  'illuminated by clean high-key architectural daylight with nuanced shadow micro-contrast',
  'backlit by a crisp atmospheric rim halo separating every contour from the dark backdrop',
  'accented by precision pin-spot micro-illumination revealing hidden interior craftsmanship',
  'washed in late-afternoon terracotta warmth fading into cool slate-blue shadows',
  'lit by refracted turquoise coastal water caustics shimmering across polished planes',
  'shrouded in tranquil nocturnal haze catching understated silver-blue edge reflections'
];

// CATEGORY STYLES WITH 12 ENVIRONMENTS & 24 MICRO-DETAILS PER GROUP (20+ REQUIRED)
export const GROUP_STYLE = {
  auto: {
    defaultCam: 'sony_a7rv',
    altCam: 'nikon_z8',
    defaultOptics: 'prime_85',
    macroOptics: 'macro_120',
    defaultPhysics: 'arri_polarizer',
    opticalPool: [0, 2, 4, 5, 8, 9, 11, 12, 16, 17, 18, 19],
    envs: [
      'on a snow-lined high alpine mountain pass overlooking glacial peaks',
      'inside a dark architectural concrete studio bay with precision overhead light blades',
      'on rain-soaked black asphalt reflecting crisp horizon highlights',
      'inside a moody brutalist concrete tunnel with subtle recessed linear glow',
      'on a damp European coastal cliff highway overlooking deep slate ocean water',
      'parked in an ultra-minimalist private concrete collector garage vault',
      'on a freshly misted motorsport pit lane apron at first light',
      'inside an aerodynamic wind-tunnel testing chamber with matte charcoal floors',
      'on a wet volcanic-basalt highland road surrounded by swirling mountain fog',
      'in front of a cantilevered glass-and-limestone modern architectural pavilion',
      'on polished wet dark slate courtyard pavers beneath overcast skies',
      'along a winding Dolomite stone-walled mountain switchback road'
    ],
    microDetails: [
      'microscopic 2x2 twill carbon-fiber resin weave depth with authentic clearcoat sheen',
      'heat-cycled purple-and-gold titanium oxidation gradients along hand-laid TIG welds',
      'fine ceramic brake dust settling naturally inside cross-drilled rotor cooling vanes',
      'spherical rain droplets beaded by high surface tension across satin metallic clearcoat',
      'precision CNC billet milling toolpaths catching grazing directional specular light',
      'hand-stitched aniline leather grain showing natural pores and taut contrast thread',
      'micro-perforated charcoal Alcantara suede nap catching subtle directional fibers',
      'anodized satin-titanium hex fasteners with machined chamfered edges',
      'anti-reflective faceted optical projector lenses revealing internal micro-prisms',
      'warm convective heat shimmer rising subtly above glowing carbon-ceramic discs',
      'razor-crisp panel gap tolerances framing flush aerodynamic louver fins',
      'forged marbled carbon-composite flake structure shifting under polarized light',
      'knurled machined-aluminum rotary switchgear catching fine metallic highlights',
      'matte sintered brake pad backing plate texture beside vented caliper pistons',
      'fine asphalt aggregate grit clinging realistically to semi-slick tire shoulders',
      'subtle wind-swept water spray mist trailing off aerodynamic diffuser strakes',
      'gold thermal foil heat-shield crinkle texture lining the mid-engine bay bulkhead',
      'brushed Inconel header tubing displaying subtle crystalline heat patina',
      'deep liquid metallic flake suspension glowing beneath multi-layer clearcoat',
      'hand-chamfered open-gate titanium shifter turret with hairline mechanical polish',
      'tactile diamond-quilted bolster stitching casting micro-shadows along seams',
      'translucent smoked sapphire glass lens edge refracting internal LED filaments',
      'laser-sintered titanium suspension upright showing fine lattice engineering geometry',
      'natural tire-rubber micro-marbling and faint road dust along lower carbon splitters'
    ]
  },
  horology: {
    defaultCam: 'phase_one',
    altCam: 'hasselblad',
    defaultOptics: 'macro_120',
    macroOptics: 'macro_120',
    defaultPhysics: 'caustics_metal',
    opticalPool: [0, 2, 4, 5, 6, 11, 14, 18, 19],
    envs: [
      'resting on fractured Nero Marquina black marble with fine calcite veining',
      'poised above matte volcanic obsidian amidst whisper-thin studio mist',
      'in a zero-dust Swiss haute horlogerie macro optical bench',
      'set upon dark brushed-slate stone with subtle mirror reflection',
      'framed inside an architectural smoked-glass collector vitrine',
      'resting on a hand-planed dark walnut master watchmaker workbench',
      'positioned on wet black basalt catching delicate caustic reflections',
      'against a deep anthracite velvet horological display cushion',
      'balanced over raw honed travertine stone with clean geometric shadows',
      'suspended above polished optical black mirror glass with subtle glare',
      'nested beside precision brass calipers on an oiled leather bench mat',
      'resting atop split-face dark granite under calibrated gallery spots'
    ],
    microDetails: [
      'hand-beveled mirror-polished anglage edges along openworked movement bridges',
      'microscopic flame-blued steel screw heads seated cleanly in recessed jewel sinks',
      'concentric circular perlage graining milled across the lower brass mainplate',
      'parallel Côtes de Genève striping catching shifting anisotropic light bands',
      'translucent crimson synthetic ruby pivot bearings seated in solid gold chatons',
      'oscillating free-sprung gold balance wheel with microscopic timing weights',
      'precision involute gear teeth showing fine vertical satin wheel-polishing',
      'anti-reflective domed sapphire crystal edge refracting faint cyan rim sheen',
      'linear vertical satin brushing contrasting against razor-sharp mirror lug chamfers',
      'engine-turned clous-de-Paris guilloché pyramid facets catching micro-highlights',
      'authentic Widmanstätten crystalline iron-meteorite crosshatch mineral patterns',
      'sparkling copper-flecked deep-blue aventurine glass depth beneath faceted hands',
      'black-polished steel tourbillon upper bridge reflecting pure dark specular light',
      'knurled fluted winding crown teeth showing crisp Swiss CNC edge geometry',
      'micro-sandblasted Grade-5 titanium recess textures framing bright gear trains',
      'diamond-cut faceted dauphine hands with razor-clean central spine ridges',
      'hand-hammered frosted white-gold case flank texture sparkling subtly',
      'tightly wound concentric blued-steel Breguet overcoil hairspring geometry',
      'microscopic ceramic bezel engraving recesses filled with matte platinum dust',
      'hand-sewn matte alligator leather scale pores and waxed linen saddle stitching',
      'forged carbon case marbling revealing layered matte-and-satin resin strata',
      'tiny condensation micro-beads clinging to brushed 904L marine-steel bevels',
      'delicate black-lacquered grand feu enamel depth with liquid mirror tension',
      'polished cathedral gong coils wrapping smoothly around the calibre perimeter'
    ]
  },
  jewelry: {
    defaultCam: 'phase_one',
    altCam: 'hasselblad',
    defaultOptics: 'macro_120',
    macroOptics: 'macro_120',
    defaultPhysics: 'caustics_metal',
    opticalPool: [0, 2, 4, 5, 6, 11, 14, 18, 19],
    envs: [
      'suspended above polished black mirror glass radiating spectral caustic patterns',
      'resting on deep charcoal silk velvet inside a fiber-optic high-jewelry vault',
      'poised on wet black volcanic basalt catching razor-crisp scintillation',
      'displayed atop honed Roman travertine stone with warm sculpted shadows',
      'set on fractured Nero Marquina marble beside delicate light refractions',
      'positioned inside a matte-obsidian museum gemological vitrine',
      'floating over dark slate stone with fine water-surface mirror reflections',
      'cradled on raw dark grey schist rock echoing natural geological origin',
      'resting on smoked optical crystal blocks with layered geometric refractions',
      'presented on an architectural brushed-bronze and velvet salon pedestal',
      'illuminated atop dark wet pebble slate in a private Parisian atelier',
      'set against seamless midnight-charcoal suede with soft rim separation'
    ],
    microDetails: [
      'razor-sharp pavilion and crown facet junctions splitting light into spectral dispersion fire',
      'microscopic hand-formed platinum eagle-claw prongs gripping gemstone girdles seamlessly',
      'seamless micro-pavé diamond gallery rows with invisible beaded metal setting work',
      'deep velvety crystalline internal silk glow within step-cut colored gemstones',
      'prismatic rainbow caustic arcs projected cleanly across dark surrounding stone',
      'mirror-lapped 950 platinum shank reflections showing authentic metallic density',
      'natural trigons and octahedral growth steps across uncut rough diamond crystal faces',
      'rich peacock-green and aubergine orient overtones across Tahitian pearl nacre',
      'hand-brushed satin 24K gold directional grain contrasting with mirror-burnished bevels',
      'microscopic knife-edge platinum gallery wirework beneath articulated diamond links',
      'vivid internal emerald jardin inclusions confirming authentic natural stone origin',
      'translucent liquid-honey shimmer inside faceted imperial gemstone tables',
      'razor-clean emerald-cut step facets creating an infinite hall-of-mirrors reflection',
      'delicate articulated box-clasp micro-hinges engineered into high-jewelry colliers',
      'vivid harlequin color-play flashes shimmering inside black volcanic opal matrix',
      'warm brushed 18K rose-gold interior comfort-fit curves catching soft ambient glow',
      'tiny crystalline water droplets resting beside raw mineral cleavage planes',
      'precision invisible-set baguette channels with zero visible metal dividers',
      'hand-hammered organic 24K gold dimple micro-relief reflecting warm specular pools',
      'crisp starlight scintillation points twinkling along beveled diamond table edges',
      'authentic velvety sapphire color zoning deepening toward the stone culet',
      'sub-millimeter milgrain beaded platinum borders framing vintage geometric silhouettes',
      'fine natural obsidian conchoidal fracture ripples contrasting against polished gold',
      'optical internal total reflection glowing cleanly through flawless crystal depth'
    ]
  },
  mockups: {
    defaultCam: 'hasselblad',
    altCam: 'phase_one',
    defaultOptics: 'tiltshift_24',
    macroOptics: 'prime_50',
    defaultPhysics: 'prepress_museum',
    opticalPool: [1, 3, 4, 6, 7, 10, 15, 18],
    envs: [
      'featuring a 100% pure blank unprinted display surface ready for client mockup placement',
      'with a completely empty clean display face, realistic glass reflections, and plumb architectural geometry',
      'under calibrated gallery illumination with zero visual clutter and clean negative space',
      'inside a prestigious quiet architectural setting with refined material contrast',
      'along a sleek contemporary metropolitan boulevard with authentic surface reflections',
      'within a serene minimalist museum interior with balanced natural daylight',
      'mounted cleanly within a luxury flagship lobby with honed stone surroundings',
      'framed against crisp modern structural steel and architectural concrete planes',
      'positioned inside an executive architectural studio with dark walnut warmth',
      'set within a tranquil sunlit courtyard with diagonal natural shadow geometry',
      'installed cleanly on a modern transit concourse with spotless terrazzo reflections',
      'placed on a flagship limestone retail avenue at refined blue-hour twilight'
    ],
    microDetails: [
      'completely spotless unprinted blank display canvas with subtle matte paper or glass micro-grain',
      'authentic low-iron glass chamfered edge refracting soft green-white optical depth',
      'machined brushed-brass standoff cylinder bolts showing crisp lathe micro-grooves',
      'subtle realistic architectural reflection grazing diagonally across anti-reflective glass',
      'honed Nero Marquina marble pores and delicate matte white mineral veins around the frame',
      'board-formed raw concrete grain showing fine timber impressions and tie-rod recesses',
      'fluted American black walnut vertical slats with warm open-pore satin oil finish',
      'razor-straight anodized matte-black aluminum mitered frame corners with tight seams',
      'soft linear backlit diffusion falloff glowing evenly across the empty white surface',
      'polished terrazzo floor aggregate flecks softly mirroring ambient display luminance',
      'natural diagonal window mullion shadow crossing cleanly across surrounding stone',
      'honed Roman travertine micro-cavities framing the empty mounted presentation zone',
      'brushed Grade-316 stainless steel casing grain showing fine horizontal satin sheen',
      'delicate recessed ceiling spotlight graze accentuating textured mineral wall relief',
      'rain-beaded dark asphalt bokeh reflecting balanced neutral white lightbox glow',
      'spotless full-grain black desk-mat leather grain framing blank unbranded display screens',
      'weathered architectural Corten steel iron-oxide patina contrasting with crisp frame geometry',
      'warm Venetian lime-plaster trowel sheen subtly diffusing gallery illumination',
      'perfectly plumb rectilinear verticals with zero barrel distortion across frame borders',
      'crisp clean negative-space margin preserving effortless client logo or artwork overlay',
      'micro-frosted acrylic edge catching subtle warm ambient studio light transmission',
      'hand-selected book-matched stone slabs behind the clean blank focal surface',
      'subtle natural dust-free glass specular roll-off without distracting hotspots',
      'calibrated neutral white balance ensuring accurate print-proof color fidelity'
    ]
  },
  architecture: {
    defaultCam: 'hasselblad',
    altCam: 'fuji_gfx',
    defaultOptics: 'tiltshift_24',
    macroOptics: 'tiltshift_24',
    defaultPhysics: 'davinci_gi',
    opticalPool: [1, 3, 7, 10, 15, 16, 18],
    envs: [
      'at blue-hour dusk with warm recessed interior lighting glowing against a clean natural twilight sky',
      'bathed in low golden-hour directional sunlight casting crisp geometric architectural shadows',
      'overlooking mirror-calm coastal or mountain water with tranquil atmospheric depth',
      'nested seamlessly into dramatic sculpted natural rock and manicured minimalist landscaping',
      'during crisp silver-grey Nordic morning calm with serene horizontal mist',
      'at warm late-afternoon Mediterranean sun with glowing travertine and cobalt horizon',
      'under crystal-clear high-altitude winter light contrasting warm timber against pure snow',
      'framed by tranquil Zen water courts and sculptural architectural courtyard foliage',
      'high above an out-of-focus twilight metropolitan skyline glowing softly below',
      'bathed in soft post-rain overcast light revealing rich wet stone and timber saturation',
      'surrounded by timeless desert stone contours and serene golden horizon gradients',
      'illuminated from within by warm indirect architectural coves at quiet evening calm'
    ],
    microDetails: [
      'honed limestone ashlar joints aligned with razor-clean architectural shadow reveals',
      'frameless low-iron Starphire glass panels merging interior travertine with horizon views',
      'shou sugi ban charred cedar timber grain revealing deep tactile carbonized texture',
      'book-matched Nero Marquina and Calacatta marble slabs with continuous dramatic veining',
      'mirror-still infinity pool weir edge reflecting crisp architectural roof cantilevers',
      'recessed 2700K linear architectural LED coves grazing textured Venetian lime plaster',
      'hand-patinated satin architectural bronze mullions framing floor-to-ceiling glazing',
      'monolithic board-formed architectural concrete showing subtle authentic mineral patina',
      'fluted dark walnut millwork joinery with seamless shadow-gap recessed pulls',
      'raw honed Roman travertine pore cavities catching warm grazing sunlight',
      'warm Italian bouclé upholstery texture and saddle-stitched leather lounge accents',
      'sculptural continuous plaster balustrade curving cleanly beneath natural skylight glow',
      'delicate water ripples shivering gently across submerged dark-basalt pool tiles',
      'rammed-earth horizontal geological strata layers glowing warm in low sun',
      'unpolished Japanese hinoki cypress wood grain radiating serene organic warmth',
      'carved monolithic natural-stone washbasin or tub with subtle honed sheen',
      'acoustic ribbed midnight suede wall panels absorbing harsh glare gracefully',
      'custom hammered brass architectural hardware catching understated warm speculars',
      'fine gravel raked Zen court geometry contrasting with mirror-black granite water',
      'crisp cantilevered steel soffit edges casting razor-sharp afternoon shadow lines',
      'clean natural atmospheric sky gradient with zero artificial sun-beams or CGI haze',
      'warm linear architectural firepit embers glowing cleanly against cool evening stone',
      'hand-troweled microcement floor continuity reflecting soft indirect daylight',
      'wide-plank smoked European oak herringbone flooring showing rich matte grain'
    ]
  },
  mobility: {
    defaultCam: 'phase_one',
    altCam: 'dji_mavic',
    defaultOptics: 'prime_85',
    macroOptics: 'leica_28',
    defaultPhysics: 'arri_polarizer',
    opticalPool: [2, 3, 5, 7, 8, 12, 14, 16, 17, 18],
    envs: [
      'against calm sapphire Mediterranean waters during warm golden-hour sunset',
      'under dramatic twilight clouds with warm cabin illumination reflecting off wet surfaces',
      'in a pristine alpine or coastal luxury setting with crisp atmospheric perspective',
      'anchored inside a secluded emerald rocky cove beneath towering limestone cliffs',
      'parked on a rain-slicked private executive aviation tarmac at quiet blue hour',
      'cruising smoothly above sunlit stratified mountain cloud decks at high altitude',
      'gliding past translucent sculpted Arctic glacial icebergs in calm polar water',
      'positioned inside a minimalist concrete-and-glass private collector hangar',
      'carving a crystalline turquoise wake across a tranquil deep-blue Nordic fjord',
      'moored beside a sleek stone private marina promenade under warm dusk lights',
      'resting on a crisp snow-covered high-altitude mountain glacier landing pad',
      'gliding across a mirror-calm emerald alpine lake surrounded by misty pines'
    ],
    microDetails: [
      'hand-caulked Burmese teak deck planks showing crisp black seam lines and damp sheen',
      'mirror-fairing marine white hull clearcoat reflecting rippling sapphire sea caustics',
      'hand-stitched cream full-grain aviation leather bolsters with subtle natural creases',
      'high-gloss burled walnut cabin tables reflecting warm sunset light through oval windows',
      'anodized satin-titanium fuselage panel rivets aligned with aerospace precision',
      'frameless curved glass transom pool wall glowing turquoise over ocean swells',
      'varnished Honduran mahogany deck planking with twelve-coat liquid mirror depth',
      'brushed stainless marine cleats and fairleads catching crisp horizon highlights',
      'rain-slicked tarmac mirror reflections doubling warm aircraft airstair illumination',
      'exposed satin carbon-fiber hydrofoil struts cutting cleanly through glass-calm water',
      'warm recessed aviation cabin reading lamps glowing softly against dark suede bulkheads',
      'machined billet aluminum motorcycle cooling fins and TIG-welded titanium headers',
      'subtle aerodynamic rotor tip condensation vapor against crisp cold mountain air',
      'flawless satin-graphite metallic paintwork absorbing harsh glare into smooth gradients',
      'fine ocean spray droplets sparkling in low golden-hour backlight off the bow',
      'knurled solid-brass marine helm throttles and unbranded glass navigation displays',
      'woven cashmere cabin throw and bespoke wool carpet texture underfoot',
      'anti-reflective triple-pane jet cabin glazing framing high-altitude cloud horizons',
      'sculptural flush deck hatches and concealed stainless hinges along clean teak lines',
      'warm underwater transom LED glow illuminating translucent coastal ripples',
      'hand-rubbed saddle leather handlebar grips and stitched custom seat piping',
      'crisp white foaming bow wake contrasting sharply against deep indigo water',
      'polished chrome classic marine windshield stanchions gleaming in crisp sunlight',
      'zero registration tail numbers, zero hull lettering, and 100% unbranded clean livery'
    ]
  },
  wildlife: {
    defaultCam: 'nikon_z8',
    altCam: 'sony_a7rv',
    defaultOptics: 'tele_600',
    macroOptics: 'macro_120',
    defaultPhysics: 'editorial_raw',
    opticalPool: [0, 5, 8, 12, 13, 14, 16, 19],
    envs: [
      'at first golden dawn light with natural cold breath vapor and wild atmospheric depth',
      'amidst dramatic storm-break sunlight piercing untouched remote wilderness habitat',
      'under soft directional overcast natural light revealing every fur strand and feather barb',
      'deep inside a mist-shrouded ancient mountain forest with rain-beaded foliage',
      'across wind-sculpted sub-zero polar snowdrifts under low golden arctic sun',
      'along a rugged high-altitude granite cliff ridge high above swirling valley clouds',
      'surrounded by deep indigo ocean swells exploding into diamond-sharp spray',
      'on a golden sunlit savanna rocky kopje amidst drifting amber dust motes',
      'within a lush rain-drenched tropical cloud forest canopy at quiet twilight',
      'floating suspended inside pitch-black abyssal ocean water lit by natural glow',
      'along a rushing glacial mountain river churning silver mist over mossy stones',
      'on wet black volcanic coastal sands beneath moody silver storm clouds'
    ],
    microDetails: [
      'individual frost-tipped winter guard hairs and dense insulating underfur strands',
      'crystal-sharp amber or emerald iris fibers catching natural sky horizon catchlights',
      'suspended airborne snow powder or ocean water droplets frozen crisp at high shutter speed',
      'intricate interlocking feather barbules showing bronze-and-slate natural iridescence',
      'delicate visible breath vapor curling naturally from nostrils in crisp sub-zero air',
      'weathered authentic battle scars and tactile whisker roots framing noble expressions',
      'rain droplets clinging organically to glistening obsidian fur and mossy bark',
      'translucent turquoise glacial ice striations catching diffused polar backlighting',
      'glistening jewel-toned amphibian skin pores reflecting lush wet rainforest canopy',
      'sculpted muscular tension visible beneath taut wet coat during kinetic motion',
      'rough weathered keratin scale ridges and earth-dusted claws gripping raw stone',
      'delicate bioluminescent filament glow radiating softly through translucent tentacles',
      'fine savanna dust particles illuminated like gold leaf by low backlit sun',
      'crisp wet nose leather micro-texture and damp facial whiskers catching soft rim light',
      'layered ancient volcanic lichen and damp emerald fern fronds in foreground bokeh',
      'sharp water-surface meniscus breaking cleanly around powerful emerging shoulders',
      'subtle wind-ruffled mane and ear-tuft strands backlit by golden horizon glow',
      'authentic wild unposed posture and alert natural gaze without artificial studio polish',
      'microscopic water spray refraction glittering around breached whale pectoral fins',
      'raw pebble-grain hide creases coated in fine ochre desert mineral dust',
      'translucent sun-illuminated wingtip primaries against dark storm cloud depth',
      'natural uneven bark, snow crust, and organic habitat debris grounding authenticity',
      'authentic telephoto optical compression melting distant forest into silky bokeh',
      'unretouched National Geographic field-archive realism with organic sensor grain'
    ]
  },
  relics: {
    defaultCam: 'phase_one',
    altCam: 'leica_m11',
    defaultOptics: 'prime_85',
    macroOptics: 'macro_120',
    defaultPhysics: 'kodak_2383',
    opticalPool: [0, 2, 4, 5, 6, 14, 16, 17, 18, 19],
    envs: [
      'resting on fractured dark volcanic stone inside a chiaroscuro museum archive vault',
      'illuminated by warm flickering torchlight and deep directional architectural shadows',
      'bathed in a single moody shaft of atmospheric light emphasizing centuries-old patina',
      'displayed atop weathered medieval oak timber inside a quiet stone fortress hall',
      'set on honed black slate beneath calibrated museum conservation illumination',
      'emerging from golden dawn mist across ancient weathered sanctuary stonework',
      'resting beside raw linen cloth on a master antiquarian study table',
      'framed inside a serene shadow-rich archaeological gallery with clean backdrop',
      'poised atop wet coastal granite overlooking moody northern fjord fog',
      'presented on aged dark velvet inside a private historical collection vitrine',
      'surrounded by subtle drifting golden dust motes in a vaulted stone chamber',
      'resting on dark basalt blocks catching understated warm amber rim light'
    ],
    microDetails: [
      'authentic centuries-old verdigris bronze oxidation nestled inside chased filigree recesses',
      'thousand-layer swirling pattern-welded Damascus steel ripples revealed by subtle acid etching',
      'hand-hammered 24K antique gold foil showing fine microscopic burnishing marks',
      'luminous molten gold kintsugi repair veins tracing natural fractures across dark marble',
      'weathered authentic battle nicks, tiny scratches, and honest surface erosion along edges',
      'deep cobalt lapis lazuli stone speckles flecked with natural golden pyrite inclusions',
      'multi-layered urushi black Japanese lacquer sheen beside hand-braided silk armor cords',
      'weathered northern oak shield planks with hand-forged iron bosses and worn rim leather',
      'crystalline ancient marble pore patina glowing softly with subsurface skylight warmth',
      'fine braided dark calfskin hilt grip polished smoothly by decades of handling',
      'hand-engraved geometric silver wire inlay completely free of readable words or letters',
      'intricate brass astronomical dial bevels showing soft honey-colored aged tarnish',
      'translucent imperial celadon jade depth revealing delicate carved relief contours',
      'subtle hamon crystalline martensite wave running cleanly along folded steel blade bevels',
      'hand-woven crimson-and-gold brocade metallic threads catching warm candlelit sparkle',
      'flaked volcanic black obsidian conchoidal blade ridges gleaming like dark glass',
      'rich cloisonné garnet cell dividers set into hammered antique gold wire frames',
      'weathered fluted iron plate armor edges showing subtle oil-blued metallurgical patina',
      'rough chiseled ancient granite toolmarks framing refined classical sculptural curves',
      'authentic mineral soil traces lodged realistically inside deep carved stone relief',
      'microscopic wax-polished museum conservation sheen preserving raw historical character',
      'zero readable inscriptions, zero SPQR, zero modern typography or museum labels',
      'rich organic chiaroscuro shadow density echoing timeless Dutch-master lighting',
      'tactile raw forge scale dark texture contrasting with burnished steel cutting bevels'
    ]
  },
  culinary: {
    defaultCam: 'phase_one',
    altCam: 'hasselblad',
    defaultOptics: 'macro_120',
    macroOptics: 'macro_120',
    defaultPhysics: 'aces_pbr',
    opticalPool: [0, 2, 4, 5, 6, 11, 14, 18, 19],
    envs: [
      'plated on handmade matte-black volcanic stoneware atop dark honed slate',
      'presented on a honed Roman travertine Michelin chef counter with soft directional light',
      'set on a dark oiled walnut tasting table amidst warm candlelit restaurant bokeh',
      'resting over cracked black lava stone with subtle rising aromatic steam',
      'displayed on raw unglazed artisanal porcelain against moody charcoal studio depth',
      'positioned beside brushed solid-brass cutlery on dark Belgian linen',
      'captured mid-action above a dark obsidian bar counter with crisp rim light',
      'set upon a chilled bed of crystal-clear hand-chipped ice on dark marble',
      'framed inside an intimate Kyoto kaiseki hinoki-wood counter bathed in warm glow',
      'resting on antique burnished copper and dark slate in a quiet culinary atelier',
      'poised atop polished Nero Marquina marble catching golden amber liquid caustics',
      'against a seamless matte-obsidian culinary studio backdrop with crisp specular separation'
    ],
    microDetails: [
      'glistening dark demi-glace reduction sheen reflecting soft overhead studio strip light',
      'delicate rising wisps of natural warm culinary steam backlit crisply against dark shadow',
      'high-speed frozen amber spirit splash droplets suspended cleanly in mid-air',
      'crystal-clear hand-carved sphere ice refracting warm cognac-gold caustic light',
      'microscopic tiger-striped golden-hazelnut espresso crema micro-bubbles',
      'intricate translucent marbling veins glistening across seared A5 Wagyu crust',
      'razor-thin black Périgord truffle shavings revealing fine cellular mosaic patterns',
      'glistening iridescent Beluga caviar pearls resting cleanly on mother-of-pearl',
      'delicate micro-herb leaf veins holding tiny natural condensation pearls',
      'fine artisanal stoneware glaze speckles and organic kiln-fired ceramic rim texture',
      'blistered golden sourdough crust crumb steam breaking cleanly in grazing light',
      'mirror-gloss tempered dark chocolate ganache reflecting crisp geometric highlights',
      'delicate ascending streams of fine vintage champagne effervescence bubbles',
      'velvety jade matcha micro-foam whisked inside hand-thrown black raku ceramic',
      'glowing white-hot binchotan charcoal embers casting warm underside culinary glow',
      'glossy saffron or coral emulsion droplets beading naturally across matte porcelain',
      'delicate edible 24K gold-leaf flutter resting lightly atop dark culinary silk',
      'fine flaky sea-salt pyramid crystals sparkling under grazing directional rim light',
      'authentic chilled glass condensation streaks tracing down heavy cut-crystal walls',
      'crisp caramelized sugar spun filaments catching pinpoint amber specular sparkles',
      'translucent ruby-red raw sashimi fiber striations brushed lightly with dark soy glaze',
      'zero brand labels, zero bottle text, zero embossed typography on glass or stoneware',
      'appetizing natural color fidelity free of artificial oversaturation or plastic shine',
      'razor-thin focal plane melting surrounding table texture into velvety optical bokeh'
    ]
  },
  botanical: {
    defaultCam: 'phase_one',
    altCam: 'hasselblad',
    defaultOptics: 'macro_120',
    macroOptics: 'macro_120',
    defaultPhysics: 'caustics_metal',
    opticalPool: [0, 2, 4, 5, 6, 11, 14, 18, 19],
    envs: [
      'suspended in serene early-morning mist inside an untouched ancient wilderness',
      'illuminated from behind by low golden dawn rays revealing translucent structure',
      'resting against dark wet volcanic basalt in a quiet high-altitude sanctuary',
      'framed inside a crystal-clear sub-zero glacial ice cavern glowing deep cyan',
      'set amidst deep shadowed cloud-forest foliage after gentle rainfall',
      'bathed in crisp polar twilight over translucent frozen alpine lake ice',
      'positioned in a minimalist botanical conservation studio on dark wet slate',
      'emerging along dramatic hexagonal basalt cliffs misted by cool ocean spray',
      'nestled inside a quiet Japanese moss garden beneath soft overcast sky light',
      'captured at the edge of an ancient sunlit desert salt flat at quiet dusk',
      'illuminated inside a subterranean crystalline mineral cavern with clean rim light',
      'floating in serene atmospheric stillness with clean dark organic negative space'
    ],
    microDetails: [
      'microscopic velvety botanical petal cells catching soft grazing rim illumination',
      'crystal-clear spherical dewdrops acting as tiny natural lenses refracting background tones',
      'intricate branching leaf vascular venation glowing warmly under translucent backlight',
      'geometric six-pointed hoarfrost ice dendrites growing delicately along chilled edges',
      'compressed ancient glacial ice bubbles frozen in layered sapphire-blue strata',
      'iridescent microscopic butterfly wing scale shingles shifting electric blue to violet',
      'translucent crystalline amethyst and quartz termination faces catching internal light',
      'sculpted hexagonal volcanic basalt cleavage planes slick with cool sea mist',
      'luminous molten orange veins cracking naturally through matte-black cooling basalt crust',
      'gossamer silk spiderweb filaments strung evenly with pinpoint refractive water beads',
      'delicate golden-amber honeycomb hexagonal wax cells gleaming with backlit nectar',
      'iridescent pyritized ammonite logarithmic chambers revealing ancient mineral polish',
      'silvery emerald moss sporophyte capsules rising delicately above damp forest velvet',
      'crisp geometric polygonal salt-crust ridges casting delicate low-angle dusk shadows',
      'pearlescent nautilus shell interior mother-of-pearl chambers spiraling in golden ratio',
      'petrified wood agate banding displaying glassy crimson, ochre, and obsidian mineral grains',
      'weathered twisted bonsai bark grain gripping raw dark slate with organic tension',
      'glistening translucent water meniscus clinging naturally to glossy rainforest leaves',
      'trapped white methane ice discs stacked vertically beneath black mirror-clear lake ice',
      'sub-millimeter crystalline sugar-like frost rime sparkling softly on dark evergreens',
      'organic surface imperfections, tiny mineral inclusions, and zero synthetic CGI smoothness',
      'delicate subsurface scattering glowing organically through thin translucent petals or ice',
      'true 1:1 optical focus-stacked micro-geometry from foreground droplet to rear contour',
      'restrained natural National Geographic botanical color grading with deep tonal latitude'
    ]
  },
  executive: {
    defaultCam: 'hasselblad',
    altCam: 'fuji_gfx',
    defaultOptics: 'tiltshift_24',
    macroOptics: 'prime_50',
    defaultPhysics: 'davinci_gi',
    opticalPool: [1, 3, 4, 6, 7, 10, 14, 15, 18],
    envs: [
      'inside a high-floor flagship architectural sanctuary overlooking twilight skyline glass',
      'bathed in warm late-afternoon architectural sunlight streaming through tall bronze mullions',
      'illuminated by warm brass desk lamps and recessed walnut cove lighting at dusk',
      'within a serene double-height private atelier framed by honed limestone and dark oak',
      'set inside a soundproofed private collector gallery with museum-grade spot illumination',
      'overlooking rain-streaked panoramic city glass glowing softly in cool evening mist',
      'inside a quiet classical-modernist European manor study with vaulted plaster ceilings',
      'framed within a tranquil glass conservatory studio surrounded by sculptural greenery',
      'set in a monolithic raw-concrete and brushed-brass design studio bathed in north light',
      'within a discreet Swiss family-office sanctuary crafted from smoked oak and travertine',
      'inside an ultra-quiet acoustic listening room lined with hand-rubbed walnut louvers',
      'bathed in crisp morning gallery light revealing rich tactile architectural craft'
    ],
    microDetails: [
      '6-meter book-matched American walnut conference slab showing rich open-pore satin grain',
      'hand-stitched cognac saddle-leather chair bolsters with subtle natural patina',
      'unlabelled dark calfskin-bound archive volumes aligned neatly along floor-to-ceiling shelves',
      'brushed architectural solid-brass rolling library ladder rails catching warm ambient sheen',
      'monolithic honed Nero Marquina marble partner desk reflecting soft skylight gradients',
      'precision tailored Savile-Row charcoal worsted wool drape beside forged steel shears',
      'hand-carved architectural basswood and travertine scale model resting on dark oak',
      'acoustic fluted walnut slat wall absorbing glare while casting crisp linear micro-shadows',
      'gloss-black lacquered concert grand piano lid mirroring warm recessed ceiling lights',
      'hand-blown smoked glass and solid brass task lamp casting a warm focused light pool',
      'solid-bronze door hardware and recessed shadow-gap architectural joinery lines',
      'fine rain droplets streaking softly down floor-to-ceiling low-iron corner glazing',
      'hand-tufted raw silk and wool monochrome gallery rug anchoring clean furniture geometry',
      'sculptural cast-bronze acoustic horn loudspeakers with satin hand-finished patina',
      'solid ebony and brushed-platinum unbranded fountain pen resting on blank cotton rag paper',
      'honed travertine gallery plinths supporting pure abstract stone or bronze sculptures',
      'warm Venetian lime-plaster wall texture diffusing soft museum track illumination',
      'hand-waxed bespoke wooden shoe lasts and full-grain calfskin hides on an artisan bench',
      'recessed smoked-glass display cabinets with warm 2700K internal museum strip lighting',
      'zero readable book spines, zero framed logos, zero screen text, 100% IP-safe interior',
      'perfectly plumb 2-point architectural verticals achieved via technical tilt-shift optics',
      'deep authentic wood, stone, and leather shadow tones with zero CGI plastic sheen',
      'subtle airborne light stillness emphasizing private luxury sanctuary atmosphere',
      'balanced warm interior tungsten harmony contrasted cleanly against cool dusk glazing'
    ]
  },
  aerospace: {
    defaultCam: 'phase_one',
    altCam: 'sony_a7rv',
    defaultOptics: 'prime_85',
    macroOptics: 'macro_120',
    defaultPhysics: 'aces_pbr',
    opticalPool: [0, 1, 2, 4, 5, 8, 10, 16, 17, 18, 19],
    envs: [
      'inside an ultra-clean ISO-class aerospace assembly cleanroom with crisp overhead diffusion',
      'on an illuminated deep-space optics laboratory granite bench under clinical rim light',
      'inside a high-bay dark titanium-and-concrete propulsion test stand',
      'against the stark pitch-black vacuum of low Earth orbit with crisp solar terminator light',
      'within a high-security subterranean quantum computing cryogenic chamber',
      'inside an aerodynamic supersonic wind-tunnel bay with precision laser calibration lines',
      'in a shadowy aerospace composite fabrication facility bathed in cool steel-blue light',
      'mounted inside an astronomical mountaintop observatory dome open to crisp twilight',
      'within a minimalist dark-anodized precision robotics engineering laboratory',
      'positioned inside an ultra-high-vacuum stainless steel optical deposition chamber',
      'under dramatic chiaroscuro industrial high-bay spots highlighting raw machined alloy',
      'on a matte-black vibration-isolated optical breadboard table with zero clutter'
    ],
    microDetails: [
      '24K gold-plated cryogenic oxygen-free copper coaxial arrays suspended in geometric tiers',
      'regeneratively cooled rocket nozzle channels showing fine Inconel brazing seams',
      'hexagonal aerospace titanium-honeycomb structural core exposed along clean bevel cuts',
      'ultra-flat beryllium-gold segmented observatory mirror facets reflecting crisp starlight',
      'multi-element anti-reflective photolithography optical glass lenses glowing deep violet-cyan',
      'matte-black sintered silica thermal-protection tiles with precision expansion gaps',
      'CNC five-axis milled titanium impeller blades displaying iridescent toolpath sheen',
      'braided stainless cryogenic transfer hoses and precision aerospace AN-style fittings',
      'microscopic photonic silicon wafer diffraction patterns shimmering across gold wire bonds',
      'high-modulus pitch carbon-fiber composite ribs bonded with crisp aerospace epoxy fillets',
      'anodized satin-graphite robotic finger tendons and micro-harmonic actuator housings',
      'precision fused-silica optical prisms splitting a clean narrow cyan calibration laser beam',
      'vacuum-deposited Kapton gold multi-layer thermal insulation foil showing crisp crinkle relief',
      'mirror-polished stainless steel vacuum flange bolts arranged in perfect radial symmetry',
      'subtle liquid-nitrogen cryogenic vapor drifting gently beneath suspended gold hardware',
      'clean aerodynamic laminar smoke filaments tracing smoothly over composite wing profiles',
      'matte ceramic high-voltage insulators contrasting sharply with brushed copper busbars',
      'delicate orbital atmospheric cyan Earth-limb glow reflecting across clean glass cupola frames',
      'micro-machined aluminum optical mounts with zero printed part numbers or warning text',
      '100% unbranded original industrial design with zero agency patches, flags, or serial labels',
      'razor-sharp edge micro-contrast across metallic chamfers with zero artificial bloom',
      'physically accurate anisotropic specular highlights across turned and milled alloy planes',
      'authentic laboratory shadow depth and neutral calibrated white balance',
      'unretouched medium-format industrial documentation realism free of CGI plastic gloss'
    ]
  },
  studio: {
    defaultCam: 'phase_one',
    altCam: 'canon_r5',
    defaultOptics: 'macro_120',
    macroOptics: 'prime_50',
    defaultPhysics: 'aces_pbr',
    opticalPool: [0, 2, 4, 5, 6, 11, 14, 18, 19],
    envs: [
      'on wet black slate stone with sculpted caustic light streaks and crisp mirror reflection',
      'on honed Roman travertine stone under precision Broncolor commercial softbox lighting',
      'against a dark charcoal studio seamless backdrop with razor-clean rim highlights',
      'resting on fractured Nero Marquina marble with warm golden specular falloff',
      'poised above matte volcanic obsidian amidst subtle studio mist',
      'on brushed dark architectural concrete grazed by crisp directional window daylight',
      'suspended above polished optical black mirror glass with delicate shadow depth',
      'set on a dark oiled walnut studio plinth with warm balanced fill light',
      'framed inside a serene minimalist architectural alcove with smooth plaster curves',
      'positioned on wet dark basalt pebbles catching delicate liquid light reflections',
      'resting on raw split-face slate with dramatic low-key chiaroscuro separation',
      'against a deep midnight-navy architectural velvet backdrop with subtle gradient'
    ],
    microDetails: [
      'heavy hand-cut optical crystal facets projecting crisp golden caustic refraction arcs',
      'microscopic chilled condensation droplets beading uniformly across matte frosted glass',
      'full-grain vegetable-tanned cognac saddle leather pores and waxed contrast stitching',
      'solid brushed-brass hardware clasps displaying fine directional satin metallic sheen',
      'frozen high-speed magnetic ferrofluid spikes gleaming glossy obsidian beside liquid gold',
      'iridescent microscopic photonic silicon circuitry shimmering beside 24K gold wire bonds',
      'single translucent amber elixir drop suspended by surface tension from a glass pipette',
      'razor-clean specular rim highlight tracing the exact curvature of unbranded flacon shoulders',
      'authentic tactile mineral stone micro-pores grounding the object in physical space',
      'subtle mirror reflection fading naturally into matte wet slate foreground texture',
      'delicate internal fluid refraction bubbles suspended cleanly inside heavy glass walls',
      'hand-burnished leather edge paint and precision solid-metal rivet junctions',
      'silky anisotropic highlight bands gliding smoothly across satin-anodized metal',
      'clean unlabelled glass and ceramic faces completely devoid of typography or marks',
      'pinpoint optical micro-contrast preserving honest material roughness without plastic gloss',
      'delicate translucent light transmission glowing warmly through amber liquid cores',
      'fine shadow feathering created by multi-diffused commercial studio strip banks',
      'crisp water-splash crown ligaments frozen mid-air with zero motion smear',
      'sub-millimeter focus-stacked clarity spanning front bevel to rear silhouette',
      'authentic hand-thrown stoneware glaze micro-speckles and subtle matte relief',
      'natural polarized highlight control preserving deep rich saturated darks',
      'subtle studio floor reflection echo adding grounded three-dimensional presence',
      'calibrated neutral prepress color accuracy with natural unretouched sensor grain',
      'pure museum-grade product minimalism with generous uncluttered campaign negative space'
    ]
  }
};

// ============================================================================
// ALL 350 V10 IP-SAFE THEMES (#001 – #350) ORGANIZED INTO 21 LUXURY GROUPS
// ============================================================================
export const THEME_GROUPS = [
  {
    label: '1. SUPERCARS & MAKRO AUTO DETALJI (001–016)',
    items: [
      { code: '001', group: 'auto', name: 'Supercar Alpine Drift & Glowing Rotors', subject: 'matte-black unbranded widebody supercar drifting aggressively with glowing red carbon-ceramic brake rotors and dense tire smoke' },
      { code: '002', group: 'auto', name: 'Forged Wheels & Orange Ceramic Brake Calipers', subject: 'extreme macro of matte-black forged Y-spoke supercar wheel revealing cross-drilled carbon-ceramic brake disc and vivid orange unbranded 6-piston caliper' },
      { code: '003', group: 'auto', name: 'Carbon-Ceramic Discs & Red Brake Calipers', subject: 'macro close-up of brushed gunmetal center-lock forged wheel housing ventilated carbon-ceramic brake rotor and gloss-crimson red unbranded billet brake caliper' },
      { code: '004', group: 'auto', name: 'Monoblock Rims & Electric Blue Brake Calipers', subject: 'macro engineering shot of satin-titanium monoblock forged supercar wheel and cross-drilled ceramic rotor gripped by an electric-blue unbranded performance brake caliper' },
      { code: '005', group: 'auto', name: 'Single CNC Billet Aluminum Throttle Pedal Macro', subject: 'focused macro of a single floor-mounted CNC-machined billet aluminum accelerator throttle pedal with precision milled grip grooves inside a carbon-fiber supercar footwell' },
      { code: '006', group: 'auto', name: 'Heat-Blued Quad Titanium Exhaust Pipes', subject: 'macro rear detail of quad brushed-titanium supercar exhaust tailpipes with purple-and-blue heat-oxidized welds nested inside an exposed carbon-fiber rear diffuser' },
      { code: '007', group: 'auto', name: 'Twill & Forged Carbon Fiber Aero Splitters', subject: 'macro aerodynamic study of glossy 2x2 twill carbon-fiber front splitter, wind-tunnel canard fin, and marbled forged-carbon fender louver on an unbranded hypercar' },
      { code: '008', group: 'auto', name: 'Glass-Covered Mid-Engine V12 Mechanical Bay', subject: 'top-down view through a vented sapphire-glass engine bay cover revealing an unbranded mid-mounted V12 engine with carbon intake plenums, titanium headers, and gold heat shielding' },
      { code: '009', group: 'auto', name: 'Leather & Carbon Flat-Bottom Steering Wheel', subject: 'macro cockpit shot of an unbranded flat-bottom carbon-fiber and hand-stitched black Nappa leather supercar steering wheel with anodized titanium shift paddles and blank center hub' },
      { code: '010', group: 'auto', name: 'Diamond-Quilted Alcantara Racing Seat Stitching', subject: 'macro interior craftsmanship shot of a carbon-shell supercar bucket seat in charcoal Alcantara featuring precision orange diamond-quilted contrast stitching' },
      { code: '011', group: 'auto', name: 'Open-Gate Titanium Gear Shifter & Console Controls', subject: 'macro detail of an exposed polished-titanium open-gate manual gear shifter turret and knurled anodized billet toggle switches on a floating carbon-fiber center console' },
      { code: '012', group: 'auto', name: 'Supercar Cockpit Dashboard & Instrument Cluster', subject: 'driver-POV macro of an unbranded stitched-leather and carbon supercar dashboard featuring glowing cyan-and-amber geometric gauge rings completely free of text or numbers' },
      { code: '013', group: 'auto', name: 'Crystal Matrix Laser LED Headlight Macro', subject: 'extreme macro of an unbranded supercar faceted crystal LED matrix laser headlight projector with ice-blue fiber-optic light blades and fine rain droplets' },
      { code: '014', group: 'auto', name: 'Sculpted 3D OLED Rear Taillight Blade', subject: 'macro rear angle of suspended 3D ruby-red OLED taillight blades glowing inside a recessed matte carbon-fiber hypercar rear grille' },
      { code: '015', group: 'auto', name: 'Aerodynamic Hypercar Pure Side Profile Silhouette', subject: 'pure side-profile wind-tunnel studio silhouette of a low-slung unbranded liquid-silver mid-engine hypercar highlighted by a continuous overhead rim-light arc' },
      { code: '016', group: 'auto', name: 'Rain-Beaded Satin Metallic Supercar Paint Macro', subject: 'macro surface detail of symmetric rain droplets beaded across sculpted satin-gunmetal supercar bodywork and an exposed carbon air intake' }
    ]
  },
  {
    label: '2. HAUTE HORLOGERIE & LUKSUZNI SATOVI (017–028)',
    items: [
      { code: '017', group: 'horology', name: 'Exposed Flying Tourbillon Cage & Balance Wheel', subject: 'extreme horology macro of a rotating titanium flying tourbillon cage, oscillating golden balance wheel, blued-steel screws, and synthetic ruby bearings' },
      { code: '018', group: 'horology', name: 'Brushed Grade-5 Titanium Skeleton Chronograph', subject: 'unbranded brushed Grade-5 titanium skeleton chronograph timepiece revealing multi-layered openworked anthracite gear trains beneath domed sapphire crystal' },
      { code: '019', group: 'horology', name: '18K Rose-Gold Movement Bridges & Ruby Jewels', subject: 'macro exhibition caseback view of an unbranded 18K rose-gold hand-wound mechanical watch calibre with hand-beveled anglage bridges, gold chatons, and ruby jewels' },
      { code: '020', group: 'horology', name: 'Deep-Sea Steel Diver Watch & Black Ceramic Bezel', subject: 'unbranded brushed 904L steel deep-sea mechanical diver watch with glossy black ceramic unidirectional bezel, geometric luminous markers, and water droplets' },
      { code: '021', group: 'horology', name: '60fps Exploded Floating Mechanical Watch Gears', subject: 'exploded mechanical watch disassembly showing hundreds of brass gears, mainspring barrel, titanium case ring, hands, and sapphire crystal levitating in vertical alignment' },
      { code: '022', group: 'horology', name: 'Royal Blue Clous-de-Paris Guilloché Dial Macro', subject: 'extreme macro of a hand-engraved royal-blue clous-de-Paris guilloché watch dial with mirror-polished faceted baton hands and zero text or numerals' },
      { code: '023', group: 'horology', name: 'Crystalline Iron-Meteorite Watch Dial (Zero Text)', subject: 'macro study of an authentic Widmanstätten crystalline iron-meteorite luxury watch dial paired with rose-gold dauphine hands, completely unbranded' },
      { code: '024', group: 'horology', name: 'Aventurine Glass & 24K Gold Moonphase Complication', subject: 'macro horology close-up of a sparkling deep-blue aventurine celestial moonphase aperture featuring a hand-sculpted 24K gold cratered lunar disc' },
      { code: '025', group: 'horology', name: 'Integrated Brushed Platinum Watch Bracelet & Clasp', subject: 'architectural macro of an integrated satin-brushed 950 platinum luxury watch bracelet with mirror-chamfered link bevels and CNC folding clasp' },
      { code: '026', group: 'horology', name: 'Master Watchmaker Workbench, Loupe & Tweezers', subject: 'brass horology tweezers placing a microscopic gear into an unbranded mechanical watch movement beside an anodized black watchmaker loupe on dark walnut' },
      { code: '027', group: 'horology', name: 'Forged Carbon & Emerald Skeleton Sports Watch', subject: 'unbranded marbled forged-carbon tonneau sports watch featuring skeletonized blackened titanium bridges and subtle emerald-green anodized balance wheel' },
      { code: '028', group: 'horology', name: 'Flagship Chronograph on Volcanic Obsidian Monolith', subject: 'flagship unbranded 18K rose-gold and black-ceramic mechanical chronograph poised atop a jagged black volcanic obsidian shard surrounded by low mist' }
    ]
  },
  {
    label: '3. VISOKI NAKIT & DRAGO KAMENJE (029–038)',
    items: [
      { code: '029', group: 'jewelry', name: 'Levitating Fancy Vivid Pink Diamond Solitaire Ring', subject: 'levitating emerald-cut Fancy Vivid Pink diamond ring in 950 platinum micro-pavé setting projecting rose prismatic caustics' },
      { code: '030', group: 'jewelry', name: 'Colombian Muzo Step-Cut Emerald & Platinum Ring', subject: 'deep verdant Colombian Muzo step-cut emerald high-jewelry ring flanked by tapered baguette white diamonds in hand-forged platinum' },
      { code: '031', group: 'jewelry', name: 'Kashmir Royal Blue Sapphire High-Jewelry Collier', subject: 'articulated platinum diamond high-jewelry necklace suspending a velvety cushion-cut Kashmir royal-blue sapphire centerpiece' },
      { code: '032', group: 'jewelry', name: 'Canary Yellow Cushion Diamond Prismatic Fire', subject: 'extreme macro of a Fancy Intense Canary Yellow cushion-cut diamond ring splitting white studio light into vivid spectral rainbow fire' },
      { code: '033', group: 'jewelry', name: 'Burmese Pigeon-Blood Ruby & Rose-Gold Cuff', subject: 'sculpted 18K rose-gold high-jewelry cuff bracelet set with oval Burmese pigeon-blood rubies and brilliant-cut white diamonds' },
      { code: '034', group: 'jewelry', name: 'Tahitian Black Pearl & Brushed 24K Gold Strand', subject: 'luminous peacock-iridescent Tahitian black pearls paired with a satin-brushed 24K gold sculptural clasp' },
      { code: '035', group: 'jewelry', name: 'Raw Uncut Octahedral Diamond Crystal on Wet Basalt', subject: 'natural translucent octahedral uncut rough diamond crystal resting beside a precision-cut brilliant diamond on wet black volcanic basalt' },
      { code: '036', group: 'jewelry', name: 'Platinum Emerald-Cut Diamond Eternity Band Caustics', subject: 'upright 950 platinum eternity band set with seamless emerald-cut white diamonds casting intricate geometric caustic light arcs' },
      { code: '037', group: 'jewelry', name: 'Sculptural Minimalist 24K Brushed Gold Drop Earrings', subject: 'pair of fluid organic-form 24K satin-brushed gold architectural earrings resting on honed Roman travertine' },
      { code: '038', group: 'jewelry', name: 'Maison High-Jewelry Dark Velvet & Glass Vault Display', subject: 'curated high-jewelry parure of diamond collier, bracelet, and solitaire ring presented on charcoal velvet busts inside an illuminated glass vitrine' }
    ]
  },
  {
    label: '4. KOMERCIJALNI MOCKUPI — PLAKETE, ZIDOVI & BILBORDI (039–052)',
    items: [
      { code: '039', group: 'mockups', name: 'Blank Beveled Crystal Executive Plaque on Marble Desk', subject: 'thick beveled optical-crystal blank executive recognition plaque mounted on a black marble and brushed-brass pedestal on a walnut CEO desk, zero engraving or text' },
      { code: '040', group: 'mockups', name: 'Smoked-Glass & Brushed Brass Blank Award Trophy', subject: 'freestanding architectural blank smoked-glass and satin-gold geometric award plaque on Nero Marquina marble, pure empty glass face for mockup' },
      { code: '041', group: 'mockups', name: 'Acrylic & Gold Standoff Blank Office Wall Plaque', subject: 'frosted glass and matte-black acrylic blank rectangular wall plaque mounted with four brushed-brass standoff bolts on fluted walnut paneling, zero lettering' },
      { code: '042', group: 'mockups', name: 'Urban Night Wet Boulevard Blank 16:9 Illuminated Billboard', subject: 'large street-level 16:9 illuminated blank white advertising billboard frame on a sleek dark-steel structure beside a rain-slicked city boulevard at twilight' },
      { code: '043', group: 'mockups', name: 'Cantilevered Highway Monolith Blank Dusk Billboard', subject: 'monumental architectural corten-steel and concrete highway monolith holding a massive blank glowing 16:9 widescreen billboard against a deep dusk sky' },
      { code: '044', group: 'mockups', name: 'Rooftop Skyline Twilight Blank Panoramic Billboard', subject: 'wide architectural rooftop backlit blank white billboard frame overlooking out-of-focus twilight city bokeh lights, empty display canvas' },
      { code: '045', group: 'mockups', name: 'Corporate Double-Height Lobby Blank Stone Feature Wall', subject: 'prestigious double-height corporate headquarters reception hall centered on a large blank honed-slate feature wall grazed by warm ceiling spotlights' },
      { code: '046', group: 'mockups', name: 'Museum Fine-Art Gallery Blank Framed 16:9 Canvas Wall', subject: 'monumental horizontal 16:9 black-framed blank matte-white canvas hung on a dark charcoal museum gallery wall under warm track lighting' },
      { code: '047', group: 'mockups', name: 'Penthouse Living Room Travertine Blank Art Wall', subject: 'luxury minimalist penthouse living room with a low bouclé sofa facing a wide blank honed-travertine accent wall ready for framed art placement' },
      { code: '048', group: 'mockups', name: 'Raw Brutalist Concrete Wall Blank Black Poster Frame', subject: 'anodized black aluminum architectural poster frame holding a pure blank white sheet on board-formed concrete crossed by soft diagonal window sunlight' },
      { code: '049', group: 'mockups', name: 'Airport VIP Concourse Blank Digital Totem Screen', subject: 'freestanding brushed-titanium digital signage totem displaying a clean blank dark-gradient glass screen inside an international airport VIP terminal' },
      { code: '050', group: 'mockups', name: 'Underground Metro Platform Brushed-Steel Blank Ad Lightbox', subject: 'sleek modern metro station wall featuring a wide 16:9 brushed-steel backlit blank white advertising frame above polished terrazzo flooring' },
      { code: '051', group: 'mockups', name: 'Parisian Flagship Boutique Storefront Blank Window Display', subject: 'limestone luxury flagship boutique street window centered on a large blank illuminated fabric lightbox frame behind anti-reflective glass at dusk' },
      { code: '052', group: 'mockups', name: 'Dark Walnut Studio Multi-Device Blank Screen Desk Mockup', subject: 'unbranded space-gray widescreen monitor, aluminum laptop, and tablet on a black leather desk mat, all showing pure blank glowing dark-blue screens' }
    ]
  },
  {
    label: '5. LUKSUZNE VILE, ARHITEKTURA & ENTERIJERI (053–064)',
    items: [
      { code: '053', group: 'architecture', name: 'Mediterranean Cliffside Limestone Villa & Infinity Pool', subject: 'cantilevered white-limestone and frameless-glass Mediterranean cliffside luxury villa with a glowing infinity pool merging into the twilight sea' },
      { code: '054', group: 'architecture', name: 'Alpine Charred-Timber & Glass Sanctuary in Deep Snow', subject: 'contemporary alpine mountain villa built from charred cedar, raw concrete, and panoramic glass glowing warmly amidst untouched winter powder snow' },
      { code: '055', group: 'architecture', name: 'Desert Rammed-Earth Monolith Oasis Residence', subject: 'low-slung modernist desert oasis villa crafted from warm rammed earth, bronze sun-louvers, and travertine reflecting in a still courtyard pool' },
      { code: '056', group: 'architecture', name: 'Double-Height Penthouse Living Suite Over Dusk Skyline', subject: 'double-height penthouse living room with floor-to-ceiling glass walls, monolithic stone fireplace, low Italian seating, and twilight city skyline' },
      { code: '057', group: 'architecture', name: 'Monolithic Nero Marquina Marble Spa Bathroom & Tub', subject: 'carved solid Nero Marquina black marble freestanding bathtub beside rain-forest glass in a private villa spa suite with warm linear LED coves' },
      { code: '058', group: 'architecture', name: 'Bespoke Fluted-Walnut, Brass & Quartzite Chef Kitchen', subject: 'minimalist architectural villa kitchen centered on a monolithic waterfall Taj Mahal quartzite island, fluted dark walnut cabinetry, and satin brass' },
      { code: '059', group: 'architecture', name: 'Sculptural Helical Staircase in Luxury Hotel Atrium', subject: 'self-supporting sculptural helical staircase in smooth Venetian plaster and brushed bronze ribboning upward beneath a geometric glass skylight' },
      { code: '060', group: 'architecture', name: 'Subterranean Backlit Stone & Glass Private Wine Vault', subject: 'subterranean private villa wine cellar featuring backlit limestone arches, climate-controlled glass racks with unlabelled dark bottles, and oak tasting table' },
      { code: '061', group: 'architecture', name: 'Penthouse Rooftop Sky-Pool & Sunken Firepit Terrace', subject: 'cantilevered rooftop glass-edge sky pool and sunken teak lounge surrounding a linear architectural firepit at twilight' },
      { code: '062', group: 'architecture', name: 'Kyoto Zen Courtyard Pavilion & Black Granite Mirror Pond', subject: 'contemporary Japanese hinoki-wood and concrete villa courtyard floating above a still black-granite reflecting pond with a single sculpted maple tree' },
      { code: '063', group: 'architecture', name: 'Acoustic Midnight-Suede & Leather Private Home Cinema', subject: 'ultra-luxury private screening cinema upholstered in ribbed midnight acoustic suede with tiered cognac-leather recliners and warm brass sconces' },
      { code: '064', group: 'architecture', name: 'C-Suite Panoramic Glass Executive Boardroom', subject: 'flagship C-suite executive boardroom featuring a 6-meter book-matched walnut conference table, saddle-leather chairs, and panoramic skyline glass' }
    ]
  },
  {
    label: '6. SUPERJAHTE, AVIJACIJA & LUKSUZNA MOBILNOST (065–072)',
    items: [
      { code: '065', group: 'mobility', name: '100m Superyacht Aft Beach-Club & Glass Infinity Pool', subject: 'aft teak beach-club deck of an unbranded 100-meter superyacht featuring a glass-transom infinity pool glowing turquoise above twilight ocean water' },
      { code: '066', group: 'mobility', name: 'Mega-Yacht Foredeck Teak Helipad Over Sapphire Sea', subject: 'high-angle view of a sleek unbranded 95-meter white-and-gunmetal mega-yacht foredeck helipad cutting a crisp wake through deep sapphire water' },
      { code: '067', group: 'mobility', name: 'Private Business Jet Cream-Leather & Walnut Cabin', subject: 'ultra-long-range private jet stateroom cabin featuring hand-stitched cream leather club seats, high-gloss walnut tables, and golden sunset clouds outside' },
      { code: '068', group: 'mobility', name: 'Unbranded Satin-Gray Private Jet on Rain-Slicked Tarmac', subject: 'sleek unbranded satin-gray corporate business jet parked on wet executive hangar tarmac at blue hour with illuminated airstair and mirror reflections' },
      { code: '069', group: 'mobility', name: 'Matte-Black VIP Twin-Turbine Helicopter on Glacier Peak', subject: 'unbranded matte-black VIP executive helicopter resting on a snowy alpine glacier ridge with subtle rotor motion blur and golden peaks behind' },
      { code: '070', group: 'mobility', name: 'Classic Varnished Mahogany Speedboat on Alpine Lake', subject: 'handcrafted mirror-varnished mahogany luxury runabout speedboat with cream leather cockpit carving crystal-clear emerald alpine lake water' },
      { code: '071', group: 'mobility', name: 'Futuristic Liquid-Titanium Electric Hyper-GT Concept', subject: 'sculptural liquid-titanium unbranded electric hyper-GT concept coupe with seamless glass canopy and active aero light blades in a slate pavilion' },
      { code: '072', group: 'mobility', name: 'CNC Billet-Aluminum Custom Cafe-Racer Motorcycle Macro', subject: 'unbranded bespoke CNC-machined billet-aluminum cafe-racer motorcycle showing brushed titanium exhaust headers, carbon drive, and stitched saddle leather' }
    ]
  },
  {
    label: '7. NATIONAL GEOGRAPHIC & BBC WILD PRIRODA (073–084)',
    items: [
      { code: '073', group: 'wildlife', name: 'Siberian Amur Tiger Prowling Through Deep Powder Snow', subject: 'massive adult Siberian Amur tiger prowling silently through deep powder snow in a frosted birch forest with piercing amber eyes' },
      { code: '074', group: 'wildlife', name: 'Himalayan Snow Leopard on Frosty Granite Cliff Ridge', subject: 'elusive Himalayan snow leopard perched on a jagged frost-dusted granite cliff edge high above swirling mountain mist' },
      { code: '075', group: 'wildlife', name: 'Golden Eagle Perched on Windswept Alpine Summit', subject: 'majestic golden eagle with bronze nape feathers ruffled by mountain wind perched atop an alpine boulder under dramatic storm-break light' },
      { code: '076', group: 'wildlife', name: 'Silverback Mountain Gorilla in Misty Emerald Jungle', subject: 'powerful silverback mountain gorilla seated amidst rain-beaded emerald ferns in misty volcanic bamboo forest with expressive dark eyes' },
      { code: '077', group: 'wildlife', name: 'White Arctic Wolf Running Across Frozen Polar Tundra', subject: 'pure white Arctic wolf sprinting across wind-sculpted blue snowdrifts under low golden polar sunlight' },
      { code: '078', group: 'wildlife', name: 'Black Panther (Melanistic Jaguar) in Tropical Night Rain', subject: 'muscular melanistic black jaguar crouching on a wet moss-covered rainforest branch in falling night rain with glowing golden-green eyes' },
      { code: '079', group: 'wildlife', name: 'Colossal Humpback Whale Breaching Stormy Atlantic Swell', subject: 'colossal humpback whale breaching explosively from deep indigo Atlantic ocean swells amidst diamond-sharp spray' },
      { code: '080', group: 'wildlife', name: 'Maned African Lion Backlit by Golden Serengeti Sunset', subject: 'scarred veteran male African lion with a full dark mane standing on a rocky kopje backlit by golden savanna sunset dust' },
      { code: '081', group: 'wildlife', name: '1:1 Macro Cobalt Poison-Dart Frog on Wet Bromeliad', subject: 'extreme 1:1 wildlife macro of a jewel-toned cobalt-blue and orange rainforest frog perched on a rain-beaded crimson bromeliad leaf' },
      { code: '082', group: 'wildlife', name: 'Peregrine Falcon High-Speed Aerodynamic Cliff Stoop', subject: 'peregrine falcon tucked in a high-speed aerodynamic stoop dive along dramatic coastal sea cliffs, every slate feather tack-sharp' },
      { code: '083', group: 'wildlife', name: 'Polar Bear Atop Translucent Turquoise Glacial Iceberg', subject: 'adult polar bear shaking sparkling water droplets from its winter coat atop a sculpted translucent turquoise Arctic iceberg' },
      { code: '084', group: 'wildlife', name: 'Bioluminescent Deep-Sea Medusa Jellyfish Macro', subject: 'ethereal deep-ocean chrysaora medusa jellyfish glowing with natural cyan, violet, and golden bioluminescence in pitch-black abyssal water' }
    ]
  },
  {
    label: '8. ISTORIJA, VIKINZI, DREVNE RELIKVIJE & EPSKI LIKOVI (085–092)',
    items: [
      { code: '085', group: 'relics', name: 'Blackened Bronze Imperial Helmet with 24K Gold Filigree', subject: 'ceremonial blackened-bronze ancient imperial helmet inlaid with intricate antique 24K gold filigree and weathered battle patina' },
      { code: '086', group: 'relics', name: 'Classical Black Marble Bust with Molten Gold Kintsugi', subject: 'museum-grade Greco-Roman philosopher bust carved from Nero Marquina black marble repaired with luminous 24K gold kintsugi veins' },
      { code: '087', group: 'relics', name: 'Viking Damascus Bearded Battle-Axe & Fjord Oak Shield', subject: 'authentic Norse Viking bearded battle-axe with swirling pattern-welded Damascus steel blade, silver rune-free knotwork, and battle-worn oak shield' },
      { code: '088', group: 'relics', name: 'Noble Medieval Dwarf Strategist in Brocade & Candlelight', subject: 'cinematic dark-fantasy portrait of a charismatic battle-scarred nobleman dwarf strategist wearing crimson-and-gold embroidered brocade doublet by warm stone-castle candlelight' },
      { code: '089', group: 'relics', name: 'Pharaonic Black Obsidian, Lapis Lazuli & 24K Gold Relic', subject: 'ancient dynastic ceremonial falcon pectoral forged from hammered 24K gold, deep lapis lazuli, and polished black volcanic obsidian' },
      { code: '090', group: 'relics', name: 'Edo Samurai Black-Lacquer Kabuto Armor & Gold Crest', subject: 'museum display of Edo-period urushi black-lacquered samurai kabuto helmet and silk-laced iron armor with a 24K gold crescent crest' },
      { code: '091', group: 'relics', name: 'Ancient Marble Corinthian Temple Colonnade in Dawn Mist', subject: 'monumental fluted marble Corinthian temple columns emerging from golden morning mist with sunbeams grazing carved stone capitals' },
      { code: '092', group: 'relics', name: 'Pattern-Welded Damascus Steel Greatsword Hilt Macro', subject: 'macro metallurgical study of a hand-forged medieval greatsword crossguard and blade showing thousand-layer rippled Damascus steel and braided leather grip' }
    ]
  },
  {
    label: '9. PRODUCT STUDIO, TECH, GASTRO & MATERIJALI (093–100)',
    items: [
      { code: '093', group: 'studio', name: 'Heavy Cut-Crystal Amber Perfume Flacon & Gold Caustics', subject: 'heavy architectural cut-crystal unbranded perfume flacon filled with cognac-amber elixir projecting golden caustic light patterns, zero label text' },
      { code: '094', group: 'studio', name: 'Matte-Black Skincare Serum Dropper Bottle with Condensation', subject: 'unbranded matte-black frosted glass skincare serum bottle beaded with fine moisture droplets and a single golden serum drop suspended from the glass pipette' },
      { code: '095', group: 'studio', name: 'Saddle-Stitched Cognac Leather Weekender on Travertine', subject: 'bespoke unbranded full-grain cognac saddle-leather weekender duffle bag with brushed solid-brass hardware resting on a honed travertine plinth' },
      { code: '096', group: 'studio', name: 'Crystal Rocks Glass Single-Malt Whiskey & Ice Sphere Splash', subject: 'heavy faceted crystal rocks glass capturing a high-speed amber whiskey splash over a crystal-clear hand-carved ice sphere, zero brand labels' },
      { code: '097', group: 'studio', name: 'Naked Portafilter Tiger-Striped Espresso Crema Pour Macro', subject: 'high-speed macro of rich tiger-striped golden-hazelnut espresso crema pouring into an unbranded matte-black artisan ceramic cup with rising steam' },
      { code: '098', group: 'studio', name: 'Michelin-Star Fine Dining Plating on Black Volcanic Ceramic', subject: 'Michelin-three-star culinary macro of seared Wagyu medallion, glossy dark reduction pearls, and micro-herbs plated on handmade black volcanic stoneware' },
      { code: '099', group: 'studio', name: 'Photonic Silicon Wafer & 24K Gold Micro-Circuitry Macro', subject: 'extreme optical macro of an unbranded silicon photonic quantum processor wafer shimmering with iridescent pathways and 24K gold bond wires' },
      { code: '100', group: 'studio', name: 'Molten 24K Liquid Gold & Matte-Black Ferrofluid Sculpture', subject: 'high-speed macro sculpture of glossy matte-black magnetic ferrofluid spikes crowned with swirling ribbons of molten 24K liquid gold frozen mid-air' }
    ]
  },
  {
    label: '10. SUPERCARS & MACRO ENGINEERING VOL. 2 (101–122)',
    items: [
      { code: '101', group: 'auto', name: 'Twin-Turbo Titanium Exhaust Manifold & Heat Wraps', subject: 'macro engineering study of unbranded twin-turbocharged Inconel and titanium exhaust manifolds displaying iridescent violet-blue thermal welds inside a carbon bay' },
      { code: '102', group: 'auto', name: 'Exposed Carbon-Fiber Monocoque Chassis Tub Weave', subject: 'sculptural close-up of an unbranded hand-laid dry-carbon hypercar monocoque cockpit tub showing seamless herringbone weave symmetry and machined aluminum mounts' },
      { code: '103', group: 'auto', name: 'Inboard Horizontal Pushrod Coilover Suspension Macro', subject: 'extreme engineering macro of horizontally mounted billet-titanium inboard pushrod coilover dampers and anodized gold reservoirs beneath a clear hypercar cowl' },
      { code: '104', group: 'auto', name: 'Active Hydraulic Carbon Rear Wing Actuator Struts', subject: 'macro rear aerodynamic detail of CNC-machined gunmetal hydraulic rear wing pylons articulating a glossy carbon-fiber airfoil over matte bodywork' },
      { code: '105', group: 'auto', name: 'Dry-Sump CNC Billet Aluminum Engine Crankcase Macro', subject: 'clinical mechanical macro of an unbranded dry-sump billet-machined V10 engine block, braided titanium oil lines, and anodized hex hardware' },
      { code: '106', group: 'auto', name: 'Anodized Titanium Center-Lock Wheel Nut Assembly', subject: 'extreme close-up of a precision red-and-titanium anodized center-lock wheel hub nut nested inside a forged satin-bronze motorsport rim' },
      { code: '107', group: 'auto', name: 'Wind-Tunnel Laminar Smoke Streamlines Over Hypercar', subject: 'dark wind-tunnel aerodynamic test of a low-slung matte-obsidian unbranded hypercar traced by glowing white laminar smoke ribbons gliding over the roof' },
      { code: '108', group: 'auto', name: 'Forged Magnesium Multi-Spoke Rim & Yellow Caliper', subject: 'macro wheel-arch study of an ultralight champagne-gold forged magnesium multi-spoke wheel framing a cross-drilled carbon disc and racing-yellow unbranded caliper' },
      { code: '109', group: 'auto', name: 'Ceramic-Coated Equal-Length Header Pipes Macro', subject: 'tight macro of intertwined satin-ceramic equal-length supercar exhaust headers with gold-foil firewall heat shielding and machined titanium flanges' },
      { code: '110', group: 'auto', name: 'Carbon Roll-Cage & Satin-Titanium Harness Bar Detail', subject: 'interior macro of an unbranded track-focused supercar cabin featuring an exposed matte-titanium roll-cage gusset and hand-stitched charcoal suede trim' },
      { code: '111', group: 'auto', name: 'Exposed Machined Billet Manual Shift Linkage Tunnel', subject: 'intimate cockpit macro of an exposed stainless-and-titanium mechanical shift linkage rod mechanism running along a glossy carbon center spine' },
      { code: '112', group: 'auto', name: 'Carbon-Ceramic Brake Cooling Duct & Aero Strake', subject: 'front quarter macro of sculpted woven carbon-fiber brake cooling ducts channeling air past a flawless metallic slate-grey supercar fender' },
      { code: '113', group: 'auto', name: 'Matte British-Emerald Widebody Grand Tourer Hero', subject: 'sculptural unbranded widebody grand tourer finished in satin British-emerald metallic paint with exposed carbon splitters and amber DRL light blades' },
      { code: '114', group: 'auto', name: 'Exposed Dry-Carbon Roof Air Scoop & Engine Louvers', subject: 'elevated rear three-quarter detail of a central matte-carbon roof air snorkel feeding stepped smoked-glass engine deck louvers on an unbranded hypercar' },
      { code: '115', group: 'auto', name: 'Knurled Billet Overhead Console Toggle Switch Array', subject: 'macro cockpit detail of aviation-inspired knurled billet-aluminum overhead toggle switches set in matte carbon fiber completely free of labels or icons' },
      { code: '116', group: 'auto', name: 'Deep-Dish Forged Satin-Bronze Motorsport Wheel Lip', subject: 'low oblique macro of a multi-piece forged satin-bronze deep-dish supercar wheel with titanium perimeter bolts resting on rain-slicked tarmac' },
      { code: '117', group: 'auto', name: 'High-Speed Circuit Apex Kerb Drift & Spark Trail', subject: 'action motorsport capture of an unbranded pearl-titanium track hypercar clipping a wet circuit apex kerb with glowing titanium undertray sparks' },
      { code: '118', group: 'auto', name: 'Rain-Slicked Pit-Lane Reflection Carbon Hypercar', subject: 'low water-level reflection of an unbranded exposed-carbon hypercar with illuminated laser-white headlights mirrored cleanly on wet pit-lane asphalt' },
      { code: '119', group: 'auto', name: 'Dihedral Gullwing Door Billet Carbon Hinge Mechanism', subject: 'architectural mechanical macro of an open dihedral supercar door showcasing its sculpted billet-aluminum hydraulic strut and exposed carbon sill' },
      { code: '120', group: 'auto', name: 'Sculpted Side-Intake Venturi Aero Tunnel Channel', subject: 'dramatic side-lit macro tracing the deep flowing Venturi air channel carved along a liquid-tungsten metallic hypercar flank into a carbon radiator duct' },
      { code: '121', group: 'auto', name: 'Smoked-Glass Rear Louvers Over Glowing V12 Intake', subject: 'rear-quarter macro through dark smoked-glass engine louvers revealing crimson-anodized intake runners and woven carbon airboxes' },
      { code: '122', group: 'auto', name: 'Dual-Clutch Sequential Gearbox Cutaway Gears Macro', subject: 'precision industrial macro of helical machined steel dual-clutch supercar transmission gears gleaming with thin amber synthetic lubricant film' }
    ]
  },
  {
    label: '11. HAUTE HORLOGERIE & TOURBILLON VOL. 2 (123–144)',
    items: [
      { code: '123', group: 'horology', name: 'Double-Axis Spherical Gyrotourbillon Cage Macro', subject: 'extreme horological macro of an unbranded multi-axis spherical titanium gyrotourbillon cage suspended inside a domed sapphire aperture with blued hands' },
      { code: '124', group: 'horology', name: 'Minute Repeater Cathedral Gongs & Polished Hammers', subject: 'macro calibre view of mirror-polished steel minute-repeater striking hammers poised beside coiled blued-steel cathedral acoustic gongs in an 18K gold case' },
      { code: '125', group: 'horology', name: 'Monoblock Clear Sapphire-Crystal Skeleton Timepiece', subject: 'unbranded luxury mechanical wristwatch milled entirely from transparent solid sapphire crystal exposing suspended anthracite titanium gear bridges' },
      { code: '126', group: 'horology', name: 'Grand Feu Obsidian Black Enamel Dress Watch (Zero Text)', subject: 'ultra-minimalist unbranded platinum dress watch featuring a deep kiln-fired obsidian black grand feu enamel dial and razor-thin rose-gold hands' },
      { code: '127', group: 'horology', name: 'Openworked Perpetual Calendar Mechanical Bridges', subject: 'macro horology view of a smoked-sapphire openworked perpetual calendar mechanism showing concentric skeletonized wheels completely free of words or numerals' },
      { code: '128', group: 'horology', name: 'Geneva-Striped Côtes de Genève Calibre Mainplate', subject: 'extreme 1:1 macro of hand-finished parallel Côtes de Genève wave striping across rhodium-plated German silver bridges and recessed ruby jewels' },
      { code: '129', group: 'horology', name: 'Hand-Engraved 22K Solid Gold Guilloché Rotor Mass', subject: 'caseback macro of a heavy 22K yellow-gold oscillating automatic winding rotor adorned with deep hand-engraved geometric sunburst relief' },
      { code: '130', group: 'horology', name: 'Split-Seconds Rattrapante Chronograph Clamps Macro', subject: 'mechanical macro of an intricate split-seconds rattrapante chronograph column wheel, mirror-beveled steel clamps, and jewel pivots' },
      { code: '131', group: 'horology', name: 'Platinum Micro-Rotor Ultra-Thin Mechanical Calibre', subject: 'macro movement view of an ultra-thin hand-finished mechanical calibre centered on a recessed guilloché 950 platinum off-center micro-rotor' },
      { code: '132', group: 'horology', name: 'Black DLC Brushed Ceramic Tonneau Case Architecture', subject: 'architectural macro of an unbranded curved tonneau watch case crafted from matte-black ceramic and brushed titanium spline screws' },
      { code: '133', group: 'horology', name: 'Flame-Blued Breguet Overcoil Hairspring Macro', subject: 'extreme optical macro of a concentric flame-blued steel Breguet overcoil hairspring breathing gently inside a gold balance assembly' },
      { code: '134', group: 'horology', name: 'Baguette-Diamond Set Platinum Watch Lugs & Bezel', subject: 'macro luxury timepiece detail showing seamless invisible-set baguette white diamonds lining brushed 950 platinum case lugs and bezel' },
      { code: '135', group: 'horology', name: 'Rare Blue-Grey Tantalum Case Satin-Brushed Watch', subject: 'unbranded rare blue-grey solid tantalum mechanical dress watch pairing satin-brushed flanks with a warm rose-gold stepped bezel' },
      { code: '136', group: 'horology', name: 'Double-Balance Openworked Rose-Gold Skeleton Calibre', subject: 'macro front view of an unbranded 18K rose-gold double-balance wheel skeleton timepiece revealing symmetric golden escapement bridges' },
      { code: '137', group: 'horology', name: 'Grand Sonnerie Acoustic Chime Mechanism Macro', subject: 'close-up horological engineering view of twin mirror-polished steel sonnerie hammers and silent centrifugal governor flywheels' },
      { code: '138', group: 'horology', name: 'Hammered Frosted White-Gold Case & Integrated Bracelet', subject: 'macro surface study of Florentine hand-hammered frosted 18K white-gold watch bezel and bracelet links sparkling like fine diamond dust' },
      { code: '139', group: 'horology', name: 'Warm Salmon Concentric Guilloché Dial (Zero Text)', subject: 'extreme macro of an unbranded warm copper-salmon hand-guilloché watch dial paired with flame-blued leaf hands and polished baton indices' },
      { code: '140', group: 'horology', name: 'Titanium Saturation Diver Helium Escape Valve Macro', subject: 'side-case engineering macro of a bead-blasted Grade-5 titanium deep-sea watch crown guard and flush helium escape valve beaded with ocean spray' },
      { code: '141', group: 'horology', name: 'High-Dome Box Sapphire Crystal Optical Edge Refraction', subject: 'dramatic low-angle macro looking across a thick box-domed sapphire crystal distorting polished metallic hour markers into warm optical curves' },
      { code: '142', group: 'horology', name: 'Hand-Stitched Matte Alligator Strap & Solid Gold Clasp', subject: 'macro craftsmanship detail of an unbranded matte-espresso alligator leather watch strap meeting a brushed 18K rose-gold deployant buckle' },
      { code: '143', group: 'horology', name: 'Swiss Lever Escapement Wheel & Ruby Pallet Fork', subject: 'microscopic horology study of a skeletonized golden escape wheel engaging translucent crimson ruby pallet stones in razor-sharp focus' },
      { code: '144', group: 'horology', name: 'Deep Aventurine Celestial Sky-Chart Horology Dial', subject: 'unbranded astronomical wristwatch displaying a deep glittering blue aventurine sky dome traced by delicate hair-thin 24K gold orbital rings' }
    ]
  },
  {
    label: '12. HIGH JEWELRY & RAW DIAMONDS VOL. 2 (145–166)',
    items: [
      { code: '145', group: 'jewelry', name: 'Neon-Blue Paraiba Tourmaline Platinum High Ring', subject: 'electrifying lagoon-blue Brazilian Paraiba tourmaline cushion-cut ring framed by pear-shaped white diamonds in hand-forged platinum' },
      { code: '146', group: 'jewelry', name: 'Padparadscha Sunset Sapphire High-Jewelry Pendant', subject: 'rare lotus-pink-and-orange Padparadscha sapphire suspended from an articulated platinum diamond rivière necklace casting warm sunset fire' },
      { code: '147', group: 'jewelry', name: 'Asscher-Cut Flawless White Diamond Architectural Fire', subject: 'extreme macro of a 10-carat Asscher-cut D-flawless diamond solitaire showcasing hypnotic concentric step-cut hall-of-mirrors symmetry' },
      { code: '148', group: 'jewelry', name: 'Sculptural Platinum & Marquise Diamond Tiara Crest', subject: 'museum-grade articulated platinum and marquise-cut diamond sculptural diadem crest gleaming softly inside a midnight velvet vitrine' },
      { code: '149', group: 'jewelry', name: 'Colombian Emerald & Carved Black Onyx Art-Deco Cuff', subject: 'geometric Art-Deco high-jewelry bracelet uniting carved glossy black onyx, frosted rock crystal, white diamonds, and cabochon emeralds' },
      { code: '150', group: 'jewelry', name: 'South Sea Golden Pearl & Pavé Diamond Sculptural Brooch', subject: 'luminous deep-gold South Sea pearl cradled within fluid satin-brushed 18K gold ribbons lined with white micro-pavé diamonds' },
      { code: '151', group: 'jewelry', name: 'Color-Change Alexandrite Dual-Tone Gemstone Macro', subject: 'extreme gemological macro of a faceted Russian alexandrite shifting magically between deep emerald-teal and rich raspberry-violet' },
      { code: '152', group: 'jewelry', name: 'Raw Hexagonal Uncut Emerald Crystal in Dark Schist', subject: 'natural translucent vivid-green hexagonal rough emerald prism emerging organically from fractured dark grey metamorphic host rock' },
      { code: '153', group: 'jewelry', name: 'Lightning Ridge Black Opal Harlequin Color-Play Macro', subject: 'extreme macro of an Australian black opal cabochon blazing with mosaic emerald, crimson, cobalt, and electric-gold harlequin fire' },
      { code: '154', group: 'jewelry', name: 'Imperial Sherry Topaz & Brushed 24K Gold Signet Ring', subject: 'architectural brushed 24K solid-gold bezel signet ring flush-set with an elongated emerald-cut golden-sherry Imperial topaz' },
      { code: '155', group: 'jewelry', name: 'Pear & Marquise Diamond Cascading Waterfall Choker', subject: 'fluid haute-joaillerie platinum collar necklace cascading with graduated pear-shaped and marquise white diamonds over charcoal velvet' },
      { code: '156', group: 'jewelry', name: 'Burmese Crimson Spinel & Platinum Drop Earrings', subject: 'matched pair of glowing vivid-crimson Burmese cushion spinels suspended from knife-edge platinum diamond chandelier drops' },
      { code: '157', group: 'jewelry', name: 'Uncut Raw Pigeon-Blood Ruby Crystal on Wet Basalt', subject: 'natural translucent crimson hexagonal rough ruby crystal gleaming with water droplets on fractured black volcanic basalt' },
      { code: '158', group: 'jewelry', name: 'Deep Violet-Blue Tanzanite Cushion-Cut Platinum Ring', subject: 'velvety royal-violet-blue cushion-cut tanzanite high-jewelry ring embraced by tapered shield-cut white diamonds in 950 platinum' },
      { code: '159', group: 'jewelry', name: 'Invisible-Set Baguette Diamond Geometric Cocktail Ring', subject: 'sculptural architectural ring paved entirely in seamless invisible-set baguette white diamonds radiating crisp crystalline light beams' },
      { code: '160', group: 'jewelry', name: 'Hand-Hammered 24K Solid Gold Sculptural Torque Collar', subject: 'bold minimalist hand-forged 24K pure gold open torque collar displaying organic hammer-planished satin facets on honed travertine' },
      { code: '161', group: 'jewelry', name: 'Smoky Quartz Crystal Cluster & Molten Gold Filigree', subject: 'natural smoky-quartz crystalline spires interlaced with delicate hand-cast 24K molten gold sculptural ribbons on dark slate' },
      { code: '162', group: 'jewelry', name: 'Fancy Vivid Blue Diamond Radiant-Cut Caustics Macro', subject: 'extreme macro of a rare Fancy Vivid Blue radiant-cut diamond projecting sapphire-and-violet caustic arcs across black mirror glass' },
      { code: '163', group: 'jewelry', name: 'Ural Demantoid Garnet Intense Spectral Fire Macro', subject: 'close-up gemological macro of a brilliant-cut vivid-green demantoid garnet flashing higher rainbow dispersion fire than diamond' },
      { code: '164', group: 'jewelry', name: 'Santa Maria Aquamarine Step-Cut Platinum Ring', subject: 'crystal-clear deep sea-blue Santa Maria emerald-cut aquamarine ring set cleanly in mirror-polished architectural platinum' },
      { code: '165', group: 'jewelry', name: 'Matte Platinum & Black-Diamond Architectural Cufflinks', subject: 'pair of precision-milled matte 950 platinum geometric cufflinks inlaid with flush-set faceted black diamonds on obsidian stone' },
      { code: '166', group: 'jewelry', name: 'Master Gemologist Dark Velvet Loose Diamond Sorting Tray', subject: 'curated assortment of loose emerald-cut, pear, and oval white diamonds arranged beside titanium tweezers on a charcoal velvet parcel tray' }
    ]
  },
  {
    label: '13. CLIFF VILLAS, PENTHOUSES & ARCHITECTURAL MASTERPIECES (167–188)',
    items: [
      { code: '167', group: 'architecture', name: 'Amalfi Vertical Limestone Cliff Sanctuary & Sea Terrace', subject: 'dramatic vertical terraced limestone-and-glass luxury villa carved directly into sheer Amalfi coastal cliffs above deep turquoise Mediterranean water' },
      { code: '168', group: 'architecture', name: 'Volcanic Caldera Minimalist Whitewashed Infinity Villa', subject: 'sculptural minimalist curved-plaster caldera cliff villa with a mirror-calm cantilevered infinity pool overlooking golden volcanic sea horizon' },
      { code: '169', group: 'architecture', name: 'Big Sur Cantilevered Steel & Redwood Ocean Estate', subject: 'modernist weathered-steel, cedar, and frameless-glass sanctuary cantilevered dramatically over misty Pacific granite sea cliffs' },
      { code: '170', group: 'architecture', name: 'Swiss Lakefront Glass & Travertine Minimalist Pavilion', subject: 'horizontal Swiss travertine-and-glass architectural residence reflecting seamlessly in a mirror-still alpine glacial lake at blue hour' },
      { code: '171', group: 'architecture', name: 'Sky-High Duplex Penthouse Glass-Bottom Pool Terrace', subject: 'soaring 80th-floor duplex penthouse terrace featuring a cantilevered glass-edge swimming pool and warm limestone lounge above twilight clouds' },
      { code: '172', group: 'architecture', name: 'Double-Height Corner Glass Penthouse Salon & Fireplace', subject: 'expansive corner-glass luxury penthouse salon anchored by a suspended blackened-steel fireplace and travertine plinths over dusk skyline lights' },
      { code: '173', group: 'architecture', name: 'Norwegian Fjord Cantilevered Timber & Basalt Sanctuary', subject: 'Nordic architectural retreat crafted from dark oiled pine, raw basalt, and panoramic glazing perched quietly above a misty glacial fjord' },
      { code: '174', group: 'architecture', name: 'Patagonia Glacial Lake Raw-Concrete Monolith Villa', subject: 'bold low-slung architectural concrete-and-glass estate reflecting jagged snow-dusted Patagonian granite spires across turquoise lake water' },
      { code: '175', group: 'architecture', name: 'Desert Canyon Glass-Bridge Architectural Residence', subject: 'dramatic modernist glass-and-corten residence spanning across a red sandstone desert canyon with a sunken sunlit reflecting court' },
      { code: '176', group: 'architecture', name: 'Balinese Volcanic-Stone Jungle Canopy Infinity Villa', subject: 'open-air tropical architectural villa built from carved black volcanic stone, teak louvers, and an emerald infinity pool floating over misty jungle' },
      { code: '177', group: 'architecture', name: 'Alpine Heated-Slate Ski-In Chalet Twilight Terrace', subject: 'ultra-luxury timber-and-stone mountain sanctuary with a steaming dark-slate outdoor lap pool surrounded by deep untouched winter snowdrifts' },
      { code: '178', group: 'architecture', name: 'Japanese Cedar Mountain Onsen Architectural Pavilion', subject: 'serene contemporary Japanese charred-cedar and black-granite mountain pavilion with steaming mineral spring water under falling snow' },
      { code: '179', group: 'architecture', name: 'Brutalist Concrete Ocean-Break Gallery Residence', subject: 'monumental board-formed brutalist concrete coastal residence framing dramatic crashing Atlantic swells through massive seamless aperture glazing' },
      { code: '180', group: 'architecture', name: 'Tuscan Cypress Hilltop Contemporary Limestone Estate', subject: 'refined contemporary limestone-and-bronze villa nestled atop a misty rolling cypress ridge bathed in low amber golden-hour light' },
      { code: '181', group: 'architecture', name: 'Parisian Minimalist Limestone Penthouse & Curved Salon', subject: 'sunlit contemporary Parisian penthouse pairing restored herringbone oak floors with minimalist sculptural plaster arches and bronze lighting' },
      { code: '182', group: 'architecture', name: 'Cloud-Wrapped Mountain Peak Frameless Glass Villa', subject: 'ultra-private cantilevered glass-and-dark-granite hillside sanctuary emerging gracefully above swirling silver twilight mountain clouds' },
      { code: '183', group: 'architecture', name: 'Overwater Teak & Glass Private Lagoon Pavilion', subject: 'architectural overwater luxury residence built from weathered Burmese teak and sliding glass walls hovering above luminous turquoise coral waters' },
      { code: '184', group: 'architecture', name: 'Geothermal Black-Basalt Moss-Roof Nordic Residence', subject: 'low-profile Icelandic black-basalt and triple-glass sanctuary blending into mossy lava fields beside a steaming turquoise mineral lagoon' },
      { code: '185', group: 'architecture', name: 'Double-Height Timber & Bronze Alpine Penthouse Hearth', subject: 'cathedral-ceiling alpine penthouse interior with brushed smoked oak rafters, monolithic stone hearth, and panoramic twilight glacier peaks' },
      { code: '186', group: 'architecture', name: 'Riviera Harbor Overlook Travertine Terrace Suite', subject: 'elevated Riviera penthouse terrace paved in honed Roman travertine with frameless glass balustrades overlooking glowing dusk harbor waters' },
      { code: '187', group: 'architecture', name: 'Vineyard Concrete, Corten & Glass Private Estate', subject: 'horizontal modernist architectural estate carved into sunlit terraced hillside vineyards with reflecting shallow water channels' },
      { code: '188', group: 'architecture', name: 'Subterranean Desert Courtyard Villa with Sky Oculus', subject: 'carved subterranean sandstone luxury residence centered around a tranquil turquoise reflecting court beneath a giant circular open sky oculus' }
    ]
  },
  {
    label: '14. LUXURY SPA, MARBLE INTERIORS & WELLNESS SANCTUARIES (189–210)',
    items: [
      { code: '189', group: 'architecture', name: 'Calacatta Viola Veined Marble Private Hammam Suite', subject: 'opulent private spa hammam clad floor-to-ceiling in book-matched Calacatta Viola burgundy-veined marble with gentle rising warm mist' },
      { code: '190', group: 'architecture', name: 'Subterranean Thermal Basalt Stone Vitality Pool', subject: 'tranquil subterranean thermal spa hall carved from split-face black basalt with an illuminated mineral plunge pool and vaulted skylight' },
      { code: '191', group: 'architecture', name: 'Backlit Honey-Onyx Architectural Luxury Powder Room', subject: 'minimalist luxury powder room anchored by a translucent backlit golden honey-onyx stone feature wall and monolithic floating bronze basin' },
      { code: '192', group: 'architecture', name: 'Carved Monolithic Roman Travertine Pedestal Sink', subject: 'sculptural bathroom centerpiece featuring a fluted solid Roman travertine freestanding basin with wall-mounted satin-brass spout' },
      { code: '193', group: 'architecture', name: 'Private Cedar & Smoked-Glass Finnish Panorama Sauna', subject: 'architectural private sauna lined in knot-free horizontal Western red cedar benches with warm indirect lighting overlooking snowy pines' },
      { code: '194', group: 'architecture', name: 'Vaulted Limestone Contemporary Roman Thermal Bath', subject: 'monumental vaulted pale-limestone spa bathhouse with slender monolithic columns mirroring seamlessly across glass-still emerald thermal water' },
      { code: '195', group: 'architecture', name: 'Glass Rain-Shower Atrium Over Private Moss Courtyard', subject: 'frameless glass architectural rain-shower sanctuary open visually onto a serene rain-beaded Zen bamboo and volcanic-stone courtyard' },
      { code: '196', group: 'architecture', name: 'Book-Matched Emerald Verde Alpi Marble Spa Salon', subject: 'dramatic luxury bath interior dressed in rich emerald-green Verde Alpi marble slabs paired with satin-brushed unlacquered brass fixtures' },
      { code: '197', group: 'architecture', name: 'Sunken Heated Dark-Slate Hydrotherapy Plunge Pool', subject: 'minimalist sunken black-slate wellness plunge pool recessed flush into wide stone decking with gentle illuminated water ripples' },
      { code: '198', group: 'architecture', name: 'Architectural Bronze Water-Spout & Black Granite Basin', subject: 'macro interior spa detail of crystal-clear water pouring laminarly from a matte-bronze architectural spout into carved honed black granite' },
      { code: '199', group: 'architecture', name: 'Minimalist Microcement & Travertine Relaxation Lounge', subject: 'serene monochromatic spa lounge sculpted from warm hand-troweled microcement arches, linen daybeds, and recessed amber cove light' },
      { code: '200', group: 'architecture', name: 'Private Slate & Smoked-Glass Recovery Wellness Suite', subject: 'ultra-modern private athlete recovery sanctuary combining dark honed slate cold-plunge monoliths with warm indirect timber lighting' },
      { code: '201', group: 'architecture', name: 'Candlelit Volcanic-Stone Private Massage Sanctuary', subject: 'intimate dark-basalt and oiled-teak private wellness treatment room glowing warmly with unscented architectural pillar candles and soft linen' },
      { code: '202', group: 'architecture', name: 'Rooftop Glass-Walled Steam Sanctuary Over Forest Mist', subject: 'elevated frameless-glass steam and relaxation pavilion hovering above misty alpine evergreen canopy at tranquil blue hour' },
      { code: '203', group: 'architecture', name: 'Fluted Translucent Alabaster Wall Sconces on Plaster', subject: 'architectural interior detail of twin hand-carved fluted white alabaster cylindrical sconces glowing warmly against Venetian lime plaster' },
      { code: '204', group: 'architecture', name: 'Hand-Carved White Carrara Marble Sculptural Soaking Tub', subject: 'organic egg-shaped soaking bathtub carved from a single solid block of honed Carrara marble bathed in soft morning skylight' },
      { code: '205', group: 'architecture', name: 'Dark Emperador Marble & Fluted Walnut Double Vanity', subject: 'flagship master bath double vanity uniting richly veined brown Emperador marble counters, fluted walnut drawers, and backlit frameless mirrors' },
      { code: '206', group: 'architecture', name: 'Indoor Architectural Waterfall Down Split-Face Slate', subject: 'double-height luxury spa feature wall with a whisper-thin sheet of sunlit water cascading smoothly over dark split-face stacked slate' },
      { code: '207', group: 'architecture', name: 'Acoustic Timber-Slatted Zen Meditation Pavilion', subject: 'quiet circular meditation sanctuary formed from vertical oiled oak louvers filtering warm golden-hour stripes across pale limestone' },
      { code: '208', group: 'architecture', name: 'Heated Limestone Loungers Beside Mirror Reflection Pool', subject: 'sculpted ergonomic heated limestone wellness loungers lined cleanly along a dark mirror-still indoor reflection pool' },
      { code: '209', group: 'architecture', name: 'Japanese Hinoki Cypress Soaking Tub in Morning Steam', subject: 'traditional-meets-modern joinery hinoki cypress deep soaking tub overflowing gently with steaming spring water beside shoji-filtered daylight' },
      { code: '210', group: 'architecture', name: 'Backlit Quartzite Luxury Spa Reception Monolith', subject: 'serene five-star wellness sanctuary foyer centered on a sculpted backlit Taj Mahal quartzite reception monolith and dry-branch sculpture' }
    ]
  },
  {
    label: '15. SUPERYACHTS, PRIVATE JETS & BESPOKE MOBILITY (211–232)',
    items: [
      { code: '211', group: 'mobility', name: '120m Ice-Class Explorer Superyacht Amidst Arctic Icebergs', subject: 'commanding unbranded 120-meter matte-navy and white explorer superyacht cruising silently through mirror-calm polar water framed by towering turquoise icebergs' },
      { code: '212', group: 'mobility', name: 'Superyacht Fold-Down Sea-Level Teak Balcony Lounge', subject: 'unbranded mega-yacht hydraulic fold-down sea terrace lined in fresh Burmese teak and cream marine cushions hovering inches above crystal sapphire water' },
      { code: '213', group: 'mobility', name: 'Private Business Jet Master Bedroom Above Sunset Clouds', subject: 'ultra-long-range private jet stateroom bedroom dressed in ivory cashmere, brushed walnut walls, and panoramic oval windows overlooking glowing sunset clouds' },
      { code: '214', group: 'mobility', name: 'Superyacht Glass-Bottom Bridge Deck Infinity Pool', subject: 'upper deck of an unbranded 110-meter superyacht showcasing a cantilevered glass-bottom swimming pool refracting azure light onto teak below' },
      { code: '215', group: 'mobility', name: 'Private Jet Espresso Galley in Walnut & Brushed Brass', subject: 'bespoke private jet refreshment galley crafted from dark book-matched walnut, satin brass inlays, crystal glassware, and honed stone counter' },
      { code: '216', group: 'mobility', name: 'Unbranded Supersonic Twin-Engine Business Jet Concept', subject: 'sleek needle-nose unbranded pearl-white and carbon supersonic business jet poised on a wet dusk runway with zero tail numbers or markings' },
      { code: '217', group: 'mobility', name: 'Superyacht Owner Suite 180-Degree Panoramic Bow View', subject: 'superyacht master stateroom wrapped in curved floor-to-ceiling marine glazing overlooking an unobstructed teak bow deck and twilight sea horizon' },
      { code: '218', group: 'mobility', name: 'Private Hangar Mirror-Polished Jet & Hypercar Pair', subject: 'dramatic low-angle view inside a dark concrete executive hangar pairing an unbranded satin-silver business jet beside a matching low-slung hypercar' },
      { code: '219', group: 'mobility', name: 'Carbon-Fiber Electric Hydrofoil Tender Skimming Bay', subject: 'futuristic unbranded glossy carbon-fiber luxury hydrofoil yacht tender flying effortlessly above mirror-smooth Mediterranean coastal water' },
      { code: '220', group: 'mobility', name: 'Superyacht Illuminated Underwater Stern Transom Dusk', subject: 'rear twilight study of an unbranded 90-meter superyacht wide swim platform glowing emerald-turquoise from recessed underwater hull lights' },
      { code: '221', group: 'mobility', name: 'Bespoke Satin-Obsidian Luxury Off-Road SUV on Pass', subject: 'commanding unbranded satin-obsidian luxury architectural SUV with crisp LED blades parked on a misty wet Scottish highland mountain road' },
      { code: '222', group: 'mobility', name: 'Hand-Beaten Raw Aluminum Coachbuilt Touring Coupe', subject: 'timeless unbranded bespoke coachbuilt grand touring coupe sculpted from hand-wheeled brushed raw aluminum inside a dark gallery studio' },
      { code: '223', group: 'mobility', name: 'Private Jet Oval Window Framing Golden Alpine Peaks', subject: 'intimate cabin perspective looking past hand-stitched cream leather armrest through a spotless oval jet window toward snow-dusted golden Alps' },
      { code: '224', group: 'mobility', name: 'Superyacht Aft Helideck at Golden Mediterranean Sunset', subject: 'wide cinematic shot of a sleek unbranded matte-graphite helicopter resting on an illuminated superyacht teak helideck against warm amber skies' },
      { code: '225', group: 'mobility', name: 'Luxury Twin-Hull Expedition Catamaran in Emerald Fjord', subject: 'sleek unbranded dark-grey and glass 45-meter luxury power catamaran gliding smoothly beneath waterfall-laced emerald fjord cliffs' },
      { code: '226', group: 'mobility', name: 'Unbranded Grand Tourer Parked at Cliffside Villa Court', subject: 'low-slung unbranded liquid-bronze luxury grand tourer parked on honed travertine beside a twilight Mediterranean cliffside villa' },
      { code: '227', group: 'mobility', name: 'Custom Limousine Yacht Tender in Cream Leather & Teak', subject: 'architectural close-up of a bespoke enclosed mahogany-and-glass superyacht limousine tender with hand-stitched ivory marine leather seating' },
      { code: '228', group: 'mobility', name: 'Executive Jet Smoked-Oak Conference Lounge Cabin', subject: 'flagship private jet conference section uniting smoked-oak inlaid dining table, cognac leather swivel armchairs, and warm brass wall sconces' },
      { code: '229', group: 'mobility', name: 'Superyacht Floodable Internal Tender & Submersible Bay', subject: 'dramatic architectural interior view of an illuminated mega-yacht hull garage housing a matte-black personal deep-sea exploration submersible' },
      { code: '230', group: 'mobility', name: 'Hand-Built Carbon-Fiber Racing Super-Sailboat Deck', subject: 'sweeping deck view of an unbranded 60-meter carbon-fiber luxury sailing yacht heeled cleanly in golden breeze with flush teak and titanium winches' },
      { code: '231', group: 'mobility', name: 'Autonomous Electric Flagship Limousine Lounge Interior', subject: 'serene unbranded luxury electric cabin with facing cashmere-and-leather lounge seats, walnut console, and panoramic electrochromic glass roof' },
      { code: '232', group: 'mobility', name: 'Matte-Titanium Twin-Turbine VIP Helicopter Coastal Pad', subject: 'sleek unbranded matte-titanium twin-engine executive helicopter parked on a cantilevered cliffside stone helipad overlooking dusk ocean swells' }
    ]
  },
  {
    label: '16. MICHELIN CULINARY, AGED SPIRITS & ARTISAN GASTRONOMY (233–254)',
    items: [
      { code: '233', group: 'culinary', name: 'Beluga Caviar on Mother-of-Pearl Spoon Over Crushed Ice', subject: 'extreme luxury gastronomy macro of glistening silver-grey Beluga caviar pearls poised on an iridescent mother-of-pearl spoon over crystal ice' },
      { code: '234', group: 'culinary', name: 'Shaved Black Périgord Truffle Over Silky Velouté', subject: 'Michelin culinary macro of paper-thin marbled black Périgord truffle shavings falling onto glossy chestnut velouté in handmade dark porcelain' },
      { code: '235', group: 'culinary', name: 'Aged 50-Year Cognac Swirling Inside Cut-Crystal Snifter', subject: 'high-speed studio macro of deep mahogany-amber aged cognac swirling cleanly inside an unbranded hand-blown crystal tulip glass with golden caustics' },
      { code: '236', group: 'culinary', name: 'Otoro Bluefin Sashimi & Gold-Leaf Kaiseki Slate Plate', subject: 'refined Kyoto kaiseki macro of delicately marbled ruby Otoro sashimi garnished with fresh grated wasabi and subtle 24K gold flake on wet black slate' },
      { code: '237', group: 'culinary', name: 'Hand-Tempered Dark Chocolate Bonbon Mirror Glaze', subject: 'extreme patisserie macro of sculptural geometric dark-chocolate bonbons boasting liquid mirror glaze and brushed bronze cocoa-butter shimmer' },
      { code: '238', group: 'culinary', name: 'Flaming Binchotan Charcoal A5 Wagyu Sear Macro', subject: 'dramatic culinary action macro of heavily marbled A5 Wagyu beef searing over glowing white-hot Japanese binchotan charcoal with rising amber sparks' },
      { code: '239', group: 'culinary', name: 'Vintage Champagne Effervescence in Hand-Blown Flute', subject: 'crystal-clear macro of golden vintage champagne ribbons of pinpoint bubbles rising gracefully inside a wafer-thin unbranded crystal flute' },
      { code: '240', group: 'culinary', name: 'Hand-Cut Saffron Tagliolini Twirl in Burnished Copper', subject: 'high-gastronomy close-up of glossy golden saffron tagliolini glazed in aged butter emulsion lifted cleanly above an unbranded burnished copper pan' },
      { code: '241', group: 'culinary', name: 'Butter-Poached Lobster Tail with Coral Emulsion Drops', subject: 'Michelin fine-dining macro of pearlescent butter-poached lobster medallion accented by glossy coral reduction beads on raw black ceramic' },
      { code: '242', group: 'culinary', name: 'Ceremonial Jade Matcha Whisking Micro-Foam Macro', subject: 'intimate macro of a handcrafted bamboo chasen whisk whipping vibrant emerald ceremonial matcha into velvety micro-foam inside a black raku bowl' },
      { code: '243', group: 'culinary', name: 'Artisanal Blistered Sourdough Crust Steam Break Macro', subject: 'warm tactile bakery macro of a dark caramelized artisanal sourdough loaf torn open revealing lacy open crumb and rising golden steam' },
      { code: '244', group: 'culinary', name: 'Smoked Amber Cocktail Under Glass Cloche Vapor Reveal', subject: 'moody bar-craft macro as a crystal cloche lifts off an unbranded faceted rocks glass releasing swirling aromatic oak smoke around an amber cocktail' },
      { code: '245', group: 'culinary', name: 'Caramelized Black Fig & Spun-Sugar Michelin Dessert', subject: 'architectural fine-dining pastry macro of roasted split black fig, glossy honey glaze, and delicate spun-gold caramel dome on matte stoneware' },
      { code: '246', group: 'culinary', name: 'Cold-Pressed Liquid-Gold Olive Oil Ribbon Pour Macro', subject: 'high-speed macro of luminous emerald-gold first-press olive oil pouring in a smooth helical ribbon into a carved black basalt tasting dish' },
      { code: '247', group: 'culinary', name: 'Dry-Aged Prime Ribeye Marbling on Himalayan Salt Slab', subject: 'butcher-atelier macro of a deeply marbled bone-in dry-aged ribeye resting atop a translucent backlit pink mineral salt block with rosemary' },
      { code: '248', group: 'culinary', name: 'Saffron Bouillabaisse Pour Into Handmade Stoneware', subject: 'dynamic Michelin table-side pour of luminous golden saffron seafood consommé from a matte-black ceramic pitcher over seared scallops' },
      { code: '249', group: 'culinary', name: 'Velvet Espresso Ristretto Slow Extraction Wave Macro', subject: 'extreme high-speed macro of syrupy mahogany-and-gold espresso ristretto streaming smoothly from a naked brass portafilter in warm rim light' },
      { code: '250', group: 'culinary', name: 'Raw Bar Oysters on Shaved Ice & Sea-Mist Vapor', subject: 'luxury coastal gastronomy platter of glistening pearlescent oysters nested in crystal-clear shaved ice on hammered silver with subtle cold mist' },
      { code: '251', group: 'culinary', name: '25-Year Aged Balsamic Glossy Syrupy Drop Macro', subject: 'minimalist culinary macro of a single dense mirror-black aged balsamic vinegar drop resting cleanly atop pale Parmigiano crystalline shard' },
      { code: '252', group: 'culinary', name: 'Heavy Cut-Crystal Whiskey Decanter & Amber Caustics', subject: 'unbranded architectural diamond-cut crystal spirit decanter filled with glowing amber single-malt casting warm geometric light on dark walnut' },
      { code: '253', group: 'culinary', name: 'Rare White Alba Truffle Micro-Texture Culinary Study', subject: 'extreme museum-grade culinary macro of a whole brushed white Alba truffle beside translucent shaved ribbons on dark slate' },
      { code: '254', group: 'culinary', name: 'Avant-Garde Nordic Tasting Course on Lava Stoneware', subject: 'three-star Nordic fine-dining composition of charred langoustine, wild sea buckthorn pearls, and pine oil plated on fractured black lava rock' }
    ]
  },
  {
    label: '17. NATIONAL GEOGRAPHIC & BBC WILDLIFE VOL. 2 (255–276)',
    items: [
      { code: '255', group: 'wildlife', name: 'Great White Shark Breaching Misty Cape Ocean Swell', subject: 'colossal great white shark breaching full-body above dark turbulent Cape ocean swells amidst frozen sheets of sparkling sea spray' },
      { code: '256', group: 'wildlife', name: 'Cheetah Full-Stride Sprint Kicking Golden Savanna Dust', subject: 'sleek East African cheetah locked at peak airborne hunting stride kicking up backlit golden dust plumes across open savanna plains' },
      { code: '257', group: 'wildlife', name: 'Snowy Owl Gliding Silently Over Arctic Winter Drift', subject: 'pure white snowy owl with golden piercing eyes gliding low with outstretched wings across blue-shadowed Arctic snowdrifts' },
      { code: '258', group: 'wildlife', name: 'Bengal Tiger Submerged Eyes-Above Emerald Jungle Pool', subject: 'powerful royal Bengal tiger silently submerged up to its whisker line in mirror-calm emerald jungle water staring intensely forward' },
      { code: '259', group: 'wildlife', name: 'Giant Oceanic Manta Ray Gliding Through Sunlit Reef', subject: 'majestic black-and-white giant oceanic manta ray banking effortlessly through shafts of turquoise sunlight in deep clear pelagic water' },
      { code: '260', group: 'wildlife', name: 'Tusker Bull Elephant in Golden Namibian Dust Haze', subject: 'ancient colossal African bull elephant with sweeping ivory tusks striding through glowing golden sunset dust haze across arid plains' },
      { code: '261', group: 'wildlife', name: 'Alaskan Grizzly Bear Catching Leaping Salmon in Rapids', subject: 'massive wet Alaskan coastal brown bear snapping mid-air at a silver leaping salmon amidst churning sunlit waterfall spray' },
      { code: '262', group: 'wildlife', name: 'Emperor Penguin Huddle in Polar Golden Dawn Light', subject: 'dignified emperor penguins standing resiliently on sculpted blue Antarctic sea ice bathed in warm rose-gold polar horizon glow' },
      { code: '263', group: 'wildlife', name: 'Crowned Harpy Eagle Close Portrait in Cloud Forest', subject: 'commanding Amazonian harpy eagle with fanned double-crest slate feathers perched high on a moss-draped emergent canopy limb' },
      { code: '264', group: 'wildlife', name: 'Orca Pod Slicing Through Mirror-Calm Norwegian Fjord', subject: 'towering obsidian dorsal fins of wild orcas surfacing cleanly through liquid-silver Arctic fjord water beneath snow-capped dusk cliffs' },
      { code: '265', group: 'wildlife', name: 'Red Fox Leaping High Into Deep Winter Powder Snow', subject: 'vivid copper-red winter fox suspended mid-arc diving gracefully into untouched sunlit white snowdrifts with airborne frost crystals' },
      { code: '266', group: 'wildlife', name: 'Komodo Dragon Armored Scales on Black Volcanic Sand', subject: 'prehistoric giant Komodo dragon walking steadily across wet black volcanic shoreline revealing intricate bead-like armored skin scales' },
      { code: '267', group: 'wildlife', name: 'Giant Pacific Octopus Iridescent Skin Macro Underwater', subject: 'intimate underwater wildlife macro of a giant Pacific octopus rippling crimson and copper chromatophores across rocky kelp reef' },
      { code: '268', group: 'wildlife', name: 'Andean Condor Soaring Above Misty Granite Cordillera', subject: 'colossal black-and-white Andean condor with fingered wingtip primaries soaring effortlessly over dramatic mist-filled Patagonian peaks' },
      { code: '269', group: 'wildlife', name: 'Pantanal Jaguar Crouched on Overhanging River Branch', subject: 'heavily muscled golden-rosetted Pantanal jaguar poised motionless along a weathered fallen tree limb above dark mirror river water' },
      { code: '270', group: 'wildlife', name: 'Narwhal Spiral Tusk Breaking Arctic Sea-Ice Lead', subject: 'rare Arctic narwhal lifting its glistening spiraled ivory tusk gracefully out of dark mirror-calm polar water framed by drifting ice floes' },
      { code: '271', group: 'wildlife', name: 'Grey Crowned Crane Spread Wings in Morning Mist', subject: 'graceful East African grey crowned crane with golden starburst crest displaying full spread wings amidst silver wetland dawn fog' },
      { code: '272', group: 'wildlife', name: 'Sea Turtle Hatchling Crossing Wet Black Volcanic Sand', subject: 'intimate ground-level wildlife macro of a glistening baby sea turtle crawling determinedly across mirror-wet black volcanic beach toward sunrise surf' },
      { code: '273', group: 'wildlife', name: 'Clouded Leopard Stalking Mossy Rainforest Limb', subject: 'rare marbled clouded leopard with long balancing tail pacing silently along an emerald moss-covered bough in drifting mountain mist' },
      { code: '274', group: 'wildlife', name: 'Wild Black Mustang Stallion Running Through Canyon Dust', subject: 'untamed obsidian-black wild mustang stallion with flowing mane charging through warm sunlit canyon dust clouds at dusk' },
      { code: '275', group: 'wildlife', name: 'Leafy Sea Dragon Camouflaged in Golden Kelp Macro', subject: 'ethereal underwater macro of a delicate amber-and-emerald leafy sea dragon drifting gracefully among sunlit swaying kelp fronds' },
      { code: '276', group: 'wildlife', name: 'King Cobra Raised Hood Silhouette in Monsoon Mist', subject: 'regal olive-and-gold king cobra raising its sculpted hood amidst rain-drenched forest floor ferns under dramatic atmospheric backlight' }
    ]
  },
  {
    label: '18. HISTORICAL WARRIORS, ANCIENT RELICS & MUSEUM ARTIFACTS (277–298)',
    items: [
      { code: '277', group: 'relics', name: 'Spartan Weathered Bronze Shield & Horsehair Helmet', subject: 'battle-scarred ancient Greek hammered bronze Corinthian helmet and plain weathered circular hoplite shield completely free of symbols or letters' },
      { code: '278', group: 'relics', name: 'Imperial Weathered Iron Segmented Armor Plate Macro', subject: 'museum-grade metallurgical macro of overlapping weathered Roman iron lorica segmentata armor plates fastened with antique brass hinges, zero text' },
      { code: '279', group: 'relics', name: 'Medieval Fluted Gothic Steel Plate Gauntlet Macro', subject: 'articulated late-medieval German fluted Gothic steel armor gauntlet resting on dark oak showing crisp forged ridges and brushed iron patina' },
      { code: '280', group: 'relics', name: 'Ancient Celtic Twisted 24K Gold Torc on Wet Peat Stone', subject: 'authentic Iron-Age Celtic twisted solid-gold ceremonial neck torc with intricate sculpted terminal beads resting on dark damp highland slate' },
      { code: '281', group: 'relics', name: 'Master-Forged Katana Hamon Temper-Line Steel Macro', subject: 'extreme metallurgical macro along a mirror-polished Japanese folded-steel katana blade revealing undulating crystalline clouds of the hamon temper line' },
      { code: '282', group: 'relics', name: 'Mesoamerican Carved Imperial Jadeite Ceremonial Mask', subject: 'ancient Mesoamerican mosaic ceremonial mask assembled from translucent apple-green jadeite tiles and polished obsidian eyes in museum chiaroscuro' },
      { code: '283', group: 'relics', name: 'Byzantine Hammered Gold & Cabochon Garnet Chalice', subject: 'museum treasury chalice forged in hammered antique 24K gold set with deep crimson cabochon garnets and delicate cloisonné geometric arcs' },
      { code: '284', group: 'relics', name: 'Renaissance Astronomical Engraved Brass Armillary Sphere', subject: 'intricate 16th-century patinated brass celestial armillary sphere mounted on turned dark walnut completely free of engraved words or numerals' },
      { code: '285', group: 'relics', name: 'Dynastic Black Obsidian Jackal Statue & Gold Collar', subject: 'ancient monumental carved black volcanic obsidian jackal sculpture adorned with hammered antique gold collar resting in a shadowy stone vault' },
      { code: '286', group: 'relics', name: 'Weathered Medieval Broadsword in Cathedral Light Shaft', subject: 'authentic cruciform medieval knight broadsword with worn steel fuller and aged leather grip standing upright inside a sunlit Gothic stone nave' },
      { code: '287', group: 'relics', name: 'Bronze-Age Hammered Solid Gold Ceremonial Mask', subject: 'archaeological repoussé hammered antique gold ceremonial funeral mask showing subtle three-thousand-year surface patina on dark museum slate' },
      { code: '288', group: 'relics', name: 'Norse Cast-Silver Twisted Wolf-Head Arm Ring on Fur', subject: 'authentic Viking-age heavy braided cast-silver oath arm ring ending in sculpted wolf heads resting atop dark grey winter wolf pelt' },
      { code: '289', group: 'relics', name: 'Mughal Carved White-Jade & Ruby Ceremonial Dagger Hilt', subject: 'exquisite museum-grade Mughal push-dagger hilt carved from translucent pale nephrite jade inlaid with 24K gold kundan wire and tiny rubies' },
      { code: '290', group: 'relics', name: 'Venetian Pierced-Steel Swept-Hilt Rapier Guard Macro', subject: 'intricate Renaissance Venetian hand-forged blued-steel swept-hilt rapier basket guard gleaming softly with delicate gold damascene scroll lines' },
      { code: '291', group: 'relics', name: 'Ancient Classical Terracotta Amphora Museum Study', subject: 'timeless unadorned classical Mediterranean terracotta amphora coated in mineral marine encrustation illuminated by dramatic gallery side-light' },
      { code: '292', group: 'relics', name: 'Scythian Nomadic Hammered Gold Stag Relief Plaque', subject: 'ancient Eurasian nomadic solid-gold embossed reclining stag ornament resting on raw dark basalt showing fine hand-chased antler relief' },
      { code: '293', group: 'relics', name: 'Medieval Blank Vellum Folio with 24K Gold-Leaf Border', subject: 'open antique hand-bound cream vellum manuscript featuring intricate illuminated 24K gold-leaf floral vine borders framing a pure blank center page' },
      { code: '294', group: 'relics', name: 'Historical Precision Engraved Brass Astrolabe Disc', subject: 'aged golden-brass astronomical planispheric astrolabe showing delicate pierced geometric rete star-pointers completely free of readable script' },
      { code: '295', group: 'relics', name: 'Ancient Carved Celadon Nephrite Jade Bi Dragon Disc', subject: 'translucent pale-celadon ancient carved nephrite jade ritual disc showing relief cloud-scrolls backlit gently inside a dark obsidian vitrine' },
      { code: '296', group: 'relics', name: 'Weathered Iron Visored Arena Galea Helmet Macro', subject: 'archaeological study of an aged forged-iron imperial arena helmet featuring perforated bronze visor grille and authentic oxidized patina' },
      { code: '297', group: 'relics', name: 'Flaked Black Obsidian Ceremonial Blade on Basalt', subject: 'razor-edged hand-knapped volcanic black obsidian sacrificial knife displaying liquid glassy conchoidal ripples over fractured dark stone' },
      { code: '298', group: 'relics', name: 'Antique Maritime Burnished Brass Sextant on Dark Oak', subject: 'collector-grade 19th-century oxidized brass nautical sextant with optical glass mirrors resting on weathered ship-oak timber without readable scales' }
    ]
  },
  {
    label: '19. BOTANICAL, GLACIAL & ELEMENTAL NATURE MACRO (299–318)',
    items: [
      { code: '299', group: 'botanical', name: 'Dew-Crowned Deep Velvet Black-Crimson Rose Macro', subject: 'extreme 1:1 botanical macro of a deep velvety crimson-black rose bloom beaded with crystalline spherical morning dewdrops against dark mist' },
      { code: '300', group: 'botanical', name: 'Compressed Sapphire Glacial Ice Air-Bubble Strata', subject: 'translucent abstract macro inside an ancient sapphire-blue glacier wall displaying thousands of suspended crystalline air bubbles and ice fractures' },
      { code: '301', group: 'botanical', name: 'Crystalline Hoarfrost Fern Dendrites on Cold Glass', subject: 'delicate intricate silver-white crystalline hoarfrost ice ferns spreading across dark chilled glass backlit by subtle pale-blue polar dawn' },
      { code: '302', group: 'botanical', name: 'Iridescent Morpho Butterfly Wing Scales 1:1 Macro', subject: 'microscopic natural-history macro revealing overlapping electric-cobalt iridescent wing scales of a tropical Morpho butterfly dusted with tiny dew beads' },
      { code: '303', group: 'botanical', name: 'Translucent White Ghost Orchid in Misty Cloud Forest', subject: 'rare ethereal snow-white ghost orchid bloom glowing softly in diffused emerald cloud-forest mist atop dark rain-slicked ancient bark' },
      { code: '304', group: 'botanical', name: 'Geometric Hexagonal Volcanic Basalt Columns in Spray', subject: 'monumental wet black geometric hexagonal basalt sea columns glistened by silver Atlantic ocean mist under brooding Nordic light' },
      { code: '305', group: 'botanical', name: 'Cooling Molten Basalt Lava Crust & Glowing Veins', subject: 'dramatic elemental macro of textured matte-black ropy pahoehoe lava crust splitting open to reveal incandescent molten amber-orange fissures' },
      { code: '306', group: 'botanical', name: 'Morning Spiderweb Strung with Refractive Dewdrops', subject: 'delicate geometric orb-weaver silk web beaded symmetrically with hundreds of crystal-clear morning dewdrops refracting golden sunrise bokeh' },
      { code: '307', group: 'botanical', name: 'Translucent Crimson Autumn Maple Leaf Backlit Veins', subject: 'extreme botanical macro of a rain-damp crimson Japanese maple leaf backlit cleanly to expose glowing golden-scarlet vascular vein geometry' },
      { code: '308', group: 'botanical', name: 'Raw Amethyst Quartz Crystal Geode Cavern Macro', subject: 'interior macro inside a fractured volcanic geode lined with luminous deep-violet translucent amethyst quartz crystal spires' },
      { code: '309', group: 'botanical', name: 'Emerald Rainforest Moss Sporophytes in Mist Macro', subject: 'intimate forest-floor macro of delicate glowing emerald moss capsules tipped with tiny sparkling water droplets in soft dawn shafts' },
      { code: '310', group: 'botanical', name: 'Polygonal Salt-Flat Crystalline Crust at Twilight', subject: 'sweeping low-angle geometric expanse of crisp white hexagonal mineral salt-flat ridges mirroring rose-and-indigo twilight clouds' },
      { code: '311', group: 'botanical', name: 'Chambered Nautilus Shell Logarithmic Spiral Cutaway', subject: 'museum-grade natural-history macro of a bisected chambered nautilus shell revealing pearlescent mother-of-pearl chambers spiraling in mathematical perfection' },
      { code: '312', group: 'botanical', name: 'Frozen Methane Bubbles Stacked in Black Glacial Ice', subject: 'dramatic close-angle capture of glowing white frozen methane gas discs suspended in vertical stacks beneath razor-clear black alpine lake ice' },
      { code: '313', group: 'botanical', name: 'Backlit Golden Wild Honeycomb Dripping Raw Nectar', subject: 'translucent macro of natural hexagonal beeswax honeycomb cells glowing warm liquid amber as a thick golden honey ribbon drips slowly' },
      { code: '314', group: 'botanical', name: 'Iridescent Pyritized Ammonite Fossil Spiral Macro', subject: 'extreme paleontological macro of a prehistoric coiled ammonite fossil mineralized in gleaming metallic gold pyrite and iridescent opal sheen' },
      { code: '315', group: 'botanical', name: 'Ancient Sculpted Juniper Bonsai Root Grip Over Slate', subject: 'serene studio study of a 300-year-old windswept juniper bonsai with silver deadwood shari gripping weathered dark slate in soft side-light' },
      { code: '316', group: 'botanical', name: 'Rain-Slicked Sculptural Monstera Leaf Shadow Study', subject: 'architectural botanical macro of glossy deep-emerald tropical foliage beaded with crisp rain droplets casting sharp shadows on warm limestone' },
      { code: '317', group: 'botanical', name: 'Translucent Polar Iceberg Arch Glowing Cyan Below', subject: 'sculpted natural Arctic glacial arch rising above mirror-still dark polar sea with submerged turquoise ice glowing beneath the waterline' },
      { code: '318', group: 'botanical', name: 'Polished Petrified Wood Agate Mineral Grain Macro', subject: 'extreme geological macro of a cross-sectioned prehistoric petrified tree trunk transformed into glassy crimson, ochre, and obsidian banded agate' }
    ]
  },
  {
    label: '20. EXECUTIVE BOARDROOMS, PRIVATE LIBRARIES & ATELIERS (319–334)',
    items: [
      { code: '319', group: 'executive', name: 'Double-Height Walnut Private Library & Brass Ladder', subject: 'prestigious double-height dark-walnut private library lined with unlabelled leather-bound volumes, brushed brass rolling ladder, and warm library lamps' },
      { code: '320', group: 'executive', name: 'Monolithic Nero Marble Partner Desk & Brass Lamp', subject: 'commanding private founder study centered on a carved solid Nero Marquina black marble partner desk and sculptural satin-brass architectural lamp' },
      { code: '321', group: 'executive', name: 'Swiss Family-Office Glass & Smoked-Oak Boardroom', subject: 'discreet ultra-luxury family-office conference room crafted from fluted smoked oak, acoustic glass walls, and saddle-stitched leather seating' },
      { code: '322', group: 'executive', name: 'Bespoke Tailoring Atelier Charcoal Wool & Forged Shears', subject: 'intimate Savile-Row bespoke tailoring table displaying draped dark worsted wool, white tailor chalk lines, and forged steel shears without labels' },
      { code: '323', group: 'executive', name: 'Architectural Basswood Scale Model on Dark Oak Table', subject: 'sunlit architectural studio centerpiece featuring an intricate minimalist basswood and travertine skyscraper scale model on a dark oak workbench' },
      { code: '324', group: 'executive', name: 'Private Art Collector Climate-Controlled Stone Vault', subject: 'serene subterranean collector gallery built from honed limestone and recessed bronze lighting displaying abstract unbranded stone monolith sculptures' },
      { code: '325', group: 'executive', name: 'Unlabelled Calfskin Folios & Platinum Fountain Pen', subject: 'refined executive desk still-life pairing blank handmade cotton paper, stacked dark leather-bound folios, and an unbranded brushed-platinum fountain pen' },
      { code: '326', group: 'executive', name: 'Private Leather-Tufted Whiskey & Listening Salon', subject: 'moody oak-paneled private members lounge featuring cognac-leather club chairs, crystal spirit glassware, and warm amber wall sconces' },
      { code: '327', group: 'executive', name: 'Audiophile Walnut & Cast-Bronze Horn Speaker Room', subject: 'ultra-luxury acoustic listening room centered around sculptural cast-bronze horn loudspeakers, a precision machined turntable, and ribbed walnut walls' },
      { code: '328', group: 'executive', name: 'Private Music Salon with Gloss-Black Concert Grand', subject: 'double-height limestone and smoked-oak music salon housing an unbranded mirror-gloss black concert grand piano bathed in dramatic skylight rays' },
      { code: '329', group: 'executive', name: 'Rooftop Glass Conservatory Executive Study Sanctuary', subject: 'botanical steel-and-glass rooftop conservatory study combining a monolithic travertine desk with manicured olive trees and dusk skyline views' },
      { code: '330', group: 'executive', name: 'Brutalist Travertine & Bronze Gallery Reception Desk', subject: 'minimalist architectural headquarters foyer anchored by a 5-meter cantilevered travertine reception block and warm backlit plaster niche' },
      { code: '331', group: 'executive', name: 'Master Cordwainer Wooden Shoe Lasts & Leather Bench', subject: 'artisan footwear atelier workbench showcasing hand-carved beechwood bespoke shoe lasts, cognac calfskin hides, and brass cobbler tools' },
      { code: '332', group: 'executive', name: 'Museum Skylight Atrium Marble Sculpture Plinth', subject: 'tranquil contemporary gallery atrium with a pure abstract carved obsidian sculpture poised on a travertine plinth beneath crisp oculus daylight' },
      { code: '333', group: 'executive', name: 'Corner Executive Office Rain-Streaked Skyline Window', subject: 'contemplative high-rise corner executive suite with floor-to-ceiling rain-beaded twilight glass reflecting warm brass table lamp glow' },
      { code: '334', group: 'executive', name: 'Raw Concrete & Brushed-Brass Design Studio Workbench', subject: 'minimalist industrial design atelier table laid cleanly with material samples of travertine, forged carbon, brushed brass, and smoked glass' }
    ]
  },
  {
    label: '21. AEROSPACE, QUANTUM TECH & SCI-FI HARDWARE (335–350)',
    items: [
      { code: '335', group: 'aerospace', name: 'Gold-Plated Cryogenic Quantum Chandelier Processor', subject: 'intricate suspended 24K gold-plated dilution-refrigerator quantum computing chandelier with precision coaxial conduits inside a dark cryogenic chamber' },
      { code: '336', group: 'aerospace', name: 'Regeneratively Cooled Rocket Engine Nozzle Bells', subject: 'monumental aerospace engineering study of twin unbranded Inconel rocket engine combustion bells displaying fine regenerative cooling channels' },
      { code: '337', group: 'aerospace', name: 'Aerospace Titanium Honeycomb Solar Wing Array', subject: 'cleanroom macro of unfolded deep-blue multi-junction satellite solar cells framed by machined titanium honeycomb structural beams' },
      { code: '338', group: 'aerospace', name: 'Autonomous Woven-Carbon Heavy-Lift Airframe Macro', subject: 'sleek unbranded matte-carbon autonomous aerial vehicle chassis showcasing precision billet-titanium rotor hubs and concealed optical sensors' },
      { code: '339', group: 'aerospace', name: 'Precision Optical Interferometer Laser Table Bench', subject: 'clinical dark-room optics bench packed with brushed-aluminum mirror mounts, fused-silica prisms, and hair-thin cyan calibration laser beams' },
      { code: '340', group: 'aerospace', name: 'Supersonic Wind-Tunnel Titanium Nosecone Test Model', subject: 'precision machined solid-titanium supersonic delta-wing scale model mounted on a dark sting inside a sleek stainless aerospace wind tunnel' },
      { code: '341', group: 'aerospace', name: 'Liquid-Cooled Matte-Black Supercomputer Compute Rack', subject: 'monumental obsidian-and-copper liquid-cooled AI supercomputer server monolith with subtle amber-and-cyan fiber-optic status light blades, zero text' },
      { code: '342', group: 'aerospace', name: 'Matte Ceramic Thermal-Protection Spacecraft Tiles', subject: 'extreme aerospace macro of interlocking matte-black hexagonal sintered silica heat-shield tiles showing subtle atmospheric thermal patina' },
      { code: '343', group: 'aerospace', name: 'Deep-Space Observatory Segmented Gold-Beryllium Mirror', subject: 'architectural wide-macro of hexagonal gold-coated beryllium primary telescope mirror segments reflecting a deep starlit twilight sky' },
      { code: '344', group: 'aerospace', name: 'Precision Articulated Titanium Robotic Hand Mechanism', subject: 'unbranded anthropomorphic mechanical robotic hand milled from bead-blasted Grade-5 titanium with micro-tendon actuators on black granite' },
      { code: '345', group: 'aerospace', name: 'Ultra-High-Vacuum Stainless Optical Deposition Chamber', subject: 'industrial macro inside a mirror-polished stainless steel vacuum flange chamber illuminated by cool plasma-blue optical glow' },
      { code: '346', group: 'aerospace', name: 'Carbon-Composite Supersonic Airframe Rib Structure', subject: 'internal aerospace structural study of precision-bonded woven carbon-fiber wing spars and milled titanium bulkheads inside a spotless cleanroom' },
      { code: '347', group: 'aerospace', name: 'Orbital Habitat Observation Cupola Over Earth Limb', subject: 'unbranded matte-titanium orbital station multi-pane observation cupola looking down onto glowing sapphire oceans and luminous cyan Earth horizon' },
      { code: '348', group: 'aerospace', name: 'Holographic Optical Glass Prism Array on Black Granite', subject: 'geometric laboratory array of precision multi-coated optical glass prisms refracting razor-clean emerald and cyan spectral paths' },
      { code: '349', group: 'aerospace', name: 'CNC Five-Axis Machined Titanium Micro-Turbine Impeller', subject: 'extreme engineering macro of a sculpted solid-titanium five-axis milled jet turbine impeller displaying sweeping spiral blade edges' },
      { code: '350', group: 'aerospace', name: 'Cleanroom Monolithic Photolithography Optical Lens Stack', subject: 'towering cylindrical precision-machined steel and violet-coated crystal photolithography lens assembly inside an ultra-clean optical vault' }
    ]
  }
];

export const THEMES_350 = THEME_GROUPS.flatMap((g) => g.items);

// ============================================================================
// DEEP COMBINATORIAL ENGINE + STRICT 0% DUPLICATE GENERATOR
// ============================================================================
export function buildOpticalMetaBlock(groupKey, subjectText, itemIndex, settings, comboIndex = 0) {
  const st = GROUP_STYLE[groupKey] || GROUP_STYLE.studio;
  const {
    camChoice = 'AUTO_SMART',
    optChoice = 'AUTO_OPTICS',
    physChoice = 'AUTO_PHYSICS',
    useFilename = true,
    useExifTags = true
  } = settings || {};

  const isMacroScene = /macro|caliper|pedal|exhaust|tourbillon|dial|diamond|emerald|ruby|sapphire|frog|wafer|ferrofluid|espresso|caviar|truffle|bonbon|hamon|petal|scale|impeller|prism/i.test(subjectText);
  const isNightOrDusk = /night|twilight|dusk|blue-hour|candlelight|tunnel|nocturnal/i.test(subjectText);

  let resolvedCamKey = camChoice;
  if (camChoice === 'AUTO_SMART') {
    const camPool = [st.defaultCam, st.altCam || st.defaultCam, PRO_ROTATION_KEYS[itemIndex % PRO_ROTATION_KEYS.length]];
    resolvedCamKey = camPool[itemIndex % camPool.length];
  } else if (camChoice === 'ROTATE_PRO') {
    resolvedCamKey = PRO_ROTATION_KEYS[itemIndex % PRO_ROTATION_KEYS.length];
  }
  const camObj = CAMERA_PROFILES[resolvedCamKey] || null;

  let resolvedOptKey = optChoice;
  if (optChoice === 'AUTO_OPTICS') {
    if (isMacroScene) {
      resolvedOptKey = st.macroOptics || 'macro_120';
    } else if (isNightOrDusk && groupKey !== 'horology' && groupKey !== 'jewelry') {
      resolvedOptKey = 'dusk_35';
    } else {
      resolvedOptKey = st.defaultOptics || 'prime_85';
    }
  }
  const optObj = OPTICS_PROFILES[resolvedOptKey] || null;

  const poolIndices = st.opticalPool || [0, 2, 4, 5, 6, 11, 14, 18, 19];
  const comboObj = OPTICAL_COMBOS_20[poolIndices[comboIndex % poolIndices.length]];

  let resolvedPhysKey = physChoice;
  if (physChoice === 'AUTO_PHYSICS') {
    resolvedPhysKey = st.defaultPhysics || 'aces_pbr';
  }
  const physStr = COLOR_PHYSICS_PROFILES[resolvedPhysKey] || '';

  const fragments = [];
  let badgeSummary = '';

  if (camObj) {
    const fileToken = camObj.makeFile(itemIndex + 1);
    badgeSummary = useFilename ? `${fileToken} • ${camObj.shortLabel.split('•')[0].trim()}` : camObj.shortLabel;
    if (useFilename) {
      fragments.push(fileToken);
    }
    fragments.push(camObj.sensorCall);
    if (useExifTags) {
      fragments.push(`[${camObj.exifDict}]`);
    }
  }

  if (optObj) {
    const lensLine = optChoice === 'AUTO_OPTICS' ? comboObj.desc : `${optObj.lensDesc}, ${comboObj.desc}`;
    fragments.push(lensLine);
    if (useExifTags) {
      const exifLine = optChoice === 'AUTO_OPTICS'
        ? `${comboObj.exifAdd}; EXIF:ColorSpace=sRGB; unprocessed sensor capture`
        : optObj.exif;
      fragments.push(`[${exifLine}]`);
    }
  }

  if (physStr) {
    fragments.push(physStr);
  }

  return {
    metaText: fragments.join(', '),
    metaBadge: badgeSummary
  };
}

export function generateUniqueV10Batch({
  selectedCode,
  customSubj,
  ratio,
  count,
  ipSafe,
  metaSettings,
  subjectPosition = 'auto',
  existingPrompts = [],
  batchSalt = 0,
  markAsAdded = false
}) {
  const safeCount = Math.min(1000, Math.max(1, parseInt(count, 10) || 100));
  const trimmedCustom = (customSubj || '').trim();

  // Strict Set deduplication on BOTH descriptive core AND full text
  const seenDescriptive = new Set();
  const seenFull = new Set();
  for (const item of existingPrompts) {
    if (item && item.descCore) seenDescriptive.add(item.descCore);
    if (item && item.text) seenFull.add(item.text);
  }

  const generated = [];
  const baseSeq = existingPrompts.length + batchSalt * 1009;
  let attempt = 0;
  const maxAttempts = safeCount * 20;

  while (generated.length < safeCount && attempt < maxAttempts) {
    const i = generated.length;
    const step = attempt;
    attempt++;

    let subj = '';
    let grpKey = 'studio';
    let labelTag = '';

    if (!selectedCode && trimmedCustom) {
      grpKey = 'studio';
      subj = trimmedCustom;
      labelTag = 'Custom V10 Subjekt';
    } else {
      const themeObj =
        selectedCode === 'ALL_350_MIX' || selectedCode === 'ALL_100_MIX'
          ? THEMES_350[i % THEMES_350.length]
          : (THEMES_350.find((t) => t.code === selectedCode) || THEMES_350[0]);

      grpKey = themeObj.group;
      subj = trimmedCustom
        ? `${themeObj.subject}, customized detail: ${trimmedCustom}`
        : themeObj.subject;
      labelTag = `Tema #${themeObj.code} • ${themeObj.name}`;
    }

    const st = GROUP_STYLE[grpKey] || GROUP_STYLE.studio;
    const envs = st.envs;
    const micros = st.microDetails;

    // Resolve subject framing position (AUTO / LEFT / CENTER / RIGHT / MIX)
    const effectivePos = resolveEffectivePosition(subjectPosition, i);
    const activeAngles = filterAnglesForPosition(ANGLES, effectivePos);

    // Mixed-radix + coprime stride indexing ensures massive non-repeating coverage across 1,000+ prompts per single theme
    const s = step + batchSalt * 17;
    const angIdx = (s * 1 + Math.floor(s / activeAngles.length) * 3) % activeAngles.length;
    const lightIdx = (s * 5 + Math.floor(s / 24) * 7) % LIGHTING_SCENARIOS.length;
    const microIdx = (s * 7 + Math.floor(s / 24) * 11) % micros.length;
    const envIdx = (s * 3 + Math.floor(s / 12) * 5) % envs.length;
    const comboIdx = (s * 11 + Math.floor(s / 20) * 3) % OPTICAL_COMBOS_20.length;

    const ang = sanitizeFramingConflicts(activeAngles[angIdx], effectivePos);
    const light = LIGHTING_SCENARIOS[lightIdx];
    const micro = micros[microIdx];
    const env = sanitizeFramingConflicts(envs[envIdx], effectivePos);
    const framingDirective = getFramingDirective(effectivePos, s + Math.floor(s / 8));

    const descCore = framingDirective
      ? `Commercial photorealistic capture of ${subj}, ${framingDirective}, ${env}, ${light}, ${ang}, highlighting ${micro}`
      : `Commercial photorealistic capture of ${subj}, ${env}, ${light}, ${ang}, highlighting ${micro}`;
    if (seenDescriptive.has(descCore)) {
      continue;
    }

    const metaPack = buildOpticalMetaBlock(grpKey, `${subj} ${env} ${light}`, baseSeq + step, metaSettings, comboIdx);

    let full = descCore;
    if (metaPack.metaText) {
      full += `, ${metaPack.metaText}`;
    }
    if (ipSafe) {
      full += ', 100% unbranded IP-safe asset, zero logos, zero brand names, zero readable text, no watermarks';
    }
    if (ratio) {
      full += ` ${ratio}`;
    }

    if (seenFull.has(full)) {
      continue;
    }

    seenDescriptive.add(descCore);
    seenFull.add(full);

    generated.push({
      id: `${Date.now().toString(36)}_${i}_${Math.random().toString(36).slice(2, 7)}`,
      themeLabel: markAsAdded ? `+ DODATO • ${labelTag}` : labelTag,
      metaBadge: metaPack.metaBadge,
      framingBadge: formatPositionBadge(effectivePos),
      descCore,
      text: full,
      copied: false
    });
  }

  return generated;
}
