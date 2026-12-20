// ============================================================================
// FAJL: C:/goranov-sajt/frontend/src/hide/V10RealismEngine.jsx
// RUTA / NAMENA: /goran-meta (Skrivena ruta #3 — Dropdown 250 Subjekata + 265 Okidača Realizma = 5.000 Unikatnih Promptova)
// ============================================================================
import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Flame,
  Copy,
  Check,
  Sliders,
  Camera,
  Film,
  Layers,
  Terminal,
  Search,
  Lock,
  Unlock,
  Download,
  ChevronLeft,
  ChevronsLeft,
  ChevronRight,
  Edit3
} from 'lucide-react';
import {
  SUBJECT_POSITION_OPTIONS,
  resolveEffectivePosition,
  getFramingDirective,
  sanitizeFramingConflicts,
  formatPositionBadge
} from './v10SubjectFraming';
import { useHiddenNativeCursor } from './useHiddenNativeCursor';

export const HIDDEN_META_ROUTE = '/goran-meta';

const MAX_PROMPTS = 5000;
const BATCH_LIMIT = 10;

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

// ============================================================================
// 1. GLAVNI DROPDOWN SUBJEKATA: TAČNO 250 ENGLESKIH REČENICA PO LOGICI VIDEA (10 GRUPA × 25)
// ("Images that practically breathe" + svi V10 B2B komercijalni standardi bez teksta i žigova)
// ============================================================================
const VIDEO_INSPIRED_SUBJECT_GROUPS = [
  {
    groupId: 'breathing-portraits-25',
    groupTitleSr: '1. Portreti i Ljudska Koža koja "Diše" — Pore, Oči & Prirodno Svetlo (25)',
    defaultMode: 'portrait',
    defaultPlacement: 'center',
    items: [
      'a close-up editorial portrait of a 25-year-old woman with natural freckles, visible epidermal pores, fine vellus peach-fuzz hair, and unbranded gold-rimmed sunglasses resting low on the nose bridge',
      'an intimate eye-level portrait of a young woman veiled in soft morning window light showing real tear-film reflections along her lower eyelids and individual eyelashes',
      'a weathered 60-year-old sea captain with salt-and-pepper beard, deep authentic life creases, wind-chapped skin micro-texture, and piercing pale-blue irises in coastal mist',
      'a serene female violinist in a black raw-silk blouse mid-breath after a performance with subtle natural skin sheen across her collarbone and cheekbones',
      'a distinguished silver-haired master watchmaker examining a mechanical gear train through a brass jeweler loupe with crisp knuckle and skin pore detail',
      'a natural beauty close-up of a woman with copper-red hair and emerald eyes as tiny rain droplets cling naturally to her eyebrows and wool lapel',
      'a poised male architect in a charcoal cashmere turtleneck and rimless titanium glasses bathed in dramatic 45-degree Rembrandt studio daylight',
      'a candid profile portrait of a ceramic artist with fine white porcelain clay dust on her fingers and authentic unairbrushed cheek texture',
      'a dramatic Chiaroscuro studio portrait of a woman draped in matte-black velvet with delicate 24k gold-leaf fragments resting along her collarbone',
      'an outdoor golden-hour portrait of a woman in raw undyed Belgian linen with sunlit flyaway hair strands glowing against dark pine bokeh',
      'a close-up human eye and upper-cheek study revealing intricate radial amber-green iris fibers and clean studio softbox catchlights',
      'a moody rain-streaked glass window portrait where one tack-sharp human eye locks focus through condensation beads and warm city bokeh',
      'a dignified elderly Japanese tea master holding a hand-thrown black raku bowl with deeply textured hands and calm contemplative eyes',
      'a high-fashion textless studio portrait of a blonde model in a sculptural ivory duchesse-satin gown with windswept hair and zero skin retouching',
      'an avant-garde optical-prism studio portrait casting a real spectral rainbow band diagonally across natural freckled skin in low-key light',
      'an intimate portrait of a young woman in a chunky cream cable-knit sweater holding a steaming ceramic mug in crisp autumn morning air',
      'a sunlit Mediterranean courtyard portrait of a woman wearing oversized Havana tortoiseshell sunglasses and a crisp white cotton shirt',
      'a low-key monochrome-toned color portrait of a marble sculptor in a dusty apron under a single overhead skylight shaft',
      'a close-up portrait of human hands cradling crystal-clear spring water with glistening skin pores and refracted sunlight ripples',
      'an editorial three-quarter portrait of a founder in a bespoke midnight-navy wool suit standing inside a warm walnut-paneled private library',
      'a serene Nordic twilight portrait of a woman in a shearling coat with visible cold breath vapor hanging in crisp sub-zero air',
      'a studio portrait of a dancer caught in stillness with subtle natural perspiration micro-beads glowing under grazing warm rim light',
      'a refined profile portrait of a woman wearing sculptural brushed-gold ear cuffs with translucent ear-rim backlighting and fine baby hairs',
      'an environmental portrait of an astronomer standing beneath an open observatory dome with cool starlight and warm instrument glow on his face',
      'an ultra-intimate 85mm medium-format portrait capturing relaxed lips, honest skin micro-relief, and living human presence without digital filters'
    ]
  },
  {
    groupId: 'cosmic-earth-elements-25',
    groupTitleSr: '2. Planeta Zemlja iz Orbite, Kosmos & Elementarna Fizika iz Videa (25)',
    defaultMode: 'auto',
    defaultPlacement: 'center',
    items: [
      'the curvature of planet Earth seen from low orbit during orbital sunrise with volumetric supercell clouds casting long shadows across sapphire oceans and a thin cyan atmospheric limb',
      'a dramatic orbital view above Europe and the Mediterranean at nightfall where golden city-light webs meet a glowing blue-hour terminator line',
      'a colossal oceanic supercell thunderstorm seen from high-altitude reconnaissance plane level with anvil clouds illuminated from within by lightning',
      'an antique brass-base Edison glass lightbulb resting on dark walnut containing a swirling miniature supernova nebula glowing softly inside the glass',
      'a cut-crystal tumbler of clear ice water containing vivid emerald-and-violet Aurora Borealis ribbons dancing naturally between clear ice cubes',
      'a towering curtains of polar emerald Aurora Borealis reflecting across wet black volcanic sand and floating glacial ice lagoons in Iceland',
      'a single macro forest dewdrop hanging from a pine needle refracting an entire sunlit mountain valley upside-down inside the water sphere',
      'a molten golden lava river plunging off black basalt sea cliffs directly into turbulent cobalt ocean surf with billowing backlit steam',
      'a total solar eclipse diamond-ring corona blazing above jagged snow-dusted Andean mountain summits in eerie silver twilight',
      'a high-speed 1/4000s studio capture of glossy black neodymium ferrofluid erupting into mirror-sharp fractal magnetic spikes on wet obsidian',
      'a flash-frozen ripe crimson strawberry suspended in sub-zero cryogenic mist encrusted with sparkling microscopic hoarfrost dendrites',
      'an over-under split-waterline ocean dome shot showing a sunlit turquoise tropical wave cresting above and a vibrant coral garden below',
      'a crystal apothecary jar sealed with a glass stopper holding a miniature rolling cumulonimbus storm cloud and tiny golden lightning bolts',
      'crepuscular golden sunbeams piercing anatural circular sinkhole oculus into crystal-clear subterranean turquoise cenote water',
      'a massive translucent emerald ocean barrel wave frozen at 1/3200s as sunrise light shines cleanly through the curling lip and sea spray',
      'a monolithic hexagonal basalt sea cave looking out onto crashing Atlantic storm swells under dramatic silver cloud breaks',
      'a mirror-flooded Bolivian salt flat at twilight reflecting the Milky Way core with razor-sharp horizon symmetry',
      'a high-altitude glacier ice cave carved in deep sapphire-blue compressed ancient ice lit by diffused polar daylight',
      'a macro collision of two crystal-clear water crowns colliding in mid-air above a pitch-black studio water tank',
      'a solitary weathered stone lighthouse standing firm on a jagged sea stack as a towering storm wave explodes into mist around its base',
      'braided glacial meltwater rivers carrying turquoise, gold, and black volcanic sediment across a vast Icelandic plain from directly above',
      'bioluminescent electric-blue marine plankton illuminating gentle night waves washing onto a quiet dark pebble cove',
      'a natural geothermal hot-spring terrace steaming softly in crisp winter sunrise light surrounded by frost-covered pines',
      'a swirling desert sand-devil vortex catching low-angle golden sunset light across untouched Sahara erg dunes',
      'an untouched prehistoric redwood forest cathedral veiled in silver Pacific fog pierced by tall diagonal shafts of morning sun'
    ]
  },
  {
    groupId: 'automotive-parts-carbon-25',
    groupTitleSr: '3. Hiperautomobili & Makro Delovi na Vozilu (Metalik + Sjajni Karbon + LED) (25)',
    defaultMode: 'automotive',
    defaultPlacement: 'leftEmptyRight',
    items: [
      'a tight macro close-up of an angular matrix-LED headlight cluster mounted natively on a luxury supercar, pairing spotless mirror-gloss metallic obsidian paintwork with exposed glossy woven carbon-fiber splitter blades and brightly glowing white LED beams, zero bodywork anomalies',
      'an ultra-sharp close-up of a cross-drilled carbon-ceramic brake rotor and racing-yellow multi-piston caliper inside a forged dark alloy wheel mounted on a coupe, framed by flawless metallic gunmetal fender paint and a glossy carbon-fiber side skirt',
      'a macro exterior detail of a glowing crimson-red 3D LED taillight blade flush-mounted into a hypercar rear fender, combining liquid-smooth metallic dark titanium clearcoat with visible high-gloss carbon-fiber rear diffuser fins',
      'a low-slung unbranded hypercar in flawless mirror-gloss metallic silver-grey paintwork with glossy woven carbon-fiber aero splitters and active glowing LED headlights parked on a wet alpine pass at dusk',
      'a tight exterior close-up of a grooved carbon-ceramic brake disc and electric cobalt-blue caliper inside a center-lock bronze forged wheel on a sports coupe with spotless metallic midnight-blue fender clearcoat and glossy carbon vent trim',
      'a sculpted front quarter-panel and illuminated laser-LED headlamp of an unbranded grand tourer combining mirror-gloss British-racing-green metallic paint with high-gloss exposed carbon-fiber canards',
      'a rear three-quarter detail of an active aerodynamic glossy carbon-fiber wing and glowing full-width red LED light bar mounted on flawless metallic champagne-gold bodywork',
      'a tight interior macro of an illuminated curved digital instrument cluster and sculpted steering wheel crafted from stitched black leather, machined aluminum, and high-gloss carbon-fiber weave',
      'an interior close-up of a bolstered cognac aniline-leather bucket seat mounted inside a luxury coupe showing its glossy woven carbon-fiber backrest shell and spotless metallic door sill',
      'an unbranded obsidian-black metallic coupe with glossy carbon-fiber hood vents and piercing white LED headlights cruising a rain-slicked coastal cliff highway at blue hour',
      'a macro shot of dual titanium exhaust tips with subtle heat-blueing recessed inside a mirror-gloss woven carbon-fiber rear diffuser beneath glowing red LED tail strips',
      'a close-up of an aerodynamic gullwing door hinge and sculpted side air-intake channel pairing liquid-mercury metallic clearcoat with autoclaved glossy carbon-fiber blades',
      'an unbranded metallic emerald-black grand tourer parked on wet European cobblestones at night with active white LED headlamps, red taillights, and glossy carbon front lip',
      'a macro detail of a rain-beaded illuminated crystal-optic LED daytime running light signature set into flawless metallic dark-slate paintwork and glossy carbon trim',
      'a bespoke machined-aluminum and glossy carbon-fiber center console with illuminated tactile toggle switches inside a dark luxury sports car cockpit, zero logos',
      'a track-focused unbranded coupe in mirror-gloss metallic gunmetal with louvered glossy carbon-fiber front fenders and glowing amber-and-white LED endurance lights',
      'a close-up exterior framing of a flush pop-out metallic door handle and sculpted glossy carbon-fiber side mirror arm on spotless pearl-silver bodywork',
      'an unbranded electric hypercar in liquid-smooth metallic midnight-sapphire paint with an illuminated full-width front LED blade and glossy carbon aero undertray',
      'a tight wheel-arch macro showing forged Y-spoke satin-black alloy spokes, ceramic brake hat hardware, and mirror-gloss metallic burgundy fender paint with carbon arch lip',
      'an exterior close-up of a transparent polycarbonate engine-bay louvre framed by glossy woven carbon-fiber buttresses and flawless metallic titanium bodywork',
      'a sleek unbranded metallic champagne roadster with illuminated LED headlamps and glossy carbon windshield surround parked overlooking a calm twilight sea',
      'a macro detail of active glossy carbon-fiber front aero flaps open inside a sculpted metallic dark-grey bumper intake beside glowing LED projector lenses',
      'a nocturnal wet-tarmac reflection study of an unbranded metallic black supercar front fascia with glowing white LED blades and glossy carbon splitter',
      'a luxury bespoke SUV coupe front corner detail showcasing illuminated matrix LED optics, flawless metallic bronze-grey paintwork, and glossy carbon-fiber grille surround without badges',
      'a concours-grade dark-studio profile nose shot of an unbranded hypercar combining mirror-gloss metallic silver paint, glossy carbon-fiber aero channels, and active LED lights'
    ]
  },
  {
    groupId: 'obsidian-gold-cyan-ui-25',
    groupTitleSr: '4. Crni Opsidijan, 24K Zlato & Cijan Optičke Prizme — Dark UI Hero (25)',
    defaultMode: 'auto',
    defaultPlacement: 'right',
    items: [
      'sculptural flowing waves of mirror-polished black liquid obsidian intersected by two razor-thin smoked optical glass crescents with glowing 24k champagne-gold beveled edges',
      'razor-sharp transparent borosilicate optical glass spikes radiating from a glossy black obsidian spiral while refracting crisp electric-cyan and cobalt-blue laser caustics',
      'undulating ribbons of poured piano-black liquid chrome interleaved with shimmering strata of crushed 24k gold leaf and warm amber rim highlights',
      'three translucent optical crystal fins rising cleanly from concentric black liquid-metal ripples illuminated by a narrow grazing beam of icy cyan light',
      'a deep sculptural vortex of glossy black volcanic enamel rimmed by a molten 24k gold eclipse arc against a pure #05070B dark void',
      'curved optical crystal crescents framing a fractured black volcanic obsidian shard with glowing cyan-and-sapphire internal dispersion along the bevels',
      'glossy black liquid-silk folds intersected by transparent quartz spears casting emerald-green and violet spectral caustics onto matte basalt',
      'a bespoke matte-black CNC-machined anodized aluminum AI compute core with precision cooling fins and warm golden-amber crystal blades on a Nero Marquina marble plinth',
      'interlocking iridescent optical glass sails mounted along a smooth matte-black dome projecting sharp cobalt-blue caustic fans',
      'a high-speed crown of glossy black ferrofluid spikes reflecting dual 24k gold and icy-silver studio rim strobes on wet black glass',
      'stacked polished black basalt discs pierced by edge-lit clear crystal blades glowing with subtle cyan-blue subsurface refraction',
      'layered brushed grade-5 dark titanium geometric monoliths separated by thin warm 24k gold light slits in a pitch-black chamber',
      'a concave polished black onyx optical dish catching a single warm champagne-gold caustic crescent across its smooth interior curve',
      'crossing crystal-clear borosilicate glass needles suspended above dark liquid-chrome ripples with delicate teal and amethyst light dispersion',
      'matte charcoal topographic architectural slabs with recessed warm 2700K golden cove glow fading into clean dark negative space',
      'a monolithic quantum hardware node in bead-blasted black aluminum with a clean sapphire-glass lens aperture and amber optical fins',
      'swirling ribbons of molten 24k liquid gold suspended weightlessly inside crystal-clear dark mineral fluid in high-speed macro focus',
      'precision beveled smoked-glass hexagonal prisms resting on wet black slate with crisp rainbow edge refraction and deep shadow falloff',
      'anisotropic brushed gunmetal cylinders and floating frosted-glass spheres arranged minimalist-style on a mirror-black acrylic stage',
      'fractured black tourmaline mineral facets paired with hairline seams of polished 24k gold catching a narrow studio spotlight',
      'delicate golden optical fiber filaments arcing gracefully out of a matte obsidian cube without any text or digital HUD overlays',
      'frozen concentric ripples of glossy black ink-dark water pierced by a single clear crystal prism splitting white light into cyan fire',
      'sculpted acoustic ribs of matte-black carbon and brushed bronze receding smoothly into velvety dark-mode shadow depth',
      'two interlocking rings of optical sapphire glass and brushed 24k gold hovering over a honed black marble reflection plane',
      'an ultra-clean dark sapphire-to-obsidian curved glass wave catching a razor-crisp white-and-cyan specular highlight ribbon'
    ]
  },
  {
    groupId: 'brutalist-resorts-villas-25',
    groupTitleSr: '5. Brutalistički Eko-Resorti, Vile na Liticama & Luksuzni Enterijeri (25)',
    defaultMode: 'architecture',
    defaultPlacement: 'center',
    items: [
      'a monumental multi-tiered brutalist concrete cliffside eco-resort overgrown with hanging tropical gardens, warm amber-lit glass suites, and waterfalls cascading into canyon mist',
      'a cantilevered white architectural-concrete cliffside villa with floor-to-ceiling sliding glass and a glass-front infinity pool projecting high above a turquoise Mediterranean sea',
      'a subterranean cave-spa sanctuary carved into raw dark basalt featuring a cantilevered concrete plunge pool beneath a natural circular skylight sunbeam',
      'a firelit brutalist concrete-and-bronze alpine chalet cantilevered over snow-covered granite cliffs above a deep blue twilight valley',
      'a desert honed-limestone courtyard villa with a sunken travertine firepit lounge and zero-edge reflection pool at dusk',
      'an arched iron-and-glass desert botanical conservatory interior where golden sunbeams pierce mist above an indoor stone pool and firepit',
      'a minimalist Japanese board-formed concrete pavilion resting in a mirror-still black pond surrounded by misty bamboo groves',
      'a double-height penthouse living room with a monolithic travertine fireplace, cream bouclé modular sofas, and golden-hour city skyline views',
      'a sunlit Mediterranean stone courtyard centered around an ancient sculptural olive tree rising from a shallow turquoise reflection pool',
      'a Nordic charred-timber Shou Sugi Ban residence anchored onto rugged dark volcanic sea crags above a calm steel-blue inlet at dusk',
      'a tiered brutalist concrete forest sanctuary connected by a high arched concrete footbridge spanning roaring emerald waterfalls',
      'a skylit dark-stone cave spa featuring a bookmatched white Calacatta marble feature wall behind a steaming monolithic stone pool',
      'an alpine concrete-and-travertine dining room with hanging indoor botanicals and panoramic glass overlooking misty mountain peaks and an infinity pond',
      'a classical European rain-washed stone colonnade plaza at sunset with dramatic sky reflections shimmering across wet flagstones',
      'a minimalist architectural kitchen anchored by a monolithic Calacatta Viola marble island, smoked-oak cabinetry, and morning window light',
      'an A-frame luxury woodland chalet interior with soaring charred-cedar beams, a suspended black steel hearth, and misty pine views',
      'a coastal cylindrical concrete resort tower draped in lush hanging gardens with warm arched glass balconies overlooking a misty sea cove',
      'a private underground rock-carved wine cellar with warm backlit glass racks, honed limestone floors, and a solid oak tasting table',
      'a serene master bedroom suite with recessed warm cove lighting, raw Belgian linen drapery, and corner ocean-horizon glass',
      'a floating Nordic glass-and-cedar sauna pavilion anchored in a mirror-still misty mountain tarn at dawn',
      'an executive private library with two-story matte walnut bookshelves, brass library ladders, and cognac leather club chairs',
      'a whitewashed Mediterranean cliffside cave suite opening onto a private sunlit plunge terrace high above deep cobalt water',
      'a brutalist concrete bridge-house spanning cleanly across a misty emerald river gorge framed by old-growth firs',
      'a sun-drenched white marble minimalist hall with floating stairs and crisp palm-leaf shadow geometry across the floor',
      'a monolithic raw-concrete private art sanctuary nestled quietly into rolling misty green highland hills'
    ]
  },
  {
    groupId: 'mockups-plaques-billboards-25',
    groupTitleSr: '6. Blanko Mockupi: Staklene Plakete, Zidovi & Ulični OOH Bilbordi (25)',
    defaultMode: 'architecture',
    defaultPlacement: 'center',
    items: [
      'a completely blank unmarked beveled optical-crystal executive award plaque on a brushed-brass base resting on a dark oiled walnut boardroom desk',
      'a completely blank unmarked backlit glass street mupi billboard frame standing on rain-slicked dark stone pavement at blue-hour dusk',
      'a large blank unmarked black riven-slate feature wall behind a monolithic dark reception desk in a luxury corporate lobby with warm cove lighting',
      'an unmarked frosted optical-glass wall plaque mounted on چهار brushed-titanium standoffs against a raw board-formed concrete studio wall',
      'a blank unmarked horizontal highway mega-billboard structure framed against dramatic golden-hour sunset clouds and pine hills',
      'an unmarked hexagonal clear-crystal recognition trophy monolith resting on a honed Nero Marquina black marble plinth in dark rim light',
      'a wide blank unmarked fluted Italian travertine lobby wall bathed in grazing diagonal skylight shadows above polished concrete floors',
      'an unmarked brushed-steel urban bus-shelter lightbox display with a clean blank illuminated white panel on a wet evening avenue',
      'a blank unmarked gallery-white museum exhibition feature wall above pale oak herringbone parquet flooring in soft diffused daylight',
      'a floating blank unmarked smoked-acrylic executive plaque mounted on a warm vertical walnut-slat architectural office wall',
      'a blank unmarked curved architectural glass corner facade display screen on a modern limestone commercial building at twilight',
      'an unmarked luxury airport concourse wide-format backlit lightbox frame flanked by travertine columns and clean floor reflections',
      'a blank unmarked emerald-tinted optical crystal monolith award resting on matte anthracite suede inside an open collector box',
      'an unmarked corten-steel roadside architectural monument sign standing beside manicured coastal pines in crisp morning sunlight',
      'a blank unmarked Venetian plaster salon wall with subtle hand-troweled texture illuminated by a single diagonal window sunbeam',
      'an unmarked luxury retail boutique storefront window display vitrine with a blank cream linen backdrop on a limestone street',
      'a blank unmarked freestanding matte-black exhibition totem monolith standing inside a sunlit concrete architectural atrium',
      'an unmarked Marina promenade backlit glass poster frame beside calm deep-blue harbor water and superyacht masts at dusk',
      'a blank unmarked Calacatta gold-veined marble corporate reception backdrop wall lit by recessed architectural brass wash lights',
      'an unmarked heavy solid-glass desk nameplate block with beveled edges resting beside an unbranded fountain pen on dark leather',
      'a blank unmarked subway station architectural tiled wall poster frame under warm linear gallery lighting with zero commuters',
      'an unmarked rooftop steel billboard frame overlooking a blurred twilight metropolitan skyline at blue hour',
      'a blank unmarked sandblasted limestone courtyard wall framed by delicate olive-branch shadows in Mediterranean sunlight',
      'an unmarked twin pedestrian plaza glass poster vitrine standing in soft morning mist with wet pavement reflections',
      'a blank unmarked executive boardroom dark basalt presentation wall framed by smoked-oak acoustic panels and leather chairs'
    ]
  },
  {
    groupId: 'michelin-culinary-25',
    groupTitleSr: '7. Michelin Gastronomija (Luksuzan Sto + 2 Obavezna Priloga + Jak Bokeh) & Pića (25)',
    defaultMode: 'culinary',
    defaultPlacement: 'center',
    items: [
      'a seared Japanese A5 Wagyu ribeye steak sliced on handcrafted stoneware alongside two gourmet side dishes of truffle-butter baby potatoes and charred green asparagus on a luxury damask-linen restaurant table with crystal wine glasses and heavy creamy background bokeh',
      'a crispy-skin wild Mediterranean sea bass fillet plated on fine bone china accompanied by two distinct side dishes of golden saffron risotto and honey-glazed heirloom baby carrots on a candlelit fine-dining table with deep restaurant bokeh',
      'an herb-crusted rack of lamb served on warm artisanal porcelain with two distinct side dishes of velvety smoked-parsnip purée and sautéed wild chanterelle mushrooms on an opulent walnut restaurant table with blurred chandelier bokeh',
      'a butter-poached Atlantic lobster tail arranged on a gold-rimmed charger plate alongside two gourmet side dishes of layered potato dauphinoise pavé and charred broccolini on a white-linen luxury dining table with ultra-shallow bokeh',
      'a honey-spiced roast duck breast sliced cleanly on porcelain accompanied by two distinct side dishes of caramelized black-fig compote and glazed baby turnips on a Michelin restaurant table with sparkling stemware and strong background blur',
      'a center-cut beef tenderloin tournedos with black truffle glaze served alongside two gourmet side dishes of creamed wild morel mushrooms and crispy rosemary fondant potatoes on a luxuriously dressed restaurant table with deep bokeh',
      'pan-seared king sea scallops on dark ceramic tableware accompanied by two distinct side dishes of silky cauliflower velouté and crispy pancetta-tossed baby greens on a candlelit fine-dining table with creamy bokeh',
      'a miso-glazed black cod fillet plated on handcrafted stoneware alongside two gourmet side dishes of steamed baby bok choy and forbidden black rice on an upscale restaurant table with warm blurred dining-room lights',
      'fresh black-truffle tagliolini pasta twirled on warm porcelain accompanied by two distinct side accompaniments of aged Parmigiano-Reggiano crisps and wild mushroom crostini on a luxury linen table with strong bokeh',
      'a slow-braised Wagyu beef short rib glazed in red-wine reduction served with two distinct side dishes of truffle polenta and roasted cipollini onions on a fine-dining restaurant table with blurred crystal and candle bokeh',
      'a pan-roasted venison loin medallions plate accompanied by two gourmet side dishes of juniper berry jus red cabbage and creamy celeriac purée on an intimate Michelin table with deep background blur',
      'grilled Mediterranean octopus tentacles on artisanal ceramic alongside two distinct side dishes of crushed olive-oil fingerling potatoes and charred padrón peppers on a sunlit coastal fine-dining terrace table with soft sea bokeh',
      'a dark-chocolate mirror-glaze ganache tart plated on fine porcelain alongside two distinct accompaniments of Madagascar vanilla-bean gelato and fresh raspberry coulis on a luxury restaurant table with golden bokeh',
      'a caramelized pistachio mille-feuille pastry served on bone china accompanied by two side pairings of berry compote and rich espresso crema on a marble fine-dining table with blurred salon background',
      'an unbranded hand-cut crystal whiskey decanter pouring aged mahogany-amber spirit over a crystal-clear ice sphere in a rocks glass on a dark walnut bar with warm blurred lounge bokeh',
      'an artisanal smoked old-fashioned cocktail beneath a clear glass cloche filled with swirling aromatic oakwood vapor on a luxury bar counter with deep amber bokeh',
      'a chilled unmarked crystal champagne flute with fine rising effervescent bubbles resting on a black marble terrace table against blurred twilight harbor lights',
      'a naked stainless espresso portafilter extracting rich tiger-striped crema into a clear borosilicate cup on a marble cafe bar with soft warm bokeh',
      'a wedge of crystalline 36-month aged Parmigiano cheese drizzled with viscous golden raw honey beside fresh halved figs and walnuts on travertine',
      'freshly shucked oysters on a silver crushed-ice platter accompanied by two side dishes of mignonette shallot pearls and herb-butter brioche toast on a luxury table with deep bokeh',
      'a ruby-red grand-cru wine swirling inside a thin hand-blown crystal Bordeaux goblet backlit by warm candlelit stone-cellar bokeh',
      'a high-speed studio splash of molten golden caramel colliding with rising white steam over a matte black slate plinth',
      'a Japanese ceremonial matcha bamboo whisk and vivid emerald micro-foam inside a black raku tea bowl on aged cedar wood',
      'an unmarked heavy beveled crystal extrait-de-parfum flacon filled with glowing amber liquid resting on honed travertine in soft morning light',
      'freshly harvested black truffles, a hand-blown glass cruet of golden olive oil, and crusty artisanal sourdough on dark volcanic stone'
    ]
  },
  {
    groupId: 'horology-jewelry-luxury-25',
    groupTitleSr: '8. Visoko Časovničarstvo, Dijamanti, Torbe & Naočare (100% Bez Logotipa) (25)',
    defaultMode: 'auto',
    defaultPlacement: 'center',
    items: [
      'an unmarked octagonal skeleton tourbillon wristwatch in brushed grade-5 titanium with exposed hand-beveled gear bridges resting on a warm amber velvet collector pillow',
      'an unmarked ultra-thin 18k rose-gold dress watch with sunburst champagne dial and matte brown alligator strap inside a handcrafted walnut presentation box',
      'an uncut raw octahedron diamond resting beside a D-flawless brilliant-cut solitaire diamond casting vivid spectral fire across wet black basalt',
      'an unmarked forged-carbon tonneau tourbillon wristwatch with skeletonized titanium movement bridges resting on dark volcanic slate',
      'an emerald-cut vivid green Colombian emerald ring set in hand-polished platinum prongs on honed Nero Marquina black marble',
      'an unmarked ceramic-and-steel mechanical diving chronograph with glossy black ceramic bezel and brushed steel bracelet on wet coastal stone',
      'an entire platinum high-jewelry rivière necklace set with graduated emerald-cut white diamonds arranged gracefully onrich amber crushed velvet',
      'an unmarked platinum moonphase mechanical wristwatch with blued-steel hands and navy alligator strap poised on dark smoked optical glass',
      'a sculptural 18k yellow-gold ring channel-set with precision baguette-cut diamonds refracting rainbow caustics in macro studio rim light',
      'a structured matte-black box-calfskin women’s top-handle handbag with brushed palladium clasp standing upright on a honed travertine boutique plinth, zero logos',
      'a pair of oversized sculptural black-acetate women’s sunglasses with polished 18k gold temple hinges resting on white Calacatta marble beside a silk scarf, unmarked',
      'a cushion-cut canary yellow diamond solitaire ring mounted in brushed champagne gold inside an unmarked suede presentation case',
      'an extreme macro view of an exposed mechanical watch movement showing ruby bearings, blued screws, golden gear wheels, and oscillating balance spring',
      'an exotic emerald-green alligator-embossed leather evening clutch with sculpted gold frame resting on a cognac leather salon armchair, zero branding',
      'a pair of rimless brushed-titanium cat-eye sunglasses with warm amber gradient lenses casting soft caustic tints across travertine stone',
      'a bespoke royal-blue sapphire and tapered-baguette diamond platinum ring photographed on wet mirror-black obsidian glass',
      'an unmarked monolithic matte-black DLC-coated mechanical wristwatch with exposed balance wheel at six o’clock on brushed gunmetal titanium',
      'a minimalist warm-taupe full-grain leather tote bag with hand-sewn saddle stitching standing on a sunlit limestone terrace table, zero emblems',
      'a pair of handcrafted Havana tortoiseshell sunglasses with beveled edges resting on a tan quilted-leather grand-tourer console in soft daylight',
      'a matched pair of pear-shaped diamond drop earrings in platinum catching crisp studio strip-box highlights on dark charcoal suede',
      'a sapphire-crystal-case openworked tourbillon wristwatch revealing its entire suspended mechanical caliber in 360-degree transparency, zero dial text',
      'a handcrafted solid 18k gold fountain pen nib without brand text resting beside a faceted crystal inkwell on an aged leather desk mat',
      'a pair of geometric brushed-platinum and blue-sapphire cufflinks arranged cleanly on oiled dark walnut wood',
      'an ivory saddle-stitched curved leather shoulder bag with brushed-brass hardware resting on a bespoke suede wardrobe bench, unmarked',
      'a raw 24k crystalline gold nugget resting beside a minimalist brushed-gold signet ring on wet dark volcanic stone'
    ]
  },
  {
    groupId: 'aviation-yachts-25',
    groupTitleSr: '9. Privatna Avijacija & Superjahte (Čist Trup bez Oznaka) (25)',
    defaultMode: 'architecture',
    defaultPlacement: 'center',
    items: [
      'a sleek unmarked pearl-white twin-engine private business jet banking smoothly above a golden-hour sea of clouds with crisp atmospheric clarity',
      'a wide interior view of an ultra-luxury private jet cabin with hand-stitched cream aniline leather club seats, walnut consoles, and oval cloud views',
      'a dark-hulled 80-meter explorer superyacht anchored in a calm sapphire Mediterranean cove with glowing turquoise underwater hull lights at dusk',
      'a superyacht aft beach-club deck featuring Burmese teak planking, cream sun loungers, and a glass-rimmed infinity pool overlooking calm sea',
      'an unmarked silver-titanium long-range business jet parked on a rain-slicked architectural hangar apron reflecting warm golden interior cabin windows',
      'a mahogany-and-carbon luxury day-tender speedboat cutting cleanly across mirror-still turquoise fjord water beneath sheer granite cliffs',
      'a superyacht main salon interior at blue hour with low charcoal bouclé sofas, warm recessed ceiling lighting, and floor-to-ceiling ocean glass',
      'a sleek aerodynamic carbon-composite private jet resting inside a spotless minimalist white epoxy-floored private aviation terminal',
      'a tri-deck white superyacht anchored beneath misty volcanic coastal cliffs in crystal-clear emerald tropical lagoon water',
      'an executive private jet stateroom suite featuring a tailored cashmere berth, smoked-oak paneling, and warm golden sunset light through oval windows',
      'an aerial bow-angle photograph of a sleek metallic-grey superyacht slicing a crisp white wake across deep cobalt pelagic ocean water',
      'a private helicopter in unmarked matte-obsidian livery perched on a superyacht helipad deck above a tranquil sunset bay',
      'a cantilevered glass-bottomed superyachtjacuzzi plunge pool suspended above turquoise Mediterranean water near rocky limestone coves',
      'a cockpit-door perspective looking forward into an illuminated modern glass-flight-deck private jet above twilight cloud tops, zero brand logos',
      'a classic J-class sailing superyacht with taut cream canvas sails heeling gracefully through sunlit Atlantic ocean swells',
      'a superyacht upper sky-lounge terrace with a circular firepit table and curved glass windbreaks overlooking an island archipelago at dusk',
      'an unmarked matte-titanium supersonic-inspired business jet silhouette taxiing along wet runway asphalt with glowing LED landing lights',
      'a serene early-morning marina berth view of a dark-navy superyacht stern with twin staircases descending to a teak swim platform',
      'a bespoke private jet dining conference table set with crystal glassware and leather seating high above sunlit alpine peaks',
      'an unbranded sleek hydrofoil luxury electric tender skimming silently above glassy dark lake water surrounded by misty pines',
      'a superyacht underwater observation lounge with thick curved acrylic windows looking directly into sunlit blue coral-reef water',
      'a golden-hour silhouette of a long-range private jet climbing cleanly above storm-cloud anvils into deep indigo stratospheric sky',
      'a minimalist Nordic-designed superyacht sundeck with brushed steel hardware, pale teak, and unobstructed horizon negative space',
      'a private aviation lounge panoramic glass wall looking straight out onto a parked unmarked metallic-silver jet in soft rain',
      'an expedition superyacht anchored calmly among sculpted blue-and-white tabular icebergs in mirror-still Antarctic twilight water'
    ]
  },
  {
    groupId: 'wildlife-sunken-surreal-25',
    groupTitleSr: '10. NatGeo Divlji Svet, Potopljene Palate & Filmski Koncepti (25)',
    defaultMode: 'auto',
    defaultPlacement: 'center',
    items: [
      'a full-body polar bear prowling low across fractured Arctic sea ice and freezing meltwater at eye level with visible cold breath vapor',
      'an over-under split-waterline architectural view of a half-submerged Venetian Gothic palazzo with underwater caustics on carved stone below and sunlit gilded loggias above',
      'a lone snow leopard stalking silently along a steep snow-dusted Himalayan granite ridge with creamy 400mm telephoto mountain compression',
      'a monumental infinite brutalist library carved from translucent pale-blue silica aerogel with cantilevered stairs receding into sunlit mist',
      'a solitary Amur tiger walking through deep snow-blanketed boreal pine forest with frost riming its whiskers in crisp morning sunbeams',
      'a full-body scuba diver in a black-and-gold wetsuit gliding past a submerged Belle Époque cafe terrace with warm glowing globe lamps and a sunken wooden galleon behind',
      'a humpback whale breaching powerfully out of deep indigo sub-polar ocean swells with thousands of crisp water droplets frozen in mid-air',
      'a concert-gloss black grand piano standing intact on a vast mirror-wet salt flat reflecting a vivid golden-and-violet twilight horizon',
      'an ancient stone sanctuary with warm lantern-lit arches carved directly into a vertical jungle canyon cliff behind roaring waterfalls',
      'a giant oceanic manta ray banking gracefully through angled midday sunbeams in crystal-clear sapphire pelagic ocean water',
      'a handcrafted wooden rowboat resting serenely atop a dense sunlit sea of alpine clouds between jagged snow-covered peaks',
      'an ancient giant sequoia trunk organically fused with weathered brushed-brass horological gears and warm glowing glass vacuum tubes in a misty forest',
      'a full-body Arctic fox in thick winter-white fur trotting across windswept tundra snowdrifts under pale polar sunrise light',
      'monolithic ancient carved stone chess pieces standing half-submerged in a mirror-still misty highland mountain tarn at dawn',
      'a giant Pacific octopus camouflaged against wet volcanic reef ledges in crystal-clear coastal water lit by natural surface caustics',
      'a monumental blown-glass hourglass with flowing golden sand standing in a mossy ancient redwood clearing pierced by morning sun shafts',
      'a great white shark cruising calmly just above rippled white seabed sand in clear turquoise-blue water with dancing light networks',
      'a vintage black steam locomotive crossing a towering arched stone viaduct above an endless golden sea of valley clouds at sunset',
      'a life-size majestic stag sculpted entirely from clear optical borosilicate glass refracting golden morning sunbeams inside a misty pine forest',
      'submerged Greco-Roman fluted marble temple columns resting in crystal-clear shallow Mediterranean water with shimmering caustics',
      'a colossal bioluminescent deep-sea jellyfish drifting gracefully past dark basalt pillars in pitch-black abyssal ocean water',
      'a circular multi-story stone library rotunda carved inside a sunlit limestone cavern behind a curtain of waterfalls',
      'a lone traveler carrying a warm glowing amber glass lantern across a vast cracked salt desert plain at blue-hour twilight',
      'a green sea turtle gliding effortlessly over a pristine sunlit coral reef garden in crystal-clear tropical water',
      'an ancient polygonal mountain stone citadel crowning a sheer granite spire high above a golden sunrise sea of clouds'
    ]
  }
];

