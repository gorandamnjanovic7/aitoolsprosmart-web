// ============================================================================
// FAJL: src/hide/V10PromptLoader.jsx
// RUTA / NAMENA: /goran-loader (V10 Prompt Vault & Optical Meta-Data Terminal — 350 Tema)
// ============================================================================
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEYS,
  ASPECT_RATIO_OPTIONS,
  THEME_GROUPS,
  THEMES_350,
  buildOpticalMetaBlock,
  generateUniqueV10Batch
} from './v10PromptLoaderData';
import { SUBJECT_POSITION_OPTIONS } from './v10SubjectFraming';
import { useHiddenNativeCursor } from './useHiddenNativeCursor';

function loadInitialPrompts() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        raw = localStorage.getItem(legacyKey);
        if (raw) break;
      }
    }
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    return [];
  }
  return [];
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

const SCOPED_STYLES = `
  .v10-loader-root {
    --bg-main: #090C12;
    --bg-card: #121722;
    --bg-input: #0B0E14;
    --gold: #C5A059;
    --gold-light: #F3E5AB;
    --blue-ai: #38BDF8;
    --orange-pro: #F97316;
    --text-main: #EAE6DF;
    --text-muted: #94A3B8;
    --green: #10B981;
    --green-bg: rgba(16, 185, 129, 0.14);
    --danger: #EF4444;
    --border: rgba(197, 160, 89, 0.32);

    background: radial-gradient(circle at top, #151C2C 0%, var(--bg-main) 55%);
    color: var(--text-main);
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    min-height: 100vh;
    padding: 24px 16px 60px;
    cursor: auto !important;
  }

  .v10-loader-root * { box-sizing: border-box; }
  .v10-loader-root button, .v10-loader-root a, .v10-loader-root select, .v10-loader-root label {
    cursor: pointer !important;
  }
  .v10-loader-root input, .v10-loader-root textarea {
    cursor: text !important;
  }

  .v10-loader-root .container { max-width: 1340px; margin: 0 auto; }

  .v10-loader-root .vault-nav-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 10px 14px;
    margin-bottom: 14px;
  }

  .v10-loader-root .vault-nav-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .v10-loader-root .vault-nav-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: var(--bg-input);
    color: var(--text-muted);
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
    text-decoration: none;
    transition: all 0.18s ease;
  }

  .v10-loader-root .vault-nav-pill:hover {
    border-color: var(--gold);
    color: var(--gold-light);
  }

  .v10-loader-root .vault-nav-pill.active {
    background: linear-gradient(90deg, var(--gold), #E2C383, var(--gold));
    color: #0B0E14;
    border-color: var(--gold-light);
  }

  .v10-loader-root .header {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 22px;
    padding: 22px 26px;
    margin-bottom: 18px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
    position: relative;
    overflow: hidden;
  }

  .v10-loader-root .header::before {
    content: "";
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, var(--gold), var(--gold-light), var(--gold), transparent);
  }

  .v10-loader-root .header-brand-wrap { display: flex; align-items: center; gap: 16px; }

  .v10-loader-root .brand-logo {
    width: 54px; height: 54px;
    object-fit: contain;
    border-radius: 14px;
    border: 1px solid var(--border);
    background: rgba(11, 14, 20, 0.85);
    padding: 4px;
    animation: v10LogoPulse 4s ease-in-out infinite;
  }

  @keyframes v10LogoPulse {
    0%, 100% { box-shadow: 0 0 16px rgba(197, 160, 89, 0.22); }
    50% { box-shadow: 0 0 28px rgba(249, 115, 22, 0.45); }
  }

  .v10-loader-root .brand-badge {
    display: inline-block;
    font-size: 10px; font-weight: 800;
    letter-spacing: 0.2em; text-transform: uppercase;
    color: var(--gold-light);
    background: rgba(197, 160, 89, 0.14);
    border: 1px solid var(--border);
    padding: 4px 12px; border-radius: 999px; margin-bottom: 6px;
  }

  .v10-loader-root .header h1 {
    font-size: 21px; font-weight: 900;
    letter-spacing: 0.04em; text-transform: uppercase; color: #FFFFFF;
    margin: 0;
  }

  .v10-loader-root .powered-by {
    display: inline-flex; align-items: center; gap: 5px;
    margin-top: 6px; font-size: 11px; font-weight: 800;
    letter-spacing: 0.14em; text-transform: uppercase;
    color: var(--text-muted); text-decoration: none;
  }
  .v10-loader-root .powered-by:hover { filter: brightness(1.2); }
  .v10-loader-root .powered-ai { color: var(--blue-ai); font-weight: 900; text-shadow: 0 0 12px rgba(56, 189, 248, 0.45); }
  .v10-loader-root .powered-pro { color: var(--orange-pro); font-weight: 900; text-shadow: 0 0 12px rgba(249, 115, 22, 0.45); }

  .v10-loader-root .stats-wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
  .v10-loader-root .stats-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

  .v10-loader-root .stat-pill {
    background: var(--bg-input);
    border: 1px solid rgba(255, 255, 255, 0.1);
    padding: 8px 14px; border-radius: 12px;
    font-size: 12px; font-weight: 700;
  }
  .v10-loader-root .stat-pill span { color: var(--gold-light); font-weight: 900; margin-left: 4px; }

  .v10-loader-root .progress-track {
    width: 100%; min-width: 240px; height: 6px;
    background: var(--bg-input); border-radius: 999px;
    overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .v10-loader-root .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--blue-ai), var(--green));
    transition: width 0.3s ease;
  }

  .v10-loader-root .mode-tabs { display: flex; gap: 10px; margin-bottom: 18px; }

  .v10-loader-root .tab-btn {
    flex: 1; padding: 14px 18px;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: var(--bg-card); color: var(--text-muted);
    font-size: 12px; font-weight: 800 !important;
    text-transform: uppercase !important; letter-spacing: 0.08em !important;
    cursor: pointer; transition: all 0.2s ease;
  }

  .v10-loader-root .tab-btn.active {
    background: linear-gradient(90deg, var(--gold), #E2C383, var(--gold));
    color: #0B0E14; border-color: var(--gold-light);
    box-shadow: 0 8px 24px rgba(197, 160, 89, 0.28);
  }

  .v10-loader-root .panel {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 20px; padding: 22px; margin-bottom: 20px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
  }

  .v10-loader-root label.field-label {
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: 10px;
    font-size: 11px; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.1em; color: var(--gold-light); margin-bottom: 8px;
  }

  .v10-loader-root .subject-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 8px;
  }

  .v10-loader-root .subject-header-title {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--gold-light);
  }

  .v10-loader-root .btn-inline-generate {
    padding: 7px 15px;
    border-radius: 10px;
    border: 1px solid var(--gold-light);
    background: linear-gradient(90deg, var(--gold), #E2C383, var(--gold));
    color: #0B0E14;
    font-size: 11px;
    font-weight: 900 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
    cursor: pointer;
    box-shadow: 0 4px 16px rgba(197, 160, 89, 0.32);
    transition: all 0.18s ease;
  }
  .v10-loader-root .btn-inline-generate:hover {
    filter: brightness(1.1);
    transform: translateY(-1px);
  }

  .v10-loader-root .badge-100 {
    background: rgba(16, 185, 129, 0.16);
    color: #34D399;
    border: 1px solid rgba(16, 185, 129, 0.4);
    padding: 2px 10px; border-radius: 999px; font-size: 10px;
  }

  .v10-loader-root .badge-meta {
    background: rgba(56, 189, 248, 0.15);
    color: var(--blue-ai);
    border: 1px solid rgba(56, 189, 248, 0.38);
    padding: 2px 10px; border-radius: 999px; font-size: 10px;
    letter-spacing: 0.08em;
  }

  .v10-loader-root textarea,
  .v10-loader-root input[type="text"],
  .v10-loader-root input[type="number"],
  .v10-loader-root select {
    width: 100%; background: var(--bg-input);
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #FFFFFF; border-radius: 12px;
    padding: 11px 14px; font-size: 13px;
    font-family: 'Consolas', 'Monaco', monospace;
    outline: none; transition: border-color 0.2s;
  }
  .v10-loader-root textarea:focus,
  .v10-loader-root input:focus,
  .v10-loader-root select:focus { border-color: var(--gold); }
  .v10-loader-root textarea { min-height: 145px; resize: vertical; line-height: 1.5; }

  .v10-loader-root select optgroup { background: #0B0E14; color: var(--gold-light); font-weight: 800; }
  .v10-loader-root select option { background: #121722; color: #FFFFFF; }

  .v10-loader-root .grid-controls {
    display: grid;
    grid-template-columns: 2.2fr 1fr 0.8fr;
    gap: 14px; margin-bottom: 14px;
  }

  .v10-loader-root .framing-position-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--bg-input);
    border: 1px solid rgba(197, 160, 89, 0.28);
    border-radius: 14px;
    padding: 10px 14px;
    margin-bottom: 14px;
  }

  .v10-loader-root .framing-position-label {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--gold-light);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .v10-loader-root .framing-segmented {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .v10-loader-root .framing-seg-btn {
    padding: 7px 13px;
    border-radius: 9px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #121722;
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 800 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.06em !important;
    transition: all 0.16s ease;
  }

  .v10-loader-root .framing-seg-btn:hover {
    border-color: var(--gold);
    color: #FFFFFF;
  }

  .v10-loader-root .framing-seg-btn.active {
    background: linear-gradient(90deg, var(--gold), #E2C383, var(--gold));
    color: #0B0E14;
    border-color: var(--gold-light);
    box-shadow: 0 4px 14px rgba(197, 160, 89, 0.28);
  }

  .v10-loader-root .prompt-pos-tag {
    display: inline-block;
    font-size: 10px; font-weight: 800;
    color: var(--gold-light);
    background: rgba(197, 160, 89, 0.16);
    border: 1px solid rgba(197, 160, 89, 0.42);
    padding: 2px 8px; border-radius: 6px;
    font-family: 'Consolas', monospace;
  }

  .v10-loader-root .meta-engine-box {
    background: linear-gradient(180deg, rgba(11, 14, 20, 0.95), rgba(15, 21, 33, 0.92));
    border: 1px solid rgba(56, 189, 248, 0.3);
    border-radius: 16px;
    padding: 15px 16px;
    margin-bottom: 16px;
  }

  .v10-loader-root .meta-engine-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
    padding-bottom: 9px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .v10-loader-root .meta-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 12px;
  }

  .v10-loader-root .meta-toggles-row {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    align-items: center;
    padding-top: 4px;
  }

  @media (max-width: 960px) {
    .v10-loader-root .grid-controls,
    .v10-loader-root .meta-grid-3 { grid-template-columns: 1fr; }
  }

  .v10-loader-root .catalog-box {
    background: var(--bg-input);
    border: 1px solid rgba(197, 160, 89, 0.25);
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 14px;
  }

  .v10-loader-root .catalog-header {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
    gap: 10px; margin-bottom: 10px;
  }

  .v10-loader-root .theme-grid-100 {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
    gap: 6px;
    max-height: 220px;
    overflow-y: auto;
    padding-right: 4px;
  }

  .v10-loader-root .theme-chip {
    background: #121826;
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: #CBD5E1;
    border-radius: 8px;
    padding: 7px 10px;
    font-size: 11px !important;
    font-weight: 700 !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    text-align: left;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: all 0.15s ease;
  }
  .v10-loader-root .theme-chip:hover { border-color: var(--gold); color: #FFFFFF; }
  .v10-loader-root .theme-chip.active {
    background: rgba(197, 160, 89, 0.22);
    border-color: var(--gold-light);
    color: var(--gold-light);
  }
  .v10-loader-root .theme-chip b { color: var(--blue-ai); margin-right: 4px; }

  .v10-loader-root .controls-row {
    display: flex; flex-wrap: wrap; gap: 12px;
    margin-top: 14px; align-items: center; justify-content: space-between;
  }

  .v10-loader-root .btn {
    padding: 11px 16px; border-radius: 12px;
    border: 1px solid transparent;
    font-size: 12px; font-weight: 800 !important;
    text-transform: uppercase !important; letter-spacing: 0.06em !important;
    cursor: pointer; transition: all 0.18s ease;
    display: inline-flex; align-items: center; gap: 7px;
  }
  .v10-loader-root .btn-gold {
    background: linear-gradient(90deg, var(--gold), #E2C383, var(--gold));
    color: #0B0E14; border-color: var(--gold-light);
  }
  .v10-loader-root .btn-gold:hover { filter: brightness(1.08); transform: translateY(-1px); }
  .v10-loader-root .btn-blue {
    background: linear-gradient(90deg, #0284C7, #38BDF8);
    color: #041019; font-weight: 900 !important;
  }
  .v10-loader-root .btn-blue:hover { filter: brightness(1.1); transform: translateY(-1px); }
  .v10-loader-root .btn-green { background: var(--green); color: #04130E; font-weight: 900 !important; }
  .v10-loader-root .btn-green:hover { filter: brightness(1.1); }
  .v10-loader-root .btn-dark {
    background: #1A2232; color: var(--text-main);
    border-color: rgba(255, 255, 255, 0.14);
  }
  .v10-loader-root .btn-dark:hover { border-color: var(--gold); color: var(--gold-light); }
  .v10-loader-root .btn-danger {
    background: rgba(239, 68, 68, 0.15); color: #FCA5A5;
    border-color: rgba(239, 68, 68, 0.35);
  }
  .v10-loader-root .btn-danger:hover { background: var(--danger); color: #FFFFFF; }

  .v10-loader-root .toolbar {
    background: rgba(18, 23, 34, 0.94);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px; padding: 14px 18px; margin-bottom: 18px;
    display: flex; flex-wrap: wrap; gap: 12px;
    align-items: center; justify-content: space-between;
    position: sticky; top: 84px; z-index: 40;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.65);
  }
  .v10-loader-root .toolbar-left,
  .v10-loader-root .toolbar-right { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .v10-loader-root .search-input { width: 230px !important; font-family: 'Segoe UI', sans-serif !important; padding: 9px 12px !important; }

  .v10-loader-root .prompt-list { display: flex; flex-direction: column; gap: 10px; }

  .v10-loader-root .prompt-card {
    background: var(--bg-card);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px; padding: 14px 16px;
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 14px; transition: transform 0.16s ease, border-color 0.16s ease;
  }
  .v10-loader-root .prompt-card:hover { border-color: var(--gold); transform: translateY(-1px); }
  .v10-loader-root .prompt-card.copied {
    background: rgba(16, 185, 129, 0.08);
    border-color: rgba(16, 185, 129, 0.55);
  }

  .v10-loader-root .prompt-left { display: flex; align-items: flex-start; gap: 12px; flex: 1; min-width: 0; }

  .v10-loader-root .prompt-num {
    background: var(--bg-input); border: 1px solid var(--border);
    color: var(--gold-light); font-family: 'Consolas', monospace;
    font-size: 12px; font-weight: 900;
    padding: 6px 10px; border-radius: 8px; white-space: nowrap;
  }
  .v10-loader-root .prompt-card.copied .prompt-num {
    background: var(--green-bg); border-color: var(--green); color: #6EE7B7;
  }

  .v10-loader-root .tag-row {
    display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 5px;
  }

  .v10-loader-root .prompt-theme-tag {
    display: inline-block;
    font-size: 10px; font-weight: 800;
    color: var(--blue-ai);
    background: rgba(56, 189, 248, 0.1);
    border: 1px solid rgba(56, 189, 248, 0.25);
    padding: 2px 8px; border-radius: 6px;
    font-family: 'Segoe UI', sans-serif;
  }

  .v10-loader-root .prompt-meta-tag {
    display: inline-block;
    font-size: 10px; font-weight: 800;
    color: var(--orange-pro);
    background: rgba(249, 115, 22, 0.11);
    border: 1px solid rgba(249, 115, 22, 0.3);
    padding: 2px 8px; border-radius: 6px;
    font-family: 'Consolas', monospace;
  }

  .v10-loader-root .prompt-text {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 13px; line-height: 1.55; color: #F8FAFC;
    word-break: break-word; white-space: pre-wrap; flex: 1;
  }
  .v10-loader-root .prompt-card.copied .prompt-text { color: #CBD5E1; }

  .v10-loader-root .prompt-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

  .v10-loader-root .copy-btn {
    padding: 9px 16px; border-radius: 10px;
    border: 1px solid var(--border);
    background: #1A2234; color: var(--gold-light);
    font-size: 11px; font-weight: 900 !important; text-transform: uppercase !important;
    letter-spacing: 0.08em !important; cursor: pointer; min-width: 108px;
  }
  .v10-loader-root .copy-btn:hover { background: var(--gold); color: #0B0E14; }
  .v10-loader-root .prompt-card.copied .copy-btn {
    background: var(--green); border-color: var(--green); color: #04130E;
  }

  .v10-loader-root .unmark-btn,
  .v10-loader-root .del-btn {
    padding: 9px 11px; border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: var(--bg-input); color: var(--text-muted);
    cursor: pointer; font-size: 12px; font-weight: 800 !important;
  }
  .v10-loader-root .unmark-btn:hover { border-color: var(--gold); color: var(--gold-light); }
  .v10-loader-root .del-btn:hover { background: var(--danger); color: #FFFFFF; border-color: var(--danger); }

  .v10-loader-root .empty-state {
    text-align: center; padding: 48px 20px;
    background: var(--bg-card);
    border: 1px dashed rgba(197, 160, 89, 0.35);
    border-radius: 18px; color: var(--text-muted); font-size: 14px;
  }

  .v10-loader-root .checkbox-label {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 12px; font-weight: 700; cursor: pointer; user-select: none;
  }
  .v10-loader-root .checkbox-label input { width: 16px; height: 16px; accent-color: var(--gold); }

  .v10-loader-root .toast {
    position: fixed; bottom: 22px; right: 22px;
    background: #0F172A; border: 1px solid var(--gold);
    color: var(--gold-light); padding: 12px 20px; border-radius: 12px;
    font-size: 12px; font-weight: 800;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.75);
    opacity: 0; transform: translateY(12px);
    pointer-events: none; transition: all 0.22s ease; z-index: 9999;
  }
  .v10-loader-root .toast.show { opacity: 1; transform: translateY(0); }
`;

