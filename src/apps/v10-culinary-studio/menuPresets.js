export const CULINARY_PALETTES = {
  ivory: {
    id: 'ivory',
    name: 'Sunlit Ivory',
    bg: '#F8F4EC',
    card: '#FFFFFF',
    border: '#D9CBB5',
    ink: '#1E1B18',
    muted: '#6B6054',
    accent: '#9E7432',
    badgeBg: '#F1E8D8',
  },
  slate: {
    id: 'slate',
    name: 'Michelin Slate',
    bg: '#111419',
    card: '#181C23',
    border: '#2D3442',
    ink: '#F4F1EA',
    muted: '#9AA3B2',
    accent: '#D9B66B',
    badgeBg: '#232934',
  },
  orangerie: {
    id: 'orangerie',
    name: 'Gold Orangerie',
    bg: '#0E1F1A',
    card: '#132922',
    border: '#315346',
    ink: '#FBF7EE',
    muted: '#B3C6BC',
    accent: '#E2BE74',
    badgeBg: '#1A382F',
  },
};

export const LANGUAGES = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'fr', label: 'FR', full: 'Français' },
  { code: 'it', label: 'IT', full: 'Italiano' },
  { code: 'de', label: 'DE', full: 'Deutsch' },
  { code: 'es', label: 'ES', full: 'Español' },
];

export const CURRENCY_OPTIONS = [
  { value: '€', label: '€ EUR' },
  { value: '$', label: '$ USD' },
  { value: '£', label: '£ GBP' },
  { value: 'CHF ', label: 'CHF' },
  { value: 'RSD ', label: 'RSD' },
  { value: 'AED ', label: 'AED' },
];

export const UI_STRINGS = {
  en: {
    tastingMenu: 'Chef’s Tasting Menu',
    sommelierPairing: 'Sommelier Pairing',
    perGuest: 'per guest',
    pairingAddOn: 'Wine Pairing',
    allergenKey: 'Allergen & Dietary Key',
    serviceNote: 'Menu subject to seasonal provenance. Please inform our Maître d’ of any dietary requirements.',
    executiveChef: 'Executive Chef',
    headSommelier: 'Head Sommelier',
    scanMobile: 'Scan for Live Mobile Tasting Menu',
    introDefault: 'A seasonal gastronomic progression celebrating rare provenance, artisanal technique, and cellar vintages.',
  },
  fr: {
    tastingMenu: 'Menu Dégustation du Chef',
    sommelierPairing: 'Accord Mets & Vins',
    perGuest: 'par convive',
    pairingAddOn: 'Accord Sommelier',
    allergenKey: 'Allergènes & Régimes',
    serviceNote: 'Menu élaboré selon les arrivages du jour. Merci de signaler toute allergie à notre Maître d’Hôtel.',
    executiveChef: 'Chef Exécutif',
    headSommelier: 'Chef Sommelier',
    scanMobile: 'Scanner pour le Menu Mobile',
    introDefault: 'Un parcours gastronomique de saison mettant à l’honneur les plus beaux terroirs et grands millésimes.',
  },
  it: {
    tastingMenu: 'Menu Degustazione dello Chef',
    sommelierPairing: 'Abbinamento Vini',
    perGuest: 'per ospite',
    pairingAddOn: 'Abbinamento Vini',
    allergenKey: 'Legenda Allergeni e Diete',
    serviceNote: 'Il menu varia secondo la stagionalità delle materie prime. Si prega di segnalare al Maître eventuali allergie o intolleranze.',
    executiveChef: 'Chef Esecutivo',
    headSommelier: 'Capo Sommelier',
    scanMobile: 'Scansiona per il Menu Digitale Mobile',
    introDefault: 'Un percorso gastronomico stagionale dedicato alle eccellenze del territorio e alle grandi annate di cantina.',
  },
  de: {
    tastingMenu: 'Degustationsmenü des Küchenchefs',
    sommelierPairing: 'Sommelier-Weinbegleitung',
    perGuest: 'pro Gast',
    pairingAddOn: 'Weinbegleitung',
    allergenKey: 'Allergene & Ernährungsweise',
    serviceNote: 'Saisonale Änderungen vorbehalten. Bitte informieren Sie unseren Maître über Unverträglichkeiten.',
    executiveChef: 'Küchenchef',
    headSommelier: 'Chef-Sommelier',
    scanMobile: 'Scannen für Mobiles Menü',
    introDefault: 'Eine saisonale kulinarische Reise rund um erlesene Herkunft, Handwerkskunst und gereifte Jahrgänge.',
  },
  es: {
    tastingMenu: 'Menú Degustación del Chef',
    sommelierPairing: 'Maridaje del Sumiller',
    perGuest: 'por comensal',
    pairingAddOn: 'Maridaje de Vinos',
    allergenKey: 'Alérgenos y Notas Dietéticas',
    serviceNote: 'Menú sujeto a productos de temporada. Informe a nuestro Maître sobre cualquier alergia.',
    executiveChef: 'Chef Ejecutivo',
    headSommelier: 'Sumiller Principal',
    scanMobile: 'Escanear Menú Móvil',
    introDefault: 'Un recorrido gastronómico de temporada que celebra el producto de origen y las grandes añadas de bodega.',
  },
};

