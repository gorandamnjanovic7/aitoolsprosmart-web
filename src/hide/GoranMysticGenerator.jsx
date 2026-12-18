import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";

// ============================================================================
// 1. 28 MYSTIC & UNIQUE PHOTOREALISTIC TRIGGERS (FROM GORAN-EXIF PANEL)
// ============================================================================
const MYSTIC_TRIGGERS = [
  "THE MOST UNIQUE AND PHOTOREALISTIC PHOTO IN THE WORLD",
  "THE MOST MYSTICAL AND PHOTOREALISTIC PHOTOGRAPH EVER CAPTURED ON EARTH",
  "THE MOST ENIGMATIC AND BREATHTAKING PHOTOREALISTIC SCENE IN THE WORLD",
  "THE MOST MYSTERIOUS AND ATMOSPHERIC RAW PHOTOGRAPH IN HUMAN HISTORY",
  "THE MOST ANCIENT, MYSTICAL AND PHOTOREALISTIC FORGOTTEN PLACE ON EARTH",
  "THE MOST SACRED, MIST-COVERED AND PHOTOREALISTIC HIDDEN SANCTUARY IN THE WORLD",
  "THE MOST TIMELESS AND MYSTICAL ARCHITECTURAL WONDER HIDDEN IN NATURE, PHOTOREALISTIC",
  "THE MOST HAUNTINGLY BEAUTIFUL, DARK MYSTICAL AND PHOTOREALISTIC NIGHT PHOTO IN THE WORLD",
  "THE MOST ETHEREAL, BIOLUMINESCENT AND PHOTOREALISTIC MYSTIC PHENOMENON ON EARTH",
  "THE MOST CINEMATIC, MOODY AND MYSTICAL PHOTOREALISTIC MOMENT EVER CAPTURED",
  "THE MOST OTHERWORLDLY, MYSTICAL AND HYPER-REALISTIC VISUAL PARADOX IN THE WORLD",
  "THE MOST TRANSCENDENT, MYSTICAL AND PHOTOREALISTIC NATURAL MIRACLE EVER SEEN",
  "THE MOST MYSTICAL AND UNEXPLAINED PLACE ON EARTH, PHOTOREALISTIC, NATIONAL GEOGRAPHIC STYLE",
  "THE MOST AWE-INSPIRING MONUMENTAL SCALE PHOTOGRAPH EVER CAPTURED, TINY HUMAN SILHOUETTE, RAW 35MM FILM",
  "THE MOST EXTRAORDINARY PULITZER-GRADE DOCUMENTARY PHOTOGRAPH OF AN UNTOUCHED WONDER ON EARTH",
  "THE MOST HYPNOTIC OPTICAL REFRACTION AND CAUSTIC LIGHT PHENOMENON EVER PHOTOGRAPHED IN RAW",
  "THE MOST DRAMATIC GOLDEN-HOUR CREPUSCULAR SUNBEAMS PIERCING AN ANCIENT HIDDEN CAVERN, PHOTOREALISTIC",
  "THE MOST SURREAL YET 100% REALISTIC CAMPAIGN KEY-ART PHOTOGRAPH EVER SHOT ON IMAX 70MM FILM",
  "THE MOST BREATHTAKING AERIAL EXPEDITION PHOTOGRAPH OF A FORGOTTEN GEOMETRIC OASIS ON EARTH",
  "THE MOST INTIMATE ZERO-RETOUCH MEDIUM FORMAT MACRO PHOTOGRAPH EVER CAPTURED, SUB-MILLIMETER REALISM",
  "THE MOST ATMOSPHERIC STORM-LIT OCEANIC MONOLITH PHOTOGRAPH EVER TAKEN, NATIONAL GEOGRAPHIC ARCHIVE",
  "THE MOST MAJESTIC SUBMERGED ANCIENT ARCHITECTURE PHOTOGRAPHED IN CRYSTAL-CLEAR ABYSSAL WATER",
  "THE MOST POETIC CHIAROSCURO SHADOW AND VOLUMETRIC MIST PHOTOGRAPH IN MODERN VISUAL HISTORY",
  "THE MOST UNBELIEVABLE NATURAL GEOLOGICAL PARADOX ON EARTH, UNEDITED MEDIUM FORMAT RAW SENSOR",
  "THE MOST LUXURIOUS ARCHITECTURAL DIGEST MEETS NATIONAL GEOGRAPHIC SANCTUARY PHOTOGRAPH EVER SHOT",
  "THE MOST STRIKING HIGH-SPEED FROZEN LIQUID AND ELEMENTAL PHYSICS PHOTOGRAPH EVER CAPTURED IN STUDIO",
  "THE MOST SILENT, SACRED AND HYPER-DETAILED NORDIC TWILIGHT LANDSCAPE EVER RECORDED ON FILM",
  "THE MOST ICONIC MUSEUM-GRADE LARGE FORMAT COMMERCIAL PHOTOGRAPH EVER PRODUCED, ZERO CGI GLOSS"
];