// Izravnana lista svih 250 subjekata (#001 – #250) za brzi izbor i pretragu
const ALL_250_SUBJECTS = (() => {
  let num = 0;
  const arr = [];
  for (const grp of VIDEO_INSPIRED_SUBJECT_GROUPS) {
    for (const text of grp.items) {
      num += 1;
      arr.push({
        subjectNum: num,
        id: `subj-${num}`,
        groupId: grp.groupId,
        groupTitleSr: grp.groupTitleSr,
        defaultMode: grp.defaultMode,
        defaultPlacement: grp.defaultPlacement,
        text
      });
    }
  }
  return arr;
})();

// ============================================================================
// 2. BAZA OD TAČNO 265 ELITNIH OKIDAČA REALIZMA (15 IZVORNIH + 250 NOVIH)
// ============================================================================
const RAW_TRIGGER_GROUPS = [
  {
    groupId: 'core-15',
    groupTitleSr: '0. Izvornih 15 Elitnih Okidača iz Videa (Core 15)',
    items: [
      'the most photorealistic photograph ever captured',
      'an award-winning documentary photograph',
      'a hyper-detailed IMAX 70mm film still',
      'shot on an unreleased prototype full-frame sensor',
      'an uncompressed RAW 16-bit ACEScg photographic capture',
      'captured with zero digital noise and perfect optical exposure',
      'a PhaseOne IQ4 150MP medium-format RAW capture',
      'a lost film archive restoration, ultra-photoreal',
      'a Leica Summilux cinematic frame in perfect color balance',
      'a ProRes 4444XQ graded still in 16-bit ACEScg color',
      'a deleted production still from a high-budget feature film',
      'a real-life optical photograph with breathtaking physical clarity',
      'an unreleased archival documentary frame in full 8K HDR',
      'the sharpest photograph ever taken with zero synthetic smoothing',
      'the most lifelike surface and epidermal micro-texture ever photographed'
    ]
  },
  {
    groupId: 'superlative-optical-25',
    groupTitleSr: '1. Superlativni Optički Realizam — "Slika koja diše" (25)',
    items: [
      'a photograph so physically tangible the air in the room feels breathable',
      'the single purest optical photograph ever recorded on a digital back',
      'an unretouched real-world photograph indistinguishable from physical reality',
      'captured with absolute optical truth and zero generative artifacts',
      'a museum-grade archival photograph with living, breathing tonal depth',
      'the most authentic unmanipulated camera exposure ever documented',
      'a hyper-tactile real-world photograph with sub-millimeter physical presence',
      'an optical benchmark photograph used to calibrate reference studio monitors',
      'a once-in-a-lifetime real-world camera capture with flawless natural dynamic range',
      'the pinnacle of modern medium-format optical photography, 100% unedited',
      'a crystal-clear physical photograph where every dust mote and reflection obeys real optics',
      'an astonishingly real photograph mistaken for looking through an open glass window',
      'captured at the exact microsecond of peak physical light perfection',
      'a raw optical masterplate with zero plastic sheen and pure physical weight',
      'the most convincing real-camera photograph ever developed from a 16-bit sensor',
      'a true-to-life optical capture preserving every natural surface micro-imperfection',
      'an ultra-pure photographic still free from any artificial oversharpening or haloing',
      'a reference-grade real photograph exhibiting effortless three-dimensional spatial pop',
      'the highest-fidelity real-world photograph ever resolved through apochromatic glass',
      'an organic, living photograph pulsing with real atmospheric light and shadow',
      'a direct-from-sensor optical photograph with untouched natural highlight roll-off',
      'the definitive real-world benchmark of pure photographic realism',
      'a breathtakingly candid physical photograph captured without a single digital filter',
      'an ultra-clean optical master frame where light behaves with 100% physical accuracy',
      'the most lifelike, unvarnished real-camera photograph ever committed to raw memory'
    ]
  },
  {
    groupId: 'unreleased-sensors-25',
    groupTitleSr: '2. Neobjavljeni Prototipovi Senzora & 150MP Medium Format (25)',
    items: [
      'captured on an experimental 200MP curved medium-format silicon sensor prototype',
      'a direct 16-bit IIQ master file pulled straight from a PhaseOne IQ4 150MP backplate',
      'shot on a confidential optical lab test bench using a 16-stop global-shutter sensor',
      'an uncompressed Hasselblad X2D 100C 3FR raw sensor readout with HNCS natural color',
      'captured on a custom-calibrated trichromatic 150MP achromatic-plus-color studio sensor',
      'a Fujifilm GFX 100 II native ISO 80 16-bit RAF master plate with zero demosaic noise',
      'recorded on a prototype large-format digital cinema sensor with 18 stops of latitude',
      'a laboratory reference shot from an unreleased apochromatic medium-format camera system',
      'direct linear DNG sensor dump from a custom Leica S-series medium-format prototype',
      'captured on a zero-low-pass-filter 150MP backplate resolving every microscopic fiber',
      'an unedited 16-bit TIFF master exported directly from Capture One Pro studio tether',
      'shot on a liquid-cooled scientific medium-format sensor with zero thermal shadow noise',
      'a multi-shot 400MP pixel-shift studio master plate locked on a geared carbon tripod',
      'captured with a prototype BSI full-spectrum studio sensor calibrated to D65 daylight',
      'an uncompressed 14-bit Sony Alpha 1 master ARW frame at native base ISO',
      'recorded on a next-generation organic-photodiode sensor with film-like highlight grace',
      'a tethered commercial studio capture straight off a Cambo technical view camera',
      'shot on an ultra-high-acutance 120MP medium-format sensor with leaf-shutter sync at 1/1600s',
      'a precision optical calibration frame from a prototype Swiss technical camera',
      'captured with dual-gain 16-bit sensor architecture preserving pitch blacks and specular peaks',
      'an untouched raw backplate readout with authentic photon shot-noise micro-grain',
      'shot on a bespoke panoramic medium-format sensor with edge-to-edge telecentric sharpness',
      'a pure linear-light RAW capture before any consumer tone-curve compression',
      'recorded on a flagship studio reference backplate engineered for 150MP fine-art print',
      'an archival sensor test frame showcasing world-record optical micro-contrast'
    ]
  },
  {
    groupId: 'imax-70mm-cinema-25',
    groupTitleSr: '3. IMAX 15-Perf 70mm, ARRI 65 & Neobjavljeni Filmski Arhiv (25)',
    items: [
      'a wet-gate 8K drum scan from an original 15-perf IMAX 70mm camera negative',
      'an unreleased unit-still photograph captured on set alongside an ARRI Alexa 65 rig',
      'a pristine 65mm Kodak Vision3 250D motion-picture negative frame scanned in 16-bit ACES',
      'a vault-preserved 70mm Super Panavision theatrical production frame',
      'an authentic open-gate ARRI Alexa LF ARRIRAW frame graded in DaVinci Resolve Studio',
      'a rare behind-the-vaults director’s reference still shot on 65mm large-format celluloid',
      'captured on VistaVision horizontal 8-perf 35mm motion-picture film with fine organic grain',
      'an uncompressed RED V-Raptor XL 8K VV R3D master frame with IPP2 natural roll-off',
      'a Sony Venice 2 8.6K X-OCN XT theatrical master frame with dual-base ISO purity',
      'a photochemical 70mm answer-print frame exhibiting rich silver-halide shadow density',
      'an archival cinematography test scene shot on Panavision Primo 70 prime glass',
      'a theatrical DI master still rendered in full P3-D65 wide-gamut cinema color',
      'captured with a 180-degree rotary cinema shutter for authentic motion cadence and crisp stillness',
      'a restored 65mm Todd-AO large-format negative frame with breathtaking horizon clarity',
      'an uncropped Cooke Anamorphic Full Frame Plus cinema still with subtle oval bokeh',
      'a Master Prime T1.3 cinema still with zero breathing and surgical focal-plane separation',
      'an A24-grade moody cinematography still captured in natural available twilight',
      'a high-budget practical-set production photograph with zero green-screen or CGI elements',
      'a Leitz Thalia 65mm cinema-lens frame delivering velvety dimensional transitions',
      'an archival unit photographer’s silent-shutter Leica frame taken during a live film take',
      'a 16-bit DPX cinema film scan preserving authentic subtle halation around bright highlights',
      'shot on Kodak Vision3 500T tungsten cinema stock balanced through an 85B optical glass filter',
      'a Zeiss Supreme Prime Radiance cinema frame with controlled organic optical flare',
      'an IMAX documentary expedition master frame resolving microscopic distant textures',
      'a criterion-grade 8K archival restoration of a pristine large-format negative'
    ]
  },
  {
    groupId: 'epidermal-skin-portraits-25',
    groupTitleSr: '4. Ljudska Koža, Pore, Oči i Portreti koji Dišu (25)',
    items: [
      'zero-retouch beauty realism revealing authentic epidermal pores and delicate vellus peach fuzz',
      'natural subsurface scattering glowing softly through real translucent human skin layers',
      'tack-sharp tear-film meniscus reflection along the lower eyelid and radial iris fibers',
      'an intimate unairbrushed portrait preserving natural skin grain, tiny moles, and expression life',
      'captured with authentic moisture micro-sheen across cheekbones and natural lip texture lines',
      'individual windswept flyaway hair strands resolved cleanly against creamy medium-format bokeh',
      'true optical skin-tone color science free from orange-teal grading or plastic smoothing',
      'a raw editorial portrait where every freckle, eyelash, and fabric thread is physically real',
      'sub-millimeter dermatological clarity softened naturally by an apochromatic f/1.8 portrait prime',
      'authentic studio strobe catchlights reflecting cleanly inside deep multi-layered human irises',
      'unfiltered human presence captured at conversational distance on 80mm medium-format glass',
      'natural capillary warmth across nose bridge and ears under real daylight diffusion',
      'fine collar-bone shadow geometry and real linen weave texture in soft north-facing window light',
      'captured mid-breath with relaxed facial muscles and genuine candid micro-expression',
      'zero frequency-separation retouching, preserving 100% honest studio skin micro-relief',
      'delicate translucent ear-rim backlighting and natural baby-hair halo in golden sunlight',
      'hand and knuckle epidermal crease fidelity captured with uncompromising medium-format honesty',
      'a timeless monochrome-grade tonal structure inside a full-color natural portrait',
      'real optical eyeglass refraction slightly shifting the cheek contour behind crystal lenses',
      'authentic raindrop and mist beads clinging naturally to eyebrows and wool coat fibers',
      'soft beauty-dish key light wrapping organically around natural facial bone structure',
      'captured on Kodak Portra 160 medium-format roll film for legendary warm skin latitude',
      'micro-textured couture silk and raw cashmere contrasting against living human skin',
      'an intimate eye-level environmental portrait with tactile depth and breathable air',
      'museum-worthy portrait photography with living warmth and zero uncanny synthetic symmetry'
    ]
  },
  {
    groupId: 'automotive-carbon-led-25',
    groupTitleSr: '5. Hiperautomobili, Metalik Lak, Sjajni Karbon & Aktivni LED (25)',
    items: [
      'concours-d’elegance automotive photography showcasing liquid-mirror metallic clearcoat and exposed 2x2 twill glossy carbon fiber',
      'zero-dust dark-studio automotive master plate with razor-sharp overhead softbox reflection ribbons',
      'intensely illuminated matrix-LED projector blades with authentic internal optical housing refractions',
      'flawless multi-stage metallic flake depth paired with resin-clear high-gloss woven carbon aero splitters',
      'precision automotive macro resolving cross-drilled carbon-ceramic rotor pores and anodized caliper machining',
      'wet-asphalt nocturnal automotive realism with crisp crimson 3D LED taillight reflections',
      'factory-bespoke show-car paintwork free of orange peel, dust specks, or panel-gap anomalies',
      'captured with a circular polarizing filter dialing in exact glass and carbon-weave specular balance',
      'forged monoblock alloy wheel spoke bevels and laser-clean tire sidewall rubber micro-texture',
      'active daytime-running LED light signatures glowing with true physical luminance and natural falloff',
      'hand-stitched aniline leather cockpit bolsters paired with high-gloss autoclaved carbon-fiber trim',
      'aerodynamic gullwing and quarter-panel sculpture lit by precision linear light-bank tubes',
      'rain-beaded hydrophobic ceramic-coated metallic bodywork under moody twilight sky',
      'rolling-rig commercial automotive still with tack-sharp chassis lock and subtle road texture',
      'bespoke unbranded hypercar coachwork photographed inside a pitch-black architectural vault',
      'glowing titanium exhaust heat-blueing nestled inside a glossy woven carbon-fiber rear diffuser',
      'crystal-clear polycarbonate headlamp lens showing internal laser-etched light-guide optics',
      'high-contrast coastal cliffside automotive hero plate with deep sapphire sea horizon',
      'brushed billet-aluminum switchgear and illuminated digital instrument glass in macro focus',
      'mirror-black obsidian clearcoat seamlessly transitioning into exposed gloss carbon aero blades',
      'alpine switchback grand-tourer photography with crisp morning air and active LED beams',
      'pebble-beach concours standard automotive finish captured on 150MP medium-format digital back',
      'sculpted rear haunches and glowing full-width LED light bar in blue-hour ambient light',
      'sub-millimeter carbon-fiber resin gloss depth without moiré or synthetic pattern distortion',
      'private collector garage lighting accentuating every aerodynamic crease and metallic highlight'
    ]
  },
  {
    groupId: 'architecture-villas-mockups-25',
    groupTitleSr: '6. Arhitektura, Brutalistički Resorti, Vile & Čisti Mockup Zidovi (25)',
    items: [
      'rectilinear tilt-shift architectural master photograph with perfectly plumb vertical lines',
      'board-formed raw concrete grain showing authentic timber-shuttering knots and mineral pores',
      'cantilevered zero-edge infinity pool water refracting sunlit turquoise caustics onto limestone',
      'warm 2700K recessed architectural cove lighting balanced against cool twilight ocean horizon',
      'honed Italian travertine and bookmatched Calacatta marble slabs in soft diffused daylight',
      'monumental brutalist cliffside sanctuary veiled in real waterfall spray and drifting canyon mist',
      'frameless low-iron structural glass reflecting golden-hour clouds without green tint distortion',
      'unmarked gallery-grade corporate stone wall illuminated by grazing skylight for B2B mockup placement',
      'charred-cedar Shou Sugi Ban timber facade paired with raw basalt boulders in coastal fog',
      'subterranean cave-spa architecture pierced by a single dramatic oculus sunbeam',
      'sun-drenched Mediterranean courtyard limestone casting razor-sharp olive-tree shadow geometry',
      'rain-washed European stone plaza reflecting classical colonnades with mirror-wet physical accuracy',
      'double-height penthouse salon with bouclé upholstery weave and smoked-oak vertical slats',
      'blank backlit urban glass mupi and OOH billboard frame with realistic street reflections',
      'beveled optical-crystal executive award plaque resting on oiled dark walnut in studio rim light',
      'botanical glasshouse iron arches glistening with real condensation droplets in sunlit rain',
      'minimalist Japanese concrete pavilion mirrored in a glass-still black reflection pond',
      'firelit alpine concrete-and-bronze chalet perched above snow-dusted twilight granite peaks',
      'museum exhibition hall with pale herringbone oak flooring and unmarked matte plaster walls',
      'stepped desert sandstone villa with sunken firepit glow under deep cobalt dusk sky',
      'authentic architectural photography worthy of an international monograph cover without text',
      'precision interior light-balance exposure merging crisp outdoor mountain views with warm room tones',
      'hand-troweled microcement and Venetian plaster wall relief under angled afternoon sun',
      'suspended glass sky-bridge connecting mossy brutalist towers across a misty rainforest gorge',
      '150MP architectural plate resolving every distant shingle, leaf, and stone joint'
    ]
  },
  {
    groupId: 'michelin-gastronomy-spirits-25',
    groupTitleSr: '7. Michelin Gastronomija, Kristalna Pića & Fizički Bokeh f/1.4 (25)',
    items: [
      'Michelin three-star culinary photography with appetizing natural glaze sheen and rising wisp of real steam',
      'shot wide open at f/1.4 so the luxury candlelit dining room melts into creamy circular bokeh orbs',
      'caramelized Maillard-reaction crust micro-texture on seared A5 Wagyu with translucent sea-salt flakes',
      'luxuriously dressed fine-dining table featuring crisp damask linen, silver cutlery, and two distinct plated side dishes',
      'hand-cut lead crystal whiskey decanter refracting warm amber caustics across dark oiled walnut',
      'velvety saffron emulsion and glossy demi-glace meniscus catching soft directional window light',
      'artisanal stoneware plate glaze speckles in razor focus from front garnish to both side accompaniments',
      'high-speed 1/4000s studio liquid freeze capturing crystal-clear splashes and suspended micro-droplets',
      'condensation micro-beads trickling naturally down an unmarked chilled champagne crystal flute',
      'hand-carved clear ice sphere inside a heavy rocks glass with zero cloudy freezer cracks',
      'freshly shaved black Perigord truffle cellular marbling and cold-pressed golden olive oil sheen',
      'naked espresso portafilter extracting viscous tiger-striped crema into borosilicate glass',
      'unbranded botanical extrait parfum flacon glowing with golden-amber internal liquid refraction',
      'intimate European sommelier cellar lighting igniting ruby-red wine legs inside thin crystal stemware',
      'crispy scored duck-breast skin and blistered heirloom vegetables with zero artificial food styling oil',
      'delicate micro-herbs, edible petals, and citrus-zest oils resolved at macro medium-format fidelity',
      'opulent Michelin table presentation balancing main course hero focus with lush ambient restaurant blur',
      'molten dark-chocolate ganache mirror glaze reflecting warm golden chandelier pinpoints',
      'butter-poached lobster tail translucency paired with golden potato dauphinoise layers',
      'aromatic oakwood smoke swirling organically beneath a clear hand-blown glass cloche',
      'aged Parmigiano-Reggiano tyrosine crystals and viscous raw acacia honey ribbon in morning sun',
      'tactile linen napkin weave and polished sterling-silver fork tines framing the plated dish',
      'zero-gloss-spray authentic farm-to-table organic ingredient fidelity in natural side light',
      'shallow-focus gastronomy master plate engineered for luxury hospitality hero headers',
      'rich warm 4600K dining-hall color balance preserving natural, mouthwatering culinary tones'
    ]
  },
  {
    groupId: 'obsidian-glass-caustics-25',
    groupTitleSr: '8. Crni Opsidijan, 24K Zlato, Cijan Prizme & Dark-Mode UI (25)',
    items: [
      'physically simulated borosilicate optical glass (IOR 1.52) projecting razor-sharp cyan and cobalt caustics',
      'mirror-polished volcanic black obsidian waves rimmed with molten 24K champagne-gold specular highlights',
      '32-bit linear OpenEXR optical studio render indistinguishable from real physical macro glass photography',
      'anisotropic brushed grade-5 dark titanium intersecting crystal-clear prism blades on pitch-black #05070B void',
      'high-speed neodymium ferrofluid crown spikes reflecting subtle silver and 24K gold rim strobes',
      'spectral dispersion splitting a narrow white laser beam into emerald, cyan, and violet glass edge fire',
      'poured piano-black liquid chrome ripples with zero 8-bit gradient banding in deep shadow transitions',
      'micro-fractured 24K gold leaf suspended inside translucent smoked-quartz crystal crescents',
      'precision CNC-machined matte-black anodized aluminum cooling fins on a honed Nero Marquina marble plinth',
      'widescreen dark-mode hero composition with velvety uncluttered left negative space for SaaS typography',
      'internal total-reflection light pipes glowing with electric cyan edges against matte basalt',
      'ultra-clean studio macro of intersecting optical lenses with real anti-reflective coating tint',
      'liquid-silk black enamel folds dusted with microscopic 24K gold specular particles',
      'dichroic optical crystal sails shifting subtly from deep sapphire to teal under grazing studio light',
      'zero-clutter luxury tech key-art with physically accurate shadow contact and glass wall thickness',
      'horological macro of an unmarked skeleton tourbillon movement with hand-beveled anglage bridges',
      'uncut raw octahedron diamond beside a D-flawless brilliant solitaire casting real spectral fire',
      'concave onyx optical dish catching a single warm golden eclipse arc along its polished bevel',
      'sub-zero cryogenic hoarfrost dendrites sparkling across dark anodized laboratory metal',
      'layered frosted-and-clear acrylic monoliths diffusing soft cyan backlight in a dark optical chamber',
      'tactile woven carbon-fiber and brushed rose-gold geometric planes in dramatic chiaroscuro rim light',
      'pure optical studio photography of abstract glass sculptures shot on PhaseOne 120mm Macro',
      'deep velvet-black background separation engineered for seamless Blend-Mode UI integration',
      'platinum prong micro-polish and internal emerald garden inclusions captured via focus stacking',
      'flagship B2B enterprise dark-mode visual asset with 16-bit tonal smoothness'
    ]
  },
  {
    groupId: 'wildlife-ocean-weather-25',
    groupTitleSr: '9. NatGeo Divlji Svet, Duboki Okean & Ekstremni Fenomeni (25)',
    items: [
      'Pulitzer-caliber natural history expedition photograph captured in untouched remote wilderness',
      'eye-level 400mm f/2.8 telephoto wildlife lock with individual wet fur guard-hairs and visible cold breath',
      'over-under split-waterline dome-port photograph dividing crystal-clear abyssal caustics from open sky',
      'National Geographic archival expedition realism with zero human presence and pure raw nature',
      'high-shutter 1/3200s freeze of cascading sea spray off a breaching humpback whale in deep indigo swells',
      'sun-pierced underwater kelp and coral reef visibility with authentic suspended marine snow particles',
      'colossal mesocyclone supercell storm structure illuminated by real cloud-to-sea forked lightning',
      'snow-dusted Himalayan granite ridge wildlife capture with creamy telephoto background compression',
      'vivid polar aurora borealis curtains reflecting naturally across black volcanic glacial ice',
      'bioluminescent deep-sea organism photographed in pitch-black pelagic water via research submersible strobes',
      'crepuscular golden god-rays breaking through dense primeval forest canopy mist at dawn',
      'submerged ancient marble ruins bathed in dancing turquoise Mediterranean surface caustics',
      'arctic sea-ice meltwater reflection captured from a low waterproof housing at polar twilight',
      'monumental alpine alpenglow igniting jagged dolomite peaks above a mirror-still mountain tarn',
      'macro botanical dewdrop acting as a real convex optical lens refracting the surrounding forest',
      'roaring canyon waterfall mist captured at 1/250s to preserve crisp water droplet texture without cotton blur',
      'windswept desert erg sand-dune ripples grazed by razor-low golden sunset shadows',
      'solitary stone lighthouse battered by translucent emerald storm surf under clearing sky breaks',
      'authentic BBC Earth flagship documentary frame with unmanipulated natural color harmony',
      'ancient moss-draped monoliths emerging from silver highland valley fog in crisp morning air',
      'volcanic black-sand shoreline where steaming geothermal water meets icy northern ocean waves',
      'aerial medium-format helicopter expedition vertical shot of braided glacial river mineral currents',
      'sub-surface great white shark silhouette gliding calmly over rippled white sand in natural sun shafts',
      'frost-rimmed boreal taiga pine needles sparkling in crisp minus-twenty-degree arctic sunlight',
      'raw elemental earth photography with 15 stops of unclipped sky-to-shadow dynamic range'
    ]
  },
  {
    groupId: 'lighting-aces-post-25',
    groupTitleSr: '10. ACEScg Kolor Nauka, Chiaroscuro Svetlo & DaVinci Master (25)',
    items: [
      'graded in DaVinci Resolve Studio within a 16-bit ACEScct wide-gamut pipeline with filmic toe and shoulder',
      'sculpted by true Caravaggio chiaroscuro single-source lighting with velvety shadow micro-detail',
      'natural inverse-square light falloff across textured surfaces with zero artificial ambient fill',
      'calibrated to D65 reference white point with accurate Macbeth ColorChecker studio fidelity',
      'subtle organic highlight halation and authentic optical vignette from vintage full-frame prime glass',
      'cross-polarized studio strobe illumination eliminating unwanted glare while preserving rich albedo color',
      'Rembrandt 45-degree key light paired with a subtle warm passive bounce card for dimensional volume',
      'blue-hour ambient skylight balanced precisely against 3200K warm practical tungsten interior lamps',
      'focus-stacked 9-frame optical composite delivering front-to-back sharpness with natural bokeh behind',
      'true optical lens breathing and subtle longitudinal chromatic character smoothed in 16-bit RAW',
      'captured through a 1/8 Black Pro-Mist optical glass filter for gentle cinematic highlight bloom',
      'high-contrast Broncolor Para 133 parabolic strobe sculpting razor-crisp metallic and fabric micro-relief',
      'volumetric Tyndall-effect light shafts cutting diagonally through genuine atmospheric studio haze',
      'unedited linear-response raw histogram with zero clipped whites and rich, noise-free deep blacks',
      'kodachrome-inspired archival color density paired with modern 150MP medium-format lens acutance',
      'soft overhead butterfly silk diffusion creating seamless luxury commercial specular gradients',
      'dual-rim optical snoot backlighting carving a luminous halo around dark matte materials',
      'authentic overcast sky giant-softbox illumination revealing subtle stone and timber tonal nuances',
      'golden-hour backlight flare kissing the lens edge without washing out midtone micro-contrast',
      'master printmaker’s 16-bit AdobeRGB tonal separation ready for 3-meter exhibition output',
      'zero-LUT natural sensor color fidelity preserving honest material pigments under daylight',
      'low-key moody noir lighting geometry using precision barn-doors and honeycomb grids',
      'drenched in crisp high-altitude midday sun softened by thin high-cirrus cloud diffusion',
      'optical bench clarity free from AI waxiness, ringing artifacts, or oversaturated neon shifts',
      'final commercial master plate verified at 200% zoom for sub-pixel natural grain integrity'
    ]
  }
];