export const ALLERGENS = [
  {
    code: 'GF',
    label: 'Gluten-Free',
    i18n: { en: 'Gluten-Free', fr: 'Sans Gluten', it: 'Senza Glutine', de: 'Glutenfrei', es: 'Sin Gluten' },
  },
  {
    code: 'V',
    label: 'Vegetarian',
    i18n: { en: 'Vegetarian', fr: 'Végétarien', it: 'Vegetariano', de: 'Vegetarisch', es: 'Vegetariano' },
  },
  {
    code: 'VG',
    label: 'Vegan',
    i18n: { en: 'Vegan', fr: 'Végan', it: 'Vegano', de: 'Vegan', es: 'Vegano' },
  },
  {
    code: 'DF',
    label: 'Dairy-Free',
    i18n: { en: 'Dairy-Free', fr: 'Sans Lactose', it: 'Senza Lattosio', de: 'Laktosefrei', es: 'Sin Lácteos' },
  },
  {
    code: 'N',
    label: 'Tree Nuts',
    i18n: { en: 'Tree Nuts', fr: 'Fruits à Coque', it: 'Frutta a Guscio', de: 'Schalenfrüchte', es: 'Frutos Secos' },
  },
  {
    code: 'SF',
    label: 'Shellfish',
    i18n: { en: 'Shellfish', fr: 'Crustacés', it: 'Crostacei', de: 'Krustentiere', es: 'Mariscos' },
  },
  {
    code: 'S',
    label: 'Sulfites',
    i18n: { en: 'Sulfites', fr: 'Sulfites', it: 'Solfiti', de: 'Sulfite', es: 'Sulfitos' },
  },
  {
    code: 'C',
    label: 'Caviar',
    i18n: { en: 'Caviar', fr: 'Caviar', it: 'Caviale', de: 'Kaviar', es: 'Caviar' },
  },
];

export function getAllergenLabel(code, lang = 'en') {
  const match = ALLERGENS.find((a) => a.code === code);
  if (!match) return code;
  return match.i18n?.[lang] || match.label || code;
}

// 14 verified local culinary & gourmet images from public/ (strictly clean dish & dessert photos)
export const BUILTIN_DISH_PHOTOS = [
  { label: 'Gastronomy 01', url: '/v8_hrana/h_1.webp', group: 'Dishes' },
  { label: 'Gastronomy 02', url: '/v8_hrana/h_2.webp', group: 'Dishes' },
  { label: 'Gastronomy 03', url: '/v8_hrana/h_3.webp', group: 'Dishes' },
  { label: 'Gastronomy 04', url: '/v8_hrana/h_4.webp', group: 'Dishes' },
  { label: 'Gastronomy 05', url: '/v8_hrana/h_5.webp', group: 'Dishes' },
  { label: 'Gastronomy 06', url: '/v8_hrana/h_6.webp', group: 'Dishes' },
  { label: 'Gastronomy 07', url: '/v8_hrana/h_7.webp', group: 'Dishes' },
  { label: 'Gastronomy 08', url: '/v8_hrana/h_8.webp', group: 'Dishes' },
  { label: 'Gastronomy 09', url: '/v8_hrana/h_9.webp', group: 'Dishes' },
  { label: 'Gastronomy 10', url: '/v8_hrana/h_10.webp', group: 'Dishes' },
  { label: 'Citrus Sorbet I', url: '/ice-fruit/ifs_1.webp', group: 'Desserts' },
  { label: 'Botanical Ice II', url: '/ice-fruit/ifs_2.webp', group: 'Desserts' },
  { label: 'Artisanal Fruit III', url: '/ice-fruit/ifs_3.webp', group: 'Desserts' },
  { label: 'Blood Orange Study', url: '/orange.webp', group: 'Desserts' },
];