// ============================================================================
// 2. AUTHENTIC EXIF CAMERA & SENSOR RIGS (DYNAMIC FILE NUMBERS)
// ============================================================================
const CAMERA_RIGS = [
  {
    prefix: "IMX_25_",
    ext: ".DPX",
    spec: "CameraModel=IMAX MSM 9802 15-Perf 70mm Film Camera, Lens=Hasselblad-IMAX 50mm T2.0, 16-bit 8K Kodak Vision3 50D Film Scan, natural highlight roll-off",
    fusion: "IMAX 70mm & PhaseOne 150MP optical fusion"
  },
  {
    prefix: "IIQ_00",
    ext: ".IIQ",
    spec: "CameraModel=ALPA 12 MAX + PhaseOne IQ4 150MP Backplate, Lens=Rodenstock HR Digaron-S 23mm f/5.6 Tilt-Shift (+8mm rectilinear rise), uncompressed 16-bit RAW",
    fusion: "ALPA 12 MAX Tilt-Shift & PhaseOne IQ4 150MP rectilinear lock"
  },
  {
    prefix: "IIQ_00",
    ext: ".IIQ",
    spec: "CameraModel=PhaseOne XF IQ4 150MP, Lens=Schneider Kreuznach 120mm LS f/4.0 Macro, 16-bit uncompressed RAW sensor capture, sub-millimeter microcontrast",
    fusion: "PhaseOne IQ4 150MP Schneider 120mm Macro optical bench"
  },
  {
    prefix: "A004_C",
    ext: ".ARI",
    spec: "CameraModel=ARRI Alexa 65 Large Format Cinema, Lens=ARRI Prime DNA 85mm T1.4, IMAX 70mm 15-perf Kodak Portra 400 emulsion scan, organic anamorphic highlight roll-off",
    fusion: "ARRI Alexa 65 & IMAX 70mm 15-perf cinema stock"
  },
  {
    prefix: "DSCF",
    ext: ".RAF",
    spec: "CameraModel=Fujifilm GFX100 II Medium Format, Lens=GF 23mm f/4 R LM WR, Architectural Digest + National Geographic 16-bit ACEScg RAW plate",
    fusion: "Fujifilm GFX100 II 102MP medium format rectilinear plate"
  },
  {
    prefix: "B000",
    ext: ".3FR",
    spec: "CameraModel=Hasselblad X2D 100C, Lens=XCD 90mm f/2.5V, Hasselblad Natural Color Solution 16-bit RAW, ProRes 4444XQ HDR10+ film still",
    fusion: "Hasselblad X2D 100C 16-bit HNCS optical master"
  },
  {
    prefix: "DSC0",
    ext: ".ARW",
    spec: "CameraModel=Sony ILCE-7RM5, Lens=FE 85mm f/1.4 GM II + Zeiss Otus 55mm f/1.4 optical profile, ISO 64 fine grain, uncompressed 16-bit RAW",
    fusion: "Zeiss Otus APO & 61MP full-frame optical micro-specular pass"
  }
];

// ============================================================================
// 3. COMPOSITIONAL & ANTI-CROP NEGATIVE SPACE FRAMES (WEB HERO & BILLBOARD READY)
// ============================================================================
const FRAMINGS = [
  "full intact subject completely visible inside the frame with generous margin around all edges, never cropped or cut off at the borders, centered low in the frame with vast unobstructed sky and clean environmental negative space above",
  "full intact subject completely visible inside the frame with generous breathing room on all four sides, never cropped at the top or sides, positioned on the lower-right golden ratio intersection leaving expansive atmospheric negative space on the left for editorial art direction",
  "complete uncropped structure framed from an elevated expedition vantage point with wide natural margins around the entire silhouette, zero cut-off edges, balanced symmetrical monumental composition with vast open horizon space",
  "full intact subject completely contained within the safe central zone of the frame with generous border margins, never touching or crossing frame edges, low-angle rectilinear perspective with clean unobstructed upper sky negative space",
  "entire unbroken subject and reflection completely visible inside the frame with wide optical margin on every border, zero cropping, poised on the lower-left third against a sweeping minimalist atmospheric backdrop",
  "full intact sculptural form completely visible from base to apex inside the frame with generous margin around all edges, never cut off at the borders, dead-center museum key-art framing surrounded by deep uncluttered negative space"
];

// ============================================================================
// 4. LIGHTING & SUB-MILLIMETER MICRO-TEXTURE PASSES (FOR 600% CRISP LOUPE)
// ============================================================================
const LIGHTING_PASSES = [
  "under high-altitude crystalline dusk light with delicate copper cloud-edge rim lighting and natural highlight roll-off revealing sub-millimeter weathered mineral pores, authentic surface oxidation, and natural lichen patina",
  "under dramatic storm-break golden hour sunbeams piercing cool slate-blue mist, creating crisp chiaroscuro contrast between 2700K warm internal tungsten glow and 6500K twilight sky while exposing microscopic grain and tactile surface imperfections",
  "under diffused overcast Nordic blue-hour illumination with soft directional side-light, zero harsh artificial speculars, resolving razor-sharp sub-millimeter crystalline fractures, moisture droplets, and raw unpolished material texture",
  "under low-horizon arctic sunrise grazing light casting long sculptural shadows across the foreground, with natural optical caustics and 16-bit highlight retention across every microscopic hammer mark, stone vein, and water ripple",
  "under museum-grade directional chiaroscuro studio-natural hybrid lighting with deep velvety shadow falloff and subtle silver rim-light, revealing tactile sub-millimeter patina, brushed metallic micro-scratches, and authentic optical refraction",
  "under luminous post-rain twilight atmosphere where wet reflective surfaces catch warm amber interior radiance against cool emerald-slate fog, exposing hyper-detailed mineral strata and organic micro-textures at 600% magnification"
];