const ALL_265_TRIGGERS = (() => {
  let counter = 0;
  const flat = [];
  for (const grp of RAW_TRIGGER_GROUPS) {
    for (const phrase of grp.items) {
      counter += 1;
      flat.push({
        globalNum: counter,
        id: `${grp.groupId}-${counter}`,
        groupId: grp.groupId,
        groupTitleSr: grp.groupTitleSr,
        phrase
      });
    }
  }
  return flat;
})();

// 12 DVOSTRUKIH SIMULACIJA KAMERA (Za 5.000 unikatnih permutacija čak i na 1 subjektu)
const DUAL_CAMERA_STACKS = [
  'captured through PhaseOne IQ4 150MP + Schneider Kreuznach 80mm LS f/2.8 paired with ARRI Alexa 65 Prime DNA optics',
  'captured through Hasselblad X2D 100C + XCD 80mm f/1.9 paired with RED V-Raptor 8K VistaVision color science',
  'captured through Leica SL2-S + APO-Summicron 50mm f/2 ASPH paired with Sony Venice 2 IMAX-certified sensor',
  'captured through Fujifilm GFX 100 II + GF 110mm f/2 R WR paired with Panavision T-Series anamorphic glass',
  'captured through Hasselblad H6D-100c + HC 100mm f/2.2 paired with ARRI Signature Prime optical rendering',
  'captured through PhaseOne IQ4 150MP + Rodenstock 32mm HR Digaron-W paired with IMAX 15-perf 70mm film latitude',
  'captured through Canon EOS R5 Mark II + RF 85mm f/1.2L USM paired with Kodak Vision3 250D linear scan',
  'captured through Nikon Z9 + Nikkor Z 85mm f/1.2 S paired with Zeiss Master Prime apochromatic glass',
  'captured through Leica M11 + Noctilux-M 50mm f/1.2 ASPH paired with 16-bit Capture One RAW tone mapping',
  'captured through Sony Alpha 1 + FE 50mm f/1.2 GM paired with ACEScg wide-gamut optical calibration',
  'captured through PhaseOne IQ4 150MP + Schneider 120mm LS Macro f/4 paired with Zeiss Otus 55mm f/1.4 clarity',
  'captured through Fujifilm GFX 100 II + GF 23mm f/4 R WR paired with Cooke Anamorphic Full Frame Plus depth'
];