const mkI18n = ({ en, fr, it, de, es }) => ({
  en: { title: en[0], desc: en[1] },
  fr: { title: fr[0], desc: fr[1] },
  it: { title: it[0], desc: it[1] },
  de: { title: de[0], desc: de[1] },
  es: { title: es[0], desc: es[1] },
});

export function createNewCourse(num = 1, { blank = false } = {}) {
  const defaultPhoto = blank ? '' : BUILTIN_DISH_PHOTOS[(num - 1) % BUILTIN_DISH_PHOTOS.length].url;
  const tag = blank
    ? num === 1
      ? 'STARTER'
      : num === 2
      ? 'MAIN COURSE'
      : `COURSE ${num}`
    : `${num} · SIGNATURE COURSE`;

  const emptyPair = {
    title: blank ? (num === 1 ? 'Your Signature Starter' : 'Your Main Dish Name') : 'New Seasonal Tasting Creation',
    desc: blank
      ? 'Write your dish description, key ingredients, preparation style, or provenance here.'
      : 'Describe key artisanal ingredients, provenance, and culinary finish.',
  };

  return {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    courseTag: tag,
    photo: defaultPhoto,
    price: blank ? '' : '',
    wine: blank ? '' : 'Sommelier Reserve Vintage Pairing',
    showWine: !blank,
    allergens: blank ? [] : ['GF'],
    editedLangs: blank ? { title: ['en'], desc: ['en'] } : { title: [], desc: [] },
    i18n: blank
      ? {
          en: { ...emptyPair },
          fr: { ...emptyPair },
          it: { ...emptyPair },
          de: { ...emptyPair },
          es: { ...emptyPair },
        }
      : {
          en: {
            title: 'New Seasonal Tasting Creation',
            desc: 'Describe key artisanal ingredients, provenance, and culinary finish.',
          },
          fr: {
            title: 'Nouvelle Création de Saison',
            desc: 'Décrivez les ingrédients d’exception, la provenance et la finition du Chef.',
          },
          it: {
            title: 'Nuova Creazione Stagionale',
            desc: 'Descrivi le materie prime artigianali, la provenienza e il tocco finale dello Chef.',
          },
          de: {
            title: 'Neue Saisonale Kreation',
            desc: 'Beschreiben Sie erlesene Zutaten, Herkunft und die Handschrift des Küchenchefs.',
          },
          es: {
            title: 'Nueva Creación de Temporada',
            desc: 'Describe los ingredientes artesanales, el origen y el acabado del Chef.',
          },
        },
  };
}

export function createBlankCustomMenu() {
  return {
    label: 'Custom Blank Menu',
    venueName: 'YOUR RESTAURANT NAME',
    subtitle: 'City · Neighborhood · Fine Dining & Kitchen',
    stars: 'SEASONAL MENU · EST. 2026',
    chefName: 'Your Chef Name',
    sommelierName: 'Your Sommelier / Bar Lead',
    showSignatures: true,
    showMenuPricing: false,
    showAllergenLegend: true,
    currency: '€',
    menuPrice: 0,
    pairingPrice: 0,
    qrUrl: 'https://your-restaurant.com/menu',
    palette: 'ivory',
    density: 'editorial',
    typography: 'serif',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {
      en: { menuTitle: 'Seasonal À La Carte Menu', introText: 'Crafted daily with fresh local ingredients. Click any title, price, or dish to customize.', chefTitle: '', sommelierTitle: '', footerNote: 'Prices include VAT. Please inform our team of any allergies or dietary preferences.' },
      fr: { menuTitle: 'Seasonal À La Carte Menu', introText: 'Crafted daily with fresh local ingredients. Click any title, price, or dish to customize.', chefTitle: '', sommelierTitle: '', footerNote: 'Prices include VAT. Please inform our team of any allergies or dietary preferences.' },
      it: { menuTitle: 'Menu Stagionale alla Carta', introText: 'Preparato ogni giorno con ingredienti freschi selezionati. Clicca su qualsiasi titolo, prezzo o piatto per personalizzarlo.', chefTitle: '', sommelierTitle: '', footerNote: 'Prezzi IVA inclusa. Si prega di comunicare al personale eventuali allergie o intolleranze.' },
      de: { menuTitle: 'Seasonal À La Carte Menu', introText: 'Crafted daily with fresh local ingredients. Click any title, price, or dish to customize.', chefTitle: '', sommelierTitle: '', footerNote: 'Prices include VAT. Please inform our team of any allergies or dietary preferences.' },
      es: { menuTitle: 'Seasonal À La Carte Menu', introText: 'Crafted daily with fresh local ingredients. Click any title, price, or dish to customize.', chefTitle: '', sommelierTitle: '', footerNote: 'Prices include VAT. Please inform our team of any allergies or dietary preferences.' },
    },
    headerEditedLangs: {},
    courses: [
      {
        ...createNewCourse(1, { blank: true }),
        price: '€24',
      },
      {
        ...createNewCourse(2, { blank: true }),
        price: '€42',
      },
    ],
  };
}