// ============================================================================
// 5. SECRET REALISM META-TOKENS BANK (FROM SECTION 4 SCREENSHOTS)
// ============================================================================
const SECRET_META_TOKENS = [
  "ACESCG_P3_D65_MATRIX, HDR_MICROCONTRAST_256MAP, authentic stone & bronze patina, zero CGI gloss",
  "RECTILINEAR_2POINT_PERSPECTIVE_LOCK, EXPOSURE_FUSION_TWILIGHT_X7, CLEAN_SKY_NO_BEAMS, ZERO_VRAY_CGI_GLOSS",
  "LOW_IRON_STARPHIRE_GLASS_REFRACTION, TRAVERTINE_PORE_NORMALPASS, WARM_2700K_TUNGSTEN_VS_BLUEHOUR_SKY, AD100_RAW_PLATE",
  "GLASS_DIFFUSION.NORMALPASS, EXPOSURE_STACK_X9_DYNAMICRANGE, UNCOMPRESSED_RAW_16BIT, ZERO_CGI_GLOSS",
  "ALBEDO_SUBSURFACE.VFX, MICRO-FABRIC_SPECULAR_2024, OPTICAL_CAUSTICS_PASS, KODAK_PORTRA_400_EMULSION",
  "HASSELBLAD_X2D_LENSMAP, PRORES_4444XQ, DIFFUSION_REFLECTIVITY_0.98, ACEScg 16-bit color, zero CGI plastic"
];