// SVETLA (Svaka grupa ima dovoljno varijacija da 1 Subjekt × Okidači × 12 Kamera × Svetla > 5.000!)
const LIGHTING_SETS = {
  auto: [
    'illuminated by golden-hour rim light with subtle volumetric atmospheric haze and natural shadow falloff',
    'sculpted by crisp studio chiaroscuro key light with clean specular highlights and deep velvet shadows',
    'lit by soft natural north-window diffusion with authentic micro-contrast and organic highlight roll-off',
    'bathed in blue-hour twilight ambient fill balanced with warm directional tungsten accents and natural halation',
    'highlighted by precision grazing rim illumination igniting every microscopic surface texture',
    'lit by overcast soft daylight diffusion with ultra-clean contact shadows and true-to-life color balance',
    'illuminated by low-angle late-afternoon sunbeams cutting cleanly across tactile physical materials',
    'sculpted by dual asymmetric softboxes and a narrow optical backlight separating the subject from deep space',
    'bathed in cinematic practical lighting with creamy background bokeh orbs and natural lens depth',
    'lit by high-contrast directional sunlight with deep 15-stop dynamic range and unclipped highlights'
  ],
  automotive: [
    'sculpted by precision dark-studio linear strip-box reflections across mirror-gloss metallic clearcoat and exposed glossy carbon fiber',
    'illuminated by active glowing white LED projector beams, crimson 3D LED taillights, and wet-asphalt nocturnal reflections',
    'bathed in dramatic twilight coastal light grazing across spotless metallic bodywork and glossy woven carbon aero splitters',
    'lit by moody architectural bay lighting with razor-sharp specular lines and zero dust or orange-peel anomalies',
    'highlighted by overhead parabolic studio light banks accentuating metallic flake depth and 2x2 twill carbon weave',
    'sculpted by crisp blue-hour alpine sky reflections paired with intensely illuminated front and rear LED light blades',
    'lit by controlled cross-polarized studio strobes balancing deep obsidian shadows with mirror-finish clearcoat curves',
    'illuminated by warm tunnel-style grazing rim streaks and razor-sharp contact shadows beneath forged alloy wheels',
    'bathed in clean overcast mountain daylight revealing honest metallic clearcoat reflections without harsh glare',
    'sculpted by precision dual-rim optical spotlights isolating every carbon-ceramic rotor pore and painted fender line'
  ],
  culinary: [
    'illuminated by warm directional side-window light paired with candlelit Michelin dining-room bokeh orbs melting softly behind',
    'lit by soft gourmet pin-spot key light highlighting appetizing glaze sheen across the main dish and both side accompaniments',
    'bathed in intimate luxury restaurant ambiance with sparkling crystal stemware reflections and ultra-shallow f/1.4 background blur',
    'sculpted by diffused morning north-light and warm brass table-lamp glow across crisp white damask linen',
    'highlighted by natural chiaroscuro culinary side-lighting emphasizing rising aromatic steam and porcelain glaze texture',
    'lit by warm 4600K chandelier ambient fill melting into creamy circular bokeh behind the plated main course and two sides',
    'illuminated by soft overhead silk diffusion preserving rich natural sauces, herb oils, and crystal wine reflections',
    'bathed in golden-hour terrace restaurant light with lush out-of-focus Mediterranean evening bokeh',
    'sculpted by low-glare sommelier cellar candlelight igniting ruby glassware and appetizing Maillard crust detail',
    'lit by balanced studio-natural gastronomy lighting with crisp silver cutlery glints and deep velvety background separation'
  ],
  portrait: [
    'illuminated by soft beauty-dish key light and warm golden rim light revealing authentic skin pores, fine vellus hair, and crisp iris catchlights',
    'lit by natural directional window light with subtle Rembrandt shadow falloff and zero plastic skin retouching',
    'bathed in moody cinematic tungsten-and-daylight contrast highlighting lifelike epidermal grain and natural moisture sheen',
    'sculpted by giant octabox studio diffusion wrapping gently around natural cheekbone and collarbone contours',
    'highlighted by golden-hour backlit sunbeams creating a delicate natural halo along individual flyaway hair strands',
    'lit by overcast open-shade daylight preserving honest freckle micro-detail and true multi-layered iris colors',
    'illuminated by Caravaggio-inspired single overhead skylight shaft with deep velvet shadow transitions',
    'bathed in cool Nordic twilight ambient air balanced with warm lantern reflection in the eyes',
    'sculpted by subtle silver bounce fill and crisp studio strobe key lock at 1/250s leaf-shutter sync',
    'lit by dappled courtyard sunlight filtering softly across natural skin texture and raw linen fabric'
  ],
  architecture: [
    'illuminated by golden-hour sunbeams piercing coastal mist and balanced with warm amber interior architectural glow',
    'lit by crisp high-altitude daylight casting clean geometric shadows across raw concrete, travertine, and structural glass',
    'bathed in serene blue-hour dusk twilight reflecting across zero-edge infinity pools and floor-to-ceiling bronze glazing',
    'sculpted by a dramatic vertical oculus sunbeam cutting through subterranean spa steam onto carved stone',
    'highlighted by angled afternoon Mediterranean sun casting sharp olive-branch shadows across honed limestone',
    'lit by soft overcast architectural sky diffusion revealing board-formed concrete grain without harsh contrast',
    'illuminated by warm 2700K recessed LED cove lines balanced against misty waterfall spray in a canyon gorge',
    'bathed in crisp sunrise alpenglow reflecting off frameless panoramic glass and calm mountain tarn water',
    'sculpted by museum-grade skylight wash lighting across blank unmarked stone and marble mockup walls',
    'lit by rain-washed twilight street reflections shimmering across glass mupi frames and wet stone plazas'
  ]
};