export const VENUE_PRESETS = {
  michelin: {
    label: '★★★ 3-Star Michelin Tasting',
    venueName: 'MAISON SOLIS',
    subtitle: 'Haute Gastronomie · Place Vendôme, Paris',
    stars: '★★★ MICHELIN · EST. 2026',
    chefName: 'Laurent Moreau',
    sommelierName: 'Camille Delacroix',
    showSignatures: true,
    showMenuPricing: true,
    showAllergenLegend: true,
    currency: '€',
    menuPrice: 285,
    pairingPrice: 165,
    qrUrl: 'https://maisonsolis.com/menu',
    palette: 'ivory',
    density: 'editorial',
    typography: 'serif',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {},
    headerEditedLangs: {},
    courses: [
      {
        id: 'c-1',
        courseTag: 'I · AMUSE-BOUCHE',
        photo: '/v8_hrana/h_1.webp',
        price: '',
        wine: 'Krug Grande Cuvée 171ème Édition · Champagne',
        showWine: true,
        allergens: ['GF', 'SF', 'C'],
        i18n: mkI18n({
          en: [
            'Oscietra Caviar & Smoked Sea Urchin Tartlet',
            'Crisp buckwheat shell, yuzu crème fraîche, and gold-leaf sea fennel.',
          ],
          fr: [
            'Tartelette Caviar Osciètre & Oursin Fumé',
            'Coque croustillante au sarrasin, crème fraîche au yuzu et criste marine dorée.',
          ],
          it: [
            'Tartelletta al Caviale Oscietra e Riccio di Mare Affumicato',
            'Guscio croccante di grano saraceno, crème fraîche allo yuzu e finocchio marino in foglia d’oro.',
          ],
          de: [
            'Oscietra-Kaviar & Geräuchertes Seeigel-Törtchen',
            'Knuspriger Buchweizenboden, Yuzu-Crème-Fraîche und vergoldeter Meerfenchel.',
          ],
          es: [
            'Tartaleta de Caviar Oscietra y Erizo Ahumado',
            'Base crujiente de trigo sarraceno, crème fraîche de yuzu e hinojo marino dorado.',
          ],
        }),
      },
      {
        id: 'c-2',
        courseTag: 'II · OCEAN',
        photo: '/v8_hrana/h_2.webp',
        price: '',
        wine: 'Domaine Leflaive Puligny-Montrachet 1er Cru 2020',
        showWine: true,
        allergens: ['GF', 'SF'],
        i18n: mkI18n({
          en: [
            'Blue Brittany Lobster Poached in Saffron Butter',
            'Charred fennel pollen, Meyer lemon emulsion, and coral bisque reduction.',
          ],
          fr: [
            'Homard Bleu de Bretagne Poché au Beurre de Safran',
            'Pollen de fenouil rôti, émulsion citron Meyer et réduction de bisque coraillée.',
          ],
          it: [
            'Astice Blu di Bretagna in Burro allo Zafferano',
            'Polline di finocchio arrostito, emulsione al limone Meyer e riduzione di bisque al corallo.',
          ],
          de: [
            'Blauer Hummer aus der Bretagne in Safranbutter',
            'Gerösteter Fenchelpollen, Meyer-Zitronen-Emulsion und Korallen-Bisque-Reduktion.',
          ],
          es: [
            'Bogavante Azul de Bretaña en Mantequilla de Azafrán',
            'Polen de hinojo tostado, emulsión de limón Meyer y reducción de bisque de coral.',
          ],
        }),
      },
      {
        id: 'c-3',
        courseTag: 'III · LAND',
        photo: '/v8_hrana/h_3.webp',
        price: '',
        wine: 'Château Margaux Pavillon Rouge 2016 · Bordeaux',
        showWine: true,
        allergens: ['GF', 'S'],
        i18n: mkI18n({
          en: [
            'A5 Miyazaki Wagyu Striploin & Périgord Black Truffle',
            'Celeriac mille-feuille, roasted shallot jus, and aged bone-marrow glaze.',
          ],
          fr: [
            'Faux-Filet Wagyu A5 Miyazaki & Truffe Noire du Périgord',
            'Mille-feuille de céleri-rave, jus d’échalote rôtie et glaçage à la moelle.',
          ],
          it: [
            'Controfiletto Wagyu A5 Miyazaki e Tartufo Nero del Périgord',
            'Millefoglie di sedano rapa, jus allo scalogno arrosto e glassa al midollo affinato.',
          ],
          de: [
            'A5 Miyazaki Wagyu & Périgord-Schwarzer Trüffel',
            'Sellerie-Mille-Feuille, gerösteter Schalotten-Jus und Knochenmark-Glasur.',
          ],
          es: [
            'Lomo de Wagyu A5 Miyazaki y Trufa Negra del Périgord',
            'Milhojas de apionabo, jugo de chalota asada y glaseado de tuétano madurado.',
          ],
        }),
      },
      {
        id: 'c-4',
        courseTag: 'IV · FINALE',
        photo: '/v8_hrana/h_4.webp',
        price: '',
        wine: 'Château d’Yquem 2015 · Sauternes 1er Cru Supérieur',
        showWine: true,
        allergens: ['V', 'N'],
        i18n: mkI18n({
          en: [
            '24K Gold Valrhona Soufflé & Bronte Pistachio Gelato',
            'Single-origin Guanaja 70% dark chocolate, toasted Sicilian pistachio praline.',
          ],
          fr: [
            'Soufflé Valrhona Or 24K & Glace Pistache de Bronte',
            'Chocolat noir Guanaja 70% et praliné croustillant de pistache de Sicile.',
          ],
          it: [
            'Soufflé Valrhona Oro 24K e Gelato al Pistacchio di Bronte',
            'Cioccolato fondente monorigine Guanaja 70% e pralinato croccante di pistacchio siciliano.',
          ],
          de: [
            '24K-Gold Valrhona Soufflé & Bronte-Pistazieneis',
            'Guanaja 70% dunkle Schokolade mit geröstetem sizilianischem Pistazien-Praliné.',
          ],
          es: [
            'Soufflé Valrhona Oro 24K y Helado de Pistacho de Bronte',
            'Chocolate negro Guanaja 70% y praliné crujiente de pistacho siciliano.',
          ],
        }),
      },
    ],
  },
  superyacht: {
    label: '⚓ Superyacht Charter Galley',
    venueName: 'M/Y AURELIA 58M',
    subtitle: 'Private Superyacht Charter Galley · Monaco — Porto Cervo',
    stars: 'PRIVATE OWNER’S DECK · SUNSET SERVICE',
    chefName: 'Matteo Visconti',
    sommelierName: 'Elena Vance',
    showSignatures: true,
    showMenuPricing: true,
    showAllergenLegend: true,
    currency: '€',
    menuPrice: 340,
    pairingPrice: 210,
    qrUrl: 'https://myaurelia58m.com/galley-menu',
    palette: 'orangerie',
    density: 'editorial',
    typography: 'serif',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {},
    headerEditedLangs: {},
    courses: [
      {
        id: 'y-1',
        courseTag: 'I · MEDITERRANEAN RAW',
        photo: '/v8_hrana/h_5.webp',
        price: '',
        wine: 'Dom Pérignon Vintage 2013 Brut',
        showWine: true,
        allergens: ['GF', 'DF', 'SF'],
        i18n: mkI18n({
          en: [
            'Red Mazara Prawns & Amalfi Bergamot Crudo',
            'Cold-pressed Tuscan olive oil, sea salt flakes, and micro basil.',
          ],
          fr: [
            'Crevettes Rouges de Mazara & Bergamote d’Amalfi',
            'Huile d’olive toscane pressée à froid, fleur de sel et micro-basilic.',
          ],
          it: [
            'Crudo di Gambero Rosso di Mazara e Bergamotto di Amalfi',
            'Olio extravergine toscano spremuto a freddo, fiocchi di sale marino e micro-basilico.',
          ],
          de: [
            'Rote Mazara-Garnelen & Amalfi-Bergamotte Crudo',
            'Kaltgepresstes toskanisches Olivenöl, Meersalzflocken und Mikro-Basilikum.',
          ],
          es: [
            'Crudo de Gamba Roja de Mazara y Bergamota de Amalfi',
            'Aceite de oliva toscano prensado en frío, escamas de sal marina y micro-albahaca.',
          ],
        }),
      },
      {
        id: 'y-2',
        courseTag: 'II · DECK SIGNATURE',
        photo: '/v8_hrana/h_6.webp',
        price: '',
        wine: 'Antinori Cervaro della Sala 2021 · Umbria',
        showWine: true,
        allergens: ['GF'],
        i18n: mkI18n({
          en: [
            'Line-Caught Wild Sea Bass & White Alba Truffle',
            'Champagne beurre blanc, baby artichokes, and charred lemon.',
          ],
          fr: [
            'Bar de Ligne Sauvage & Truffe Blanche d’Alba',
            'Beurre blanc au champagne, artichauts violets et citron brûlé.',
          ],
          it: [
            'Branzino Selvatico all’Amo e Tartufo Bianco d’Alba',
            'Beurre blanc allo Champagne, carciofi violetti e limone arrostito.',
          ],
          de: [
            'Wildgefangener Wolfsbarsch & Weißer Alba-Trüffel',
            'Champagner-Beurre-Blanc, junge Artischocken und gegrillte Zitrone.',
          ],
          es: [
            'Lubina Salvaje de Anzuelo y Trufa Blanca de Alba',
            'Beurre blanc al champán, alcachofas tiernas y limón asado.',
          ],
        }),
      },
      {
        id: 'y-3',
        courseTag: 'III · CITRUS SORBET',
        photo: '/ice-fruit/ifs_1.webp',
        price: '',
        wine: 'Bellavista Franciacorta Satèn',
        showWine: true,
        allergens: ['GF', 'DF', 'VG'],
        i18n: mkI18n({
          en: [
            'Capri Blood Orange & Champagne Granita',
            'Crystallized rosemary blossom and Sicilian lemon oil.',
          ],
          fr: [
            'Granité Orange Sanguine de Capri & Champagne',
            'Fleurs de romarin cristallisées et huile essentielle de citron de Sicile.',
          ],
          it: [
            'Granita all’Arancia Rossa di Capri e Champagne',
            'Fiori di rosmarino cristallizzati e olio aromatico al limone di Sicilia.',
          ],
          de: [
            'Capri Blutorangen- & Champagner-Granita',
            'Kandierte Rosmarinblüten und sizilianisches Zitronenöl.',
          ],
          es: [
            'Granizado de Naranja Sanguina de Capri y Champán',
            'Flor de romero cristalizada y aceite esencial de limón siciliano.',
          ],
        }),
      },
    ],
  },
  aviation: {
    label: '✈️ Private Aviation VIP Dining',
    venueName: 'AERO PRIVÉ G700',
    subtitle: 'In-Flight Private Cabin Gastronomy · Geneva — Dubai',
    stars: 'FL450 BESPOKE CABIN SERVICE',
    chefName: 'Henri Beaumont',
    sommelierName: 'Claire Laurent',
    showSignatures: true,
    showMenuPricing: true,
    showAllergenLegend: true,
    currency: '$',
    menuPrice: 420,
    pairingPrice: 240,
    qrUrl: 'https://aeroprive-g700.com/cabin-menu',
    palette: 'slate',
    density: 'compact',
    typography: 'sans',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {},
    headerEditedLangs: {},
    courses: [
      {
        id: 'a-1',
        courseTag: 'I · HIGH-ALTITUDE CAVIAR',
        photo: '/v8_hrana/h_7.webp',
        price: '',
        wine: 'Salon Le Mesnil Blanc de Blancs 2013',
        showWine: true,
        allergens: ['C'],
        i18n: mkI18n({
          en: [
            'Imperial Beluga Caviar Service',
            'Warm buckwheat blinis, cultured Normandy butter, and mother-of-pearl service.',
          ],
          fr: [
            'Service Caviar Beluga Impérial',
            'Blinis tièdes au sarrasin, beurre de baratte de Normandie et service en nacre.',
          ],
          it: [
            'Servizio di Caviale Beluga Imperiale',
            'Blini tiepidi di grano saraceno, burro di centrifuga di Normandia e servizio in madreperla.',
          ],
          de: [
            'Imperial Beluga-Kaviar-Service',
            'Warme Buchweizen-Blinis, gereifte Normandie-Butter und Perlmutt-Service.',
          ],
          es: [
            'Servicio de Caviar Beluga Imperial',
            'Blinis tibios de trigo sarraceno, mantequilla de Normandía y servicio en nácar.',
          ],
        }),
      },
      {
        id: 'a-2',
        courseTag: 'II · CABIN ENTRÉE',
        photo: '/v8_hrana/h_8.webp',
        price: '',
        wine: 'Domaine de la Romanée-Conti Échézeaux 2018',
        showWine: true,
        allergens: ['GF'],
        i18n: mkI18n({
          en: [
            'Herb-Crusted Rack of Pyrénées Lamb',
            'Roasted heirloom carrots, thyme jus, and whipped truffle potato.',
          ],
          fr: [
            'Carré d’Agneau des Pyrénées en Croûte d’Herbes',
            'Carottes anciennes rôties, jus au thym et mousseline de pomme de terre truffée.',
          ],
          it: [
            'Carré d’Agnello dei Pirenei in Crosta d’Erbe',
            'Carote antiche arrostite, jus al timo e spuma di patate al tartufo.',
          ],
          de: [
            'Pyrenäen-Lammkarree in Kräuterkruste',
            'Geröstete Urkarotten, Thymian-Jus und luftiges Trüffel-Kartoffelpüree.',
          ],
          es: [
            'Costillar de Cordero de los Pirineos en Costra de Hierbas',
            'Zanahorias tradicionales asadas, jugo de tomillo y crema de patata trufada.',
          ],
        }),
      },
    ],
  },
  palace: {
    label: '🏛️ Boutique Palace Hotel',
    venueName: 'GRAND HÔTEL AMALFI',
    subtitle: 'Cliffside Orangerie Terrace · Amalfi Coast, Italy',
    stars: 'LEADING HOTELS OF THE WORLD · 5★ PALACE',
    chefName: 'Alessandro Conti',
    sommelierName: 'Sofia Ferretti',
    showSignatures: true,
    showMenuPricing: true,
    showAllergenLegend: true,
    currency: '€',
    menuPrice: 245,
    pairingPrice: 140,
    qrUrl: 'https://grandhotelamalfi.it/menu',
    palette: 'ivory',
    density: 'spacious',
    typography: 'serif',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {},
    headerEditedLangs: {},
    courses: [
      {
        id: 'p-1',
        courseTag: 'I · ANTIPASTO',
        photo: '/v8_hrana/h_9.webp',
        price: '',
        wine: 'Gaja Gaia & Rey Chardonnay 2021 · Piemonte',
        showWine: true,
        allergens: ['V', 'GF'],
        i18n: mkI18n({
          en: [
            'Heirloom Burrata & Charred Amalfi Fig Tartare',
            '25-year Modenese balsamic pearls and toasted pine nuts.',
          ],
          fr: [
            'Burrata Artisanale & Tartare de Figues d’Amalfi',
            'Perles de balsamique de Modène 25 ans et pignons de pin torréfiés.',
          ],
          it: [
            'Burrata Artigianale e Tartare di Fichi d’Amalfi Arrostiti',
            'Perle di Aceto Balsamico Tradizionale di Modena 25 anni e pinoli tostati.',
          ],
          de: [
            'Handgeschöpfte Burrata & Amalfi-Feigen-Tatar',
            '25-jährige Balsamico-Perlen aus Modena und geröstete Pinienkerne.',
          ],
          es: [
            'Burrata Artesanal y Tartar de Higos de Amalfi Asados',
            'Perlas de balsámico de Módena de 25 años y piñones tostados.',
          ],
        }),
      },
      {
        id: 'p-2',
        courseTag: 'II · PRIMO PIATTO',
        photo: '/v8_hrana/h_10.webp',
        price: '',
        wine: 'Sassicaia Tenuta San Guido 2019 · Bolgheri',
        showWine: true,
        allergens: ['SF'],
        i18n: mkI18n({
          en: [
            'Hand-Cut Tagliolini with Mediterranean Red Mullet',
            'Saffron consommé, bottarga di muggine, and lemon zest.',
          ],
          fr: [
            'Tagliolini au Couteau & Rouget de Méditerranée',
            'Consommé au safran, poutargue de mulet et zeste de citron d’Amalfi.',
          ],
          it: [
            'Tagliolini Tagliati a Mano alla Triglia di Scoglio',
            'Consommé allo zafferano, bottarga di muggine e scorza di limone sfusato.',
          ],
          de: [
            'Handgeschnittene Tagliolini mit Mittelmeer-Meerbarbe',
            'Safran-Consommé, Bottarga di Muggine und feiner Zitronenabrieb.',
          ],
          es: [
            'Tagliolini Artesanales con Salmonete del Mediterráneo',
            'Consomé de azafrán, botarga de mújol y ralladura de limón.',
          ],
        }),
      },
    ],
  },
  sommelier: {
    label: '🍷 Sommelier Reserve Pairing',
    venueName: 'CAVE PRIVÉE V10',
    subtitle: 'Grand Cru Cellar & Collector Tasting Flight · Geneva',
    stars: 'MASTER SOMMELIER CELLAR FLIGHT',
    chefName: 'Marc-Antoine Girault',
    sommelierName: 'Sébastien Rocher',
    showSignatures: true,
    showMenuPricing: true,
    showAllergenLegend: true,
    currency: 'CHF ',
    menuPrice: 390,
    pairingPrice: 295,
    qrUrl: 'https://caveprivee-v10.ch/tasting-flight',
    palette: 'orangerie',
    density: 'editorial',
    typography: 'serif',
    showQrTent: true,
    coverCrest: '',
    headerI18n: {},
    headerEditedLangs: {},
    courses: [
      {
        id: 's-1',
        courseTag: 'FLIGHT I · BLANC GRAND CRU',
        photo: '/v8_hrana/h_2.webp',
        price: '',
        wine: 'Coche-Dury Meursault 2018 · Côte de Beaune (75ml)',
        showWine: true,
        allergens: ['S', 'GF'],
        i18n: mkI18n({
          en: [
            'Seared Hokkaido Scallop & Hazelnut Brown Butter',
            'Paired with mineral-driven Meursault showcasing toasted brioche & chalk salinity.',
          ],
          fr: [
            'Saint-Jacques de Hokkaido & Beurre Noisette',
            'Accordé avec un Meursault minéral aux notes de brioche toastée et craie saline.',
          ],
          it: [
            'Capesanta di Hokkaido Scottata al Burro Nocciola',
            'Abbinata a un Meursault minerale dalle note di brioche tostata e sapidità gessosa.',
          ],
          de: [
            'Gebratene Hokkaido-Jakobsmuschel & Nussbutter',
            'Begleitet von mineralischem Meursault mit Noten von gerösteter Brioche und Kreide.',
          ],
          es: [
            'Vieira de Hokkaido Sellada con Mantequilla Avellana',
            'Maridada con un Meursault mineral de notas de brioche tostado y salinidad calcárea.',
          ],
        }),
      },
      {
        id: 's-2',
        courseTag: 'FLIGHT II · BORDEAUX 1ER CRU',
        photo: '/v8_hrana/h_3.webp',
        price: '',
        wine: 'Château Haut-Brion 2015 · Pessac-Léognan (75ml)',
        showWine: true,
        allergens: ['S', 'GF'],
        i18n: mkI18n({
          en: [
            'Dry-Aged Venison Loin & Blackcurrant Reduction',
            'Paired with graphite, cedar, and dark cassis aromatics of 2015 Haut-Brion.',
          ],
          fr: [
            'Filet de Chevreuil Maturé & Réduction de Cassis',
            'Sublimé par les arômes de graphite, cèdre et cassis noir du Haut-Brion 2015.',
          ],
          it: [
            'Lombo di Cervo Frollato e Riduzione al Ribes Nero',
            'Esaltato dalle note di grafite, legno di cedro e ribes nero dello Château Haut-Brion 2015.',
          ],
          de: [
            'Gereifter Hirschrücken & Cassis-Reduktion',
            'Begleitet von Graphit-, Zedern- und dunklen Cassis-Aromen des 2015er Haut-Brion.',
          ],
          es: [
            'Lomo de Ciervo Madurado y Reducción de Casis',
            'Acompañado de aromas de grafito, cedro y grosella negra del Haut-Brion 2015.',
          ],
        }),
      },
    ],
  },
};
