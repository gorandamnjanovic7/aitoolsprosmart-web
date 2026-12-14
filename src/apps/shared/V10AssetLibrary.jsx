import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Crown, Search, Sparkles } from 'lucide-react';
import catalogData from './v10AssetCatalog.json';

export const V10_ASSET_CATALOG = catalogData;
export const V10_CATEGORIES = catalogData?.categories || {};
export const V10_COUNTS = catalogData?.counts || {};
export const V10_TOTAL_IMAGES = catalogData?.totalImages || 0;

export const V10_CATEGORY_META = [
  { key: 'billboards', label: 'Billboards', short: 'Billboards' },
  { key: 'walls', label: 'Architectural Walls', short: 'Walls' },
  { key: 'hospitalityWalls', label: 'Hospitality & Lounges', short: 'Hospitality' },
  { key: 'glassPlaques', label: 'Glass Plaques', short: 'Glass Plaques' },
  { key: 'urbanDisplays', label: 'Urban Displays', short: 'Urban OOH' },
  { key: 'watches', label: 'Watches & Horology', short: 'Watches' },
  { key: 'automotive', label: 'Automotive & Drift', short: 'Automotive' },
  { key: 'yachtsAndJets', label: 'Yachts & Jets', short: 'Yachts & Jets' },
  { key: 'culinary', label: 'Michelin Culinary', short: 'Culinary' },
  { key: 'architecture', label: 'Architecture & Villas', short: 'Architecture' },
  { key: 'cinemaAndRelics', label: 'Cinema & Relics', short: 'Cinema & Relics' },
  { key: 'creativeAndSurreal', label: 'Surreal & Luxury', short: 'Surreal & Lux' },
  { key: 'nature', label: 'Alpine & Nature', short: 'Nature' },
  { key: 'saasMockups', label: 'SaaS & Tech Mockups', short: 'SaaS Mockups' },
];

export const ALL_V10_ASSETS = V10_CATEGORY_META.flatMap((m) => V10_CATEGORIES[m.key] || []);

const ASSET_BY_SRC = new Map();
for (const item of ALL_V10_ASSETS) {
  if (item?.src) ASSET_BY_SRC.set(item.src, item);
  if (item?.thumb) ASSET_BY_SRC.set(item.thumb, item);
}

export function findV10AssetBySrc(src) {
  if (!src || typeof src !== 'string') return null;
  return ASSET_BY_SRC.get(src) || null;
}

export function isV10StockPreviewSrc(src) {
  if (!src || typeof src !== 'string') return false;
  if (src.startsWith('data:') || src.startsWith('blob:')) return false;
  if (src.includes('res.cloudinary.com')) return true;
  return ASSET_BY_SRC.has(src);
}

export function getCategoryAssets(keys) {
  if (!keys || keys === 'all') return ALL_V10_ASSETS;
  const list = Array.isArray(keys) ? keys : [keys];
  return list.flatMap((k) => V10_CATEGORIES[k] || []);
}

/**
 * Compact, unobtrusive B2B upsell badge/link pointing to /stock in a new tab.
 * Shown whenever a user works with a V10 /stock .webp preview asset inside a studio.
 */
