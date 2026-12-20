import {
  V10_CLEAN_CAMPAIGN_SCENES,
  getCategoryAssets,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import { DEFAULT_AGENCY_BRAND } from '../shared/WhiteLabelAgencyBar';

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', shortLabel: 'USD $' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', shortLabel: 'EUR €' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', shortLabel: 'GBP £' },
  CHF: { code: 'CHF', symbol: 'CHF ', label: 'CHF', shortLabel: 'CHF' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

export function formatMoney(amount, currencyCode = 'USD', { decimals = 0 } = {}) {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const raw = Number(amount || 0);
  const safe = Number.isFinite(raw) ? raw : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${cur.symbol}${formatted}`;
}

export function getCurrencySymbolTrimmed(currencyCode = 'USD') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.USD;
  return cur.symbol.trim();
}

function pickCleanAsset(categoryKey, index = 0, fallbackIdx = 0) {
  const pool = getCategoryAssets(categoryKey).filter(isAdCampaignCleanScene);
  const chosen = pool[index] || pool[0] || V10_CLEAN_CAMPAIGN_SCENES[fallbackIdx] || V10_CLEAN_CAMPAIGN_SCENES[0];
  return chosen?.src || '/og/og-retainer-roi-studio.webp';
}

export function buildRetainerPresets() {
  return [
    {
      id: 'yachts-aviation',
      shortLabel: '1. Sovereign Yachts & Private Aviation',
      badge: 'USD · Charter & ABM',
      currency: 'USD',
      brand: { ...DEFAULT_AGENCY_BRAND },
      meta: {
        clientName: 'Sovereign Yachts & Private Aviation Group',
        reportPeriod: 'October 2026 Executive Monthly Retainer Review',
        accountDirector: 'Elena Vance, Managing Partner',
        monthlyRetainerFee: 12500,
        executiveSummary:
          'Blended ROAS surged to 8.85x (+22.9% MoM) driven by high-intent LinkedIn Executive ABM and 18K Obsidian hero creatives on Meta. Shifting 20% of lower-funnel spend into top-performing charter film cuts unlocked $89K in incremental pipeline while compressing blended CPA by 18%.',
      },
      channels: [
        { id: 'ch-1', channel: 'Meta Paid Social (IG/FB Luxury)', spend: 18500, impressions: 1420000, clicks: 31240, conversions: 214, revenue: 118400, prevRevenue: 94200 },
        { id: 'ch-2', channel: 'Google Search & PMax Brand', spend: 14200, impressions: 685000, clicks: 26850, conversions: 289, revenue: 156800, prevRevenue: 132000 },
        { id: 'ch-3', channel: 'LinkedIn Executive ABM', spend: 9800, impressions: 310000, clicks: 6820, conversions: 74, revenue: 88900, prevRevenue: 69500 },
        { id: 'ch-4', channel: 'Private Client Retargeting & VIP Email', spend: 4600, impressions: 295000, clicks: 12100, conversions: 162, revenue: 74200, prevRevenue: 61800 },
        { id: 'ch-5', channel: 'Programmatic DOOH & YouTube 4K', spend: 6900, impressions: 940000, clicks: 11400, conversions: 68, revenue: 39600, prevRevenue: 31400 },
      ],
      winners: [
        {
          id: 'win-1',
          title: 'Mediterranean Superyacht Charter Film Cut',
          channel: 'LinkedIn Executive ABM',
          roas: '9.07x ROAS',
          ctr: '2.20% CTR',
          linkedChannelId: 'ch-3',
          src: pickCleanAsset('yachtsAndJets', 0, 0),
        },
        {
          id: 'win-2',
          title: 'Gulfstream Twilight Cabin Prestige Hero (4:5)',
          channel: 'Meta Paid Social',
          roas: '6.40x ROAS',
          ctr: '2.20% CTR',
          linkedChannelId: 'ch-1',
          src: pickCleanAsset('yachtsAndJets', 2, 1),
        },
        {
          id: 'win-3',
          title: 'Monaco Riviera Private Jet Transfer Carousel',
          channel: 'Google Search & PMax',
          roas: '11.04x ROAS',
          ctr: '3.92% CTR',
          linkedChannelId: 'ch-2',
          src: pickCleanAsset('automotive', 0, 2),
        },
      ],
      sim: {
        spendIncreasePct: 35,
        retentionEfficiencyPct: 92,
        proposedRetainerFee: 15000,
      },
      momConfig: {
        mode: 'auto',
        customPrevRevenue: 388900,
        customLiftPct: 22.9,
      },
    },
    {
      id: 'swiss-horology',
      shortLabel: '2. Swiss Horology & E-Commerce D2C',
      badge: 'CHF · Geneva D2C',
      currency: 'CHF',
      brand: { ...DEFAULT_AGENCY_BRAND },
      meta: {
        clientName: 'Maison Valmont Horlogerie Genève',
        reportPeriod: 'Q4 Geneva Boutique & Global D2C Retainer Review',
        accountDirector: 'Marc-Antoine Delacroix, Growth Director',
        monthlyRetainerFee: 14000,
        executiveSummary:
          'Global D2C chronograph revenue climbed +28.4% MoM at 9.62x Blended ROAS across Zurich, London, and Dubai collectors. Macro sapphire-dial Meta reels and high-intent Google Shopping PMax drove 192 verified boutique appointments and direct online allocations.',
      },
      channels: [
        { id: 'wh-1', channel: 'Meta Reels & Collector Lookalike', spend: 22000, impressions: 1840000, clicks: 44160, conversions: 198, revenue: 196400, prevRevenue: 152000 },
        { id: 'wh-2', channel: 'Google Shopping & Brand PMax', spend: 16500, impressions: 790000, clicks: 31600, conversions: 242, revenue: 214500, prevRevenue: 169000 },
        { id: 'wh-3', channel: 'Shopify VIP Klaviyo & SMS Drops', spend: 5200, impressions: 320000, clicks: 18400, conversions: 164, revenue: 118000, prevRevenue: 94500 },
        { id: 'wh-4', channel: 'YouTube 4K Calibre Story Films', spend: 11800, impressions: 1250000, clicks: 17500, conversions: 86, revenue: 72600, prevRevenue: 54000 },
        { id: 'wh-5', channel: 'Pinterest & Luxury Editorial Native', spend: 7100, impressions: 640000, clicks: 11200, conversions: 51, revenue: 43800, prevRevenue: 32900 },
      ],
      winners: [
        {
          id: 'win-1',
          title: 'Chronograph 18K Obsidian Macro Reel (9:16)',
          channel: 'Meta Reels & Lookalike',
          roas: '8.93x ROAS',
          ctr: '2.40% CTR',
          linkedChannelId: 'wh-1',
          src: pickCleanAsset('watches', 0, 3),
        },
        {
          id: 'win-2',
          title: 'Tourbillon Sapphire Caseback Carousel',
          channel: 'Google Shopping PMax',
          roas: '13.00x ROAS',
          ctr: '4.00% CTR',
          linkedChannelId: 'wh-2',
          src: pickCleanAsset('watches', 2, 4),
        },
        {
          id: 'win-3',
          title: 'Geneva Limited Allocation VIP Email Hero',
          channel: 'Shopify VIP Klaviyo',
          roas: '22.69x ROAS',
          ctr: '5.75% CTR',
          linkedChannelId: 'wh-3',
          src: pickCleanAsset('watches', 4, 5),
        },
      ],
      sim: {
        spendIncreasePct: 40,
        retentionEfficiencyPct: 91,
        proposedRetainerFee: 17500,
      },
      momConfig: {
        mode: 'auto',
        customPrevRevenue: 502400,
        customLiftPct: 28.4,
      },
    },
    {
      id: 'prime-real-estate',
      shortLabel: '3. Ultra-Prime Real Estate & Villas',
      badge: 'EUR · Monaco & Riviera',
      currency: 'EUR',
      brand: { ...DEFAULT_AGENCY_BRAND },
      meta: {
        clientName: 'Monolith Coastal Estates & Private Villas',
        reportPeriod: 'Autumn Private Mandate Pipeline & Retainer ROI',
        accountDirector: 'Sofia Conti, Head of Real Estate Growth',
        monthlyRetainerFee: 11500,
        executiveSummary:
          'Qualified UHNWI viewing inquiries rose +31.6% MoM across Côte d’Azur, Lake Como, and Mallorca listings. Architectural twilight carousel ads and LinkedIn family-office targeting generated €642K in attributed brokerage commission pipeline at €118 blended cost per qualified buyer.',
      },
      channels: [
        { id: 're-1', channel: 'Meta Architectural Showcase Ads', spend: 19400, impressions: 1620000, clicks: 35640, conversions: 168, revenue: 218000, prevRevenue: 164000 },
        { id: 're-2', channel: 'Google Luxury Villa Search EU/UK', spend: 15800, impressions: 540000, clicks: 21600, conversions: 152, revenue: 245000, prevRevenue: 189000 },
        { id: 're-3', channel: 'LinkedIn Family Office & Private Bank', spend: 10200, impressions: 285000, clicks: 6270, conversions: 64, revenue: 121000, prevRevenue: 91500 },
        { id: 're-4', channel: 'International Buyer Retargeting CRM', spend: 4400, impressions: 260000, clicks: 9880, conversions: 42, revenue: 58000, prevRevenue: 43500 },
      ],
      winners: [
        {
          id: 'win-1',
          title: 'Cap Ferrat Cliffside Infinity Pool Twilight',
          channel: 'Meta Architectural Ads',
          roas: '11.24x ROAS',
          ctr: '2.20% CTR',
          linkedChannelId: 're-1',
          src: pickCleanAsset('architecture', 0, 6),
        },
        {
          id: 'win-2',
          title: 'Travertine Penthouse Private Viewing Lead Ad',
          channel: 'Google Luxury Search',
          roas: '15.51x ROAS',
          ctr: '4.00% CTR',
          linkedChannelId: 're-2',
          src: pickCleanAsset('architecture', 2, 7),
        },
        {
          id: 'win-3',
          title: 'Off-Market Alpine Sanctuary Investor Deck Teaser',
          channel: 'LinkedIn Family Office',
          roas: '11.86x ROAS',
          ctr: '2.20% CTR',
          linkedChannelId: 're-3',
          src: pickCleanAsset('architecture', 4, 8),
        },
      ],
      sim: {
        spendIncreasePct: 30,
        retentionEfficiencyPct: 94,
        proposedRetainerFee: 14500,
      },
      momConfig: {
        mode: 'auto',
        customPrevRevenue: 488000,
        customLiftPct: 31.6,
      },
    },
    {
      id: 'michelin-hospitality',
      shortLabel: '4. Michelin Hospitality & Luxury Resort',
      badge: 'GBP · 5-Star Bookings',
      currency: 'GBP',
      brand: { ...DEFAULT_AGENCY_BRAND },
      meta: {
        clientName: 'The Aurelia Grand Hotel & 3-Star Tasting Salon',
        reportPeriod: 'Monthly Direct Suite Bookings & Tasting Room ROI',
        accountDirector: 'Oliver Sterling, Hospitality Media Lead',
        monthlyRetainerFee: 9500,
        executiveSummary:
          'Direct commission-free suite & chef’s table bookings grew +25.2% MoM, displacing OTA dependency by 34%. Candlelit culinary hero visuals on Instagram paired with high-intent Google Hotel Ads delivered 10.42x Blended ROAS and £372K in direct room & dining revenue.',
      },
      channels: [
        { id: 'mh-1', channel: 'Google Hotel Ads & Direct Suite Search', spend: 13400, impressions: 610000, clicks: 25620, conversions: 268, revenue: 162400, prevRevenue: 131000 },
        { id: 'mh-2', channel: 'Instagram & Meta Culinary Reels', spend: 11200, impressions: 1340000, clicks: 33500, conversions: 215, revenue: 112800, prevRevenue: 88200 },
        { id: 'mh-3', channel: 'VIP Guest CRM & Private Dining Email', spend: 3800, impressions: 245000, clicks: 13475, conversions: 148, revenue: 64200, prevRevenue: 52100 },
        { id: 'mh-4', channel: 'YouTube & Condé Nast Programmatic', spend: 7300, impressions: 780000, clicks: 11700, conversions: 54, revenue: 32600, prevRevenue: 25800 },
      ],
      winners: [
        {
          id: 'win-1',
          title: '3-Star Autumn Tasting Menu Candlelight Hero',
          channel: 'Instagram & Meta Reels',
          roas: '10.07x ROAS',
          ctr: '2.50% CTR',
          linkedChannelId: 'mh-2',
          src: pickCleanAsset('culinary', 0, 9),
        },
        {
          id: 'win-2',
          title: 'Penthouse Terrace Suite Direct Booking Card',
          channel: 'Google Hotel Ads',
          roas: '12.12x ROAS',
          ctr: '4.20% CTR',
          linkedChannelId: 'mh-1',
          src: pickCleanAsset('architecture', 1, 10),
        },
        {
          id: 'win-3',
          title: 'Sommelier Vintage Reserve Private Salon Invite',
          channel: 'VIP Guest CRM',
          roas: '16.89x ROAS',
          ctr: '5.50% CTR',
          linkedChannelId: 'mh-3',
          src: pickCleanAsset('culinary', 2, 11),
        },
      ],
      sim: {
        spendIncreasePct: 25,
        retentionEfficiencyPct: 95,
        proposedRetainerFee: 11500,
      },
      momConfig: {
        mode: 'auto',
        customPrevRevenue: 297100,
        customLiftPct: 25.2,
      },
    },
  ];
}

export function createBlankReportState(currency = 'USD') {
  return {
    activePresetId: 'blank',
    currency,
    meta: {
      clientName: '',
      reportPeriod: `${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })} Monthly Retainer Report`,
      accountDirector: '',
      monthlyRetainerFee: 0,
      executiveSummary: '',
    },
    channels: [
      {
        id: `ch-blank-${Date.now()}`,
        channel: 'Paid Social / Primary Channel',
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
        prevRevenue: 0,
      },
    ],
    winners: [
      {
        id: 'win-1',
        title: 'Creative Winner #1 — Drop or Upload Ad Image',
        channel: 'Meta Paid Social',
        roas: '0.0x ROAS',
        ctr: '0.00% CTR',
        linkedChannelId: '',
        src: '',
      },
      {
        id: 'win-2',
        title: 'Creative Winner #2 — Drop or Upload Ad Image',
        channel: 'Google Search / PMax',
        roas: '0.0x ROAS',
        ctr: '0.00% CTR',
        linkedChannelId: '',
        src: '',
      },
      {
        id: 'win-3',
        title: 'Creative Winner #3 — Drop or Upload Ad Image',
        channel: 'LinkedIn / YouTube',
        roas: '0.0x ROAS',
        ctr: '0.00% CTR',
        linkedChannelId: '',
        src: '',
      },
    ],
    sim: {
      spendIncreasePct: 25,
      retentionEfficiencyPct: 95,
      proposedRetainerFee: 5000,
    },
    momConfig: {
      mode: 'auto',
      customPrevRevenue: 0,
      customLiftPct: 0,
    },
  };
}