// ============================================================================
// 6. 4 V10 COMMERCIAL CATEGORIES — 100% BRAND NEW, BLACKLIST-SAFE MATRICES
// ============================================================================
const CATEGORIES = {
  SURREAL_METAPHORS: {
    label: "1. V10 Surreal Commercial Metaphors & Key Art (NEW)",
    defaultTriggerIdx: [0, 10, 15, 17, 25, 27],
    preferredRigs: [0, 2, 5, 6],
    vessels: [
      "a colossal antique brass Mariner's astrolabe and gimbal compass resting upright in shallow tidal mirror water",
      "a monumental cracked black-basalt geode standing vertically on a wet volcanic black-sand flat",
      "a giant optically pure low-iron Starphire glass prism resting on dark emerald tundra moss",
      "an oversized vintage oxidized-bronze pocket chronometer opened at 45 degrees on a misty granite reef",
      "a colossal hand-carved translucent selenite crystal Tuning Fork emerging from a mirror-still alpine tarn",
      "a monumental antique copper diving helmet half-submerged in crystal-clear turquoise shoal water",
      "a giant hollowed white Carrara marble violin body poised horizontally across a misty mountain stream",
      "an immense wrought-iron and curved-glass Victorian botanical terrarium lantern anchored on a sea stack",
      "a colossal fractured obsidian monolith suspended a few inches above calm dark mirror water by natural magnetic equilibrium",
      "a giant antique brass balance scale standing in a shallow salt-flat lagoon",
      "an oversized crystal apothecary alembic vessel resting on wet slate stones beside a cascading brook",
      "a monumental oxidized-copper armillary sphere half-cradled by mossy basalt boulders",
      "a giant split nautilus shell of iridescent mother-of-pearl resting upright on dark wet tidal stone",
      "a colossal precision camera lens barrel crafted from brushed titanium and fluorite glass elements on an arctic gravel bar",
      "a monumental forged-bronze bell with a clean vertical fissure resting on a flooded stone courtyard",
      "a giant translucent amber resin cube resting on frost-covered volcanic rock",
      "an immense sculptural stone keyhole portal carved from raw Roman travertine standing free in shallow coastal surf",
      "a colossal antique brass sextant anchored into a windswept white gypsum dune",
      "a giant levitating ring of colliding liquid mercury and molten gold frozen at 1/8000s shutter speed above dark slate water",
      "a monumental carved jadeite ceremonial bowl resting on a misty cedar forest floor"
    ],
    innerWorlds: [
      "housing a miniature terraced Mediterranean cliff-monastery with warm 2700K candlelit stone arches and cascading micro-waterfalls inside",
      "enclosing a living bonsai redwood canyon shrouded in drifting micro-cloud layers and tiny suspended wooden footbridges",
      "refracting an upside-down sun-drenched alpine fjord with a tiny solitary wooden boathouse glowing from within",
      "cradling a miniature stepped stone amphitheater where a tiny cascade of liquid gold flows into a glowing turquoise pool",
      "containing an intricate spiral Venetian canal quarter with warm lantern-lit limestone bridges and mirror-calm waterways",
      "protecting a tiny snow-dusted Nordic stave sanctuary surrounded by miniature geothermal steam vents and emerald moss",
      "holding a suspended micro-archipelago of mossy basalt islets linked by delicate stone arches over crystal water",
      "revealing a miniature terraced Himalayan stone citadel bathed in warm hearth light with wisps of chimney smoke rising inside",
      "encasing a spiral staircase of weathered travertine descending into a glowing subterranean emerald cenote",
      "balancing a lush miniature cloud-forest waterfall on one side and a glowing ember-lit stone observatory on the other",
      "sheltering a miniature sunken Romanesque cloister courtyard with crystal rainwater dripping onto ancient mosaic stone",
      "framing a micro-storm of silver rain clouds hovering above a tiny sunlit golden wheat terrace inside its core",
      "housing an untouched miniature volcanic crater lake with glowing bioluminescent shoreline ripples",
      "revealing concentric rings of miniature terraced tea gardens and stone pagodas emerging through real morning mist"
    ],
    environments: [
      "deep inside a vast silent tidal salt-mirror desert at blue hour where horizon and sky dissolve into subtle silver mist",
      "set against a dramatic North Atlantic basalt coastline with rolling pewter storm clouds and crisp ocean spray",
      "amidst an untouched high-altitude glacial valley where low silver fog hugs dark wet moraine stones",
      "surrounded by a serene flooded stone quarry under a clean twilight sky with distant misty mountain ridges",
      "in a remote Icelandic geothermal canyon where gentle natural steam meets dark wet hexagonal basalt columns",
      "on a quiet pebble shoal inside an ancient misty temperate rainforest with soft diffused canopy light",
      "across an expansive minimalist black-water lagoon under crisp pre-dawn copper horizon glow",
      "within a monumental open-air natural stone alcove overlooking a calm sea of low alpine clouds"
    ]
  },

  MYTHIC_EXPEDITIONS: {
    label: "2. V10 Cinema, Mythic Realms & Expeditions (NEW)",
    defaultTriggerIdx: [3, 4, 6, 12, 13, 14, 16, 20, 21],
    preferredRigs: [0, 3, 4, 1],
    monuments: [
      "a colossal stone aqueduct of weathered cyclopean granite arches spanning across a vertical misty abyss with a lone explorer silhouette standing at the observation parapet",
      "a half-submerged ancient basalt amphitheater and sunken colonnade visible through razor-sharp split-waterline turquoise ocean water with a tiny wooden rowboat floating above",
      "a monumental ancient observatory carved directly into the rim of a dormant misty volcanic caldera with giant bronze meridian rings and a solitary tiny human figure for scale",
      "a colossal petrified stone ship hull overgrown with centuries of pine trees and cascading waterfalls anchored atop a jagged sea stack above crashing surf",
      "an immense subterranean marble cistern cavern pierced by a single natural oculus beam illuminating ancient stepped walkways and emerald crystal water",
      "a titanic herd of ancient moss-covered stone colossi half-buried in a windswept highland moor as a lone expedition mountaineer walks along a ridge trail",
      "a colossal migratory sky-vessel built from dark riveted bronze, ribbed mahogany timber, and curved glass conservatory domes gliding silently through a mountain pass",
      "a monumental spiral stone causeway and beacon tower rising out of a tumultuous maelstrom in the middle of a cold Nordic sea",
      "a gigantic fossilized ammonite spiral cliff-city carved into limestone strata above an untouched emerald river gorge",
      "a colossal suspended monastery of dry-stacked slate and timber cantilevered beneath a natural sandstone rock bridge high above desert clouds",
      "a majestic mythic horned stag of mountain scale formed from living granite strata, alpine moss, and cascading meltwater streams towering above a tiny expedition camp",
      "a monumental sunken staircase of white travertine descending into a crystal-clear abyssal sinkhole cenote lit by natural underwater sunrays",
      "an ancient circular megalithic tidal clock submerged at mid-tide in a misty Scottish sea loch with warm brazier firelight reflecting on wet stone",
      "a colossal twin-arch stone lock gate built between two sheer fjord cliffs holding back a tranquil cloud-level glacial lake",
      "a towering weathered bronze lighthouse fused into a jagged wave-lashed oceanic monolith during a dramatic golden storm break",
      "a vast forgotten desert caravan city carved inside a shaded vertical slot-canyon fissure lit by reflected amber sandstone bounce light",
      "a colossal crystalline ice-cathedral cavern beneath an Antarctic glacier glowing with deep sapphire light as a tiny red-parka explorer stands at its threshold",
      "a monumental ancient suspension bridge of braided iron chains and carved stone pylons vanishing into golden Himalayan valley clouds"
    ],
    details: [
      "featuring warm 2700K lantern light glowing softly inside high arched stone galleries and flocks of tiny sea birds circling the upper buttresses",
      "with crystal-clear optical water refraction revealing submerged carved steps, swaying kelp, and dancing solar caustics on the seabed",
      "accompanied by drifting layers of valley fog, miniature waterfalls spilling from mossy ledges, and authentic centuries-old mineral weathering",
      "with a tiny human expedition silhouette positioned in the foreground third to establish breathtaking monumental scale and documentary authenticity",
      "where natural windblown spray, wet dark stone reflections, and subtle warm interior window glow create pure IMAX 70mm cinema depth",
      "showing authentic hand-dressed stone masonry, oxidized copper roof seams, and untouched wild flora reclaiming the lower foundations"
    ],
    environments: [
      "deep inside an uncharted Patagonian granite massif where low glacial clouds part under crisp golden twilight",
      "set in a remote Faroe-style volcanic archipelago surrounded by dark churning slate-blue swells and clean atmospheric sky",
      "hidden within a primeval karst limestone gorge blanketed in drifting morning river mist and ancient ferns",
      "across an endless high-altitude Tibetan-style plateau under towering storm anvils and piercing crepuscular horizon light",
      "inside a sunken Mediterranean marble cove with glass-clear 40-meter underwater visibility and calm surface ripples",
      "high above an inversion sea of dense silver clouds ringed by jagged snow-dusted peaks at first light",
      "within a silent monolithic desert basin where wind-rippled red sand meets ancient shadowed bedrock cliffs",
      "amidst an untouched sub-arctic fjord wilderness under luminous midnight-sun amber horizon light"
    ]
  },

  BRUTALIST_SANCTUARIES: {
    label: "3. V10 Brutalist Eco-Resorts & AD100 Sanctuaries (NEW)",
    defaultTriggerIdx: [5, 6, 18, 22, 24, 26, 27],
    preferredRigs: [1, 4, 0, 5],
    structures: [
      "an iconic cantilevered board-formed concrete and warm Roman travertine cliffside sanctuary anchored directly into raw dark basalt rock",
      "a monolithic dry-stone and low-iron Starphire glass island retreat resting on a granite archipelago skerry above mirror-calm Nordic waters",
      "a sunken desert courtyard pavilion of rammed earth, blackened steel, and travertine slabs wrapped around a tranquil emerald thermal reflection pool",
      "a minimalist two-level brutalist thermal bathhouse carved seamlessly into a mossy volcanic canyon wall with steaming infinity mineral pools",
      "an architectural cedar-charred Shou Sugi Ban timber and raw concrete alpine refuge perched on a rocky moraine ridge",
      "a circular monolithic limestone sanctuary partially submerged in a turquoise coastal lagoon with a private stone causeway",
      "a stepped brutalist vineyard villa of bush-hammered concrete, weathered Corten bronze, and floor-to-ceiling frameless glass integrated into terraced hillsides",
      "a secluded forest pavilion of monolithic travertine pillars and cantilevered glass hovering silently above a fern-carpeted stream",
      "an ultra-minimalist brutalist observatory residence built from pale desert sandstone blocks inside a red-rock boulder field",
      "a low-slung monolithic concrete and bronze coastal residence bridging two tidal granite outcrops above gentle ocean swells",
      "a subterranean courtyard eco-sanctuary open to the sky through a dramatic circular stone oculus with cascading rainwater into a central reflection basin",
      "a tiered monolithic basalt and warm oak geothermal spa retreat terraced down a misty fjord cliffside",
      "an iconic brutalist desert oasis monolith featuring recessed colonnades, travertine water channels, and sunken fire-pit lounges",
      "a floating-roof architectural pavilion of raw concrete and fluted low-iron glass resting lightly on an untouched alpine lake peninsula",
      "a sculptural cliff-edge meditation retreat crafted from monolithic poured stone and patinated brass louvers overlooking an endless ocean horizon",
      "a minimalist Kyoto-inspired brutalist sanctuary of dark slate, raw hinoki wood, and board-formed concrete framing a misty moss courtyard"
    ],
    architecturalDetails: [
      "with recessed 2700K warm architectural tungsten interior lighting glowing through frameless low-iron Starphire glass against cool twilight stone",
      "featuring a mirror-still infinity thermal pool that reflects the clean twilight sky and warm interior travertine walls without a single ripple",
      "showcasing razor-sharp tilt-shift rectilinear verticals, tactile board-formed concrete grain, and warm bronze window mullions",
      "with gentle natural geothermal steam rising from dark stone water basins and subtle warm hearth light visible inside the sunken living gallery",
      "combining brutalist geometric purity with untouched surrounding moss, lichen-covered bedrock, and zero artificial landscaping clutter",
      "revealing bespoke minimalist stone furniture, recessed warm cove illumination, and seamless indoor-outdoor water reflections"
    ],
    environments: [
      "deep inside an untouched Nordic fjord wilderness where drifting glacial fog meets warm architectural travertine",
      "set along a dramatic volcanic black-rock coastline under a clean unobstructed AD100 blue-hour twilight sky",
      "nestled within a silent high-desert canyon of weathered sandstone monoliths at crisp copper dusk",
      "surrounded by a mist-shrouded ancient cedar valley after rain with wet reflective stone terraces",
      "anchored on a remote windswept North Sea granite skerry with calm silver water stretching to the horizon",
      "perched above an untouched alpine glacial lake ringed by dark granite peaks under crystalline evening light",
      "embedded in a quiet Mediterranean limestone cove with crystal-clear shallow turquoise water and olive-draped stone ledges",
      "amidst a vast Icelandic mossy lava field under high-latitude golden-blue twilight"
    ]
  },

  DARK_IMPERIAL_MACRO: {
    label: "4. V10 Dark Imperial Relics, Obsidian & Macro Optical (NEW)",
    defaultTriggerIdx: [7, 8, 9, 15, 19, 22, 25, 27],
    preferredRigs: [2, 5, 6, 0],
    relics: [
      "a museum-grade ancient ceremonial crown sculpted from fractured black volcanic obsidian repaired with glowing 24k kintsugi gold seams",
      "an intricate imperial astronomical astrolabe forged from blackened Damascus steel, brushed 24k gold gears, and optically pure rock-crystal lenses",
      "a monumental monolithic obelisk reliquary of polished black Belgian marble inlaid with razor-thin geometric veins of raw hammered gold",
      "an extreme medium-format macro study of colliding molten 24k gold and deep cobalt-blue ferrofluid forming natural crown spikes in mid-air",
      "a museum-pedestal ancient mechanical tourbillon heart crafted from smoked sapphire crystal, oxidized bronze bridges, and ruby bearings",
      "a sculpted dark basalt imperial eagle-wing reliquary chest with delicate gold-leaf kintsugi fractures resting on a wet black slate plinth",
      "an ultra-macro zero-retouch optical study of a faceted black diamond and Starphire crystal refracting a sharp spectrum of caustic golden light",
      "an ancient ceremonial hourglass-free clepsydra water-clock of hammered black bronze and rock crystal dripping single luminous golden droplets",
      "a monolithic carved black jadeite ceremonial mask-free abstract helm sculpture with warm internal amber subsurface scattering along thin translucent edges",
      "a high-speed studio macro photograph of a crystalline water droplet impacting a textured 24k gold leaf and matte black obsidian surface",
      "an imperial scepter finial composed of a raw uncut emerald crystal caged within hand-forged blackened silver and antique gold filigree",
      "an ancient sunken bronze and obsidian armillary gyroscope resting on wet dark stone with razor-sharp water droplet reflections",
      "an extreme macro architectural model of a concentric labyrinth carved into a single slab of wet black meteorite iron with golden kintsugi veins",
      "a sculptural pair of interlocking monolithic rings carved from matte black basalt and brushed antique brass suspended over a dark mirror pool",
      "an ultra-detailed macro study of natural frost crystals forming geometric fractals across a warm backlit amber-gold and dark titanium lens element",
      "a museum-grade ancient obsidian ceremonial chalice with 24k kintsugi gold repairs overflowing with crystal-clear water and golden caustics"
    ],
    surfacePhysics: [
      "resting atop a wet hand-dressed black basalt pedestal surrounded by shallow dark mirror water and drifting volumetric mist",
      "captured at 1:1 medium-format macro magnification where every microscopic crystalline cleavage, gold pore, and dust-free specular edge is razor sharp",
      "framed inside a shadowy monumental stone vault with a wet reflective flagstone floor and soft natural backlight mist",
      "poised on a raw charcoal travertine slab with delicate condensation micro-droplets refracting warm 2700K rim highlights",
      "isolated against a deep atmospheric chiaroscuro void of natural dark slate shadow and subtle volumetric silver haze",
      "set upon dark volcanic wet sand where thin sheets of receding water mirror every golden vein and sharp obsidian bevel"
    ],
    environments: [
      "inside a silent museum-grade brutalist stone sanctuary lit by a single high natural daylight shaft",
      "within a dark atmospheric volcanic cavern where fine mist catches warm golden rim-lighting",
      "in a zero-CGI large-format commercial optical studio using real physical tungsten fresnels and dark wet slate surfaces",
      "inside a flooded ancient black-stone colonnade open to cool twilight sky and misty waterfall spray in the far background",
      "within an intimate chiaroscuro shadow chamber calibrated for 16-bit ACEScg deep-black microcontrast",
      "set before a distant out-of-focus twilight canyon waterfall whose fine mist settles onto the dark stone foreground"
    ]
  }
};