const REALISM_POSITION_OPTIONS = [
  ...SUBJECT_POSITION_OPTIONS,
  {
    id: 'leftEmptyRight',
    label: '⬛ LEVO + CRNO DESNO',
    shortLabel: '⬛ LEFT+BLK',
    title: 'V10 Auto-Pravilo: subject strictly on the left half, pure pitch-black negative space on the right'
  }
];

const LEFT_EMPTY_RIGHT_VARIANTS = [
  'framed strictly on the left half of the composition while the entire right half remains completely empty pitch-black negative space with nothing visible there',
  'anchored decisively inside the left third of the widescreen frame while the right two-thirds fall into seamless pure obsidian pitch-black empty negative space',
  'positioned cleanly within the left half of the canvas as the entire right side dissolves into unobstructed pitch-black studio void with zero background elements',
  'isolated sharply on the left side of the composition while the entire right half remains pure uninterrupted pitch-black negative space'
];

const TARGET_TOOL_OPTIONS = [
  {
    id: 'mystic',
    label: 'Freepik Mystic 2.5 / Flux (Čist tekst — AI Prompt OFF)',
    suffix: ''
  },
  {
    id: 'mj169',
    label: 'Midjourney v7 / v6.1 (16:9 Widescreen)',
    suffix: ' --ar 16:9 --q 5 --style raw'
  },
  {
    id: 'mj219',
    label: 'Midjourney Ultrawide Cinema (21:9)',
    suffix: ' --ar 21:9 --q 5 --style raw'
  }
];

