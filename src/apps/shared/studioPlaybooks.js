/**
 * Bespoke, commercial B2B English operational playbooks & Agency ROI benchmarks
 * for all 25 studios in the Visionary Factory V10 Enterprise Browser Suite.
 * Every key strictly matches the studio `id` in `frontend/src/apps/appsRegistry.js`.
 */

export const STUDIO_PLAYBOOKS = {
  'pdf-translator': {
    overview:
      'Eliminates weeks of manual InDesign/Illustrator DTP rebuilding when localizing 100-to-1,000-page catalogs, engineering manuals, legal dossiers, or monographs across global markets. Built for international publishers, export brands, and localization agencies that require layout-locked typography across 160+ languages.',
    howToUse: [
      'Upload any selectable PDF (from 1 to 1,000 pages) and verify your active rolling page quota or start with the 3-page free layout-preservation test.',
      'Select Auto-Detect or an explicit source locale, then choose any of 160+ target languages and regional dialects (including Arabic/Hebrew RTL, Cyrillic, and CJK).',
      'Launch the asynchronous DTP Neural Engine — the server merges wrapped paragraphs, redacts text non-destructively without touching images or CAD vectors, and streams real-time percentage progress.',
      'Inspect bold/italic weight fidelity, preserved 90°/270° rotated table headers, and adaptive overflow handling in the reconstructed document.',
      'Download the press-ready translated PDF with original margins, tables, photography, and vector graphics 100% intact.',
    ],
    advantages: [
      'True Neural AI translation across 160+ languages with 80+ dialect protection rules — never raw Google Translate or broken OCR re-exports.',
      'Non-destructive PyMuPDF redaction keeps 100% of embedded images, vector illustrations, and technical CAD linework untouched.',
      'HarfBuzz Unicode shaping with Noto/DejaVu font weights, RTL alignment, rotated margin labels, and adaptive overflow fallback prevents late-page job failures.',
      'Asynchronous progress-tracked queue prevents timeout drops on massive multi-hundred-page enterprise publications.',
      'Rolling 1,000-page commercial quota ($399) with zero expiration date replaces $8,000–$25,000 manual DTP localization agency bills.',
    ],
    timeSavings: {
      legacyWorkflow: '2–4 weeks of translator handoff + manual InDesign DTP typesetter rebuild per 200-page catalog',
      v10Workflow: '4–12 minutes automated neural DTP reconstruction with live progress polling',
      hoursSavedPerProject: '45–90 hours saved per catalog',
      agencyDollarValue: '$4,500–$12,000 billable deliverable',
    },
  },

  'product-3d-studio': {
    overview:
      'Replaces $5,000+ physical tabletop product shoots and slow Cinema4D/Blender freelancers with an instant browser-native Three.js PBR studio. Engineered for packaging designers, D2C founders, e-commerce teams, and creative agencies pitching physical goods.',
    howToUse: [
      'Select one of 30 luxury packaging, cosmetics, spirits, tech & horology 3D meshes, lift a flat 2D product photograph into 3D Hero mode, or import a custom .GLB/.GLTF asset.',
      'Upload your brand label artwork, pick from 18 procedural luxury patterns or 1,390+ V10 stock textures, and calibrate metallic gold foil, frosted glass, matte lacquer, and studio HDRI lighting rigs.',
      'Save multiple SKU colorway presets and inspect interactive reflections, camera angles, and framing in real time at 60FPS.',
      'Export an unwatermarked 4K transparent PNG cutout, a deterministic 360° 1080p 60FPS turntable video, an updated .GLB mesh, or a standalone HTML storefront configurator.',
    ],
    advantages: [
      '100% client-side WebGL/Three.js rendering — pre-launch NDA product packaging never leaves your browser.',
      'Zero cloud GPU render credits, zero 3D render-farm wait times, and zero software seat subscriptions.',
      'Instant multi-channel deliverables: e-commerce hero cutouts, paid-social 360° loops, and embeddable interactive buyer widgets.',
      'White-label commercial rights allow agencies to bill full 3D visualization retainers with near-100% gross margin.',
    ],
    timeSavings: {
      legacyWorkflow: '18–32 hours of studio photography setup, 3D modeling, texture baking, and render-farm compositing',
      v10Workflow: '15–25 minutes for full 4K cutout pack, 360° 60FPS video, and interactive HTML configurator',
      hoursSavedPerProject: '20–30 hours saved per SKU launch',
      agencyDollarValue: '$3,500–$7,500 billable deliverable',
    },
  },

  'scroll-engine-studio': {
    overview:
      'Converts any raw product reveal video into an Apple-caliber 60FPS scroll-scrubbed luxury landing page in minutes without writing a single line of WebGL or GSAP code. Built for web agencies, luxury product launches, and interactive art directors.',
    howToUse: [
      'Drop any .MP4 or .WebM product clip (or load the pre-built 60-frame kinetic sample) to extract 60–150 optimized WebP frames locally in the browser.',
      'Author headline and technical callout pins at exact 0–100% scroll positions along the interactive timeline.',
      'Toggle between Sunlit Luxury and Obsidian Dark design systems, customize CTA links, and scrub the live 60FPS Lerp playback stage.',
      'Export a self-contained single-file offline HTML showcase or a clean static .ZIP ready for zero-cost Netlify/Vercel deployment.',
    ],
    advantages: [
      'Zero external video streaming latency — preloaded WebP canvas frames deliver silky 60FPS scroll inertia on desktop and mobile.',
      '100% browser-local frame extraction protects unreleased client video commercials under strict NDA.',
      'Outputs clean white-label HTML/ZIP bundles with $0/month static hosting costs and zero vendor lock-in.',
      'Allows agencies to command $4,000–$12,000 interactive launch microsite fees with under one hour of production time.',
    ],
    timeSavings: {
      legacyWorkflow: '35–60 hours of custom front-end WebGL engineering, FFmpeg scripting, and scroll-physics debugging',
      v10Workflow: '20–35 minutes from raw MP4 upload to deploy-ready static 60FPS .ZIP bundle',
      hoursSavedPerProject: '35–55 hours saved per launch site',
      agencyDollarValue: '$4,500–$10,000 billable deliverable',
    },
  },

  'ad-preflight-lab': {
    overview:
      'Predicts 3-second human visual attention and catches buried CTAs, cluttered focal hierarchies, and Reels/YouTube/LinkedIn UI dead-zone collisions before a client spends a single dollar on paid media. Designed for performance agencies, creative directors, and paid-social buyers.',
    howToUse: [
      'Drop, paste (Ctrl+V), or select a campaign creative from the V10 Asset Library to trigger the local Web Worker perceptual saliency scan.',
      'Inspect Thermal Heatmap, 75% Fog-of-War 3-Second Gaze Spotlight, and numbered #1→#4 Saccade Fixation Path overlays.',
      'Position or Auto-Snap draggable ROI Attention Boxes over headline, hero product, and CTA to quantify exact attention share percentages.',
      'Audit live UI dead-zone overlays across 6 channels (Reels/TikTok, LinkedIn, YouTube, SaaS Hero, DOOH, Meta) plus 300/150 DPI print & >300% CMYK TAC ink coverage.',
      'Export a white-labeled 3840×2160 4K Diagnostic Board PNG, 2-page Executive Audit Vector PDF, and 6-channel saliency-cropped campaign .ZIP.',
    ],
    advantages: [
      'Web Worker saliency math runs 100% locally in-browser — zero API tokens, zero per-image credit charges, and full client confidentiality.',
      'Replaces expensive eye-tracking panel software ($500–$2,000/mo) with instant pre-flight QA on every ad iteration.',
      'Combines digital paid-social safe-zones with print DPI and CMYK TAC ink diagnostics in a single boardroom-ready deliverable.',
      'Turns agency creative reviews from subjective opinions into quantified visual-hierarchy audits clients immediately respect.',
    ],
    timeSavings: {
      legacyWorkflow: '4–6 hours of manual platform mockup checks, print ink inspection, and slide-deck creative QA per campaign',
      v10Workflow: '6–10 minutes for complete saliency audit, 4K diagnostic board, Vector PDF & 6-channel ZIP',
      hoursSavedPerProject: '4–5 hours saved per campaign',
      agencyDollarValue: '$1,200–$2,500 billable QA audit',
    },
  },

  'ad-campaign-engine': {
    overview:
      'Eliminates 4–6 hours of mind-numbing manual banner resizing by rendering all 20 paid-media & OOH ad formats simultaneously (including 21:9 Ultra-Wide Cinema/Highway LED and 16:16 Monumental Square LED Billboards) from one clean hero asset and copy set. Built for performance marketers, media buyers, and creative production pods.',
    howToUse: [
      'Upload your hero campaign visual (or select from the full clean V10 Commercial Scene Vault synced across local & Firestore stock vaults) and input headline, supporting copy, CTA button text, and brand accent color.',
      'Calibrate global Focal Point X/Y coordinates so subjects stay perfectly centered across vertical 9:16 Reels, square 1:1 feeds, 21:9 Ultra-Wide 3840×1646 Highway LED and 16:16 2560×2560 Mega Square OOH billboards.',
      'Toggle platform safe-zone overlays to verify zero text clipping behind TikTok, Reels, YouTube, Google Display, and OOH LED bezels.',
      'Export individual pixel-exact PNG/WebP masters or download the complete organized 20-format paid-media & OOH pack inside a single 1-click .ZIP.',
    ],
    advantages: [
      'Simultaneous real-time rendering of 20 industry-standard placements (Meta, LinkedIn, GDN, YouTube 4K CTV, X, Pinterest, OOH 21:9 Ultra-Wide & 16:16 Mega Square LED Billboards).',
      'Zero Figma/Photoshop artboard drift — typography scale, padding, and contrast stay locked across every aspect ratio.',
      '100% client-side canvas export means unlimited A/B creative variants at $0 cloud rendering cost.',
      'Dramatically increases creative testing velocity for paid-media retainers without adding junior designer headcount.',
    ],
    timeSavings: {
      legacyWorkflow: '5–8 hours of manual Photoshop/Figma resizing, text refitting, and file naming across 20 ad & OOH billboard placements',
      v10Workflow: '5 minutes from single hero drop to organized 20-format campaign .ZIP',
      hoursSavedPerProject: '5–7 hours saved per campaign wave',
      agencyDollarValue: '$1,500–$3,000 billable ad pack',
    },
  },

  'mockup-composer': {
    overview:
      'Replaces bloated 1.5GB Photoshop Smart Object files with a real-time 4-corner perspective homography and curved arch billboard studio packed with 225 verified 100% blank 150MP/4K mockup surfaces synced live from /standard-mockup (Billboards, Architectural Walls, Executive Plaques & Device Screens), Time-of-Day LED lighting, and street-distance legibility testing. Built for brand studios, OOH buyers, and pitch teams.',
    howToUse: [
      'Select from 225 verified 100% blank Billboards, Architectural Walls, Executive Glass Plaques, and Device Screens (strictly zero pre-filled showcase ads) — or upload a real client street-location photograph.',
      'Drop your campaign artwork onto the surface, drag the 4 corner homography pins, and apply curved arch warp or glass specular sheen as needed.',
      'Switch between Daylight, Golden Hour, and Night Neon Backlit LED lighting modes to validate color vibrancy in every environment.',
      'Test 20m, 50m, 100m, and 60 km/h Drive-By OOH legibility with live contrast telemetry.',
      'Export clean sRGB 4K PNG/WebP composites or a white-label 3840×2160 4K Client Pitch Board with extracted HEX/RGB swatches.',
    ],
    advantages: [
      'Mathematically true 4-corner homography projection with zero Photoshop licensing or multi-gigabyte PSD downloads.',
      'Unique OOH legibility & 60 km/h drive-by simulation prevents unreadable roadside billboards before media spend locks.',
      'One-click 4K Architectural Client Pitch Board turns raw mockups into boardroom-closing executive presentations.',
      'Saves reusable .JSON scene configurations for instant multi-variant client pitches.',
    ],
    timeSavings: {
      legacyWorkflow: '3–5 hours searching stock PSDs, warping smart objects, color-matching night lighting, and building pitch decks',
      v10Workflow: '8–12 minutes for perspective-matched 4K composite + white-label 4K Pitch Board PNG',
      hoursSavedPerProject: '3–4 hours saved per OOH pitch',
      agencyDollarValue: '$1,200–$2,800 billable pitch deck',
    },
  },

  'prepress-preflight': {
    overview:
      'Prevents catastrophic $10,000+ print reprints caused by low effective DPI, missing bleed margins, or oversaturated CMYK Total Area Coverage (>300% TAC). Built for print production managers, packaging houses, and large-format OOH studios.',
    howToUse: [
      'Upload your high-resolution raster print artwork and choose a real-world format preset (Highway Mega-Billboard, City Light, Magazine Spread, Packaging, or custom dimensions).',
      'Inspect live effective DPI against optimal viewing distance and toggle Trim, Bleed, and Safe-Zone registration guides.',
      'Activate the pixel-level CMYK TAC >300% ink-saturation heatmap and Out-of-Gamut warning overlay to catch drying/smudging hazards.',
      'Export a press-ready crop-marked proof PNG alongside a formal Signed Pre-Press Preflight Certificate Vector PDF for the print house.',
    ],
    advantages: [
      'Per-pixel browser-side CMYK ink-coverage analysis catches print-house rejection triggers before files reach the press.',
      'Zero Acrobat Pro or PitStop Pro subscription required — runs instantaneously on any workstation.',
      'Signed Pre-Press Preflight Certificate PDF documents technical sign-off and protects the agency from reprint liability.',
      '100% local binary inspection keeps confidential client print campaigns off external preflight servers.',
    ],
    timeSavings: {
      legacyWorkflow: '2–4 hours of Acrobat/PitStop setup, manual DPI calculations, and back-and-forth with print vendors',
      v10Workflow: '4 minutes for full DPI, TAC >300% heatmap, crop-marked proof & Signed Preflight PDF',
      hoursSavedPerProject: '2–3.5 hours saved per print run',
      agencyDollarValue: '$800–$1,800 QA value (+$10k reprint protection)',
    },
  },

  'asset-cleanroom': {
    overview:
      'Transforms chaotic, mixed-aspect-ratio client asset folders into spotless, renamed, metadata-stripped sRGB master packs in seconds. Built for social media agencies, content production teams, and brand managers.',
    howToUse: [
      'Drag and drop an entire batch of mixed-aspect images or clips (or load built-in studio samples) into the local browser queue.',
      'Select your target deliverable aspect ratio (16:9, 21:9, 9:16, or 1:1) and pick Smart Center Crop, Frosted Ambient Blur Fill, or Studio Matte Frame.',
      'Configure clean standardized filename prefixes and quality/format settings for client delivery.',
      'Run 1-click batch re-encoding to strip 100% of residual EXIF/AI metadata and download a single organized cleanroom .ZIP.',
    ],
    advantages: [
      'Eliminates manual one-by-one cropping and renaming across dozens of campaign visuals.',
      'Frosted Ambient Blur Fill and Studio Matte Frame rescue horizontal assets for vertical 9:16 placements without awkward subject decapitation.',
      'Automatic sRGB canvas re-encoding eliminates hidden camera GPS and AI generation tags before public posting.',
      'Runs 100% locally in-browser with zero file upload caps or cloud transfer delays.',
    ],
    timeSavings: {
      legacyWorkflow: '2–4 hours of manual batch cropping, blur-background compositing, and metadata stripping in Photoshop',
      v10Workflow: '2–3 minutes for full batch reframing, renaming, EXIF scrubbing, and organized .ZIP export',
      hoursSavedPerProject: '2–3.5 hours saved per asset drop',
      agencyDollarValue: '$600–$1,200 operational savings per drop',
    },
  },

  'brand-book-engine': {
    overview:
      'Solves off-brand, inconsistent AI imagery by locking a client’s exact color-material DNA, optical camera rig, lighting recipe, and IP-safe guardrails across 70 commercial prompts — and packaging it into a standalone Client .HTML Prompt Generator. Built for brand agencies, creative directors, and AI art directors.',
    howToUse: [
      'Load one of 6 curated luxury Brand DNA presets or enter the client’s 4 custom brand HEX swatches (automatically translated into natural photographic materials with zero raw #HEX leaks).',
      'Lock the client’s Camera × Lens × Lighting rig and strict IP-safe negative guardrails.',
      'Switch seamlessly between Midjourney v7, Mystic 2.5, Flux Prose, SDXL, and GPT Image across all 70 commercial prompts in 7 luxury verticals.',
      'Export a standalone white-label Client .HTML Prompt Generator file, an Executive Brand Visual Bible Vector PDF, and .TXT/.JSON prompt vaults.',
    ],
    advantages: [
      'Eliminates the #1 AI art-direction flaw: raw #HEX codes leaking as text onto generated images — automatically translated into real tactile materials and light.',
      'Standalone Client .HTML Generator gives agencies a high-margin $1,500–$5,000 interactive deliverable clients can run offline forever.',
      'Includes a complete 70-prompt commercial English master vault engineered for luxury editorial consistency.',
      'Zero external LLM or SaaS costs — compile and export unlimited brand engines 100% inside the browser.',
    ],
    timeSavings: {
      legacyWorkflow: '15–25 hours of prompt R&D, style-guide documentation, and hand-building client prompt spreadsheets',
      v10Workflow: '15–20 minutes to lock brand DNA and export Client .HTML Engine + Brand Bible Vector PDF',
      hoursSavedPerProject: '15–24 hours saved per brand client',
      agencyDollarValue: '$2,500–$6,000 billable AI Brand System',
    },
  },

  'brand-book-studio': {
    overview:
      'Compresses two weeks of InDesign brand-guidelines layout into a 15-minute browser workflow complete with automatic CMYK/Pantone color translation, live WCAG 2.1 AA/AAA contrast matrices, and luxury plaque mockups. Built for identity designers, brand agencies, and founders.',
    howToUse: [
      'Upload the client’s transparent SVG/PNG logo (or generate a custom luxury geometric monogram crest) and enter brand positioning copy.',
      'Define 5 brand HEX swatches — the studio automatically computes RGB, CMYK, closest Pantone references, and the full WCAG 2.1 AA/AAA accessibility contrast matrix.',
      'Configure primary/secondary typography pairings, 1x/2x clear-space rules, Do/Don’t specimens, and inspect live Glass Plaque & Wall previews.',
      'Export the complete multi-page Executive Brand Book Vector PDF alongside copy-ready CSS variables and JSON developer design tokens.',
    ],
    advantages: [
      'Instant mathematically accurate WCAG 2.1 accessibility compliance and print CMYK/PMS conversion without third-party calculators.',
      'Bridges brand strategy and software engineering by exporting both a boardroom Vector PDF and production CSS/JSON tokens.',
      'White-label agency headers make every brand manual look like a $15,000 boutique identity studio handoff.',
      '100% browser-local workflow with instant iteration during live client workshops.',
    ],
    timeSavings: {
      legacyWorkflow: '20–35 hours of InDesign pagination, manual color-table conversion, WCAG testing, and token formatting',
      v10Workflow: '15–25 minutes for full multi-page Executive Brand Book Vector PDF + CSS/JSON tokens',
      hoursSavedPerProject: '20–32 hours saved per identity project',
      agencyDollarValue: '$3,500–$8,500 billable Brand Guidelines',
    },
  },

  'culinary-studio': {
    overview:
      'Replaces slow print-menu freelancers whenever executive chefs rotate seasonal tasting courses, sommelier pairings, allergen notices, or guest languages. Purpose-built for Michelin restaurants, luxury hotels, superyacht chefs, and hospitality agencies.',
    howToUse: [
      'Upload the venue crest, choose one of 3 fine-dining luxury palettes, and configure the 6 supported guest languages (EN/FR/IT/DE/ES/SR).',
      'Edit multi-course tasting menus, course pricing, sommelier wine pairings, allergen indicators, and editorial dish photography.',
      'Preview both the print-sheet typography layout and the instant mobile QR guest menu side by side.',
      'Export a press-ready multi-course Vector PDF menu plus a crisp scalable Vector QR code (.SVG) for brass table cards.',
    ],
    advantages: [
      'Updates seasonal menus in 5 minutes instead of waiting days for external graphic designers.',
      'Simultaneously generates print-ready Vector PDF menus and vector .SVG QR table codes from a single source of truth.',
      '6-language hospitality localization elevates international guest experience across hotels and superyachts.',
      'Zero monthly SaaS QR-menu fees — agencies can resell turnkey hospitality retainers at 90%+ margin.',
    ],
    timeSavings: {
      legacyWorkflow: '6–12 hours per seasonal menu update across print typesetting, translations, and mobile QR formatting',
      v10Workflow: '10–15 minutes for print-ready Vector PDF menu + scalable Vector QR .SVG',
      hoursSavedPerProject: '6–11 hours saved per menu cycle',
      agencyDollarValue: '$1,500–$3,500 hospitality menu system',
    },
  },

  'ux-audit-studio': {
    overview:
      'Transforms cold web-redesign pitches into data-backed boardroom sales conversations by pinpointing exact UX friction leaks and modeling monthly lost revenue. Built for UI/UX agencies, CRO consultants, and web design studios.',
    howToUse: [
      'Upload a prospect’s full-page website or SaaS screenshot (or load a curated sample) and input current traffic, conversion rate, and average order/lead value.',
      'Click directly on the interface to place numbered Critical Friction, High Impact, and Quick Win teardown pins with actionable remediation notes.',
      'Score the 6 weighted B2B CRO pillars to compute an objective Conversion Health Grade.',
      'Dial the live Revenue Lift ROI Simulator and export a boardroom-ready multi-page Executive UX Audit & Redesign Proposal Vector PDF.',
    ],
    advantages: [
      'Quantifies the exact dollar cost of a prospect’s broken UX — making a $15,000–$40,000 redesign fee look like a no-brainer ROI.',
      'Turns visual teardown pins into a structured, white-labeled consulting dossier in under 15 minutes.',
      '100% browser-native with zero Loom/Figma/Deck tool hopping required during agency outbound sprints.',
      'Helps agencies close high-ticket retainer discovery engagements on the very first pitch call.',
    ],
    timeSavings: {
      legacyWorkflow: '6–10 hours screenshotting, annotating in Figma, building ROI spreadsheets, and formatting pitch PDFs',
      v10Workflow: '15–20 minutes for annotated pin teardown, 6-pillar scorecard, ROI model & Proposal Vector PDF',
      hoursSavedPerProject: '6–9 hours saved per sales pitch',
      agencyDollarValue: '$2,000–$5,000 paid UX Audit / Pitch tool',
    },
  },

  'before-after-studio': {
    overview:
      'Eliminates blurry email attachments and vague revision feedback by proving retouching, CGI, architectural, and UI redesign upgrades down to every individual pixel. Built for commercial retouchers, CGI studios, and redesign agencies.',
    howToUse: [
      'Upload your Before and After master visuals (or inspect the pre-loaded luxury retouching pair) on the interactive comparison stage.',
      'Switch between Horizontal Curtain, Vertical Curtain, Onion-Skin fade, and Pixel-Difference Thermal Heatmap modes.',
      'Engage the synchronized 2×/4× precision inspection loupe and drop numbered callout pins highlighting key retouching improvements.',
      'Export a stamped 4K comparison proof PNG, a Client Sign-Off PDF, or a standalone interactive HTML slider widget for case-study portfolios.',
    ],
    advantages: [
      'Pixel-Difference Thermal Heatmap proves every subtle micro-retouching adjustment objectively.',
      'Standalone HTML slider export embeds straight into agency portfolios, Notion case studies, and client decks with zero external dependencies.',
      '100% client-side image rendering keeps unreleased luxury campaigns strictly confidential.',
      'Speeds up client visual approvals and demonstrates unmistakable craft value to justify premium creative rates.',
    ],
    timeSavings: {
      legacyWorkflow: '2–3 hours building manual split-screen PSDs, annotated PDF slides, and custom portfolio slider code',
      v10Workflow: '5 minutes for 4K comparison proof, Sign-Off PDF, and standalone interactive HTML slider',
      hoursSavedPerProject: '2–2.5 hours saved per delivery',
      agencyDollarValue: '$750–$1,500 proof & case-study asset',
    },
  },

  'client-vault': {
    overview:
      'Protects agency cash flow by stopping clients from walking away with final production masters before invoices are paid, while replacing messy email threads with private PIN-gated review rooms. Built for creative directors, production houses, and boutique agencies.',
    howToUse: [
      'Test immediately in the zero-sign-in preview zone or create a private branded Client Vault Room with project metadata and invoice status.',
      'Upload campaign proofs and share the private review link alongside its separate access PIN with client stakeholders.',
      'Collect pinned visual review notes, version history, and formal approval timestamps inside one organized room.',
      'Keep full-resolution masters locked during review; flip the invoice flag to PAID to unlock commercial delivery links from the same vault.',
    ],
    advantages: [
      'Invoice-gated delivery eliminates chasing late final payments after assets are already published.',
      'Replaces fragmented email/WhatsApp/WeTransfer links with a cohesive luxury client portal experience.',
      'Zero per-seat SaaS fees unlike enterprise client-portal tools charging $150–$400/month.',
      'Preserves a timestamped approval and revision audit trail for every deliverable.',
    ],
    timeSavings: {
      legacyWorkflow: '3–5 hours per project chasing email approvals, re-uploading WeTransfer links, and following up on final invoices',
      v10Workflow: '5 minutes to launch a PIN-gated review room with invoice-locked commercial release',
      hoursSavedPerProject: '3–4.5 hours saved per client project',
      agencyDollarValue: 'Protects 100% of final invoice collections',
    },
  },

  'agency-pitch-deck': {
    overview:
      'Closes high-ticket B2B agency retainers faster by unifying 3-tier Good/Better/Best pricing, client-toggleable add-ons, live shareable `?proposal=` deal rooms, handwritten Canvas e-Signatures, and instant Executed Contract & Pro-Forma Invoice PDFs. Built for agency founders and account executives.',
    howToUse: [
      'Configure your White-Label Agency header, 3-Tier packages (Essential / Pro / Enterprise), optional add-ons, currency (USD/EUR/GBP/CHF), and milestone split.',
      'Add ROI payback math and visual moodboard tiles so decision-makers see financial upside alongside creative direction.',
      'Publish the live shareable `?proposal=V10-PROP-XXXX` Client Deal Room URL (or click Preview Client View) for interactive tier selection.',
      'Capture the client’s handwritten HTML5 Canvas e-Signature to lock the Firestore contract serial (`V10-CNTR-XXXX`) and export the Executed Contract & Pro-Forma Invoice Vector PDF.',
    ],
    advantages: [
      'Replaces PandaDoc, Proposify, and DocuSign ($120–$300/mo) with one zero-fee white-label closing room.',
      'Interactive 3-tier + toggleable add-on architecture consistently lifts average agency deal size by 25–40%.',
      'Instant Canvas e-Signature + Firestore lock removes friction between "looks great" and a signed deposit invoice.',
      'Multi-currency support (USD/EUR/GBP/CHF) serves US, UK, EU, and Swiss enterprise clients seamlessly.',
    ],
    timeSavings: {
      legacyWorkflow: '5–8 hours drafting Word/Keynote proposals, separate pricing tables, DocuSign envelopes, and deposit invoices',
      v10Workflow: '12–18 minutes from brief to live interactive ?proposal= Deal Room + Executed Contract PDF',
      hoursSavedPerProject: '5–7 hours saved per B2B proposal',
      agencyDollarValue: 'Closes $5,000–$50,000+ agency retainers',
    },
  },

  'scope-gatekeeper': {
    overview:
      'Stops unpaid "just one tiny extra tweak" requests that quietly erode 20–40% of agency net profit on fixed-fee projects by enforcing visual revision token caps and instant Rush-multiplied Change Orders. Built for creative agencies, web studios, and retainer account managers.',
    howToUse: [
      'Configure your White-Label Agency header, project currency (USD/EUR/GBP/CHF), and contracted revision token allowance.',
      'Mark consumed revision rounds — once tokens hit zero, the studio automatically engages the formal OUT-OF-SCOPE LOCK ACTIVE state.',
      'Itemize every additional client request with role hours, hourly rates, and Rush Turnaround Multipliers (1.0× Standard to 2.0× Emergency Weekend).',
      'Export a formal, white-labeled Change-Order Addendum Vector PDF with itemized fees and client authorization sign-off block before starting extra work.',
    ],
    advantages: [
      'Removes awkward emotional money conversations by presenting objective, contract-anchored revision token tracking.',
      'Captures billable Rush SLA premiums (1.25×–2.0×) automatically instead of absorbing weekend overtime for free.',
      'Generates a clean legal Change-Order Addendum PDF in 60 seconds so work never stalls waiting on ops paperwork.',
      'Pays for the entire V10 suite on the very first recovered out-of-scope change order.',
    ],
    timeSavings: {
      legacyWorkflow: '2–3 hours writing diplomatic scope emails, recalculating hours, and formatting manual contract addendums',
      v10Workflow: '3 minutes to lock tokens, apply Rush multipliers, and export a signed Change-Order Vector PDF',
      hoursSavedPerProject: '2–3 hours + 15–30% recovered project margin',
      agencyDollarValue: '$1,500–$6,000 recovered scope revenue/project',
    },
  },

  'onboarding-validator': {
    overview:
      'Eliminates costly kickoff delays caused by low-resolution client logos, fake-transparent JPEGs, missing color specs, and disorganized kickoff folders. Built for account managers, creative producers, and brand onboarding leads.',
    howToUse: [
      'Drop client kickoff logos, campaign photography, and print masters (or inspect the pre-loaded demo batch) into the local browser intake gate.',
      'Review automated pass/fail grades (VERIFIED MASTER / WARNING / REJECTED) across 300 DPI print readiness, PNG/SVG alpha transparency, aspect ratio, and EXIF presence.',
      'Inspect auto-extracted dominant brand HEX/RGB/CMYK palettes and auto-generated remediation notes for any rejected files.',
      'Export a clean, organized Validated Intake .ZIP alongside a formal Client Onboarding Asset Audit Certificate Vector PDF.',
    ],
    advantages: [
      'Catches unusable client files on Day 1 instead of discovering pixelated logos two hours before a print deadline.',
      'Automated brand HEX/RGB/CMYK extraction gives designers an instant color sheet even when clients have no brand book.',
      '100% browser-local inspection ensures zero NDA kickoff files touch third-party intake SaaS servers.',
      'Positions your agency as disciplined and enterprise-grade from the very first onboarding touchpoint.',
    ],
    timeSavings: {
      legacyWorkflow: '3–5 hours manually opening client files in Photoshop/Illustrator, checking DPI/alpha, and emailing fix lists',
      v10Workflow: '4 minutes for full automated intake QA, palette extraction, Clean Intake .ZIP & Audit PDF',
      hoursSavedPerProject: '3–4.5 hours saved per client kickoff',
      agencyDollarValue: '$900–$1,800 onboarding efficiency value',
    },
  },

  'retainer-roi-studio': {
    overview:
      'Converts raw Meta, Google Ads, LinkedIn, and Shopify CSV exports into executive boardroom Monthly Retainer PDFs in 60 seconds — making monthly client renewals effortless. Built for performance agencies, media buyers, and account directors.',
    howToUse: [
      'Drop any Meta, Google, LinkedIn, or Shopify CSV/JSON performance export (or load the pre-built multi-channel luxury dataset) 100% locally in your browser.',
      'Verify auto-mapped Spend, Revenue, Blended ROAS, CPA/CPL, CTR, and Month-over-Month Lift KPIs plus visual performance charts.',
      'Attach Top Performing Creative Winners so executives immediately connect ad creative craft to revenue outcomes.',
      'Run the interactive Next-Month Budget Scaling Simulator and export a White-Label Boardroom Monthly Vector PDF.',
    ],
    advantages: [
      'Replaces fragile $150–$400/mo Looker/Supermetrics dashboards with crisp, CFO-ready executive PDF reports.',
      '100% client-side CSV parsing — sensitive client ad-spend and revenue numbers never leave your laptop.',
      'Built-in Budget Scaling Simulator helps agencies upsell higher monthly media budgets and larger management retainers.',
      'White-label agency cover branding elevates monthly reporting into a signature retention asset.',
    ],
    timeSavings: {
      legacyWorkflow: '4–6 hours per client every month cleaning CSVs, taking chart screenshots, and building Google Slides decks',
      v10Workflow: '3–5 minutes from CSV drop to polished White-Label Boardroom Vector PDF',
      hoursSavedPerProject: '4–5.5 hours saved per client / month',
      agencyDollarValue: 'Protects $3,000–$15,000/mo agency retainers',
    },
  },

  'ip-clearance-dossier': {
    overview:
      'Safeguards enterprise legal procurement sign-off by forensically scanning campaign visuals for residual EXIF and PNG AI-workflow chunks, generating Web Crypto SHA-256 hashes, sanitizing pixels to clean sRGB, and issuing a Signed IP Clearance Dossier. Built for enterprise agencies, legal compliance teams, and AI creative studios.',
    howToUse: [
      'Upload your final campaign asset batch (or inspect the built-in sample batch) for browser-local binary metadata inspection.',
      'Audit detected EXIF, XMP, and PNG tEXt/iTXt AI prompt/workflow chunks alongside genuine Web Crypto SHA-256 file fingerprints.',
      'Trigger 1-click clean sRGB pixel sanitization to purge residual metadata chunks across the entire batch.',
      'Export the legal-ready Signed Commercial IP & Brand-Safety Clearance Dossier Vector PDF alongside the 100% sanitized master .ZIP.',
    ],
    advantages: [
      'Satisfies Fortune 500 procurement and legal brand-safety questionnaires in minutes with verifiable SHA-256 cryptographic hashes.',
      'Eliminates accidental leaks of confidential agency prompt engineering or unapproved third-party software tags.',
      '100% local Web Crypto API execution guarantees zero cloud exposure for unreleased brand campaigns.',
      'Differentiates your agency from amateur freelancers who hand over raw unverified AI PNGs.',
    ],
    timeSavings: {
      legacyWorkflow: '3–5 hours running command-line ExifTool scripts, manual hashing, and drafting compliance certificates in Word',
      v10Workflow: '4 minutes for full binary audit, sRGB sanitization, Sanitized .ZIP & Signed IP Dossier PDF',
      hoursSavedPerProject: '3–4.5 hours saved per enterprise handoff',
      agencyDollarValue: '$1,500–$3,500 enterprise compliance deliverable',
    },
  },

  'campaign-localizer': {
    overview:
      'Catches broken German/French/Polish +30–45% headline overflow and flipped Arabic RTL alignment across 16 global markets before launching international ad campaigns. Built for global brand teams, performance agencies, and localization managers.',
    howToUse: [
      'Upload your hero campaign visual (or select a luxury sample), enter the master English headline/CTA, and set your base retail price.',
      'Inspect live simultaneously rendered banners across all 16 markets (US, UK, DE, FR, IT, ES, NL, CH, AE-AR RTL, JP, CN, KR, PT-BR, PL, SE, SR) with live currency formatting.',
      'Monitor the automated +30–45% Typography Overflow Stress Meter and refine localized copy or font sizing inline wherever warnings appear.',
      'Export all 16 localized market banners inside a single organized .ZIP alongside a Localization QA Sign-Off Vector PDF.',
    ],
    advantages: [
      'True right-to-left (RTL) Arabic mirror layout testing alongside European text-expansion stress alerts.',
      'Automatic regional currency formatting eliminates costly pricing typos across international storefronts.',
      'Compresses multi-country campaign localization from days of manual Figma duplication into a single 10-minute session.',
      '100% browser-local canvas rendering with unlimited international market revisions at $0 API cost.',
    ],
    timeSavings: {
      legacyWorkflow: '8–14 hours manually duplicating 16 language artboards, fixing German overflow, and mirroring Arabic layouts',
      v10Workflow: '10–15 minutes for 16-market live QA, 16-Banner Localized .ZIP & Localization QA PDF',
      hoursSavedPerProject: '8–13 hours saved per global launch',
      agencyDollarValue: '$2,500–$6,000 global localization pack',
    },
  },

  'sow-profit-architect': {
    overview:
      'Prevents agencies from underpricing complex retainers and fixed-fee builds by enforcing a live 40–75% Net Profit Margin Guard across team roles, internal cost, overhead, Rush/IP multipliers, and protective legal clauses. Built for agency owners, COOs, and operations directors.',
    howToUse: [
      'Add delivery team roles, estimated hours, internal hourly cost, billable client rate, and agency overhead percentage.',
      'Watch the live Net Profit Margin Guard alert immediately if blended project margin dips below your 40–75% agency target.',
      'Apply Rush SLA, Commercial IP Buyout, Source-Code Delivery, and Market Exclusivity multipliers plus 50/30/20 payment milestones.',
      'Toggle the 5 protective B2B legal clauses (Kill Fee, Revision Cap, Late Payment Pause, IP Transfer Upon Settlement, Liability Cap) and export a Ready-to-Sign Multi-Page SOW & MSA Vector PDF.',
    ],
    advantages: [
      'Exposes hidden delivery overhead before a proposal goes out — preventing unprofitable "prestige" projects.',
      'Translates complex IP buyouts, rush fees, and exclusivity terms into clean, indisputable line-item multipliers.',
      'Generates a boardroom-ready multi-page Statement of Work Vector PDF without waiting days on legal/finance templates.',
      'Protects agency cash flow with enforceable milestone schedules and kill-fee clauses baked into every contract.',
    ],
    timeSavings: {
      legacyWorkflow: '4–6 hours building margin spreadsheets in Excel and manually editing Word SOW/MSA templates',
      v10Workflow: '10 minutes for live net-margin verification and Ready-to-Sign Multi-Page SOW & MSA Vector PDF',
      hoursSavedPerProject: '4–5.5 hours + 15–25% protected net margin',
      agencyDollarValue: 'Protects $5,000–$30,000+ net profit per SOW',
    },
  },

  'packaging-dieline-studio': {
    overview:
      'Replaces slow structural CAD freelancers and error-prone Illustrator die-line setups with a parametric millimeter packaging generator and real-time 24K Gold Foil / Spot-UV light sweep simulator. Built for luxury packaging agencies, fragrance houses, horology brands, and print production teams.',
    howToUse: [
      'Select one of 5 commercial structural packaging templates (Tuck-End Perfume Carton, Rigid Magnetic Gift Box, Wrap-Around Cosmetic Label, Boutique Shopping Bag, or Horology Slide-Sleeve Box).',
      'Dial exact Width × Height × Depth (mm), 3mm or 5mm outer bleed, and board caliper thickness — flat sheet size and fold allowances recalculate parametrically.',
      'Drop in brand artwork from your computer or the V10 Archive, set brand foil typography/monogram, and switch between 24K Gold, Platinum Silver, Rose-Gold Foil, and Raised Spot-UV.',
      'Inspect the animated specular light-sweep simulator and verify color-coded Cut, Fold/Crease, Bleed, and Glue Flap zones on the 2D Pre-Press Vector Canvas.',
      'Export a press-ready Vector Die-Line Spec PDF, a separated multi-layer Pre-Press .SVG (Cut/Fold/Bleed/Glue groups), and a 3840×2160 4K Presentation Board PNG.',
    ],
    advantages: [
      'Parametric millimeter geometry with board-caliper compensation eliminates manual CAD folding miscalculations.',
      'Separated Pre-Press .SVG layer groups (`CUT_LINES`, `FOLD_CREASES`, `BLEED`, `GLUE_FLAP`, `FOIL_STAMP_ZONE`) drop directly into Illustrator and print-house RIP workflows.',
      'Real-time 24K Gold / Silver / Rose-Gold Foil & Spot-UV light-sweep preview helps luxury clients approve premium finishes on the first pitch.',
      '100% browser-local structural generation keeps unreleased fragrance, spirits, and horology packaging under strict NDA.',
    ],
    timeSavings: {
      legacyWorkflow: '8–16 hours commissioning structural CAD die-lines, adjusting caliper bleed, and rendering foil finish mockups',
      v10Workflow: '10–15 minutes for parametric .SVG die-line, Vector Spec PDF, and 4K Foil Presentation Board',
      hoursSavedPerProject: '8–15 hours saved per packaging SKU',
      agencyDollarValue: '$2,500–$6,500 billable structural packaging spec',
    },
  },

  'storyboard-animatic-studio': {
    overview:
      'Turns static creative decks into 60FPS live-motion commercial animatics with SMPTE timecode, broadcast runtime lock (15s/30s/60s), and auto-compiled multi-model AI video prompts (Runway Gen-4, Google Veo, Kling 4.0, Luma). Built for commercial directors, video agencies, and AI film producers.',
    howToUse: [
      'Start from the pre-loaded 6-shot luxury commercial spot (or build up to 12 custom shots) and select 2.39:1 CinemaScope, 16:9 Broadcast, or 9:16 Reels aspect ratio.',
      'Assign camera choreography (`Slow Dolly-In`, `Pull-Back Reveal`, `Orbital 360`, `Crane Rise`, `Macro Rack-Focus`, `Static Tripod`), cinema lens, duration, VO subtitle, SFX cue, and shot artwork.',
      'Play the 60FPS HTML5 Canvas Live Animatic Monitor to verify pacing, camera motion interpolation, SMPTE timecode, and exact 15s/30s/60s broadcast runtime compliance.',
      'Copy auto-compiled IP-safe motion prompts tailored for Runway Gen-4, Google Veo, Kling 4.0, and Luma with strict zero-text/zero-logo guardrails.',
      'Export a multi-page Director’s Treatment & Storyboard Vector PDF, a 3840×2160 4K Contact Sheet PNG, and a complete fflate Production .ZIP (PNG frames + prompts .txt + re-importable .json).',
    ],
    advantages: [
      'Live 60FPS Canvas Animatic sells commercial vision 5× faster than flat storyboard PDFs without opening Premiere or After Effects.',
      'Multi-model prompt compiler eliminates hours of hand-rewriting camera directives across Runway, Veo, Kling, and Luma.',
      'Strict commercial zero-text/zero-logo prompt guardrails protect paid AI video generation budgets from ruined renders.',
      'Re-importable `.JSON` project archives let production teams iterate across client review rounds with $0 cloud render fees.',
    ],
    timeSavings: {
      legacyWorkflow: '12–20 hours building Keynote treatments, cutting Premiere animatics, and authoring multi-model AI video prompts',
      v10Workflow: '20–30 minutes for 60FPS animatic preview, Director Treatment PDF, 4K Contact Sheet & Production .ZIP',
      hoursSavedPerProject: '12–18 hours saved per commercial pitch',
      agencyDollarValue: '$3,500–$9,000 billable commercial treatment',
    },
  },

  'client-proofing-room': {
    overview:
      'Replaces $80/seat Frame.io and Ziflow subscriptions with a white-label visual proofing and handwritten sign-off room combining A/B Split Wipe, 4× Pixel Magnifier Loupe, spatial numbered revision pins, shareable `?proof=` URLs, and locked approval certificates. Built for creative agencies, retouchers, and brand production teams.',
    howToUse: [
      'Upload Version 1 and Version 2 master proofs (or inspect the pre-loaded luxury A/B visual pair) and switch between Single Master, A/B Split Wipe, and Side-by-Side modes.',
      'Toggle the 4× Pixel Magnifier Loupe to inspect micro-retouching, edge sharpness, and typography alignment at 400% zoom.',
      'Click directly on the proof stage to place spatial `(x%, y%)` numbered Revision Pins with category, priority, and `Open / Resolved / Approved` tracking.',
      'Click Share to publish a live `?proof=V10-PRF-XXXX` Client Proof Room URL (with Firestore + URL hash snapshot + local fallback) and test via Preview Client Room.',
      'Capture the client’s handwritten HTML5 Canvas Approval Sign-Off (`V10-APPR-XXXX`) and export the Production Sign-Off & Revision Certificate Vector PDF + 4K Annotated Revision Board PNG.',
    ],
    advantages: [
      'Formal handwritten Canvas signature (`V10-APPR-XXXX`) creates an indisputable legal record of final creative approval before print or launch.',
      'Shareable `?proof=` room works seamlessly across agencies and enterprise clients without forcing clients to create software accounts.',
      'Combines pixel-level 4× loupe QA, A/B split proofing, and numbered spatial pin ledgers in one cohesive dark-obsidian interface.',
      'Zero recurring per-seat SaaS costs — deploy white-label client proofing across unlimited active accounts.',
    ],
    timeSavings: {
      legacyWorkflow: '4–6 hours per campaign reconciling vague email feedback, screenshots, and verbal sign-offs across stakeholders',
      v10Workflow: '5 minutes to publish a live ?proof= room, track spatial pins, and lock a Signed Approval Certificate PDF',
      hoursSavedPerProject: '4–5.5 hours saved + zero miscommunication reprints',
      agencyDollarValue: '$1,500–$3,000/yr SaaS replacement + legal sign-off',
    },
  },

  'ip-provenance-vault': {
    overview:
      'Scans and losslessly scrubs 1–50+ PNG, JPEG, and WebP masters locally in your browser — stripping PNG `tEXt/iTXt/zTXt/eXIf` AI prompt leaks and JPEG EXIF/GPS data at full native pixel resolution, embedding clean Agency Copyright headers, and sealing genuine Web Crypto `SHA-256` provenance certificates. Built for enterprise creative agencies, AI art studios, and brand-safety officers.',
    howToUse: [
      'Inspect the pre-loaded sample PNG (with embedded mock AI prompt chunks) or drag and drop 1–50+ PNG, JPEG, and WebP production files into the local vault.',
      'Audit every detected binary chunk (`tEXt`, `iTXt`, `zTXt`, `eXIf`, JPEG `APP1/EXIF/GPS`, WebP `EXIF/XMP`) alongside each file’s Pre-Scrub Web Crypto SHA-256 digest.',
      'Enter Client Assignee, Commercial License ID, and toggle clean Agency Copyright / IPTC Rights embedding if desired.',
      'Run 1-click Full-Resolution Binary Scrubbing to purge 100% of AI prompt & GPS leaks without degrading pixel quality and generate verified Post-Scrub SHA-256 digests.',
      'Export the fflate Scrubbed Masters `.ZIP` (cleaned full-res files + `SHA256_Provenance_Manifest.json`/`.txt`) and the IP-Safe Metadata Clearance & SHA-256 Certificate Vector PDF.',
    ],
    advantages: [
      'Binary-level PNG chunk stripping and lossless JPEG SOS preservation maintain 100% original pixel fidelity — zero recompression artifacts.',
      'Genuine browser Web Crypto `crypto.subtle.digest("SHA-256")` creates tamper-evident cryptographic provenance for both pre- and post-scrub masters.',
      '100% client-side execution guarantees confidential client campaigns and agency prompt IP never touch external servers.',
      'Delivers enterprise legal teams an audit-ready SHA-256 Clearance Certificate PDF and machine-readable JSON manifest in one click.',
    ],
    timeSavings: {
      legacyWorkflow: '3–5 hours writing ExifTool CLI batch scripts, auditing PNG chunks manually, and compiling SHA-256 legal manifests',
      v10Workflow: '2 minutes to batch-scan, losslessly scrub 50+ files, and export Clean Masters .ZIP + SHA-256 Certificate PDF',
      hoursSavedPerProject: '3–4.5 hours saved per campaign delivery',
      agencyDollarValue: '$1,500–$4,000 enterprise IP clearance assurance',
    },
  },
};

export function getStudioPlaybook(studioId) {
  return STUDIO_PLAYBOOKS[studioId] || null;
}