export function V10StockMasterBadge({ src, asset, className = '', compact = false }) {
  const matched = asset || findV10AssetBySrc(src);
  const visible = Boolean(matched || isV10StockPreviewSrc(src));
  if (!visible) return null;

  const bundleTitle = matched?.bundle ? ` · ${matched.bundle}` : '';

  return (
    <a
      href="/stock"
      target="_blank"
      rel="noopener noreferrer"
      data-v10-stock-upsell="true"
      title={`License 150MP uncompressed print master & commercial rights${bundleTitle}`}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 hover:bg-amber-400 hover:text-black text-amber-300 transition-colors shrink-0 ${
        compact ? 'px-2 py-1 text-[9px]' : 'px-2.5 py-1.5 text-[10px]'
      } font-black uppercase tracking-wider ${className}`}
    >
      <Crown className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span className="truncate">UNLOCK 150MP PRINT MASTER →</span>
      <ArrowUpRight className="w-3 h-3 shrink-0 opacity-80" />
    </a>
  );
}

/**
 * Searchable, categorized, paginated V10 Image Strip Picker for browser studios.
 * Renders only `pageSize` thumbnails initially (default 12) with "Load More" to keep
 * DOM lean, zero broken images, and instant scrolling across all 1,300+ harvested assets.
 */
export function V10AssetPicker({
  title = 'V10 /stock & Vault Image Archive',
  groups,
  selectedSrc = '',
  onSelect,
  pageSize = 12,
  columns = 3,
  compact = false,
  showUpsell = true,
  className = '',
}) {
  const resolvedGroups = useMemo(() => {
    if (Array.isArray(groups) && groups.length > 0) return groups;
    return V10_CATEGORY_META.map((m) => ({
      id: m.key,
      label: m.short,
      keys: [m.key],
    }));
  }, [groups]);

  const [activeGroupId, setActiveGroupId] = useState(resolvedGroups[0]?.id || 'all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const activeGroup = resolvedGroups.find((g) => g.id === activeGroupId) || resolvedGroups[0];

  const pool = useMemo(() => {
    if (!activeGroup) return ALL_V10_ASSETS;
    if (activeGroup.id === 'all' || !activeGroup.keys) {
      const allKeys = resolvedGroups.flatMap((g) => g.keys || []);
      return allKeys.length ? getCategoryAssets([...new Set(allKeys)]) : ALL_V10_ASSETS;
    }
    return getCategoryAssets(activeGroup.keys);
  }, [activeGroup, resolvedGroups]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter((item) => {
      const hay = `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [pool, query]);

  const shown = filtered.slice(0, visibleCount);
  const gridColsClass =
    columns === 2
      ? 'grid-cols-2'
      : columns === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : 'grid-cols-3';

  return (
    <div className={`space-y-2 min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{title}</span>
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-zinc-300 border border-white/10 shrink-0">
            {filtered.length}
          </span>
        </div>
        {showUpsell && <V10StockMasterBadge src={selectedSrc} compact />}
      </div>

      {/* Category Filter Pills */}
      {resolvedGroups.length > 1 && (
        <div className="flex flex-wrap gap-1">
          {resolvedGroups.map((g) => {
            const count = g.keys ? getCategoryAssets(g.keys).length : pool.length;
            const active = g.id === activeGroup?.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setActiveGroupId(g.id);
                  setVisibleCount(pageSize);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-black border-amber-300'
                    : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {g.label} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(pageSize);
          }}
          placeholder="Search bundles, scenes (e.g. Tourbillon, Obsidian, Billboard)..."
          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-white placeholder:text-zinc-500 focus:border-amber-400 outline-none"
        />
      </div>

      {/* Thumbnail Grid */}
      <div className={`grid ${gridColsClass} gap-1.5 max-h-[260px] overflow-y-auto pr-0.5`}>
        {shown.map((item) => {
          const isSelected = selectedSrc === item.src;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect?.(item)}
              title={`${item.label} — ${item.bundle}`}
              className={`group relative rounded-lg overflow-hidden border text-left transition-all cursor-pointer bg-black/60 ${
                isSelected
                  ? 'border-amber-400 ring-1 ring-amber-400/60'
                  : 'border-white/10 hover:border-amber-400/60'
              }`}
            >
              <div className={compact ? 'aspect-[16/10] w-full overflow-hidden' : 'aspect-[4/3] w-full overflow-hidden'}>
                <img
                  src={item.thumb || item.src}
                  alt={item.label}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="px-1.5 py-1 bg-[#0b0e16]/95 border-t border-white/5">
                <div className="text-[9px] font-bold text-zinc-200 truncate">{item.label}</div>
                <div className="text-[8px] text-zinc-500 truncate">{item.bundle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + 24)}
          className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-amber-300 transition-colors cursor-pointer"
        >
          Show More Scenes ({filtered.length - visibleCount} remaining)
        </button>
      )}
    </div>
  );
}