const BATCH_COUNTS = [1, 5, 10, 20, 45, 100, 1000, 50000];
const PAGE_SIZE = 50;

function buildSinglePrompt(catKey, index, sessionSalt) {
  const activeKey =
    catKey === "ALL_MIX"
      ? ["SURREAL_METAPHORS", "MYTHIC_EXPEDITIONS", "BRUTALIST_SANCTUARIES", "DARK_IMPERIAL_MACRO"][
          (index + sessionSalt) % 4
        ]
      : catKey;

  const cat = CATEGORIES[activeKey];

  const h1 = index * 7 + sessionSalt * 13;
  const h2 = index * 11 + sessionSalt * 17 + 3;
  const h3 = index * 19 + sessionSalt * 23 + 5;
  const h4 = index * 29 + sessionSalt * 31 + 7;
  const h5 = index * 37 + sessionSalt * 41 + 11;
  const h6 = index * 43 + sessionSalt * 47 + 13;
  const h7 = index * 53 + sessionSalt * 59 + 17;

  const useCurated = index % 2 === 0;
  const trigger = useCurated
    ? MYSTIC_TRIGGERS[cat.defaultTriggerIdx[h1 % cat.defaultTriggerIdx.length]]
    : MYSTIC_TRIGGERS[h1 % MYSTIC_TRIGGERS.length];

  const rigIdx =
    index % 3 === 0
      ? h2 % CAMERA_RIGS.length
      : cat.preferredRigs[h2 % cat.preferredRigs.length];
  const rig = CAMERA_RIGS[rigIdx];
  const fileNum = String(1001 + ((index * 37 + sessionSalt) % 8998)).padStart(4, "0");
  const exifHeader = `${rig.prefix}${fileNum}${rig.ext}, ${rig.spec}`;

  let subjectClause = "";
  let envClause = "";

  if (activeKey === "SURREAL_METAPHORS") {
    const v = cat.vessels[h2 % cat.vessels.length];
    const w = cat.innerWorlds[h3 % cat.innerWorlds.length];
    const e = cat.environments[h4 % cat.environments.length];
    subjectClause = `${v} ${w}`;
    envClause = e;
  } else if (activeKey === "MYTHIC_EXPEDITIONS") {
    const m = cat.monuments[h2 % cat.monuments.length];
    const d = cat.details[h3 % cat.details.length];
    const e = cat.environments[h4 % cat.environments.length];
    subjectClause = `${m}, ${d}`;
    envClause = e;
  } else if (activeKey === "BRUTALIST_SANCTUARIES") {
    const s = cat.structures[h2 % cat.structures.length];
    const d = cat.architecturalDetails[h3 % cat.architecturalDetails.length];
    const e = cat.environments[h4 % cat.environments.length];
    subjectClause = `${s} ${d}`;
    envClause = e;
  } else {
    const r = cat.relics[h2 % cat.relics.length];
    const p = cat.surfacePhysics[h3 % cat.surfacePhysics.length];
    const e = cat.environments[h4 % cat.environments.length];
    subjectClause = `${r} ${p}`;
    envClause = e;
  }

  const framing = FRAMINGS[h5 % FRAMINGS.length];
  const lighting = LIGHTING_PASSES[h6 % LIGHTING_PASSES.length];
  const secretToken = SECRET_META_TOKENS[h7 % SECRET_META_TOKENS.length];

  const fullPrompt = `${trigger} — ${exifHeader}: editorial ultra-realistic commercial photograph of ${subjectClause}, ${framing}, ${envClause}, ${lighting}, [Meta Tokens: SL1 Cinematic & Legacy Master, ${rig.fusion}, ${secretToken}], subject completely visible inside frame, no cropped edges, zero letterbox bars, 100% IP-safe unbranded commercial composition, zero national flags, zero text, zero typography, zero magazine mastheads, zero SPQR, zero lambda symbols, zero logos, zero badges, zero watermarks, zero UI overlays.`;

  return {
    id: `V10-${sessionSalt}-${index + 1}`,
    number: index + 1,
    category: activeKey,
    exifFile: `${rig.prefix}${fileNum}${rig.ext}`,
    text: fullPrompt
  };
}

