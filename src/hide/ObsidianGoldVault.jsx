import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useDeferredValue,
  useRef,
  memo,
} from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { APPS_REGISTRY } from '../apps/appsRegistry';
import {
  OBSIDIAN_GOLD_PROMPTS,
  CAMERA_LABELS,
  SUBJECT_LABELS,
} from './obsidianGoldPromptsData';
import { useHiddenNativeCursor } from './useHiddenNativeCursor';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;

const STORAGE_KEY = 'v10_obsidian_gold_copied_ids';
const ORIENTATIONS = ['left', 'center', 'right'];
const PAGE_SIZES = [25, 50, 100];

/**
 * Real-time composition orientation transformer.
 * Original dataset defaults to RIGHT (subject in right third, clean negative space on the left).
 *
 * - 'right': preserves original layout
 * - 'left': swaps subject to left third & negative space to right side/half
 * - 'center': centers subject with balanced dark negative space around edges + centered hero composition token
 */
// eslint-disable-next-line react-refresh/only-export-components
export function transformPromptOrientation(promptText, orientation = 'right') {
  if (!promptText || orientation === 'right') {
    return promptText;
  }

  if (orientation === 'left') {
    return promptText
      .replace(/within the right third/gi, 'within the left third')
      .replace(/across the left half/gi, 'across the right half')
      .replace(/across the left side/gi, 'across the right side')
      .replace(/\bon the left\b/gi, 'on the right')
      .replace(/clean left UI negative space/gi, 'clean right UI negative space');
  }

  if (orientation === 'center') {
    let transformed = promptText
      .replace(
        /with clean matte-black negative space across the left half for luxury UI typography/gi,
        'with balanced matte-black negative space surrounding the subject for luxury UI typography'
      )
      .replace(
        /into unobstructed #05070B dark negative space on the left/gi,
        'into unobstructed #05070B dark negative space around the edges'
      )
      .replace(
        /with wide uncluttered copy space on the left/gi,
        'with balanced uncluttered copy space around the edges'
      )
      .replace(
        /Positioned cleanly within the right third of the widescreen frame with generous margin around the subject and expansive, unobstructed negative space across the left side for UI headlines\./gi,
        'Positioned cleanly in the center of the widescreen frame with balanced, unobstructed dark negative space around the edges for luxury UI typography.'
      )
      .replace(/clean left UI negative space/gi, 'centered hero composition');

    // Ensure prompts whose meta tokens used "dark-mode hero backdrop" also include "centered hero composition"
    if (!/centered hero composition/i.test(transformed)) {
      transformed = transformed.replace(
        /(\[Meta Tokens:\s*[^\]]*?)dark-mode hero backdrop/i,
        '$1centered hero composition, dark-mode hero backdrop'
      );
    }

    return transformed;
  }

  return promptText;
}

/**
 * Reliable clipboard helper with legacy execCommand fallback for non-HTTPS local contexts.
 */
async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }
  return false;
}

function loadCopiedIdsFromStorage() {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((n) => Number.isInteger(n) && n > 0));
    }
  } catch {
    // Ignore malformed storage
  }
  return new Set();
}

function saveCopiedIdsToStorage(idSet) {
  if (typeof window === 'undefined') return;
  try {
    const arr = Array.from(idSet).sort((a, b) => a - b);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  } catch {
    // Ignore quota or privacy mode errors
  }
}

// Precompute lowercase search corpus once for sub-2ms filtering over 7,200 items
const SEARCH_INDEX = OBSIDIAN_GOLD_PROMPTS.map((item) => ({
  idStr: String(item.id),
  fileCodeLower: item.fileCode.toLowerCase(),
  textLower: `${item.id} #${item.id} ${item.fileCode} ${item.category} ${item.promptText}`.toLowerCase(),
}));

/* --- Crisp inline SVG Icons (Zero external dependencies) --- */

const IconCopy = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const IconRefresh = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

const IconCheck = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconDownload = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const IconSearch = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconX = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconFrameLayout = ({ mode }) => (
  <svg width="16" height="12" viewBox="0 0 20 14" fill="none" aria-hidden="true">
    <rect x="0.75" y="0.75" width="18.5" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
    {mode === 'left' && (
      <>
        <rect x="2.5" y="2.5" width="5.5" height="9" rx="1" fill="currentColor" />
        <line x1="10.5" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
        <line x1="10.5" y1="8.5" x2="15" y2="8.5" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
      </>
    )}
    {mode === 'center' && (
      <rect x="6.5" y="2.5" width="7" height="9" rx="1" fill="currentColor" />
    )}
    {mode === 'right' && (
      <>
        <line x1="3" y1="5" x2="9.5" y2="5" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
        <line x1="3" y1="8.5" x2="7.5" y2="8.5" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
        <rect x="12" y="2.5" width="5.5" height="9" rx="1" fill="currentColor" />
      </>
    )}
  </svg>
);

/* --- Memoized Prompt Card for locked 60fps rendering --- */