export default function V10PromptLoader() {
  useHiddenNativeCursor();
  const [promptsData, setPromptsData] = useState(loadInitialPrompts);
  const [activeMode, setActiveMode] = useState('generate');
  const [logoVisible, setLogoVisible] = useState(true);

  // Paste tab states
  const [pasteInput, setPasteInput] = useState('');
  const [stripNumbers, setStripNumbers] = useState(true);
  const [pasteInjectMeta, setPasteInjectMeta] = useState(false);
  const [ipSafeAppend, setIpSafeAppend] = useState(false);
  const [splitMode, setSplitMode] = useState('line');

  // Generator tab states
  const [themeSearch, setThemeSearch] = useState('');
  const [genCategory, setGenCategory] = useState('');
  const [genRatio, setGenRatio] = useState('--ar 16:9');
  const [genCount, setGenCount] = useState(100);
  const [genPosition, setGenPosition] = useState('auto');
  const [genSubject, setGenSubject] = useState('');
  const [genIpSafe, setGenIpSafe] = useState(true);

  // Optical & RAW EXIF settings
  const [camChoice, setCamChoice] = useState('AUTO_SMART');
  const [optChoice, setOptChoice] = useState('AUTO_OPTICS');
  const [physChoice, setPhysChoice] = useState('AUTO_PHYSICS');
  const [useFilename, setUseFilename] = useState(true);
  const [useExifTags, setUseExifTags] = useState(true);

  // Toolbar filters
  const [searchBox, setSearchBox] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Toast & refs
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef(null);
  const batchCounterRef = useRef(0);
  const txtFileRef = useRef(null);
  const jsonFileRef = useRef(null);
  const categorySelectRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(promptsData));
    } catch {
      // storage quota warning ignored silently on rapid state updates
    }
  }, [promptsData]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const scrollToPromptCard = useCallback((targetIndex) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(`v10-pcard-${targetIndex}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }, []);

  const filteredCatalogThemes = useMemo(() => {
    const q = themeSearch.toLowerCase().trim();
    if (!q) return THEMES_350;
    return THEMES_350.filter((t) => `#${t.code} ${t.name} ${t.subject}`.toLowerCase().includes(q));
  }, [themeSearch]);

  const stats = useMemo(() => {
    const total = promptsData.length;
    const copied = promptsData.filter((p) => p.copied).length;
    const remaining = total - copied;
    const pct = total > 0 ? Math.round((copied / total) * 100) : 0;
    return { total, copied, remaining, pct };
  }, [promptsData]);

  const visiblePrompts = useMemo(() => {
    const q = searchBox.toLowerCase().trim();
    return promptsData
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (filterStatus === 'uncopied' && item.copied) return false;
        if (filterStatus === 'copied' && !item.copied) return false;
        if (q) {
          const target = `${item.themeLabel || ''} ${item.metaBadge || ''} ${item.framingBadge || ''} ${item.text}`.toLowerCase();
          if (!target.includes(q)) return false;
        }
        return true;
      });
  }, [promptsData, searchBox, filterStatus]);

  const handleSelectChip = (code) => {
    setGenCategory(code);
    const t = THEMES_350.find((x) => x.code === code);
    if (t) showToast(`Izabrana tema #${t.code}: ${t.name}`);
  };

  const runBatchGeneration = (replaceAll, overrideCode = null, overrideCount = null) => {
    const selectedCode = overrideCode !== null ? overrideCode : genCategory;
    const customSubj = genSubject.trim();

    if (!selectedCode && !customSubj) {
      showToast('Izaberi V10 temu iz menija ili upiši svoj subjekt u polje!');
      if (categorySelectRef.current) categorySelectRef.current.focus();
      return;
    }

    const targetCount = overrideCount !== null ? overrideCount : genCount;
    batchCounterRef.current += 1;

    const metaSettings = { camChoice, optChoice, physChoice, useFilename, useExifTags };
    const existingList = replaceAll ? [] : promptsData;

    const generated = generateUniqueV10Batch({
      selectedCode,
      customSubj,
      ratio: genRatio,
      count: targetCount,
      ipSafe: genIpSafe,
      metaSettings,
      subjectPosition: genPosition,
      existingPrompts: existingList,
      batchSalt: batchCounterRef.current,
      markAsAdded: !replaceAll && promptsData.length > 0
    });

    const firstFocusIndex = replaceAll ? 0 : promptsData.length;
    setPromptsData(replaceAll ? generated : [...promptsData, ...generated]);
    setSearchBox('');
    setFilterStatus('all');

    setTimeout(() => scrollToPromptCard(firstFocusIndex), 30);

    const themeInfo =
      selectedCode === 'ALL_350_MIX'
        ? 'Svih 350 V10 Tema'
        : selectedCode
        ? `Tema #${selectedCode}`
        : 'Custom V10 Subjekt';

    if (replaceAll) {
      showToast(`Izgenerisano ${generated.length} unikatnih promptova (${themeInfo}) od #0001!`);
    } else {
      const startNum = '#' + String(firstFocusIndex + 1).padStart(4, '0');
      showToast(`+ Dodato ${generated.length} promptova (${themeInfo}) od ${startNum} — fokusirano!`);
    }
  };

  const handleGenerateAll350 = () => {
    setGenCategory('ALL_350_MIX');
    setGenCount(350);
    runBatchGeneration(true, 'ALL_350_MIX', 350);
  };

  const handleImportPasted = (replaceAll) => {
    if (!pasteInput.trim()) return showToast('Polje za unos je prazno!');
    if (replaceAll && promptsData.length > 0) {
      if (!window.confirm('Da li sigurno želiš da zameniš celu postojeću listu?')) return;
    }

    const chunks = splitMode === 'blank' ? pasteInput.split(/\r?\n\s*\r?\n+/) : pasteInput.split(/\r?\n/);
    const existingSet = new Set(replaceAll ? [] : promptsData.map((p) => p.text));
    const metaSettings = { camChoice, optChoice, physChoice, useFilename, useExifTags };

    const newItems = [];
    let idxCounter = 0;

    for (const ch of chunks) {
      let s = ch.replace(/\s+/g, ' ').trim();
      if (stripNumbers) {
        s = s.replace(/^(?:#?\d+[.):\-\s]+|prompt\s*#?\d+[.):\-\s]+)/i, '').trim();
      }
      if (s.length < 4) continue;

      let badge = '';
      if (pasteInjectMeta) {
        const metaPack = buildOpticalMetaBlock('studio', s, idxCounter, metaSettings, idxCounter);
        if (metaPack.metaText) {
          s += `, ${metaPack.metaText}`;
          badge = metaPack.metaBadge;
        }
      }
      if (ipSafeAppend && !/zero logos|no logos|unbranded/i.test(s)) {
        s += ', 100% unbranded commercial visual, zero logos, zero badges, zero text, no watermark';
      }
      if (existingSet.has(s)) continue;
      existingSet.add(s);

      newItems.push({
        id: `${Date.now().toString(36)}_${idxCounter}_${Math.random().toString(36).slice(2, 6)}`,
        themeLabel: 'Custom Import',
        metaBadge: badge,
        text: s,
        copied: false
      });
      idxCounter++;
    }

    if (!newItems.length) return showToast('Nije pronađen nijedan novi validan prompt.');
    const firstNewIdx = replaceAll ? 0 : promptsData.length;
    setPromptsData(replaceAll ? newItems : [...promptsData, ...newItems]);
    setPasteInput('');
    setSearchBox('');
    setFilterStatus('all');
    setTimeout(() => scrollToPromptCard(firstNewIdx), 30);
    showToast(`Ubačeno ${newItems.length} unikatnih promptova!`);
  };

  const handleTxtUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setPasteInput(String(e.target?.result || ''));
      showToast(`Fajl "${file.name}" učitan — klikni "+ Dodaj u Listu"`);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleJsonImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result || '[]'));
        if (!Array.isArray(parsed)) throw new Error('Bad JSON');
        const valid = parsed
          .filter((item) => item && typeof item.text === 'string' && item.text.trim())
          .map((item, i) => ({
            id: item.id || `${Date.now().toString(36)}_${i}`,
            themeLabel: item.themeLabel || '',
            metaBadge: item.metaBadge || '',
            framingBadge: item.framingBadge || '',
            descCore: item.descCore || '',
            text: item.text.trim(),
            copied: Boolean(item.copied)
          }));
        if (!valid.length) return showToast('JSON fajl je prazan.');
        setPromptsData(valid);
        showToast(`Učitano ${valid.length} promptova sa sačuvanim ✓ statusima!`);
      } catch {
        showToast('Greška pri čitanju JSON fajla!');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const copySinglePrompt = async (index) => {
    const item = promptsData[index];
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = item.text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setPromptsData((prev) => prev.map((p, i) => (i === index ? { ...p, copied: true } : p)));
    showToast(`Kopiran Prompt #${String(index + 1).padStart(4, '0')} ✓`);
  };

  const toggleCopiedStatus = (index) => {
    setPromptsData((prev) => prev.map((p, i) => (i === index ? { ...p, copied: !p.copied } : p)));
  };

  const copyNextUncopied = () => {
    const idx = promptsData.findIndex((p) => !p.copied);
    if (idx === -1) return showToast('Svi promptovi u listi su već kopirani!');
    copySinglePrompt(idx);
    scrollToPromptCard(idx);
  };

  const deletePrompt = (index) => {
    setPromptsData((prev) => prev.filter((_, i) => i !== index));
  };

  const resetCopiedMarks = () => {
    if (!promptsData.length) return;
    if (window.confirm('Resetovati SVE zelene ✓ oznake na Neiskorišćeno?')) {
      setPromptsData((prev) => prev.map((p) => ({ ...p, copied: false })));
      showToast('Sve ✓ oznake su resetovane.');
    }
  };

  const clearAllPrompts = () => {
    if (!promptsData.length) return;
    if (window.confirm('Obrisati sve promptove iz liste?')) {
      setPromptsData([]);
      showToast('Lista je obrisana.');
    }
  };

  const exportTxt = () => {
    if (!promptsData.length) return showToast('Lista je prazna!');
    downloadBlob(promptsData.map((p) => p.text).join('\n\n'), 'V10_Optical_MetaData_Prompts_350.txt', 'text/plain;charset=utf-8');
  };

  const exportJson = () => {
    if (!promptsData.length) return showToast('Lista je prazna!');
    downloadBlob(JSON.stringify(promptsData, null, 2), 'V10_Optical_MetaData_Backup_350.json', 'application/json;charset=utf-8');
  };

  return (
    <div className="v10-loader-root">
      <style>{SCOPED_STYLES}</style>
      <div className="container">
        {/* HIDDEN VAULT NAVIGATION BAR (SEAMLESS SWITCHING WITH ALL SRC/HIDE PAGES) */}
        <nav className="vault-nav-strip" aria-label="Hidden Vault Navigation">
          <div className="vault-nav-links">
            <span className="vault-nav-pill active">⚡ V10 Prompt Loader (350 Tema)</span>
            <Link to="/goran-exif" className="vault-nav-pill">← Goran EXIF Vault</Link>
            <Link to="/goran-mystic" className="vault-nav-pill">✦ Mystic 2.5 Generator</Link>
            <Link to="/goran" className="vault-nav-pill">/goran Vault</Link>
            <Link to="/goran-meta" className="vault-nav-pill">/goran-meta Realism</Link>
            <Link to="/goran-unique" className="vault-nav-pill">/goran-unique 3×1</Link>
          </div>
          <span className="badge-meta">HIDDEN ROUTE • /GORAN-LOADER</span>
        </nav>

        {/* HEADER */}
        <div className="header">
          <div className="header-brand-wrap">
            {logoVisible && (
              <img
                src="/logo.png"
                alt="Logo"
                className="brand-logo"
                onError={() => setLogoVisible(false)}
              />
            )}
            <div>
              <div className="brand-badge">Visionary Factory V10 • 350 Themes • Optical &amp; EXIF RAW Engine</div>
              <h1>V10 Prompt Vault &amp; Optical Meta-Data Terminal</h1>
              <a
                href="https://aitoolsprosmart.com"
                target="_blank"
                rel="noopener noreferrer"
                className="powered-by"
              >
                <span>Powered by</span>
                <span className="powered-ai">AITOOLS</span>
                <span className="powered-pro">PROSMART</span>
              </a>
            </div>
          </div>

          <div className="stats-wrap">
            <div className="stats-bar">
              <div className="stat-pill">Ukupno: <span id="statTotal">{stats.total}</span></div>
              <div className="stat-pill">Iskorišćeno: <span id="statCopied" style={{ color: '#34D399' }}>{stats.copied}</span></div>
              <div className="stat-pill">Preostalo: <span id="statRemaining" style={{ color: '#38BDF8' }}>{stats.remaining}</span></div>
            </div>
            <div className="progress-track">
              <div id="progressFill" className="progress-fill" style={{ width: `${stats.pct}%` }} />
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="mode-tabs">
          <button
            type="button"
            className={`tab-btn ${activeMode === 'paste' ? 'active' : ''}`}
            onClick={() => setActiveMode('paste')}
          >
            1. Ubaci Svoje Promptove (Paste Lista / .TXT)
          </button>
          <button
            type="button"
            className={`tab-btn ${activeMode === 'generate' ? 'active' : ''}`}
            onClick={() => setActiveMode('generate')}
          >
            2. V10 Generator — 350 TEMA + OPTIKA &amp; RAW EXIF META-DATA
          </button>
        </div>

        {/* PANEL 1: PASTE */}
        {activeMode === 'paste' && (
          <div className="panel">
            <label className="field-label">Nalepi listu promptova (jedan ispod drugog ili odvojene praznim redom):</label>
            <textarea
              value={pasteInput}
              onChange={(e) => setPasteInput(e.target.value)}
              placeholder="Nalepi ovde 10, 50 ili 1000 promptova na engleskom..."
            />
            <div className="controls-row">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={stripNumbers}
                    onChange={(e) => setStripNumbers(e.target.checked)}
                  />
                  Ukloni stare redne brojeve (1., 01 -, #1)
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={pasteInjectMeta}
                    onChange={(e) => setPasteInjectMeta(e.target.checked)}
                  />
                  Ubaci aktivnu Optiku &amp; RAW EXIF Meta-Data (iz Taba 2)
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={ipSafeAppend}
                    onChange={(e) => setIpSafeAppend(e.target.checked)}
                  />
                  Dodaj V10 IP-Safe sufiks (Zero text, zero logos)
                </label>
                <select
                  value={splitMode}
                  onChange={(e) => setSplitMode(e.target.value)}
                  style={{ width: 'auto', padding: '8px 12px' }}
                >
                  <option value="line">Svaki novi red = 1 prompt</option>
                  <option value="blank">Prazan red između = 1 prompt</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input
                  ref={txtFileRef}
                  type="file"
                  accept=".txt,.md,.csv"
                  style={{ display: 'none' }}
                  onChange={handleTxtUpload}
                />
                <button type="button" className="btn btn-dark" onClick={() => txtFileRef.current?.click()}>
                  Učitaj .TXT Fajl
                </button>
                <button type="button" className="btn btn-gold" onClick={() => handleImportPasted(false)}>
                  + Dodaj u Listu
                </button>
                <button type="button" className="btn btn-dark" onClick={() => handleImportPasted(true)}>
                  Zameni Celu Listu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PANEL 2: 350 THEMES + OPTICS & META-DATA GENERATOR */}
        {activeMode === 'generate' && (
          <div className="panel">
            {/* VISUAL CATALOG OF ALL 350 THEMES */}
            <div className="catalog-box">
              <div className="catalog-header">
                <span style={{ fontSize: '12px', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Vizuelni Katalog Svih 350 V10 Tema (Klikni na bilo koju od #001 do #350):
                </span>
                <input
                  type="text"
                  value={themeSearch}
                  onChange={(e) => setThemeSearch(e.target.value)}
                  placeholder="🔍 Filtriraj 350 tema (npr. caliper, watch, billboard, villa, viking, tiger, caviar, quantum)..."
                  style={{ width: '360px', maxWidth: '100%', padding: '7px 12px', fontSize: '12px', fontFamily: "'Segoe UI', sans-serif" }}
                />
              </div>
              <div className="theme-grid-100">
                {filteredCatalogThemes.length > 0 ? (
                  filteredCatalogThemes.map((t) => (
                    <button
                      key={t.code}
                      type="button"
                      className={`theme-chip ${genCategory === t.code ? 'active' : ''}`}
                      onClick={() => handleSelectChip(t.code)}
                      title={`#${t.code} — ${t.name}`}
                    >
                      <b>#{t.code}</b>
                      {t.name}
                    </button>
                  ))
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '12px', padding: '8px' }}>
                    Nijedna od 350 tema ne odgovara pretrazi.
                  </div>
                )}
              </div>
            </div>

            <div className="grid-controls">
              <div>
                <label className="field-label">
                  <span>Izabrana V10 Tema u Meniju (#001 – #350)</span>
                  <span className="badge-100">350 / 350 TEMA UČITANO</span>
                </label>
                <select
                  ref={categorySelectRef}
                  id="genCategory"
                  value={genCategory}
                  onChange={(e) => setGenCategory(e.target.value)}
                >
                  <option value="">— IZABERI TEMU —</option>
                  <option value="ALL_350_MIX">★ SVIH 350 V10 TEMA REDOM (#001 do #350 Mega-Miks)</option>
                  {THEME_GROUPS.map((grp) => (
                    <optgroup key={grp.label} label={grp.label}>
                      {grp.items.map((t) => (
                        <option key={t.code} value={t.code}>
                          #{t.code} — {t.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">Aspect Ratio</label>
                <select id="genRatio" value={genRatio} onChange={(e) => setGenRatio(e.target.value)}>
                  {ASPECT_RATIO_OPTIONS.map((r) => (
                    <option key={r.value || 'CLEAN'} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">Broj Promptova (1 – 1000)</label>
                <input
                  type="number"
                  id="genCount"
                  value={genCount}
                  min={1}
                  max={1000}
                  onChange={(e) => setGenCount(e.target.value)}
                />
              </div>
            </div>

            {/* SUBJECT FRAMING / POSITION SELECTOR */}
            <div className="framing-position-bar">
              <div className="framing-position-label">
                <span>Subject Framing / Position</span>
                <span className="badge-100">0% CONTRADICTIONS</span>
              </div>
              <div className="framing-segmented" role="group" aria-label="Subject Framing Position">
                {SUBJECT_POSITION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.title}
                    className={`framing-seg-btn ${genPosition === opt.id ? 'active' : ''}`}
                    onClick={() => setGenPosition(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* V10 OPTICAL & RAW EXIF META-DATA ENGINE */}
            <div className="meta-engine-box">
              <div className="meta-engine-header">
                <span style={{ fontSize: '12px', fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                  📷 V10 Optika, RAW Senzor &amp; EXIF Meta-Data Engine
                </span>
                <span className="badge-meta">IIQ • 3FR • ARW • CR3 • CR2 • NEF • DNG • RAF • HEIC • DPX</span>
              </div>

              <div className="meta-grid-3">
                <div>
                  <label className="field-label">1. Kamera, Senzor &amp; RAW Fajl Token</label>
                  <select value={camChoice} onChange={(e) => setCamChoice(e.target.value)}>
                    <option value="AUTO_SMART">★ Smart Auto-Match (Najbolji RAW senzor po temi)</option>
                    <option value="ROTATE_PRO">↻ Rotiraj Pro RAW Kamere kroz Batch (IIQ/3FR/ARW/CR3/NEF/DNG)</option>
                    <option value="phase_one">Phase One XF IQ4 150MP (P1_xxxx.IIQ • IIQ 16 Large • 16-bit RAW)</option>
                    <option value="hasselblad">Hasselblad X2D 100C (HASSELBLAD_xxxx.3FR • 3FR native RAW)</option>
                    <option value="sony_a7rv">Sony α7R V / A1 (_DSCxxxx.ARW • ILCE-7RM5 • Sony full-frame RAW)</option>
                    <option value="canon_r5">Canon EOS R5 Mark II (IMG_xxxx.CR3 • CR3 RAW • Neutral Profile)</option>
                    <option value="canon_cr2">Canon Classic 14-Bit RAW (IMG_xxxx.CR2 • natural photographic grain)</option>
                    <option value="nikon_z8">Nikon Z8 / Z9 (DSC_xxxx.NEF • 14-bit lossless NEF RAW)</option>
                    <option value="leica_m11">Leica M11 / Q3 60MP (L100xxxx.DNG • DNG 1.6 • restrained color)</option>
                    <option value="fuji_gfx">Fujifilm GFX100 II Medium Format (GFX_xxxx.RAF • FilmMode=PROVIA)</option>
                    <option value="apple_proraw">Apple iPhone 15 Pro Max (IMG_xxxx-ProRAW.DNG • Apple ProRAW)</option>
                    <option value="apple_heic">iPhone Natural Snapshot (IMG_xxxx.HEIC • Apple iOS Camera)</option>
                    <option value="dji_mavic">DJI Mavic 3 Pro Aerial (DJI_xxxx.DNG • Hasselblad Aerial RAW)</option>
                    <option value="cinema_dpx">Cinema 10-Bit Log Sequence (10-bit log DPX • ECN-2 500T 4K scan)</option>
                    <option value="NONE">Bez Kamere i RAW Fajl ekstenzije</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">2. Optika, Objektiv &amp; EXIF Ekspozicija</label>
                  <select value={optChoice} onChange={(e) => setOptChoice(e.target.value)}>
                    <option value="AUTO_OPTICS">★ Smart Auto-Optika &amp; EXIF prema Sceni i Svetlu</option>
                    <option value="macro_120">120mm f/4 Macro Focus-Stack (FocalLength=120mm; FNumber=f/4; ISO=64; 1/160s)</option>
                    <option value="prime_85">85mm f/2 Commercial Hero Prime (FocalLength=85mm; FNumber=f/2; ISO=100; 1/500s)</option>
                    <option value="prime_50">50mm f/4 Studio Reference Prime (FocalLength=50mm; FNumber=f/4; ISO=100; 1/250s)</option>
                    <option value="tiltshift_24">24mm f/5.6 Architectural Tilt-Shift (FocalLength=24mm; FNumber=f/5.6; ISO=100; 1/125s)</option>
                    <option value="tele_600">600mm f/4 Super-Telephoto Action/Wild (FocalLength=600mm; FNumber=f/4; ISO=400; 1/2000s)</option>
                    <option value="dusk_35">35mm f/2.8 Blue-Hour / Wet Night (FocalLength=35mm; FNumber=f/2.8; ISO=800; 1/125s)</option>
                    <option value="leica_28">28mm f/1.7 Summilux Environmental (FocalLength=28mm; FNumber=f/2; ISO=200; 1/320s)</option>
                    <option value="NONE">Bez Optike i EXIF parametara</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">3. Color Science &amp; Fizički Mikro-Realizam</label>
                  <select value={physChoice} onChange={(e) => setPhysChoice(e.target.value)}>
                    <option value="AUTO_PHYSICS">★ Smart V10 Fizika Materijala &amp; Color Science</option>
                    <option value="aces_pbr">ACEScg Linear + Physically Based Microfacet Roughness + No Denoise</option>
                    <option value="caustics_metal">16-Bit Linear DNG + Spectral Path-Traced Caustics + Anisotropic Metal</option>
                    <option value="arri_polarizer">ARRI LogC4 Highlight Roll-Off + Polarizer Reflections + Edge Falloff</option>
                    <option value="davinci_gi">DaVinci Wide Gamut + Multi-Bounce Global Illumination + Volumetric Light</option>
                    <option value="kodak_2383">Kodak 2383 Print Curve + ECN-2 500T 4K Scan + Chromatic Aberration</option>
                    <option value="prepress_museum">Prepress Proof (No Text) + Museum Documentation + Neutral White Balance</option>
                    <option value="editorial_raw">Editorial Outtake Unretouched + Natural Sensor Noise + Focus Breathing</option>
                    <option value="NONE">Bez dodatnih Color / Physics tokena</option>
                  </select>
                </div>
              </div>

              <div className="meta-toggles-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={useFilename}
                    onChange={(e) => setUseFilename(e.target.checked)}
                  />
                  Ubaci unikatno RAW ime fajla u svaki prompt (npr. P1_10037.IIQ, _DSC10053.ARW, IMG_10029.CR3)
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={useExifTags}
                    onChange={(e) => setUseExifTags(e.target.checked)}
                  />
                  Ubaci strukturirane EXIF / MakerNote tagove (Make=..., Model=..., FocalLength=..., ColorSpace=sRGB, unprocessed sensor capture)
                </label>
              </div>
            </div>

            {/* NASLOV POLJA ZA SUBJEKT SA DUGMETOM "GENERIŠI PROMPTOVE" */}
            <div className="subject-header-bar">
              <label htmlFor="v10-genSubject" className="subject-header-title">
                Dodatni Subjekt / Prilagođen Detalj na Engleskom (opciono — ostavi prazno za automatske V10 scene):
              </label>
              <button
                type="button"
                className="btn-inline-generate"
                onClick={() => runBatchGeneration(true)}
              >
                ⚡ GENERIŠI PROMPTOVE
              </button>
            </div>
            <input
              type="text"
              id="v10-genSubject"
              value={genSubject}
              onChange={(e) => setGenSubject(e.target.value)}
              placeholder="Ostavi prazno da koristiš izabranu V10 temu ili upiši svoj subjekt na engleskom i klikni GENERIŠI PROMPTOVE..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  runBatchGeneration(true);
                }
              }}
            />

            <div className="controls-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={genIpSafe}
                  onChange={(e) => setGenIpSafe(e.target.checked)}
                />
                100% Unbranded IP-Safe Lock (Zero logos, zero badges, zero text, no watermarks)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button type="button" className="btn btn-blue" onClick={handleGenerateAll350}>
                  ⚡ Izgeneriši Svih 350 Tema (350 Promptova)
                </button>
                <button type="button" className="btn btn-gold" onClick={() => runBatchGeneration(false)}>
                  Generiši Promptove (+ Dodaj)
                </button>
                <button type="button" className="btn btn-dark" onClick={() => runBatchGeneration(true)}>
                  Generiši od Nule (Zameni)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STICKY TOOLBAR */}
        <div className="toolbar">
          <div className="toolbar-left">
            <button type="button" className="btn btn-green" onClick={copyNextUncopied}>
              ⚡ Kopiraj Sledeći Neiskorišćen
            </button>
            <input
              type="text"
              className="search-input"
              value={searchBox}
              onChange={(e) => setSearchBox(e.target.value)}
              placeholder="Pretraži promptove ili RAW tagove..."
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ width: 'auto', padding: '9px 12px' }}
            >
              <option value="all">Prikaži: Svi</option>
              <option value="uncopied">Samo Neiskorišćeni</option>
              <option value="copied">Samo Kopirani (✓)</option>
            </select>
          </div>
          <div className="toolbar-right">
            <input
              ref={jsonFileRef}
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleJsonImport}
            />
            <button type="button" className="btn btn-dark" onClick={() => jsonFileRef.current?.click()}>
              Učitaj .JSON
            </button>
            <button type="button" className="btn btn-dark" onClick={exportJson}>
              Sačuvaj .JSON
            </button>
            <button type="button" className="btn btn-dark" onClick={exportTxt}>
              Sačuvaj .TXT
            </button>
            <button type="button" className="btn btn-dark" onClick={resetCopiedMarks}>
              Resetuj ✓ Oznake
            </button>
            <button type="button" className="btn btn-danger" onClick={clearAllPrompts}>
              Obriši Sve
            </button>
          </div>
        </div>

        {/* PROMPT LIST */}
        <div id="promptContainer" className="prompt-list">
          {!promptsData.length ? (
            <div className="empty-state">
              Lista je prazna. Izaberi temu iz <strong>— IZABERI TEMU —</strong>, podesi po želji{' '}
              <strong>Optiku &amp; RAW EXIF Meta-Data</strong> i klikni{' '}
              <strong>⚡ GENERIŠI PROMPTOVE</strong>!
            </div>
          ) : !visiblePrompts.length ? (
            <div className="empty-state">Nijedan prompt ne odgovara pretrazi.</div>
          ) : (
            visiblePrompts.map(({ item, idx }) => {
              const numLabel = '#' + String(idx + 1).padStart(4, '0');
              return (
                <div
                  key={item.id || idx}
                  id={`v10-pcard-${idx}`}
                  className={`prompt-card ${item.copied ? 'copied' : ''}`}
                >
                  <div className="prompt-left">
                    <div className="prompt-num">{numLabel}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {(item.themeLabel || item.metaBadge || item.framingBadge) && (
                        <div className="tag-row">
                          {item.themeLabel && <span className="prompt-theme-tag">{item.themeLabel}</span>}
                          {item.framingBadge && <span className="prompt-pos-tag">{item.framingBadge}</span>}
                          {item.metaBadge && <span className="prompt-meta-tag">{item.metaBadge}</span>}
                        </div>
                      )}
                      <div className="prompt-text">{item.text}</div>
                    </div>
                  </div>
                  <div className="prompt-actions">
                    <button type="button" className="copy-btn" onClick={() => copySinglePrompt(idx)}>
                      {item.copied ? 'COPIED ✓' : 'COPY'}
                    </button>
                    {item.copied && (
                      <button
                        type="button"
                        className="unmark-btn"
                        title="Vrati na neiskorišćeno"
                        onClick={() => toggleCopiedStatus(idx)}
                      >
                        ↺
                      </button>
                    )}
                    <button
                      type="button"
                      className="del-btn"
                      title="Obriši"
                      onClick={() => deletePrompt(idx)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className={`toast ${toastVisible ? 'show' : ''}`}>{toastMsg}</div>
    </div>
  );
}