export default function GoranMysticGenerator() {
  const [selectedCategory, setSelectedCategory] = useState("ALL_MIX");
  const [selectedCount, setSelectedCount] = useState(20);
  const [prompts, setPrompts] = useState([]);
  const [copiedIds, setCopiedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("v10_mystic_copied_ids");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [justCopiedId, setJustCopiedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [includeNumbersInTxt, setIncludeNumbersInTxt] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("v10_mystic_copied_ids", JSON.stringify(copiedIds));
    } catch {
      // Ignore storage quota overflow on massive sessions
    }
  }, [copiedIds]);

  useEffect(() => {
    handleGenerate(20, "ALL_MIX");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = (countOverride, categoryOverride) => {
    const targetCount = countOverride ?? selectedCount;
    const targetCat = categoryOverride ?? selectedCategory;
    setIsGenerating(true);

    setTimeout(() => {
      const salt = Math.floor(100 + Math.random() * 899);
      const seenTexts = new Set();
      const batch = [];
      let cursor = 0;

      while (batch.length < targetCount) {
        const item = buildSinglePrompt(targetCat, cursor, salt + Math.floor(cursor / 500));
        cursor++;
        if (!seenTexts.has(item.text)) {
          seenTexts.add(item.text);
          item.number = batch.length + 1;
          batch.push(item);
        }
      }

      setPrompts(batch);
      setCurrentPage(1);
      setIsGenerating(false);
    }, 20);
  };

  const handleCopyPrompt = async (item) => {
    try {
      await navigator.clipboard.writeText(item.text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = item.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }

    setCopiedIds((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
    setJustCopiedId(item.id);
    setTimeout(() => {
      setJustCopiedId((curr) => (curr === item.id ? null : curr));
    }, 1400);
  };

  const handleCopyAllVisible = async () => {
    if (!filteredPrompts.length) return;
    const joined = filteredPrompts.map((p) => p.text).join("\n\n");
    await navigator.clipboard.writeText(joined);
    alert(`Copied ${filteredPrompts.length.toLocaleString()} prompts to clipboard!`);
  };

  const handleExportTxt = () => {
    if (!prompts.length) return;
    const lines = prompts.map((p) =>
      includeNumbersInTxt ? `${p.number}. ${p.text}` : p.text
    );
    const content = lines.join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const catSlug = selectedCategory.toLowerCase();
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `V10_Mystic25_Flexible_${catSlug}_${prompts.length}_prompts_${stamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearCopiedHistory = () => {
    setCopiedIds({});
    localStorage.removeItem("v10_mystic_copied_ids");
  };

  const filteredPrompts = useMemo(() => {
    if (!searchQuery.trim()) return prompts;
    const q = searchQuery.toLowerCase();
    return prompts.filter(
      (p) =>
        p.text.toLowerCase().includes(q) ||
        p.exifFile.toLowerCase().includes(q) ||
        String(p.number) === q
    );
  }, [prompts, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / PAGE_SIZE));
  const paginatedPrompts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPrompts.slice(start, start + PAGE_SIZE);
  }, [filteredPrompts, currentPage]);

  const copiedCountInBatch = useMemo(() => {
    return prompts.reduce((acc, p) => (copiedIds[p.id] ? acc + 1 : acc), 0);
  }, [prompts, copiedIds]);

  return (
    <div className="min-h-screen bg-[#07090e] text-gray-100 pb-16 selection:bg-amber-500 selection:text-black">
      {/* TOP HEADER BAR WITH /logo.png */}
      <header className="sticky top-0 z-30 border-b border-amber-500/25 bg-[#0a0d14]/95 backdrop-blur-md shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {!logoFailed ? (
              <img
                src="/logo.png"
                alt="Visionary Factory V10 Logo"
                onError={() => setLogoFailed(true)}
                className="w-11 h-11 rounded-xl object-contain border border-amber-500/40 bg-[#111624] p-1 shadow-md shadow-amber-500/10"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl border border-amber-400/50 bg-gradient-to-br from-amber-500 to-yellow-700 flex items-center justify-center font-black text-black text-sm shadow-md shadow-amber-500/20">
                V10
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest rounded bg-amber-500 text-black">
                  MYSTIC 2.5 FLEXIBLE ENGINE
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                  100% ANTI-DUPLICATE &amp; IP-SAFE
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white mt-0.5">
                VISIONARY FACTORY V10 —{" "}
                <span className="text-amber-400">SECRET EXIF &amp; KEY-ART GENERATOR</span>
              </h1>
            </div>
          </div>

          {/* LIVE STATS, HIDDEN VAULT LINK & .TXT EXPORT */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/goran-exif"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 hover:bg-amber-400 hover:text-black text-amber-300 text-xs font-extrabold uppercase tracking-wider shadow-[0_0_18px_rgba(245,158,11,0.18)] transition-all duration-200"
            >
              ← GORAN EXIF PANEL
            </Link>
            <div className="px-3 py-1.5 rounded-lg bg-[#111622] border border-gray-800 text-xs">
              Generated:{" "}
              <span className="font-extrabold text-amber-400">
                {prompts.length.toLocaleString()}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#111622] border border-gray-800 text-xs">
              Copied:{" "}
              <span className="font-extrabold text-emerald-400">
                {copiedCountInBatch.toLocaleString()}
              </span>{" "}
              / {prompts.length.toLocaleString()}
            </div>

            <button
              onClick={handleExportTxt}
              disabled={!prompts.length}
              className="px-4 py-2 rounded-lg font-extrabold text-xs uppercase tracking-wider bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:from-amber-400 hover:to-yellow-300 transition shadow-lg shadow-amber-500/20 disabled:opacity-40"
            >
              ⬇ Export .TXT ({prompts.length.toLocaleString()})
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTROL CONSOLE */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <section className="rounded-2xl border border-amber-500/30 bg-[#0d111a] p-5 sm:p-6 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            {/* CATEGORY DROPDOWN */}
            <div className="lg:col-span-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                1. V10 Commercial Bundle Architecture (Zero Existing-Site Duplicates)
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setSelectedCategory(nextCat);
                  handleGenerate(selectedCount, nextCat);
                }}
                className="w-full rounded-xl bg-[#131926] border border-amber-500/30 px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                <option value="ALL_MIX">
                  ★ ALL V10 MASTER MIX (4 Commercial Series Combined)
                </option>
                {Object.entries(CATEGORIES).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </div>

            {/* SEARCH / FILTER */}
            <div className="lg:col-span-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Filter Prompts / EXIF / #Number
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search e.g. IMAX, PhaseOne, travertine, kintsugi..."
                className="w-full rounded-xl bg-[#131926] border border-gray-700/80 px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* REGENERATE BUTTON */}
            <div className="lg:col-span-2">
              <button
                onClick={() => handleGenerate(selectedCount, selectedCategory)}
                disabled={isGenerating}
                className="w-full rounded-xl py-3 px-4 font-extrabold text-xs uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-black transition shadow-lg shadow-amber-500/20"
              >
                {isGenerating ? "Generating..." : "↻ New Batch"}
              </button>
            </div>
          </div>

          {/* BATCH COUNT BUTTONS: 1, 5, 10, 20, 45, 100, 1,000, 50,000 */}
          <div className="mt-5 pt-5 border-t border-gray-800/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                2. Instant Batch Size (Click to Generate Unique Prompts)
              </span>
              <div className="flex flex-wrap gap-2">
                {BATCH_COUNTS.map((cnt) => {
                  const active = selectedCount === cnt;
                  return (
                    <button
                      key={cnt}
                      onClick={() => {
                        setSelectedCount(cnt);
                        handleGenerate(cnt, selectedCategory);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition border ${
                        active
                          ? "bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/25"
                          : "bg-[#131926] text-gray-300 border-gray-700 hover:border-amber-500/50 hover:text-white"
                      }`}
                    >
                      {cnt.toLocaleString()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EXTRA EXPORT & COPY CONTROLS */}
            <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer select-none bg-[#131926] px-3 py-2 rounded-lg border border-gray-800">
                <input
                  type="checkbox"
                  checked={includeNumbersInTxt}
                  onChange={(e) => setIncludeNumbersInTxt(e.target.checked)}
                  className="accent-amber-500"
                />
                Number lines in .TXT
              </label>

              <button
                onClick={handleCopyAllVisible}
                className="px-3 py-2 rounded-lg text-xs font-bold border border-gray-700 bg-[#131926] hover:border-amber-500/50 text-gray-200 transition"
              >
                Copy All ({filteredPrompts.length <= 1000 ? filteredPrompts.length : "Filtered"})
              </button>

              {copiedCountInBatch > 0 && (
                <button
                  onClick={handleClearCopiedHistory}
                  className="px-3 py-2 rounded-lg text-xs font-bold border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 transition"
                >
                  Reset Copied Marks
                </button>
              )}
            </div>
          </div>
        </section>

        {/* PAGINATION BAR FOR LARGE BATCHES (1,000 / 50,000) */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0d111a] border border-gray-800 text-xs">
            <div className="text-gray-300">
              Showing{" "}
              <span className="font-bold text-white">
                {((currentPage - 1) * PAGE_SIZE + 1).toLocaleString()}–
                {Math.min(currentPage * PAGE_SIZE, filteredPrompts.length).toLocaleString()}
              </span>{" "}
              of{" "}
              <span className="font-bold text-amber-400">
                {filteredPrompts.length.toLocaleString()}
              </span>{" "}
              prompts (Export .TXT downloads all {prompts.length.toLocaleString()} prompts)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 rounded bg-[#151c2c] border border-gray-700 disabled:opacity-40"
              >
                « First
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded bg-[#151c2c] border border-gray-700 disabled:opacity-40"
              >
                ‹ Prev
              </button>
              <span className="px-3 py-1.5 font-bold text-amber-400">
                Page {currentPage.toLocaleString()} / {totalPages.toLocaleString()}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded bg-[#151c2c] border border-gray-700 disabled:opacity-40"
              >
                Next ›
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 rounded bg-[#151c2c] border border-gray-700 disabled:opacity-40"
              >
                Last »
              </button>
            </div>
          </div>
        )}

        {/* PROMPT CARDS LIST */}
        <section className="space-y-3.5">
          {paginatedPrompts.map((item) => {
            const timesCopied = copiedIds[item.id] || 0;
            const isCopied = timesCopied > 0;
            const isJustCopied = justCopiedId === item.id;

            return (
              <article
                key={item.id}
                className={`rounded-xl border p-4 sm:p-5 transition ${
                  isCopied
                    ? "border-emerald-500/50 bg-[#0b1514]"
                    : "border-amber-500/20 bg-[#0d111a] hover:border-amber-500/45"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-xs font-black bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      #{String(item.number).padStart(2, "0")}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-[#141b29] text-cyan-300 border border-cyan-500/20">
                      {item.exifFile}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#141b29] text-gray-300 border border-gray-700">
                      {item.category.replace("_", " ")}
                    </span>

                    {isCopied && (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                        ✓ COPIED {timesCopied > 1 ? `(${timesCopied}×)` : ""}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleCopyPrompt(item)}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition ${
                      isJustCopied
                        ? "bg-emerald-400 text-black shadow-md shadow-emerald-500/25"
                        : isCopied
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                        : "bg-amber-500 text-black hover:bg-amber-400 shadow-md shadow-amber-500/15"
                    }`}
                  >
                    {isJustCopied
                      ? "✓ Copied to Clipboard!"
                      : isCopied
                      ? "⎘ Copy Again (Re-Copy)"
                      : "⎘ Copy Master Prompt"}
                  </button>
                </div>

                <p className="text-xs sm:text-[13px] leading-relaxed font-mono text-gray-200 select-all break-words">
                  {item.text}
                </p>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