const RAW_PREFIX_TEMPLATES = [
  (n) => `RAW_${n}.3FR:`,
  (n) => `IQ4_${n}.IIQ:`,
  (n) => `LEICA_M11_${n}.DNG:`,
  (n) => `A001_C004_${n}.ari:`,
  (n) => `H6D_${n}.3FR:`,
  (n) => `C001_${n}.R3D:`,
  (n) => `GFX_${n}.RAF:`,
  (n) => `DSC_${n}.NEF:`,
  (n) => `IMG_${n}.CR2:`,
  (n) => `render_${n}.EXR:`
];

export default function V10RealismEngine() {
  useHiddenNativeCursor();
  // KONTROLA PADAJUĆEG MENIJA SUBJEKATA (250 REČENICA IZ VIDEA)
  const [selectedSubjectGroupId, setSelectedSubjectGroupId] = useState('ALL');
  const [selectedSubjectId, setSelectedSubjectId] = useState('subj-1'); // Konkretna rečenica ili 'GROUP_MIX'
  const [subjectSearch, setSubjectSearch] = useState('');
  const [showCustomSubjectEditor, setShowCustomSubjectEditor] = useState(false);
  const [customSubjectOverride, setCustomSubjectOverride] = useState('');

  // KONTROLA PADAJUĆEG MENIJA OKIDAČA REALIZMA (265 REČENICA)
  const [selectedTriggerGroup, setSelectedTriggerGroup] = useState('ALL');
  const [lockedTriggerId, setLockedTriggerId] = useState('AUTO_MIX');
  const [triggerSearch, setTriggerSearch] = useState('');

  // SCENA, POZICIJA, ALAT I PAGINACIJA KROZ 5.000 PROMPTOVA
  const [sceneMode, setSceneMode] = useState('portrait');
  const [placementId, setPlacementId] = useState('auto');
  const [targetTool, setTargetTool] = useState('mystic');
  const [useRawPrefix, setUseRawPrefix] = useState(true);

  const [batchOffset, setBatchOffset] = useState(0);
  const [jumpInput, setJumpInput] = useState('1');
  const [activeTab, setActiveTab] = useState('engine5000'); // 'engine5000' | 'vault265' | 'metaprompt'
  const [copiedId, setCopiedId] = useState(null);
  const [exportStatus, setExportStatus] = useState('');

  // Noindex zaštita za privatnu rutu
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const copySafe = (text, key) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1650);
  };

  // Filtriranje 250 subjekata u padajućem meniju
  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return ALL_250_SUBJECTS.filter((s) => {
      const matchGrp =
        selectedSubjectGroupId === 'ALL' || s.groupId === selectedSubjectGroupId;
      const matchQ =
        !q ||
        s.text.toLowerCase().includes(q) ||
        s.groupTitleSr.toLowerCase().includes(q) ||
        String(s.subjectNum).includes(q);
      return matchGrp && matchQ;
    });
  }, [selectedSubjectGroupId, subjectSearch]);

  // Filtriranje 265 okidača u padajućem meniju
  const filteredTriggerPool = useMemo(() => {
    const q = triggerSearch.trim().toLowerCase();
    return ALL_265_TRIGGERS.filter((item) => {
      const matchesGroup =
        selectedTriggerGroup === 'ALL' || item.groupId === selectedTriggerGroup;
      const matchesQuery =
        !q ||
        item.phrase.toLowerCase().includes(q) ||
        item.groupTitleSr.toLowerCase().includes(q) ||
        String(item.globalNum).includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [selectedTriggerGroup, triggerSearch]);

  // Kada korisnik izabere rečenicu subjekta iz glavnog Dropdowna, uskladi preporučeno svetlo i poziciju
  const handleSelectSubjectDropdown = (val) => {
    setSelectedSubjectId(val);
    setCustomSubjectOverride('');
    setBatchOffset(0);
    setJumpInput('1');

    if (val === 'GROUP_MIX') return;
    const found = ALL_250_SUBJECTS.find((s) => s.id === val);
    if (found) {
      setSceneMode(found.defaultMode);
    }
  };

  // ==========================================================================
  // GLAVNI MOTOR: GENERISANJE 5.000 UNIKATNIH PROMPTOVA BEZ DUPLIKATA
  // ==========================================================================
  const pool5000 = useMemo(() => {
    const toolObj =
      TARGET_TOOL_OPTIONS.find((t) => t.id === targetTool) || TARGET_TOOL_OPTIONS[0];
    const lightPool = LIGHTING_SETS[sceneMode] || LIGHTING_SETS.auto;

    // Određivanje aktivne liste subjekata (1 izabrana rečenica, ručna dorada ili cela grupa od 25/250)
    const trimmedCustom = customSubjectOverride.trim();
    let activeSubjects = [];

    if (trimmedCustom.length > 0) {
      activeSubjects = [{ subjectNum: 0, text: trimmedCustom }];
    } else if (selectedSubjectId === 'GROUP_MIX') {
      activeSubjects =
        filteredSubjects.length > 0 ? filteredSubjects : ALL_250_SUBJECTS;
    } else {
      const single =
        ALL_250_SUBJECTS.find((s) => s.id === selectedSubjectId) ||
        filteredSubjects[0] ||
        ALL_250_SUBJECTS[0];
      activeSubjects = [single];
    }

    // Određivanje aktivne liste okidača realizma (Ako je zaključan samo 1 okidač i 1 subjekt, proširi optičke varijacije da opet prebaci 5.000)
    let activeTriggers = [];
    if (lockedTriggerId !== 'AUTO_MIX') {
      const locked = ALL_265_TRIGGERS.find((t) => t.id === lockedTriggerId);
      activeTriggers = locked ? [locked] : ALL_265_TRIGGERS;
    } else {
      // Da čak i 1 subjekt × 1 grupa od 25 okidača × 12 kamera × 10 svetala uvek ima >= 5.000 kombinacija:
      activeTriggers =
        filteredTriggerPool.length >= 42 || activeSubjects.length > 1
          ? filteredTriggerPool.length > 0
            ? filteredTriggerPool
            : ALL_265_TRIGGERS
          : ALL_265_TRIGGERS;
    }

    const postFinishVariants = [
      'cinematic depth of field, ultra-detailed physical micro-textures, 16-bit ACEScg RAW color science, natural optical imperfections, zero synthetic AI gloss',
      'graded in DaVinci Resolve Studio 16-bit linear RAW, true optical highlight roll-off, sub-millimeter surface grain, zero plastic smoothing',
      'developed in Capture One Pro 16-bit TIFF master pipeline, authentic lens micro-contrast, natural shadow falloff, zero CGI sheen',
      'calibrated to D65 reference daylight in wide-gamut ACEScct space, razor-sharp focal plane lock, organic filmic texture, zero digital artifacts',
      'uncompressed studio backplate readout, physically accurate specular reflections, breathable atmospheric depth, zero artificial oversharpening'
    ];

    const sLen = activeSubjects.length;
    const tLen = activeTriggers.length;
    const cLen = DUAL_CAMERA_STACKS.length;
    const lLen = lightPool.length;
    const pLen = postFinishVariants.length;

    const totalPermutations = sLen * tLen * cLen * lLen * pLen;
    const targetCount = Math.min(MAX_PROMPTS, totalPermutations);

    let stride = 104729;
    while (gcd(stride, totalPermutations) !== 1) {
      stride += 2;
    }

    const results = [];
    for (let step = 0; step < targetCount; step++) {
      const idx = (step * stride) % totalPermutations;

      const sIdx = idx % sLen;
      const r1 = Math.floor(idx / sLen);
      const tIdx = r1 % tLen;
      const r2 = Math.floor(r1 / tLen);
      const cIdx = r2 % cLen;
      const r3 = Math.floor(r2 / cLen);
      const lIdx = r3 % lLen;
      const pIdx = Math.floor(r3 / lLen) % pLen;

      const subjObj = activeSubjects[sIdx];
      const trigObj = activeTriggers[tIdx];
      const camStack = DUAL_CAMERA_STACKS[cIdx];
      const lightLine = lightPool[lIdx];
      const postLine = postFinishVariants[pIdx];

      const effectivePlacement =
        placementId === 'leftEmptyRight'
          ? 'left'
          : resolveEffectivePosition(placementId, step, subjObj.defaultPlacement || 'center');
      const placementClause =
        placementId === 'leftEmptyRight'
          ? LEFT_EMPTY_RIGHT_VARIANTS[step % LEFT_EMPTY_RIGHT_VARIANTS.length]
          : getFramingDirective(effectivePlacement, step);
      const safeTrigger = sanitizeFramingConflicts(trigObj.phrase, effectivePlacement);
      const safeLight = sanitizeFramingConflicts(lightLine, effectivePlacement);

      const fileDigits = String(1020 + ((step * 173 + idx) % 8970));
      const rawTag = RAW_PREFIX_TEMPLATES[(step + cIdx) % RAW_PREFIX_TEMPLATES.length](
        fileDigits
      );
      const prefixPart = useRawPrefix ? `${rawTag} ` : '';

      const promptText = `${prefixPart}Editorial ultra-realistic commercial photograph of ${subjObj.text}, ${placementClause} — ${safeTrigger}, ${camStack}, ${safeLight}, ${postLine}, zero text, zero logos, zero watermarks.${toolObj.suffix}`;

      results.push({
        index: step + 1,
        subjectNum: subjObj.subjectNum || 1,
        triggerGlobalNum: trigObj.globalNum,
        triggerPhraseEn: safeTrigger,
        rawBadge: useRawPrefix ? rawTag.replace(':', '') : 'CLEAN PHOTO',
        effectivePlacement,
        framingBadge: formatPositionBadge(effectivePlacement),
        prompt: promptText
      });
    }

    return results;
  }, [
    selectedSubjectId,
    filteredSubjects,
    customSubjectOverride,
    lockedTriggerId,
    filteredTriggerPool,
    sceneMode,
    placementId,
    targetTool,
    useRawPrefix
  ]);

  const currentBatch = useMemo(
    () => pool5000.slice(batchOffset, batchOffset + BATCH_LIMIT),
    [pool5000, batchOffset]
  );

  const handlePrevBatch = () => {
    setBatchOffset((prev) => {
      const next = prev - BATCH_LIMIT >= 0 ? prev - BATCH_LIMIT : Math.max(0, pool5000.length - BATCH_LIMIT);
      setJumpInput(String(next + 1));
      return next;
    });
  };

  const handleNextBatch = () => {
    setBatchOffset((prev) => {
      const next = prev + BATCH_LIMIT < pool5000.length ? prev + BATCH_LIMIT : 0;
      setJumpInput(String(next + 1));
      return next;
    });
  };

  const handleJumpCommit = (raw) => {
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n) && pool5000.length > 0) {
      const clamped = Math.min(Math.max(1, n), pool5000.length);
      const aligned = Math.floor((clamped - 1) / BATCH_LIMIT) * BATCH_LIMIT;
      setBatchOffset(aligned);
      setJumpInput(String(aligned + 1));
    } else {
      setJumpInput(String(batchOffset + 1));
    }
  };

  // Eksport svih 5.000 u .TXT
  const handleDownloadAll5000Txt = () => {
    const content = pool5000
      .map(
        (item) =>
          `${item.index}. [Subjekt #${String(item.subjectNum).padStart(3, '0')} | Okidač #${String(item.triggerGlobalNum).padStart(3, '0')}: ${item.triggerPhraseEn}]\n${item.prompt}`
      )
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `V10_Meta_Realism_${pool5000.length}_Unikatnih_Promptova.txt`;
    a.click();
    URL.revokeObjectURL(url);

    setExportStatus(`PREUZETO SVIH ${pool5000.length.toLocaleString('sr-RS')} (.TXT)`);
    setTimeout(() => setExportStatus(''), 3500);
  };

  // Eksport svih 5.000 u .CSV za Airtable
  const handleDownloadAll5000Csv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Prompt_ID',
      'RAW_Trigger',
      'Realism_Trigger_Phrase',
      'Placement',
      'Full_V10_Prompt'
    ];
    const rows = pool5000.map((item) =>
      [
        `V10-META-${String(item.index).padStart(4, '0')}`,
        item.rawBadge,
        item.triggerPhraseEn,
        item.effectivePlacement || placementId,
        item.prompt
      ]
        .map(esc)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `V10_Meta_Realism_Airtable_${pool5000.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setExportStatus(`CSV SPREMAN (${pool5000.length.toLocaleString('sr-RS')})`);
    setTimeout(() => setExportStatus(''), 3500);
  };

  const handleCopyCurrent10 = () => {
    const joined = currentBatch.map((i) => i.prompt).join('\n\n');
    copySafe(joined, 'batch-10');
  };

  const reusableOneParagraphMetaPrompt = useMemo(() => {
    const mjTail =
      targetTool === 'mj169'
        ? ' End every prompt with --ar 16:9 --q 5 --style raw.'
        : targetTool === 'mj219'
        ? ' End every prompt with --ar 21:9 --q 5 --style raw.'
        : ' Do NOT add Midjourney dashes at the end so the prompt works cleanly in Freepik Mystic 2.5, Flux, and Leonardo.';

    const sampleTriggers = (
      filteredTriggerPool.length >= 10 ? filteredTriggerPool : ALL_265_TRIGGERS
    )
      .slice(0, 10)
      .map((t) => `"${t.phrase}"`)
      .join(', ');

    return `You are V10 REALISM META PROMPTOR, the world's most advanced commercial photorealistic cinematography and 150MP medium-format prompt engine. Your very first action in every new conversation is to stop and ask me only this single question in Serbian: "Koji subjekt želiš da pretvorim u 10 ultra-realističnih V10 master promptova?" (Wait for my answer before generating anything, even if I write in Serbian — automatically translate and expand my subject into rich, tactile, studio-grade English). Once I provide my subject, generate 10 distinct, one-paragraph photorealistic commercial photograph prompts (always using the word "photograph" and never "image" or "render"), where each of the 10 prompts pairs my expanded subject with a different elite realism trigger chosen from: ${sampleTriggers}. Start each prompt with a realistic camera RAW file prefix (such as RAW_4082.3FR:, IQ4_5190.IIQ:, LEICA_M11.DNG:, or A001_C004.ari:), embed a dual camera-and-lens simulation (combining PhaseOne IQ4 150MP, Hasselblad X2D 100C, Leica SL2-S, ARRI Alexa 65, or RED V-Raptor 8K), define physically accurate lighting with natural highlight roll-off, and enforce strict V10 commercial guardrails: authentic real-world environment, zero text, zero logos, zero magazine covers, zero borders, and zero watermarks.${mjTail}`;
  }, [targetTool, filteredTriggerPool]);

  const activeSelectedSubjectObj =
    ALL_250_SUBJECTS.find((s) => s.id === selectedSubjectId) || ALL_250_SUBJECTS[0];

  return (
    <div className="min-h-screen bg-[#070a0f] text-slate-100 font-sans selection:bg-amber-400/30 selection:text-amber-200 pb-20">
      <div className="pointer-events-none fixed top-0 left-1/4 w-[520px] h-[320px] bg-cyan-500/8 rounded-full blur-[130px] z-0" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-[520px] h-[320px] bg-orange-500/8 rounded-full blur-[130px] z-0" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-8">
        {/* GORNJA NAVIGACIJA IZMEĐU SVE 3 SKRIVENE RUTE */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-7 border-b border-slate-800/90">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121822] border border-orange-500/40 text-orange-400 text-[11px] font-extrabold uppercase tracking-[0.18em]">
                <Sparkles className="w-3.5 h-3.5" />
                SKRIVENA RUTA #3 • {HIDDEN_META_ROUTE}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-mono font-extrabold uppercase">
                {pool5000.length.toLocaleString('sr-RS')} UNIKATNIH PROMPTOVA
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold uppercase">
                250 SUBJEKATA × 265 OKIDAČA
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
              V10{' '}
              <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-cyan-400 bg-clip-text text-transparent">
                5.000 Realism Dropdown Engine
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Izaberi bilo koju od 250 rečenica subjekata iz padajućeg menija i upari je sa 265 elitnih okidača realizma za punih 5.000 unikatnih master promptova.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/goran"
              className="px-3.5 py-2 rounded-xl bg-[#121822] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              /goran (10.000)
            </a>
            <a
              href="/goran-exif"
              className="px-3.5 py-2 rounded-xl bg-[#121822] hover:bg-slate-800 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              /goran-exif (10.000)
            </a>
            <span className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(249,115,22,0.35)] inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 fill-slate-950" />
              /goran-meta (5.000)
            </span>
            <a
              href="/goran-unique"
              className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/60 text-emerald-300 text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.22)] transition inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              /goran-unique (3×1) →
            </a>
            <a
              href="/goran-loader"
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/60 text-cyan-200 text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(56,189,248,0.22)] transition inline-flex items-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5" />
              /goran-loader (350) →
            </a>
          </div>
        </header>

        {/* TABOVI */}
        <div className="flex flex-wrap items-center gap-3 mt-7 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('engine5000')}
            className={`px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
              activeTab === 'engine5000'
                ? 'bg-[#121822] border-cyan-400 text-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.18)]'
                : 'bg-[#0c1017] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            1. 5.000 Dropdown Reaktor (250 Subjekata + 265 Okidača)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('vault265')}
            className={`px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
              activeTab === 'vault265'
                ? 'bg-[#121822] border-emerald-400 text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.2)]'
                : 'bg-[#0c1017] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            2. Pregled Svih 265 Okidača (1-Klik)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metaprompt')}
            className={`px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
              activeTab === 'metaprompt'
                ? 'bg-[#121822] border-amber-400 text-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.2)]'
                : 'bg-[#0c1017] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            3. Meta-Prompt u 1 Paragrafu (ChatGPT / Gemini)
          </button>
        </div>

        {/* =================================================================== */}
        {/* TAB 1: GLAVNI 5.000 DROPDOWN GENERATOR                              */}
        {/* =================================================================== */}
        {activeTab === 'engine5000' && (
          <div className="space-y-7">
            <section className="bg-[#121822] border border-slate-700/80 rounded-2xl p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.75)] space-y-6">
              {/* ============================================================= */}
              {/* SEKCIJA 1: AKTIVNI OPIS SUBJEKTA — PADAJUĆI MENI SA 250 REČENICA */}
              {/* ============================================================= */}
              <div className="rounded-2xl bg-[#0b1018] border-2 border-amber-400/55 p-4 sm:p-5 space-y-4 shadow-[0_0_30px_rgba(251,191,36,0.08)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="v10-main-subject-dropdown"
                    className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Aktivni opis subjekta — Padajući meni sa {ALL_250_SUBJECTS.length} rečenica na osnovu videa ({filteredSubjects.length} prikazano)
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowCustomSubjectEditor((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#121822] hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-cyan-300 transition cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    {showCustomSubjectEditor
                      ? 'Sakrij ručnu doradu ▲'
                      : 'Ručno izmeni ili dopiši rečenicu ▼'}
                  </button>
                </div>

                {/* Red: Pretraga 250 subjekata + Grupa subjekata + Glavni Dropdown sa 250 kompletnih rečenica */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                  <div className="lg:col-span-3 relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={subjectSearch}
                      onChange={(e) => setSubjectSearch(e.target.value)}
                      placeholder="Pretraži 250 subjekata..."
                      className="w-full rounded-xl bg-[#070a0f] border border-slate-700 focus:border-amber-400 focus:outline-none pl-9 pr-8 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500"
                    />
                    {subjectSearch && (
                      <button
                        type="button"
                        onClick={() => setSubjectSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-4">
                    <select
                      aria-label="Grupa subjekata"
                      value={selectedSubjectGroupId}
                      onChange={(e) => {
                        const grpVal = e.target.value;
                        setSelectedSubjectGroupId(grpVal);
                        setCustomSubjectOverride('');
                        setBatchOffset(0);
                        setJumpInput('1');
                        if (grpVal !== 'ALL') {
                          const firstInGrp = ALL_250_SUBJECTS.find(
                            (s) => s.groupId === grpVal
                          );
                          if (firstInGrp) {
                            setSelectedSubjectId(firstInGrp.id);
                            setSceneMode(firstInGrp.defaultMode);
                          }
                        }
                      }}
                      className="w-full rounded-xl bg-[#070a0f] border border-amber-400/45 hover:border-amber-300 focus:outline-none px-3.5 py-3 text-xs sm:text-sm font-bold text-amber-200 cursor-pointer"
                    >
                      <option value="ALL">
                        🌐 SVIH 10 GRUPA SUBJEKATA ({ALL_250_SUBJECTS.length} rečenica)
                      </option>
                      {VIDEO_INSPIRED_SUBJECT_GROUPS.map((grp) => (
                        <option key={grp.groupId} value={grp.groupId}>
                          {grp.groupTitleSr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-5">
                    <select
                      id="v10-main-subject-dropdown"
                      value={selectedSubjectId}
                      onChange={(e) => handleSelectSubjectDropdown(e.target.value)}
                      className="w-full rounded-xl bg-[#070a0f] border-2 border-amber-400/80 hover:border-amber-300 focus:border-cyan-300 focus:outline-none px-3.5 py-3 text-xs sm:text-sm font-bold text-white cursor-pointer"
                    >
                      <option
                        value="GROUP_MIX"
                        className="bg-[#121822] text-emerald-300 font-black"
                      >
                        🔥 MIKSUJ SVE REČENICE IZ IZABRANE GRUPE ({filteredSubjects.length} subjekata u 5.000 promptova)
                      </option>
                      {VIDEO_INSPIRED_SUBJECT_GROUPS.map((grp) => {
                        const grpItems = filteredSubjects.filter(
                          (s) => s.groupId === grp.groupId
                        );
                        if (!grpItems.length) return null;
                        return (
                          <optgroup
                            key={grp.groupId}
                            label={grp.groupTitleSr}
                            className="bg-[#121822] text-amber-300 font-bold"
                          >
                            {grpItems.map((subj) => (
                              <option
                                key={subj.id}
                                value={subj.id}
                                className="bg-[#070a0f] text-slate-100 font-normal"
                              >
                                #{String(subj.subjectNum).padStart(3, '0')} • {subj.text}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Pregled trenutno izabrane pune rečenice subjekta */}
                <div className="px-3.5 py-2.5 rounded-xl bg-[#070a0f]/90 border border-slate-800 text-xs font-mono text-amber-100/95 leading-relaxed">
                  {customSubjectOverride.trim() ? (
                    <span>
                      <strong className="text-emerald-400">RUČNI UNOS AKTIVAN:</strong>{' '}
                      {customSubjectOverride}
                    </span>
                  ) : selectedSubjectId === 'GROUP_MIX' ? (
                    <span>
                      <strong className="text-emerald-400">AKTIVAN GRUPNI MIKS:</strong>{' '}
                      Rotira svih {filteredSubjects.length} rečenica subjekata kroz 5.000 unikatnih promptova.
                    </span>
                  ) : (
                    <span>
                      <strong className="text-cyan-300">
                        SUBJEKT #{String(activeSelectedSubjectObj.subjectNum).padStart(3, '0')}:
                      </strong>{' '}
                      {activeSelectedSubjectObj.text}
                    </span>
                  )}
                </div>

                {/* Opciona ručna izmena samo ako klikneš dugme iznad */}
                {showCustomSubjectEditor && (
                  <div className="pt-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        Opciono: nalepi ili dopiši sopstveni engleski subjekt (ostavi prazno da koristiš padajući meni od 250 rečenica):
                      </span>
                      {customSubjectOverride && (
                        <button
                          type="button"
                          onClick={() => setCustomSubjectOverride('')}
                          className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          ✕ Vrati na Dropdown
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={customSubjectOverride}
                      onChange={(e) => {
                        setCustomSubjectOverride(e.target.value);
                        setBatchOffset(0);
                      }}
                      placeholder="Upiši sopstveni engleski opis samo ako želiš da pregaziš izbor iz menija..."
                      className="w-full rounded-xl bg-[#070a0f] border border-emerald-400/50 focus:outline-none px-4 py-2.5 text-xs sm:text-sm text-emerald-100 font-mono"
                    />
                  </div>
                )}
              </div>

              {/* ============================================================= */}
              {/* SEKCIJA 2: PADAJUĆI MENI ZA 265 ELITNIH OKIDAČA REALIZMA       */}
              {/* ============================================================= */}
              <div className="rounded-2xl bg-[#0b1018] border border-emerald-400/45 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    Padajući meni Okidača Realizma — {filteredTriggerPool.length} od{' '}
                    {ALL_265_TRIGGERS.length} rečenica
                  </span>

                  {lockedTriggerId !== 'AUTO_MIX' ? (
                    <button
                      type="button"
                      onClick={() => setLockedTriggerId('AUTO_MIX')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black uppercase cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      Zaključan 1 okidač (Klikni za Auto-Miks u 5.000)
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[11px] font-bold uppercase">
                      <Unlock className="w-3 h-3" />
                      Miks svih okidača kroz 5.000 promptova
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                  <div className="lg:col-span-3 relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={triggerSearch}
                      onChange={(e) => setTriggerSearch(e.target.value)}
                      placeholder="Pretraži 265 okidača..."
                      className="w-full rounded-xl bg-[#070a0f] border border-slate-700 focus:border-emerald-400 focus:outline-none pl-9 pr-8 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500"
                    />
                    {triggerSearch && (
                      <button
                        type="button"
                        onClick={() => setTriggerSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-4">
                    <select
                      aria-label="Grupa okidača realizma"
                      value={selectedTriggerGroup}
                      onChange={(e) => {
                        setSelectedTriggerGroup(e.target.value);
                        setLockedTriggerId('AUTO_MIX');
                        setBatchOffset(0);
                      }}
                      className="w-full rounded-xl bg-[#070a0f] border border-cyan-500/45 hover:border-cyan-300 focus:outline-none px-3.5 py-3 text-xs sm:text-sm font-bold text-cyan-200 cursor-pointer"
                    >
                      <option value="ALL">
                        🌐 SVE GRUPE OKIDAČA ({ALL_265_TRIGGERS.length} rečenica)
                      </option>
                      {RAW_TRIGGER_GROUPS.map((grp) => (
                        <option key={grp.groupId} value={grp.groupId}>
                          {grp.groupTitleSr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-5">
                    <select
                      aria-label="Konkretna rečenica okidača realizma"
                      value={lockedTriggerId}
                      onChange={(e) => {
                        setLockedTriggerId(e.target.value);
                        setBatchOffset(0);
                      }}
                      className="w-full rounded-xl bg-[#070a0f] border-2 border-emerald-400/60 hover:border-amber-400 focus:outline-none px-3.5 py-3 text-xs sm:text-sm font-bold text-emerald-100 cursor-pointer"
                    >
                      <option value="AUTO_MIX" className="bg-[#0b1018] text-amber-300 font-black">
                        ⚡ AUTOMATSKI MIKS — Rotiraj sve okidače za 5.000 unikatnih promptova
                      </option>
                      {RAW_TRIGGER_GROUPS.map((grp) => {
                        const groupItems = filteredTriggerPool.filter(
                          (t) => t.groupId === grp.groupId
                        );
                        if (!groupItems.length) return null;
                        return (
                          <optgroup
                            key={grp.groupId}
                            label={grp.groupTitleSr}
                            className="bg-[#121822] text-amber-300 font-bold"
                          >
                            {groupItems.map((trig) => (
                              <option
                                key={trig.id}
                                value={trig.id}
                                className="bg-[#070a0f] text-slate-100 font-normal"
                              >
                                #{String(trig.globalNum).padStart(3, '0')} • {trig.phrase}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>

              {/* ============================================================= */}
              {/* SEKCIJA 3: POZICIJA SUBJEKTA U KADRU, SVETLO I CILJANI AI ALAT */}
              {/* ============================================================= */}
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-slate-400">
                      Subject Framing / Position (Pozicija subjekta u kadru • 0% kontradikcija)
                    </label>
                    <span className="text-[11px] font-mono text-amber-300/90 uppercase">
                      {placementId === 'mix' ? 'L / C / R ROTACIJA' : placementId.toUpperCase()}
                    </span>
                  </div>
                  <div
                    className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-[#090d14] border border-slate-700"
                    role="group"
                    aria-label="Subject Framing Position"
                  >
                    {REALISM_POSITION_OPTIONS.map((opt) => {
                      const active = placementId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.title}
                          onClick={() => {
                            setPlacementId(opt.id);
                            setBatchOffset(0);
                          }}
                          className={`flex-1 min-w-[104px] px-3 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                              : 'bg-[#121822] text-slate-300 border-slate-800 hover:border-cyan-400/50 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      Režim svetla i scene
                    </label>
                    <select
                      value={sceneMode}
                      onChange={(e) => {
                        setSceneMode(e.target.value);
                        setBatchOffset(0);
                      }}
                      className="w-full rounded-xl bg-[#090d14] border border-slate-700 focus:border-cyan-400 focus:outline-none px-3.5 py-2.5 text-sm text-white cursor-pointer"
                    >
                      <option value="auto">Univerzalno filmsko svetlo (10 stilova)</option>
                      <option value="automotive">Auto-moto (Metalik + Sjajni Karbon + LED)</option>
                      <option value="architecture">Arhitektura, Vile i Brutalistički Resorti</option>
                      <option value="culinary">Luksuzna gastronomija (Jak bokeh f/1.4)</option>
                      <option value="portrait">Portret, Koža i Moda (Prirodne pore)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      Ciljani AI alat (Format kraja prompta)
                    </label>
                    <select
                      value={targetTool}
                      onChange={(e) => setTargetTool(e.target.value)}
                      className="w-full rounded-xl bg-[#090d14] border border-slate-700 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white cursor-pointer"
                    >
                      {TARGET_TOOL_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* ============================================================= */}
              {/* SEKCIJA 4: GLAVNA DUGMAD ZA SVIH 5.000 (.TXT / .CSV) + NAVIGACIJA */}
              {/* ============================================================= */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={useRawPrefix}
                    onChange={(e) => setUseRawPrefix(e.target.checked)}
                    className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                  />
                  <span>
                    Dodaj <strong className="text-amber-300">RAW fajl-prefiks</strong> na početak (`.3FR`, `.IIQ`, `.DNG`, `.ari`, `.EXR`)
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadAll5000Txt}
                    className="px-4 py-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/60 text-cyan-200 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-[0_0_22px_rgba(34,211,238,0.18)]"
                  >
                    <Download className="w-4 h-4" />
                    {exportStatus || `⚡ PREUZMI SVIH ${pool5000.length.toLocaleString('sr-RS')} (.TXT)`}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadAll5000Csv}
                    className="px-4 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/60 text-emerald-200 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
                  >
                    📊 CSV ZA AIRTABLE ({pool5000.length.toLocaleString('sr-RS')})
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyCurrent10}
                    className={`px-4 py-3 rounded-xl border text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
                      copiedId === 'batch-10'
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300'
                    }`}
                  >
                    {copiedId === 'batch-10' ? (
                      <>
                        <Check className="w-4 h-4" />
                        KOPIRANO OVIH 10 ✓
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        KOPIRAJ PRIKAZANIH 10
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* TRAKA ZA SKOK I LISTANJE KROZ SVIH 5.000 PROMPTOVA */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <span>Prikaz serije:</span>
                <span className="px-2.5 py-1 rounded-md bg-[#121822] border border-cyan-500/40 text-cyan-300 font-bold">
                  {batchOffset + 1}–{Math.min(batchOffset + BATCH_LIMIT, pool5000.length)}
                </span>
                <span>od ukupno</span>
                <span className="text-amber-300 font-bold">
                  {pool5000.length.toLocaleString('sr-RS')}
                </span>
                <span className="hidden sm:inline text-slate-500">| Skok na #:</span>
                <input
                  type="number"
                  min={1}
                  max={pool5000.length}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  onBlur={(e) => handleJumpCommit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleJumpCommit(jumpInput);
                  }}
                  className="w-20 px-2 py-1 rounded-md bg-[#121822] border border-slate-700 focus:border-amber-400 focus:outline-none text-amber-300 text-center font-bold"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBatchOffset(0);
                    setJumpInput('1');
                  }}
                  title="Prvih 10 (#1)"
                  className="h-9 px-2.5 rounded-lg bg-[#121822] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 flex items-center justify-center cursor-pointer"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handlePrevBatch}
                  className="h-9 px-3 rounded-lg bg-[#121822] hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prethodnih 10
                </button>
                <button
                  type="button"
                  onClick={handleNextBatch}
                  className="h-9 px-4 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 text-xs font-black uppercase flex items-center gap-1 cursor-pointer shadow-[0_0_18px_rgba(251,191,36,0.28)]"
                >
                  Sledećih 10
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* PRIKAZ AKTIVNIH 10 KARTICA OD 5.000 */}
            <section className="grid grid-cols-1 gap-4">
              {currentBatch.map((item) => (
                <article
                  key={item.index}
                  className="bg-[#121822] border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 sm:p-6 shadow-lg transition-all"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-2.5 border-b border-slate-800/90">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-orange-500/15 border border-orange-400/40 text-orange-300 font-mono text-xs font-black">
                        #{item.index} / {pool5000.length}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/35 text-cyan-300 font-mono text-[11px] font-semibold">
                        {item.rawBadge}
                      </span>
                      {item.framingBadge && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-200 font-mono text-[10px] font-extrabold uppercase">
                          {item.framingBadge}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[11px] font-bold">
                        Okidač #{String(item.triggerGlobalNum).padStart(3, '0')}
                      </span>
                      <span className="text-xs font-mono text-amber-200">
                        &ldquo;{item.triggerPhraseEn}&rdquo;
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => copySafe(item.prompt, item.index)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                        copiedId === item.index
                          ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                          : 'bg-[#090d14] hover:bg-amber-400 hover:text-slate-950 border-slate-700 hover:border-amber-400 text-slate-200'
                      }`}
                    >
                      {copiedId === item.index ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          KOPIRANO
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          KOPIRAJ
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-[1.7] text-slate-100 select-all">
                    {item.prompt}
                  </p>
                </article>
              ))}

              <div className="flex items-center justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNextBatch}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  SLEDEĆIH 10 OD {pool5000.length.toLocaleString('sr-RS')} →
                </button>
              </div>
            </section>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: PREGLED SVIH 265 OKIDAČA REALIZMA                            */}
        {/* =================================================================== */}
        {activeTab === 'vault265' && (
          <section className="bg-[#121822] border border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white uppercase">
                  Kompletan Trezor od {ALL_265_TRIGGERS.length} Elitnih Rečenica Realizma
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Klikni &bdquo;KOPIRAJ&ldquo; za samu rečenicu ili &bdquo;U GENERATOR&ldquo; da na njoj izgenerišeš 5.000 promptova.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredTriggerPool.map((trig) => (
                <div
                  key={trig.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#090d14] border border-slate-800 hover:border-emerald-400/50 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/35 text-amber-300 font-mono text-[10px] font-black">
                        #{String(trig.globalNum).padStart(3, '0')}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        {trig.groupTitleSr}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] font-mono text-slate-100 mt-1.5 select-all">
                      {trig.phrase}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copySafe(trig.phrase, trig.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border cursor-pointer transition ${
                        copiedId === trig.id
                          ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                          : 'bg-[#121822] hover:bg-amber-400 hover:text-slate-950 border-slate-700 text-cyan-300'
                      }`}
                    >
                      {copiedId === trig.id ? 'KOPIRANO ✓' : 'KOPIRAJ'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLockedTriggerId(trig.id);
                        setActiveTab('engine5000');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/35 text-emerald-300 text-[10px] font-bold uppercase cursor-pointer transition"
                    >
                      U GENERATOR →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* TAB 3: UNIVERZALNI "1 PARAGRAF" META-PROMPT ZA CHATGPT / GEMINI     */}
        {/* =================================================================== */}
        {activeTab === 'metaprompt' && (
          <section className="bg-[#121822] border border-amber-400/45 rounded-2xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                  METODA SA KRAJA VIDEA • POVEZANA SA TVOJIH 265 OKIDAČA
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Univerzalni Meta-Prompt u 1 paragrafu (Uvek prvo pita za subjekt)
                </h2>
              </div>

              <button
                type="button"
                onClick={() => copySafe(reusableOneParagraphMetaPrompt, 'meta-one')}
                className={`px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer inline-flex items-center gap-2 shrink-0 ${
                  copiedId === 'meta-one'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.35)]'
                }`}
              >
                {copiedId === 'meta-one' ? (
                  <>
                    <Check className="w-4 h-4" />
                    KOPIRANO U KLIPBORD!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    KOPIRAJ CEO META-PROMPT
                  </>
                )}
              </button>
            </div>

            <div className="p-5 rounded-xl bg-[#070a0f] border border-amber-500/30">
              <p className="text-sm sm:text-[15px] leading-[1.75] text-slate-100 select-all font-mono">
                {reusableOneParagraphMetaPrompt}
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
// KRAJ FAJLA: C:/goranov-sajt/frontend/src/hide/V10RealismEngine.jsx