const PromptCard = memo(function PromptCard({
  item,
  isCopied,
  effectiveOrientation,
  isOverridden,
  includeFileCode,
  feedbackState, // null | 'copied' | 'recopied'
  onCopy,
  onUnmark,
  onCardOrientationChange,
}) {
  const { displayPrompt, bodyText, metaText } = useMemo(() => {
    const text = transformPromptOrientation(item.promptText, effectiveOrientation);
    // Split out [Meta Tokens: ...] for crisp visual presentation while keeping exact full text for copy
    const idx = text.lastIndexOf('[Meta Tokens:');
    if (idx === -1) return { displayPrompt: text, bodyText: text, metaText: '' };
    return {
      displayPrompt: text,
      bodyText: text.slice(0, idx).trim(),
      metaText: text.slice(idx).trim(),
    };
  }, [item.promptText, effectiveOrientation]);

  const handleCopyClick = () => {
    const payload = includeFileCode ? `${item.fileCode}: ${displayPrompt}` : displayPrompt;
    onCopy(item.id, payload, isCopied);
  };

  return (
    <article className={`ogv-card ${isCopied ? 'ogv-card--copied' : ''}`}>
      {/* Card Header */}
      <div className="ogv-card-head">
        <div className="ogv-card-meta-left">
          <span className="ogv-id-pill">#{String(item.id).padStart(4, '0')}</span>
          <span className="ogv-filecode" title="Photographic RAW File Token">
            {item.fileCode}
          </span>
          {isCopied && (
            <span className="ogv-copied-badge">
              <IconCheck size={11} />
              COPIED ✓
              <button
                type="button"
                className="ogv-unmark-btn"
                title="Ukloni oznaku kopirano (vrati u nekopirane)"
                aria-label={`Označi prompt #${item.id} kao nekopiran`}
                onClick={() => onUnmark(item.id)}
              >
                <IconX size={10} />
              </button>
            </span>
          )}
        </div>

        <div className="ogv-card-meta-right">
          {/* Per-card Left / Center / Right Switcher */}
          <div
            className={`ogv-mini-orient ${isOverridden ? 'ogv-mini-orient--custom' : ''}`}
            role="group"
            aria-label={`Pozicija subjekta za prompt #${item.id}`}
            title={
              isOverridden
                ? 'Prilagođena pozicija za ovu karticu (kliknite ponovo ili Reset za globalno)'
                : 'Nasleđuje globalnu poziciju — kliknite L/C/R za promenu samo ove kartice'
            }
          >
            {ORIENTATIONS.map((mode) => {
              const active = effectiveOrientation === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  className={`ogv-mini-orient-btn ${active ? 'is-active' : ''}`}
                  onClick={() => onCardOrientationChange(item.id, mode)}
                >
                  {mode[0].toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Copy / Re-Copy Primary Action */}
          <button
            type="button"
            onClick={handleCopyClick}
            className={`ogv-copy-btn ${
              feedbackState === 'recopied'
                ? 'ogv-copy-btn--recopied-flash'
                : feedbackState === 'copied'
                ? 'ogv-copy-btn--copied-flash'
                : isCopied
                ? 'ogv-copy-btn--recopy'
                : 'ogv-copy-btn--primary'
            }`}
          >
            {feedbackState === 'recopied' ? (
              <>
                <IconCheck size={14} />
                <span>Copied again!</span>
              </>
            ) : feedbackState === 'copied' ? (
              <>
                <IconCheck size={14} />
                <span>Copied ✓</span>
              </>
            ) : isCopied ? (
              <>
                <IconRefresh size={13} />
                <span>Re-Copy</span>
              </>
            ) : (
              <>
                <IconCopy size={14} />
                <span>Copy Prompt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category & Camera Subheader */}
      <div className="ogv-card-subbar">
        <span className="ogv-cat-label">{item.category}</span>
        <span className="ogv-dot">•</span>
        <span className="ogv-cam-chip">{item.cameraLabel}</span>
        <span className="ogv-orient-chip">
          {effectiveOrientation === 'right'
            ? 'Subject Right · UI Left'
            : effectiveOrientation === 'left'
            ? 'Subject Left · UI Right'
            : 'Subject Center · Balanced UI'}
        </span>
      </div>

      {/* Prompt Body */}
      <p className="ogv-prompt-body">
        {includeFileCode && <span className="ogv-inline-code">{item.fileCode}: </span>}
        {bodyText}
      </p>

      {/* Meta Tokens Footer */}
      {metaText && <div className="ogv-meta-tokens">{metaText}</div>}
    </article>
  );
});

/* --- Main Component --- */

export function ObsidianGoldVault() {
  useHiddenNativeCursor();
  const [copiedIds, setCopiedIds] = useState(() => loadCopiedIdsFromStorage());
  const [globalOrientation, setGlobalOrientation] = useState('right');
  const [cardOrientations, setCardOrientations] = useState({});
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'uncopied' | 'copied'
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedCamera, setSelectedCamera] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [includeFileCode, setIncludeFileCode] = useState(true);
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [jumpInput, setJumpInput] = useState('');
  const [feedbackMap, setFeedbackMap] = useState({});
  const [toastMessage, setToastMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const feedbackTimersRef = useRef({});
  const toastTimerRef = useRef(null);
  const listTopRef = useRef(null);

  const totalCount = OBSIDIAN_GOLD_PROMPTS.length;
  const copiedCount = copiedIds.size;
  const remainingCount = totalCount - copiedCount;
  const progressPct = totalCount > 0 ? ((copiedCount / totalCount) * 100).toFixed(2) : '0.00';

  // Persist copiedIds to localStorage whenever they change
  useEffect(() => {
    saveCopiedIdsToStorage(copiedIds);
  }, [copiedIds]);

  // Cross-tab synchronization via storage event
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setCopiedIds(loadCopiedIdsFromStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    const feedbackTimers = feedbackTimersRef.current;
    return () => {
      Object.values(feedbackTimers).forEach(clearTimeout);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 2800);
  }, []);

  // Copy & Re-Copy handler
  const handleCopyPrompt = useCallback(async (id, textToCopy, wasAlreadyCopied) => {
    const ok = await copyTextToClipboard(textToCopy);
    if (!ok) {
      showToast('Kopiranje nije uspelo — proverite dozvole za clipboard.');
      return;
    }

    if (!wasAlreadyCopied) {
      setCopiedIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }

    const stateLabel = wasAlreadyCopied ? 'recopied' : 'copied';
    setFeedbackMap((prev) => ({ ...prev, [id]: stateLabel }));

    if (feedbackTimersRef.current[id]) {
      clearTimeout(feedbackTimersRef.current[id]);
    }
    feedbackTimersRef.current[id] = setTimeout(() => {
      setFeedbackMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      delete feedbackTimersRef.current[id];
    }, 1800);
  }, [showToast]);

  // Unmark a single prompt
  const handleUnmarkCopied = useCallback((id) => {
    setCopiedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  // Per-card orientation override
  const handleCardOrientationChange = useCallback(
    (id, mode) => {
      setCardOrientations((prev) => {
        if (mode === globalOrientation) {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        }
        return { ...prev, [id]: mode };
      });
    },
    [globalOrientation]
  );

  // Global orientation change (clears redundant overrides matching new global)
  const handleGlobalOrientationChange = useCallback((mode) => {
    setGlobalOrientation(mode);
    setCardOrientations({});
  }, []);

  // Filtered prompts (fast O(n) pass over pre-indexed strings)
  const filteredPrompts = useMemo(() => {
    const rawQ = deferredQuery.trim().toLowerCase();
    const numericIdQuery = rawQ.startsWith('#') ? rawQ.slice(1).trim() : rawQ;
    const isPureNumber = /^\d+$/.test(numericIdQuery);
    const terms = rawQ ? rawQ.split(/\s+/).filter(Boolean) : [];
    const camFilter = selectedCamera === 'all' ? -1 : Number(selectedCamera);
    const subjFilter = selectedSubject === 'all' ? -1 : Number(selectedSubject);

    const out = [];
    for (let i = 0; i < OBSIDIAN_GOLD_PROMPTS.length; i++) {
      const item = OBSIDIAN_GOLD_PROMPTS[i];
      const isCopied = copiedIds.has(item.id);

      if (filterTab === 'uncopied' && isCopied) continue;
      if (filterTab === 'copied' && !isCopied) continue;
      if (camFilter !== -1 && item.cameraIndex !== camFilter) continue;
      if (subjFilter !== -1 && item.subjectIndex !== subjFilter) continue;

      if (terms.length > 0) {
        const idxEntry = SEARCH_INDEX[i];
        if (isPureNumber) {
          // Match exact ID or numeric code in fileCode/text
          if (
            idxEntry.idStr !== numericIdQuery &&
            !idxEntry.fileCodeLower.includes(numericIdQuery) &&
            !idxEntry.textLower.includes(numericIdQuery)
          ) {
            continue;
          }
        } else {
          let allMatch = true;
          for (let t = 0; t < terms.length; t++) {
            if (!idxEntry.textLower.includes(terms[t])) {
              allMatch = false;
              break;
            }
          }
          if (!allMatch) continue;
        }
      }

      out.push(item);
    }
    return out;
  }, [deferredQuery, filterTab, selectedCamera, selectedSubject, copiedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredPrompts.slice(start, start + pageSize);
  }, [filteredPrompts, safePage, pageSize]);

  const goToPage = useCallback(
    (page) => {
      const clamped = Math.max(1, Math.min(totalPages, page));
      setCurrentPage(clamped);
      if (listTopRef.current) {
        listTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [totalPages]
  );

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpInput.trim(), 10);
    if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
      goToPage(num);
      setJumpInput('');
    }
  };

  // Smart .txt Export — EXCLUSIVELY uncopied prompts in exact original format + active orientation
  const handleExportUncopied = useCallback(() => {
    if (remainingCount === 0) {
      showToast('Svi promptovi su već kopirani — nema preostalih za izvoz.');
      return;
    }

    const chunks = [];
    let exportedCount = 0;

    for (let i = 0; i < OBSIDIAN_GOLD_PROMPTS.length; i++) {
      const item = OBSIDIAN_GOLD_PROMPTS[i];
      if (copiedIds.has(item.id)) continue;

      const orient = cardOrientations[item.id] || globalOrientation;
      const finalPrompt = transformPromptOrientation(item.promptText, orient);
      chunks.push(`${item.id}. ${item.category}\n${item.fileCode}: ${finalPrompt}\n`);
      exportedCount++;
    }

    const content = chunks.join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'V10_Obsidian_Gold_Uncopied_Remaining.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(
      `Izvezeno ${exportedCount.toLocaleString('sr-RS')} nekopiranih promptova (${globalOrientation.toUpperCase()})`
    );
  }, [copiedIds, cardOrientations, globalOrientation, remainingCount, showToast]);

  const handleClearAllCopied = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4500);
      return;
    }
    setCopiedIds(new Set());
    setConfirmClear(false);
    showToast('Istorija kopiranih promptova je resetovana.');
  };

  const customOverridesCount = Object.keys(cardOrientations).length;

  // Pagination page numbers window
  const paginationRange = useMemo(() => {
    const pages = [];
    const delta = 2;
    const left = Math.max(2, safePage - delta);
    const right = Math.min(totalPages - 1, safePage + delta);

    pages.push(1);
    if (left > 2) pages.push('...');
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < totalPages - 1) pages.push('...');
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  return (
    <div className="ogv-root">
      <Helmet>
        <title>Obsidian &amp; 24K Gold Prompt Vault (7,200 Prompts) | Visionary Factory V10</title>
        <meta
          name="description"
          content="Explore 7,200 composition-locked Obsidian & 24K Gold luxury dark-mode commercial prompts with live Left, Center & Right UI negative-space framing and RAW optical metadata."
        />
        <link rel="canonical" href="https://aitoolsprosmart.com/obsidian-gold" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Visionary Factory V10" />
        <meta property="og:title" content="Obsidian & 24K Gold Prompt Vault (7,200 Prompts) | Visionary Factory V10" />
        <meta
          property="og:description"
          content="7,200 composition-locked Obsidian & 24K Gold dark-luxury commercial prompts with live Left/Center/Right UI framing."
        />
        <meta property="og:url" content="https://aitoolsprosmart.com/obsidian-gold" />
        <meta property="og:image" content="https://aitoolsprosmart.com/og/og-brand-book-engine.jpg" />
      </Helmet>
      <style>{VAULT_STYLES}</style>

      {/* Ambient 24K Gold Top Aura */}
      <div className="ogv-aura" aria-hidden="true" />

      {/* Sticky Luxury Header */}
      <header className="ogv-header">
        <div className="ogv-container ogv-header-inner">
          <div className="ogv-brand-row">
            <div className="ogv-brand-block">
              <div className="ogv-eyebrow">
                <span className="ogv-gold-dot" />
                VISIONARY FACTORY V10 · 7,200-PROMPT LUXURY VAULT
              </div>
              <h1 className="ogv-title">
                Obsidian &amp; <span className="ogv-gold-text">24K Gold</span> Prompt Vault
              </h1>
            </div>

            <div className="ogv-header-actions">
              <Link
                to="/ui-ux/vault"
                className="ogv-nav-link"
                title="Back to V10 UI/UX Design Vault"
              >
                ← UI/UX Vault
              </Link>
              <Link
                to="/apps"
                className="ogv-nav-link"
                title={`Explore all ${LIVE_STUDIO_COUNT} V10 B2B Browser Studios`}
              >
                {LIVE_STUDIO_COUNT} B2B Studios
              </Link>
              <a
                href="mailto:info@aitoolsprosmart.com?subject=Obsidian%20Gold%20Vault%20B2B%20License%20%26%20Free%20Samples"
                className="ogv-nav-link"
                title="Request Commercial License or Free Commercial Samples"
              >
                B2B Desk &amp; Samples
              </a>

              <button
                type="button"
                className="ogv-export-btn"
                onClick={handleExportUncopied}
                disabled={remainingCount === 0}
                title={`Preuzmi .txt fajl sa isključivo nekopiranim promptovima (aktivna orijentacija: ${globalOrientation.toUpperCase()})`}
              >
                <IconDownload size={15} />
                <span>Export Uncopied ({remainingCount})</span>
                <span className="ogv-export-count">.txt</span>
              </button>

              {copiedCount > 0 && (
                <button
                  type="button"
                  className={`ogv-reset-btn ${confirmClear ? 'ogv-reset-btn--confirm' : ''}`}
                  onClick={handleClearAllCopied}
                  title="Resetuj lokalnu evidenciju kopiranih promptova"
                >
                  {confirmClear ? 'Potvrdi Reset?' : 'Reset Copied'}
                </button>
              )}
            </div>
          </div>

          {/* Live Persistent Tracking Counter Bar */}
          <div className="ogv-stats-strip">
            <div className="ogv-stats-text">
              <span>
                Ukupno: <strong className="ogv-stat-num">{totalCount.toLocaleString('sr-RS')}</strong>
              </span>
              <span className="ogv-stat-sep">|</span>
              <span>
                Kopirano:{' '}
                <strong className="ogv-stat-num ogv-stat-num--copied">
                  {copiedCount.toLocaleString('sr-RS')}
                </strong>
              </span>
              <span className="ogv-stat-sep">|</span>
              <span>
                Preostalo (Nekopirano):{' '}
                <strong className="ogv-stat-num ogv-stat-num--remaining">
                  {remainingCount.toLocaleString('sr-RS')}
                </strong>
              </span>
            </div>
            <div className="ogv-progress-wrap" aria-label={`Progres kopiranja ${progressPct}%`}>
              <div className="ogv-progress-track">
                <div
                  className="ogv-progress-fill"
                  style={{ width: `${Math.min(100, Number(progressPct))}%` }}
                />
              </div>
              <span className="ogv-progress-pct">{progressPct}%</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Control Deck & Prompt Feed */}
      <main className="ogv-container ogv-main">
        <section className="ogv-controls-panel" aria-label="Kontrole pretrage i kompozicije">
          {/* Row 1: Filter Tabs + Global Composition Switcher */}
          <div className="ogv-controls-row">
            {/* Status Filter Tabs */}
            <div className="ogv-tabs" role="tablist" aria-label="Filter statusa kopiranja">
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'all'}
                className={`ogv-tab ${filterTab === 'all' ? 'is-active' : ''}`}
                onClick={() => {
                  setFilterTab('all');
                  setCurrentPage(1);
                }}
              >
                All <span className="ogv-tab-badge">{totalCount}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'uncopied'}
                className={`ogv-tab ${filterTab === 'uncopied' ? 'is-active' : ''}`}
                onClick={() => {
                  setFilterTab('uncopied');
                  setCurrentPage(1);
                }}
              >
                Uncopied Only <span className="ogv-tab-badge">{remainingCount}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filterTab === 'copied'}
                className={`ogv-tab ${filterTab === 'copied' ? 'is-active' : ''}`}
                onClick={() => {
                  setFilterTab('copied');
                  setCurrentPage(1);
                }}
              >
                Copied Only <span className="ogv-tab-badge ogv-tab-badge--green">{copiedCount}</span>
              </button>
            </div>

            {/* Global Left / Center / Right Composition Switcher */}
            <div className="ogv-orient-box">
              <span className="ogv-orient-label">
                Kompozicija subjekta:
                {customOverridesCount > 0 && (
                  <button
                    type="button"
                    className="ogv-clear-overrides"
                    onClick={() => setCardOrientations({})}
                  >
                    Reset {customOverridesCount} custom
                  </button>
                )}
              </span>
              <div className="ogv-orient-group" role="group" aria-label="Globalna kompozicija kadra">
                <button
                  type="button"
                  className={`ogv-orient-btn ${globalOrientation === 'left' ? 'is-active' : ''}`}
                  onClick={() => handleGlobalOrientationChange('left')}
                  title="Subjekat levo (within the left third), negativan prostor desno"
                >
                  <IconFrameLayout mode="left" />
                  <span>Left</span>
                </button>
                <button
                  type="button"
                  className={`ogv-orient-btn ${globalOrientation === 'center' ? 'is-active' : ''}`}
                  onClick={() => handleGlobalOrientationChange('center')}
                  title="Subjekat u centru sa balansiranim tamnim negativnim prostorom oko ivica"
                >
                  <IconFrameLayout mode="center" />
                  <span>Center</span>
                </button>
                <button
                  type="button"
                  className={`ogv-orient-btn ${globalOrientation === 'right' ? 'is-active' : ''}`}
                  onClick={() => handleGlobalOrientationChange('right')}
                  title="Default: Subjekat desno (within the right third), negativan prostor levo"
                >
                  <IconFrameLayout mode="right" />
                  <span>Right</span>
                  <span className="ogv-default-tag">Default</span>
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Search + Camera + Subject + FileCode Toggle */}
          <div className="ogv-filters-row">
            <div className="ogv-search-wrap">
              <span className="ogv-search-icon">
                <IconSearch size={15} />
              </span>
              <input
                type="text"
                className="ogv-search-input"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Pretraga po broju (#42), fajlu (render_1767), kameri (Leica, Phase One), motivu (vortex, eclipse)..."
                aria-label="Pretraga promptova"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ogv-search-clear"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label="Obriši pretragu"
                >
                  <IconX size={13} />
                </button>
              )}
            </div>

            <select
              className="ogv-select"
              value={selectedCamera}
              onChange={(e) => {
                setSelectedCamera(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter po kameri"
            >
              <option value="all">Sve kamere (6)</option>
              {CAMERA_LABELS.map((label, idx) => (
                <option key={label} value={idx}>
                  {label}
                </option>
              ))}
            </select>

            <select
              className="ogv-select"
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter po subjektu"
            >
              <option value="all">Svi motivi (5)</option>
              {SUBJECT_LABELS.map((label, idx) => (
                <option key={label} value={idx}>
                  {label}
                </option>
              ))}
            </select>

            <label className="ogv-toggle-chip" title="Uključi prefiks npr. render_1767.EXR: prilikom kopiranja">
              <input
                type="checkbox"
                checked={includeFileCode}
                onChange={(e) => setIncludeFileCode(e.target.checked)}
              />
              <span>Prefix FileCode</span>
            </label>
          </div>
        </section>

        {/* Results Info & Page Size Bar */}
        <div ref={listTopRef} className="ogv-results-bar">
          <div className="ogv-results-summary">
            Prikazano{' '}
            <strong>
              {filteredPrompts.length === 0
                ? 0
                : `${((safePage - 1) * pageSize + 1).toLocaleString('sr-RS')}–${Math.min(
                    safePage * pageSize,
                    filteredPrompts.length
                  ).toLocaleString('sr-RS')}`}
            </strong>{' '}
            od <strong>{filteredPrompts.length.toLocaleString('sr-RS')}</strong> rezultata
            <span className="ogv-results-mode-tag">
              Režim:{' '}
              {globalOrientation === 'right'
                ? 'RIGHT (Subjekat desno · UI levo)'
                : globalOrientation === 'left'
                ? 'LEFT (Subjekat levo · UI desno)'
                : 'CENTER (Centralna kompozicija)'}
            </span>
          </div>

          <div className="ogv-pagesize-wrap">
            <span>Po stranici:</span>
            {PAGE_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`ogv-pagesize-btn ${pageSize === sz ? 'is-active' : ''}`}
                onClick={() => {
                  setPageSize(sz);
                  setCurrentPage(1);
                }}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Cards List */}
        {pageItems.length === 0 ? (
          <div className="ogv-empty-state">
            <div className="ogv-empty-title">Nema promptova za izabrane filtere</div>
            <p className="ogv-empty-sub">
              Pokušajte da uklonite pojam za pretragu ili promenite status filter tab.
            </p>
            <button
              type="button"
              className="ogv-empty-reset"
              onClick={() => {
                setSearchQuery('');
                setSelectedCamera('all');
                setSelectedSubject('all');
                setFilterTab('all');
                setCurrentPage(1);
              }}
            >
              Poništi sve filtere
            </button>
          </div>
        ) : (
          <section className="ogv-cards-list" aria-label="Lista promptova">
            {pageItems.map((item) => {
              const override = cardOrientations[item.id];
              return (
                <PromptCard
                  key={item.id}
                  item={item}
                  isCopied={copiedIds.has(item.id)}
                  effectiveOrientation={override || globalOrientation}
                  isOverridden={Boolean(override)}
                  includeFileCode={includeFileCode}
                  feedbackState={feedbackMap[item.id] || null}
                  onCopy={handleCopyPrompt}
                  onUnmark={handleUnmarkCopied}
                  onCardOrientationChange={handleCardOrientationChange}
                />
              );
            })}
          </section>
        )}

        {/* Pagination Controls */}
        {filteredPrompts.length > 0 && (
          <nav className="ogv-pagination" aria-label="Paginacija promptova">
            <div className="ogv-page-buttons">
              <button
                type="button"
                className="ogv-page-btn"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
              >
                ← Prethodna
              </button>

              {paginationRange.map((entry, idx) =>
                entry === '...' ? (
                  <span key={`dots-${idx}`} className="ogv-page-dots">
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    className={`ogv-page-btn ogv-page-num ${safePage === entry ? 'is-active' : ''}`}
                    onClick={() => goToPage(entry)}
                  >
                    {entry}
                  </button>
                )
              )}

              <button
                type="button"
                className="ogv-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
              >
                Sledeća →
              </button>
            </div>

            <form className="ogv-jump-form" onSubmit={handleJumpSubmit}>
              <label htmlFor="ogv-jump-input" className="ogv-jump-label">
                Stranica ({safePage}/{totalPages}):
              </label>
              <input
                id="ogv-jump-input"
                type="number"
                min={1}
                max={totalPages}
                className="ogv-jump-input"
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder="#"
              />
              <button type="submit" className="ogv-jump-btn">
                Idi
              </button>
            </form>
          </nav>
        )}
      </main>

      {/* Subtle Floating Toast Notification */}
      {toastMessage && (
        <div className="ogv-toast" role="status" aria-live="polite">
          <span className="ogv-gold-dot" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

/* --- Scoped Visionary Factory V10 Luxury Dark-Mode Stylesheet --- */

const VAULT_STYLES = `
.ogv-root {
  --ogv-bg: #05070B;
  --ogv-surface: #0B0F17;
  --ogv-surface-elevated: #101622;
  --ogv-border: rgba(212, 175, 55, 0.16);
  --ogv-border-subtle: rgba(255, 255, 255, 0.08);
  --ogv-gold: #D4AF37;
  --ogv-gold-bright: #F3D678;
  --ogv-gold-dim: rgba(212, 175, 55, 0.14);
  --ogv-emerald: #22C55E;
  --ogv-emerald-dim: rgba(34, 197, 94, 0.14);
  --ogv-text: #F1F5F9;
  --ogv-text-muted: #94A3B8;
  --ogv-text-dim: #64748B;

  position: relative;
  min-height: 100vh;
  background-color: var(--ogv-bg);
  color: var(--ogv-text);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
  padding-bottom: 64px;
}

.ogv-root *, .ogv-root *::before, .ogv-root *::after {
  box-sizing: border-box;
}

.ogv-aura {
  pointer-events: none;
  position: fixed;
  top: -180px;
  left: 50%;
  transform: translateX(-50%);
  width: 900px;
  height: 360px;
  background: radial-gradient(ellipse at center, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0.03) 45%, transparent 72%);
  z-index: 0;
}

.ogv-container {
  position: relative;
  z-index: 1;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Header */
.ogv-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(5, 7, 11, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--ogv-border);
}

.ogv-header-inner {
  padding-top: 16px;
  padding-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ogv-brand-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.ogv-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--ogv-gold);
  margin-bottom: 4px;
}

.ogv-gold-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ogv-gold);
  box-shadow: 0 0 10px rgba(212, 175, 55, 0.85);
  display: inline-block;
  flex-shrink: 0;
}

.ogv-title {
  margin: 0;
  font-size: clamp(20px, 2.4vw, 27px);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #FFFFFF;
}

.ogv-gold-text {
  background: linear-gradient(135deg, #F6E297 0%, #D4AF37 55%, #A67C00 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.ogv-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.ogv-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(212, 175, 55, 0.28);
  color: var(--ogv-text-muted);
  padding: 9px 13px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-decoration: none;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
}

.ogv-nav-link:hover {
  color: var(--ogv-gold-bright);
  border-color: rgba(212, 175, 55, 0.6);
  background: rgba(212, 175, 55, 0.1);
  transform: translateY(-1px);
}

.ogv-export-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.08));
  border: 1px solid rgba(212, 175, 55, 0.55);
  color: var(--ogv-gold-bright);
  padding: 9px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}

.ogv-export-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.34), rgba(212, 175, 55, 0.14));
  box-shadow: 0 0 22px rgba(212, 175, 55, 0.22);
  transform: translateY(-1px);
}

.ogv-export-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ogv-export-count {
  background: var(--ogv-gold);
  color: #05070B;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.ogv-reset-btn {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--ogv-text-muted);
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.ogv-reset-btn:hover {
  border-color: rgba(239, 68, 68, 0.45);
  color: #FCA5A5;
}

.ogv-reset-btn--confirm {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(239, 68, 68, 0.65);
  color: #FECACA;
}

/* Stats Bar */
.ogv-stats-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.ogv-stats-text {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--ogv-text-muted);
}

.ogv-stat-num {
  color: #FFFFFF;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 700;
}

.ogv-stat-num--copied {
  color: var(--ogv-emerald);
}

.ogv-stat-num--remaining {
  color: var(--ogv-gold-bright);
}

.ogv-stat-sep {
  color: rgba(255, 255, 255, 0.18);
}

.ogv-progress-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 190px;
}

.ogv-progress-track {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  overflow: hidden;
}

.ogv-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #D4AF37, #22C55E);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.ogv-progress-pct {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  color: var(--ogv-gold);
  min-width: 44px;
  text-align: right;
}

/* Main Content */
.ogv-main {
  padding-top: 22px;
}

.ogv-controls-panel {
  background: var(--ogv-surface);
  border: 1px solid var(--ogv-border);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
}

.ogv-controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

/* Tabs */
.ogv-tabs {
  display: inline-flex;
  background: #06090F;
  border: 1px solid var(--ogv-border-subtle);
  border-radius: 11px;
  padding: 4px;
  gap: 4px;
  flex-wrap: wrap;
}

.ogv-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--ogv-text-muted);
  padding: 7px 13px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.ogv-tab:hover {
  color: #FFFFFF;
}

.ogv-tab.is-active {
  background: rgba(212, 175, 55, 0.14);
  border-color: rgba(212, 175, 55, 0.42);
  color: var(--ogv-gold-bright);
  font-weight: 600;
}

.ogv-tab-badge {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--ogv-text);
}

.ogv-tab-badge--green {
  background: rgba(34, 197, 94, 0.18);
  color: #86EFAC;
}

/* Global Orientation Switcher */
.ogv-orient-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.ogv-orient-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ogv-text-muted);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ogv-clear-overrides {
  background: rgba(212, 175, 55, 0.14);
  border: 1px solid rgba(212, 175, 55, 0.35);
  color: var(--ogv-gold-bright);
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 6px;
  cursor: pointer;
}

.ogv-orient-group {
  display: inline-flex;
  background: #06090F;
  border: 1px solid rgba(212, 175, 55, 0.25);
  border-radius: 11px;
  padding: 4px;
  gap: 4px;
}

.ogv-orient-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--ogv-text-muted);
  padding: 7px 13px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.ogv-orient-btn:hover {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.04);
}

.ogv-orient-btn.is-active {
  background: linear-gradient(135deg, #D4AF37 0%, #B88F1D 100%);
  color: #05070B;
  box-shadow: 0 2px 14px rgba(212, 175, 55, 0.35);
}

.ogv-default-tag {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(5, 7, 11, 0.24);
}

.ogv-orient-btn:not(.is-active) .ogv-default-tag {
  background: rgba(255, 255, 255, 0.08);
  color: var(--ogv-text-dim);
}

/* Search & Filter Row */
.ogv-filters-row {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  gap: 10px;
  align-items: center;
}

@media (max-width: 960px) {
  .ogv-filters-row {
    grid-template-columns: 1fr 1fr;
  }
  .ogv-search-wrap {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .ogv-filters-row {
    grid-template-columns: 1fr;
  }
}

.ogv-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.ogv-search-icon {
  position: absolute;
  left: 13px;
  color: var(--ogv-gold);
  display: flex;
  pointer-events: none;
}

.ogv-search-input {
  width: 100%;
  background: #06090F;
  border: 1px solid var(--ogv-border-subtle);
  color: #FFFFFF;
  padding: 10px 36px 10px 38px;
  border-radius: 10px;
  font-size: 13.5px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.ogv-search-input::placeholder {
  color: var(--ogv-text-dim);
}

.ogv-search-input:focus {
  border-color: rgba(212, 175, 55, 0.6);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.12);
}

.ogv-search-clear {
  position: absolute;
  right: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  color: var(--ogv-text-muted);
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ogv-search-clear:hover {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.15);
}

.ogv-select {
  background: #06090F;
  border: 1px solid var(--ogv-border-subtle);
  color: var(--ogv-text);
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13px;
  outline: none;
  cursor: pointer;
  min-width: 185px;
}

.ogv-select:focus {
  border-color: rgba(212, 175, 55, 0.55);
}

.ogv-toggle-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #06090F;
  border: 1px solid var(--ogv-border-subtle);
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  color: var(--ogv-text-muted);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.ogv-toggle-chip input {
  accent-color: var(--ogv-gold);
  cursor: pointer;
}

/* Results Bar */
.ogv-results-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 18px 0 14px;
  font-size: 13px;
  color: var(--ogv-text-muted);
}

.ogv-results-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ogv-results-summary strong {
  color: #FFFFFF;
}

.ogv-results-mode-tag {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ogv-gold);
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.25);
  padding: 2px 9px;
  border-radius: 999px;
}

.ogv-pagesize-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
}

.ogv-pagesize-btn {
  background: var(--ogv-surface);
  border: 1px solid var(--ogv-border-subtle);
  color: var(--ogv-text-muted);
  padding: 4px 9px;
  border-radius: 7px;
  font-size: 12px;
  cursor: pointer;
}

.ogv-pagesize-btn.is-active {
  border-color: var(--ogv-gold);
  color: var(--ogv-gold-bright);
  background: var(--ogv-gold-dim);
  font-weight: 600;
}

/* Cards List */
.ogv-cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ogv-card {
  background: linear-gradient(180deg, rgba(16, 22, 34, 0.92) 0%, rgba(11, 15, 23, 0.96) 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 16px 18px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
}

.ogv-card:hover {
  border-color: rgba(212, 175, 55, 0.36);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.42);
}

.ogv-card--copied {
  background: linear-gradient(180deg, rgba(11, 22, 20, 0.88) 0%, rgba(8, 13, 17, 0.94) 100%);
  border-color: rgba(34, 197, 94, 0.32);
  box-shadow: inset 3px 0 0 #22C55E;
}

.ogv-card--copied .ogv-prompt-body {
  opacity: 0.8;
}

.ogv-card--copied:hover .ogv-prompt-body {
  opacity: 1;
}

.ogv-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.ogv-card-meta-left,
.ogv-card-meta-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ogv-id-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--ogv-gold-bright);
  background: rgba(212, 175, 55, 0.14);
  border: 1px solid rgba(212, 175, 55, 0.35);
  padding: 3px 8px;
  border-radius: 7px;
}

.ogv-filecode {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  color: #CBD5E1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.09);
  padding: 3px 8px;
  border-radius: 7px;
}

.ogv-copied-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #86EFAC;
  background: rgba(34, 197, 94, 0.16);
  border: 1px solid rgba(34, 197, 94, 0.45);
  padding: 3px 6px 3px 8px;
  border-radius: 999px;
}

.ogv-unmark-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border: none;
  color: #86EFAC;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  cursor: pointer;
  margin-left: 2px;
  padding: 0;
}

.ogv-unmark-btn:hover {
  background: rgba(239, 68, 68, 0.35);
  color: #FFFFFF;
}

/* Per-card mini orientation toggle */
.ogv-mini-orient {
  display: inline-flex;
  background: #06090F;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 2px;
  gap: 2px;
}

.ogv-mini-orient--custom {
  border-color: rgba(212, 175, 55, 0.55);
}

.ogv-mini-orient-btn {
  background: transparent;
  border: none;
  color: var(--ogv-text-dim);
  width: 24px;
  height: 24px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.12s ease;
}

.ogv-mini-orient-btn:hover {
  color: #FFFFFF;
}

.ogv-mini-orient-btn.is-active {
  background: rgba(212, 175, 55, 0.22);
  color: var(--ogv-gold-bright);
}

/* Copy / Re-Copy Button */
.ogv-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-width: 126px;
  padding: 7px 14px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease, background 0.14s ease, border-color 0.14s ease;
}

.ogv-copy-btn--primary {
  background: linear-gradient(135deg, #E5C158 0%, #D4AF37 55%, #B68D1C 100%);
  border: 1px solid #F3D678;
  color: #05070B;
  box-shadow: 0 2px 14px rgba(212, 175, 55, 0.26);
}

.ogv-copy-btn--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(212, 175, 55, 0.42);
}

.ogv-copy-btn--recopy {
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.45);
  color: var(--ogv-gold-bright);
}

.ogv-copy-btn--recopy:hover {
  background: rgba(212, 175, 55, 0.22);
  border-color: var(--ogv-gold);
  transform: translateY(-1px);
}

.ogv-copy-btn--copied-flash {
  background: rgba(34, 197, 94, 0.22);
  border: 1px solid #22C55E;
  color: #86EFAC;
  box-shadow: 0 0 18px rgba(34, 197, 94, 0.28);
}

.ogv-copy-btn--recopied-flash {
  background: linear-gradient(135deg, rgba(243, 214, 120, 0.26), rgba(34, 197, 94, 0.22));
  border: 1px solid var(--ogv-gold-bright);
  color: #FEF08A;
  box-shadow: 0 0 20px rgba(212, 175, 55, 0.34);
  animation: ogv-pulse 0.35s ease;
}

@keyframes ogv-pulse {
  0% { transform: scale(0.96); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
}

/* Subbar */
.ogv-card-subbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ogv-text-dim);
  margin-bottom: 10px;
}

.ogv-cat-label {
  color: #CBD5E1;
  font-weight: 500;
}

.ogv-dot {
  opacity: 0.45;
}

.ogv-cam-chip {
  color: var(--ogv-gold);
  font-weight: 500;
}

.ogv-orient-chip {
  margin-left: auto;
  font-size: 11px;
  color: var(--ogv-text-muted);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  padding: 2px 8px;
  border-radius: 6px;
}

/* Prompt Text */
.ogv-prompt-body {
  margin: 0 0 10px;
  font-size: 13.75px;
  line-height: 1.65;
  color: #E2E8F0;
  word-break: break-word;
  transition: opacity 0.15s ease;
}

.ogv-inline-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: var(--ogv-gold-bright);
  font-weight: 600;
}

.ogv-meta-tokens {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  color: #C8B472;
  background: rgba(212, 175, 55, 0.06);
  border: 1px solid rgba(212, 175, 55, 0.14);
  padding: 6px 10px;
  border-radius: 8px;
  line-height: 1.45;
}

/* Empty State */
.ogv-empty-state {
  text-align: center;
  padding: 56px 20px;
  background: var(--ogv-surface);
  border: 1px dashed rgba(212, 175, 55, 0.25);
  border-radius: 16px;
}

.ogv-empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #FFFFFF;
  margin-bottom: 6px;
}

.ogv-empty-sub {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--ogv-text-muted);
}

.ogv-empty-reset {
  background: rgba(212, 175, 55, 0.16);
  border: 1px solid rgba(212, 175, 55, 0.45);
  color: var(--ogv-gold-bright);
  padding: 8px 16px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* Pagination */
.ogv-pagination {
  margin-top: 24px;
  padding: 14px 16px;
  background: var(--ogv-surface);
  border: 1px solid var(--ogv-border-subtle);
  border-radius: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.ogv-page-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ogv-page-btn {
  background: #06090F;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--ogv-text);
  padding: 7px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.14s ease;
}

.ogv-page-btn:hover:not(:disabled) {
  border-color: rgba(212, 175, 55, 0.5);
  color: var(--ogv-gold-bright);
}

.ogv-page-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ogv-page-num.is-active {
  background: var(--ogv-gold);
  border-color: var(--ogv-gold);
  color: #05070B;
  font-weight: 700;
}

.ogv-page-dots {
  color: var(--ogv-text-dim);
  padding: 0 4px;
}

.ogv-jump-form {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ogv-jump-label {
  font-size: 12.5px;
  color: var(--ogv-text-muted);
}

.ogv-jump-input {
  width: 68px;
  background: #06090F;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #FFFFFF;
  padding: 6px 8px;
  border-radius: 7px;
  font-size: 12.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.ogv-jump-btn {
  background: rgba(212, 175, 55, 0.16);
  border: 1px solid rgba(212, 175, 55, 0.42);
  color: var(--ogv-gold-bright);
  padding: 6px 12px;
  border-radius: 7px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

/* Toast */
.ogv-toast {
  position: fixed;
  bottom: 22px;
  right: 22px;
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(11, 15, 23, 0.96);
  border: 1px solid rgba(212, 175, 55, 0.55);
  color: var(--ogv-gold-bright);
  padding: 11px 16px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
}
`;

export default ObsidianGoldVault;
