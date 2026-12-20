import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase, Building2, Calculator, Check, CheckCircle2, Copy, Crown, Download,
  ExternalLink, Eye, EyeOff, FileCheck2, FileSignature, FileText, FolderOpen,
  Image as ImageIcon, Link2, Loader2, Package, Pencil, Plus, Printer, RotateCcw,
  Save, ShieldCheck, Sparkles, Trash2, TrendingUp, Upload, X
} from 'lucide-react';
import {
  B2B_PROPOSAL_PRESETS,
  CURRENCY_LIST,
  DEFAULT_PITCH_BRIEF,
  LICENSE_SCHEDULES,
  MILESTONE_SPLIT_PRESETS,
  MOODBOARD_PACKS,
  createCustomBlankProposal,
  formatCurrencyAmount,
  getCurrencyConfig,
  normalizeCurrencyCode,
  normalizePitchBrief,
} from './pitchPresets';
import {
  computeProposalFinancials,
  executeAndLockProposalContract,
  exportExecutedContractPdf,
  loadProposalLive,
  publishProposalLive,
} from './proposalDealEngine';
import ClientDealRoomView from './ClientDealRoomView';
import AttachedPdfViewerSection from './AttachedPdfViewerSection';
import {
  buildPdfMoodboardVisualCards,
  buildProposalAndAnnexZip,
  formatFileSize,
  processUploadedPdfFile,
} from './pdfAttachmentEngine';
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import {
  V10AssetPicker,
  V10_CLEAN_CAMPAIGN_COUNT,
  isAdCampaignCleanScene,
} from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

const ACCENT_SWATCHES = [
  { label: '18K Gold', hex: '#d9a441' },
  { label: 'Emerald', hex: '#10b981' },
  { label: 'Sapphire', hex: '#38bdf8' },
  { label: 'Royal Violet', hex: '#a855f7' },
  { label: 'Crimson', hex: '#f43f5e' },
];

/**
 * Compresses an uploaded image file to a crisp, web- & Firestore-safe data URL
 * so custom moodboard photos render sharply in UI, Live Client Links, and PDF exports.
 */
function compressUploadedImageFile(file, maxEdge = 1200, quality = 0.82) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      if (!rawUrl) {
        resolve('');
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const natW = img.naturalWidth || img.width || maxEdge;
          const natH = img.naturalHeight || img.height || maxEdge;
          const ratio = Math.min(maxEdge / natW, maxEdge / natH, 1);
          const w = Math.max(32, Math.round(natW * ratio));
          const h = Math.max(32, Math.round(natH * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed.length < rawUrl.length ? compressed : rawUrl);
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function AgencyPitchDeckStudio({
  isProUnlocked = false,
  isAdmin = false,
  openLicenseModal,
  proposalIdFromUrl = '',
}) {
  const logoInputRef = useRef(null);
  const moodInputRef = useRef(null);
  const slotUploadInputRef = useRef(null);
  const pdfUploadInputRef = useRef(null);
  const projectInputRef = useRef(null);
  const agencyNameInputRef = useRef(null);
  const vaultPickerRef = useRef(null);
  const addonsSectionRef = useRef(null);
  const milestonesSectionRef = useRef(null);

  const [brief, setBrief] = useState(() => normalizePitchBrief(DEFAULT_PITCH_BRIEF));
  const [agencyBrand, setAgencyBrand] = useState(() => ({
    ...DEFAULT_AGENCY_BRAND,
    agencyName: DEFAULT_PITCH_BRIEF.agencyName,
    tagline: DEFAULT_PITCH_BRIEF.agencyTagline,
    email: DEFAULT_PITCH_BRIEF.agencyEmail,
    website: DEFAULT_PITCH_BRIEF.agencyWebsite,
    accentColor: DEFAULT_PITCH_BRIEF.accentColor,
    logoDataUrl: DEFAULT_PITCH_BRIEF.agencyLogo,
  }));

  const [activeTab, setActiveTab] = useState('brand'); // 'brand' | 'scope' | 'moodboard' | 'roi' | 'signoff'
  const [activePresetId, setActivePresetId] = useState('flagship-web-brand');
  const [editingTierId, setEditingTierId] = useState('pro');
  const [previewClientMode, setPreviewClientMode] = useState(false);
  const [brandHighlight, setBrandHighlight] = useState(false);

  // Moodboard & PDF Attachment interactive states
  const [showVaultPicker, setShowVaultPicker] = useState(true);
  const [replaceTileId, setReplaceTileId] = useState(null);
  const [pendingSlotUploadId, setPendingSlotUploadId] = useState(null);
  const [isDraggingMood, setIsDraggingMood] = useState(false);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [processingPdf, setProcessingPdf] = useState(false);
  const [exportingZipBundle, setExportingZipBundle] = useState(false);

  const [publishedProposalId, setPublishedProposalId] = useState('');
  const [liveShareUrl, setLiveShareUrl] = useState('');
  const [publishingLink, setPublishingLink] = useState(false);
  const [loadingRemoteProposal, setLoadingRemoteProposal] = useState(Boolean(proposalIdFromUrl));
  const [remoteNotFound, setRemoteNotFound] = useState(false);
  const [loadedProposalPro, setLoadedProposalPro] = useState(false);

  const [executedContract, setExecutedContract] = useState(null);
  const [signingContract, setSigningContract] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingContractPdf, setExportingContractPdf] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3800);
  }, []);

  const focusAgencyBranding = useCallback(() => {
    setActiveTab('brand');
    setBrandHighlight(true);
    setTimeout(() => {
      agencyNameInputRef.current?.focus();
      agencyNameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    setTimeout(() => setBrandHighlight(false), 1800);
  }, []);

  // Load live ?proposal=<id> deal room automatically when present in URL
  useEffect(() => {
    if (!proposalIdFromUrl) {
      setLoadingRemoteProposal(false);
      setRemoteNotFound(false);
      return undefined;
    }
    let active = true;
    setLoadingRemoteProposal(true);
    setRemoteNotFound(false);

    loadProposalLive(proposalIdFromUrl, window.location.hash)
      .then((loaded) => {
        if (!active) return;
        if (!loaded) {
          setRemoteNotFound(true);
          setLoadingRemoteProposal(false);
          return;
        }
        setBrief(normalizePitchBrief(loaded.brief));
        setAgencyBrand((prev) => ({
          ...prev,
          ...(loaded.agencyBrand || {}),
        }));
        setPublishedProposalId(loaded.proposalId || proposalIdFromUrl);
        setLoadedProposalPro(Boolean(loaded.pro));
        setExecutedContract(loaded.executedContract || null);
        setLiveShareUrl(window.location.href);
        setLoadingRemoteProposal(false);
      })
      .catch(() => {
        if (!active) return;
        setRemoteNotFound(true);
        setLoadingRemoteProposal(false);
      });

    return () => {
      active = false;
    };
  }, [proposalIdFromUrl]);

  // Keep WhiteLabelAgencyBar and brief branding fields bidirectionally synchronized
  const handleAgencyBrandChange = useCallback((nextBrand) => {
    setAgencyBrand(nextBrand);
    setBrief((b) => ({
      ...b,
      agencyName: nextBrand.agencyName ?? b.agencyName,
      agencyTagline: nextBrand.tagline ?? b.agencyTagline,
      agencyEmail: nextBrand.email ?? b.agencyEmail,
      agencyWebsite: nextBrand.website ?? b.agencyWebsite,
      accentColor: nextBrand.accentColor || b.accentColor,
      agencyLogo: nextBrand.logoDataUrl ?? b.agencyLogo,
    }));
  }, []);

  const updateBriefBrandField = useCallback((field, value) => {
    setBrief((b) => ({ ...b, [field]: value }));
    setAgencyBrand((ab) => {
      const map = {
        agencyName: 'agencyName',
        agencyTagline: 'tagline',
        agencyEmail: 'email',
        agencyWebsite: 'website',
        accentColor: 'accentColor',
        agencyLogo: 'logoDataUrl',
      };
      const targetKey = map[field];
      return targetKey ? { ...ab, enabled: true, [targetKey]: value } : ab;
    });
  }, []);

  const financials = useMemo(() => computeProposalFinancials(brief), [brief]);
  const { roiMetrics } = financials;
  const currencyCfg = useMemo(() => getCurrencyConfig(financials.currency), [financials.currency]);

  const licenseFallback = LICENSE_SCHEDULES[brief.licenseTier] || LICENSE_SCHEDULES.whitelabel;
  const effectiveLicense = useMemo(
    () => ({
      title: brief.licenseTitle || licenseFallback.title,
      clauses:
        Array.isArray(brief.licenseClauses) && brief.licenseClauses.length > 0
          ? brief.licenseClauses
          : licenseFallback.clauses,
    }),
    [brief.licenseTitle, brief.licenseClauses, licenseFallback]
  );

  const fmt = useCallback(
    (amount) => formatCurrencyAmount(amount, financials.currency),
    [financials.currency]
  );

  // Entitlement effective state (for live ?proposal= links, respect the publisher's Pro status too)
  const effectiveProUnlocked = Boolean(isProUnlocked || (proposalIdFromUrl && loadedProposalPro));

  // B2B Industry Preset loader (preserves user's custom agency branding & selected currency)
  const applyIndustryPreset = useCallback(
    (preset) => {
      if (!preset?.patch) return;
      setBrief((prev) =>
        normalizePitchBrief({
          ...prev,
          ...structuredClone(preset.patch),
          agencyName: prev.agencyName,
          agencyTagline: prev.agencyTagline,
          agencyEmail: prev.agencyEmail,
          agencyWebsite: prev.agencyWebsite,
          agencyLogo: prev.agencyLogo,
          accentColor: prev.accentColor,
          currency: prev.currency,
          proposalRef: prev.proposalRef,
          validUntil: prev.validUntil,
        })
      );
      setActivePresetId(preset.id);
      setEditingTierId(preset.patch.selectedTierId || 'pro');
      setReplaceTileId(null);
      notify(`Loaded B2B Preset: ${preset.name}.`);
    },
    [notify]
  );

  const handleStartCustomProposal = useCallback(() => {
    setBrief((prev) => createCustomBlankProposal(prev));
    setActivePresetId('custom');
    setEditingTierId('pro');
    setReplaceTileId(null);
    notify('Started a clean Custom Proposal — customize every section freely.');
  }, [notify]);

  // Package / Tier helpers
  const updatePackage = (pkgId, patch) => {
    setBrief((b) => ({
      ...b,
      packages: b.packages.map((p) => {
        if (patch.recommended === true) {
          return p.id === pkgId ? { ...p, ...patch, recommended: true } : { ...p, recommended: false };
        }
        return p.id === pkgId ? { ...p, ...patch } : p;
      }),
    }));
  };

  const updateTierDeliverableRow = (pkgId, idx, value) => {
    setBrief((b) => ({
      ...b,
      packages: b.packages.map((p) => {
        if (p.id !== pkgId) return p;
        const next = [...(p.deliverables || [])];
        next[idx] = value;
        return { ...p, deliverables: next };
      }),
    }));
  };

  const addTierDeliverableRow = (pkgId) => {
    setBrief((b) => ({
      ...b,
      packages: b.packages.map((p) =>
        p.id === pkgId
          ? { ...p, deliverables: [...(p.deliverables || []), 'New commercial deliverable item'] }
          : p
      ),
    }));
  };

  const removeTierDeliverableRow = (pkgId, idx) => {
    setBrief((b) => ({
      ...b,
      packages: b.packages.map((p) =>
        p.id === pkgId
          ? { ...p, deliverables: (p.deliverables || []).filter((_, i) => i !== idx) }
          : p
      ),
    }));
  };

  // Optional Add-Ons helpers
  const updateAddon = (addonId, patch) => {
    setBrief((b) => ({
      ...b,
      addons: b.addons.map((a) => (a.id === addonId ? { ...a, ...patch } : a)),
    }));
  };

  const toggleAddon = useCallback((addonId) => {
    setBrief((b) => ({
      ...b,
      addons: b.addons.map((a) => (a.id === addonId ? { ...a, enabled: !a.enabled } : a)),
    }));
  }, []);

  const addAddon = () => {
    setBrief((b) => ({
      ...b,
      addons: [
        ...b.addons,
        {
          id: `addon-${Date.now()}`,
          title: 'Custom Strategic Add-On',
          description: 'Optional accelerator or extended commercial deliverable.',
          price: 1200,
          daysDelta: 0,
          enabled: false,
        },
      ],
    }));
  };

  // Milestones helpers
  const updateMilestone = (msId, patch) => {
    setBrief((b) => ({
      ...b,
      milestones: b.milestones.map((m) => (m.id === msId ? { ...m, ...patch } : m)),
    }));
  };

  const addMilestone = () => {
    setBrief((b) => ({
      ...b,
      milestones: [
        ...b.milestones,
        {
          id: `m-${Date.now()}`,
          title: 'Additional Delivery Milestone',
          trigger: 'Due upon milestone sign-off',
          pct: 10,
        },
      ],
    }));
  };

  const applyMilestoneSplitPreset = (preset) => {
    setBrief((b) => ({
      ...b,
      milestones: preset.milestones.map((m, idx) => ({
        ...m,
        id: `m-${preset.id}-${idx}-${Date.now()}`,
      })),
    }));
    notify(`Applied ${preset.label} milestone payment schedule.`);
  };

  // Commercial License & Terms helpers
  const handleSelectLicenseTier = (tierId) => {
    const sched = LICENSE_SCHEDULES[tierId] || LICENSE_SCHEDULES.standard;
    setBrief((b) => ({
      ...b,
      licenseTier: sched.id,
      licenseTitle: sched.title,
      licenseClauses: [...sched.clauses],
    }));
    notify(`Loaded ${sched.title} clauses.`);
  };

  const updateLicenseClause = (idx, text) => {
    setBrief((b) => {
      const baseClauses =
        Array.isArray(b.licenseClauses) && b.licenseClauses.length > 0
          ? [...b.licenseClauses]
          : [...licenseFallback.clauses];
      baseClauses[idx] = text;
      return { ...b, licenseClauses: baseClauses };
    });
  };

  const addLicenseClause = () => {
    setBrief((b) => ({
      ...b,
      licenseClauses: [
        ...(Array.isArray(b.licenseClauses) ? b.licenseClauses : licenseFallback.clauses),
        'Additional custom commercial term or confidentiality clause.',
      ],
    }));
  };

  const removeLicenseClause = (idx) => {
    setBrief((b) => ({
      ...b,
      licenseClauses: (Array.isArray(b.licenseClauses) ? b.licenseClauses : licenseFallback.clauses).filter(
        (_, i) => i !== idx
      ),
    }));
  };

  // Legacy Itemized Deliverables helpers (preserved 100%)
  const updateDeliverable = (id, patch) => {
    setBrief((b) => ({
      ...b,
      deliverables: b.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const addDeliverable = () => {
    setBrief((b) => ({
      ...b,
      deliverables: [
        ...b.deliverables,
        {
          id: `d-${Date.now()}`,
          enabled: true,
          title: 'Custom Production Deliverable',
          scope: 'Define technical deliverables, revision rounds, and commercial usage rights.',
          qty: 1,
          unitPrice: 1200,
          days: 3,
        },
      ],
    }));
  };

  const handleUploadLogo = (file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => updateBriefBrandField('agencyLogo', String(r.result || ''));
    r.readAsDataURL(file);
  };

  // Client PDF Upload / Attach Handler (100% browser-local: Live Preview + Text Extract + Moodboard Render)
  const handleUploadClientPdf = useCallback(
    async (file) => {
      if (!file || processingPdf) return;
      setProcessingPdf(true);
      try {
        const parsedPdf = await processUploadedPdfFile(file);
        if (!parsedPdf) return;
        setBrief((b) => ({
          ...b,
          attachedPdf: parsedPdf,
        }));
        notify(
          `Attached "${parsedPdf.name}" (${parsedPdf.pageCount}p · ${formatFileSize(parsedPdf.sizeBytes)}) — Live Preview ready!`
        );
      } catch (err) {
        notify(err?.message || 'Please upload a valid .PDF file.');
      } finally {
        setProcessingPdf(false);
      }
    },
    [notify, processingPdf]
  );

  const handleRenderPdfPagesToMoodboard = useCallback(() => {
    if (!brief.attachedPdf) return;
    const cards = buildPdfMoodboardVisualCards(brief.attachedPdf, brief.accentColor);
    if (!cards.length) {
      notify('Could not generate visual cards from this PDF.');
      return;
    }
    setBrief((b) => ({
      ...b,
      showMoodboard: true,
      moodboard: [...b.moodboard, ...cards],
    }));
    notify(`Added ${cards.length} visual page card${cards.length > 1 ? 's' : ''} from "${brief.attachedPdf.name}" to Moodboard.`);
  }, [brief.attachedPdf, brief.accentColor, notify]);

  const handleExtractPdfTextToSummary = useCallback(() => {
    const text = (brief.attachedPdf?.extractedText || '').trim();
    if (!text) {
      notify('This PDF appears to be scanned/image-only (no selectable text layer found). Use "Render PDF Pages to Moodboard" instead.');
      return;
    }
    const compact = text.replace(/\s+/g, ' ').slice(0, 620);
    setBrief((b) => ({
      ...b,
      executiveSummary: compact,
    }));
    setActiveTab('brand');
    notify(`Imported text excerpt from "${brief.attachedPdf.name}" into Executive Summary.`);
  }, [brief.attachedPdf, notify]);

  const handleExtractPdfTextToLicenseTerms = useCallback(() => {
    const paragraphs = brief.attachedPdf?.extractedParagraphs || [];
    if (!paragraphs.length) {
      notify('No selectable clauses found in this PDF (it may be scanned imagery).');
      return;
    }
    setBrief((b) => ({
      ...b,
      licenseTitle: `${brief.attachedPdf.name.replace(/\.pdf$/i, '')} — Imported Contract Terms`,
      licenseClauses: paragraphs.slice(0, 8),
    }));
    setActiveTab('signoff');
    notify(`Imported ${Math.min(paragraphs.length, 8)} clauses from "${brief.attachedPdf.name}" into 04 · Commercial License & Terms.`);
  }, [brief.attachedPdf, notify]);

  const handleRemoveAttachedPdf = useCallback(() => {
    setBrief((b) => ({ ...b, attachedPdf: null }));
    notify('Removed attached PDF document.');
  }, [notify]);

  // Moodboard Upload + Slot Replacement (supports click upload, drag & drop, and direct card hover replace)
  const handleUploadMoodboardFiles = useCallback(
    async (fileList, targetSlotId = null) => {
      const files = Array.from(fileList || []).filter((f) => /^image\/(jpeg|jpg|png|webp|gif)$/i.test(f.type));
      if (!files.length) return;

      const compressedList = await Promise.all(
        files.map(async (file) => ({
          url: await compressUploadedImageFile(file, 1200, 0.82),
          caption: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Uploaded Visual',
        }))
      );
      const valid = compressedList.filter((item) => Boolean(item.url));
      if (!valid.length) return;

      const activeReplaceId = targetSlotId || replaceTileId;
      if (activeReplaceId && valid.length === 1) {
        setBrief((b) => ({
          ...b,
          showMoodboard: true,
          moodboard: b.moodboard.map((t) =>
            t.id === activeReplaceId ? { ...t, url: valid[0].url, caption: valid[0].caption } : t
          ),
        }));
        setReplaceTileId(null);
        notify(`Replaced moodboard photo with "${valid[0].caption}".`);
        return;
      }

      setBrief((b) => ({
        ...b,
        showMoodboard: true,
        moodboard: [
          ...b.moodboard,
          ...valid.map((item, idx) => ({
            id: `mb-up-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            url: item.url,
            caption: item.caption,
          })),
        ],
      }));
      setReplaceTileId(null);
      notify(`Uploaded ${valid.length} moodboard photo${valid.length > 1 ? 's' : ''}.`);
    },
    [notify, replaceTileId]
  );

  const handleSelectVaultMoodScene = useCallback(
    (item) => {
      if (!item?.src) return;
      if (replaceTileId) {
        setBrief((b) => ({
          ...b,
          showMoodboard: true,
          moodboard: b.moodboard.map((t) =>
            t.id === replaceTileId ? { ...t, url: item.src, caption: item.label || t.caption } : t
          ),
        }));
        setReplaceTileId(null);
        notify(`Updated moodboard slot with "${item.label}".`);
        return;
      }
      setBrief((b) => ({
        ...b,
        showMoodboard: true,
        moodboard: [
          ...b.moodboard,
          {
            id: `mb-v10-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            url: item.src,
            caption: item.label || 'V10 Luxury Visual',
          },
        ],
      }));
      notify(`Added "${item.label}" from V10 Luxury Vault.`);
    },
    [notify, replaceTileId]
  );

  const handleOpenVaultForSlot = useCallback((slotId = null) => {
    setReplaceTileId(slotId);
    setActiveTab('moodboard');
    setShowVaultPicker(true);
    setTimeout(() => {
      vaultPickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  const handleSaveJson = () => {
    const payload = {
      schema: 'v10-agency-pitch-deck/1.0',
      savedAt: new Date().toISOString(),
      brief,
      agencyBrand,
      executedContract,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `${brief.proposalRef || 'v10-proposal'}-brief.json`);
    notify('Proposal brief saved to .JSON.');
  };

  const handleLoadJson = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.schema !== 'v10-agency-pitch-deck/1.0' || !data.brief) throw new Error();
      const hydrated = normalizePitchBrief(data.brief);
      setBrief(hydrated);
      setAgencyBrand((prev) => ({
        ...prev,
        ...(data.agencyBrand || {}),
        agencyName: data.agencyBrand?.agencyName ?? hydrated.agencyName,
        tagline: data.agencyBrand?.tagline ?? hydrated.agencyTagline,
        email: data.agencyBrand?.email ?? hydrated.agencyEmail,
        accentColor: data.agencyBrand?.accentColor || hydrated.accentColor,
        logoDataUrl: data.agencyBrand?.logoDataUrl ?? hydrated.agencyLogo,
      }));
      setExecutedContract(data.executedContract || null);
      notify('Proposal brief restored cleanly from .JSON.');
    } catch {
      notify('Invalid Agency Pitch Deck .JSON file.');
    }
  };

  // Publish & Copy Live Client Proposal Link (?proposal=V10-PROP-XXXX)
  const handlePublishLiveLink = async () => {
    if (publishingLink) return;
    setPublishingLink(true);
    try {
      const res = await publishProposalLive({
        existingProposalId: publishedProposalId,
        brief,
        agencyBrand,
        executedContract,
        isProUnlocked,
      });
      setPublishedProposalId(res.proposalId);
      setLiveShareUrl(res.liveUrl);
      setBrief((b) => ({ ...b, proposalRef: res.proposalId }));

      try {
        await navigator.clipboard.writeText(res.liveUrl);
        notify(
          res.firestoreSynced
            ? `Published ${res.proposalId} to Firestore & copied live client link!`
            : `Live client link ${res.proposalId} ready & copied (embedded snapshot mode).`
        );
      } catch {
        notify(`Live client link ${res.proposalId} generated — click Copy Link above.`);
      }
    } catch {
      notify('Could not publish live proposal link. Please try again.');
    } finally {
      setPublishingLink(false);
    }
  };

  const handleCopyLiveUrl = async () => {
    if (!liveShareUrl) return;
    try {
      await navigator.clipboard.writeText(liveShareUrl);
      notify('Live client proposal link copied to clipboard.');
    } catch {
      notify('Copy failed — copy the link directly from the address bar.');
    }
  };

  // Client Deal Room: Sign & Lock B2B Contract
  const handleSignAndLockContract = async ({ signer, signatureDataUrl }) => {
    if (signingContract || executedContract) return;
    setSigningContract(true);
    try {
      const { executedContract: locked, firestoreSynced } = await executeAndLockProposalContract({
        proposalId: publishedProposalId || proposalIdFromUrl || brief.proposalRef,
        brief,
        agencyBrand,
        signer,
        signatureDataUrl,
        isProUnlocked: effectiveProUnlocked,
      });
      setExecutedContract(locked);
      setPublishedProposalId(locked.proposalId);
      notify(
        firestoreSynced
          ? `Contract ${locked.contractId} signed, locked & synced to Firestore!`
          : `Contract ${locked.contractId} signed & locked! Ready for Executed PDF download.`
      );
    } catch {
      notify('Could not complete contract execution. Please try again.');
    } finally {
      setSigningContract(false);
    }
  };

  const handleDownloadExecutedContractPdf = async () => {
    if (!executedContract || exportingContractPdf) return;
    setExportingContractPdf(true);
    try {
      const res = await exportExecutedContractPdf({
        brief,
        agencyBrand,
        executedContract,
        isProUnlocked: effectiveProUnlocked,
      });
      notify(`Downloaded Executed Contract & Pro-Forma Invoice PDF (${res.contractId} · ${res.sizeKb} KB).`);
    } catch {
      notify('Could not generate Executed Contract PDF.');
    } finally {
      setExportingContractPdf(false);
    }
  };

  // Multi-page Executive Vector PDF Proposal + Commercial License Export (+ Attached Official PDF Annex)
  const buildExecutiveProposalPdfBlob = async () => {
    const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#FFFFFF' });
    const accent = (agencyBrand?.enabled && agencyBrand?.accentColor) || brief.accentColor || '#d9a441';
    const pdfFmt = (n) => formatCurrencyAmount(n, financials.currency, { pdfSafe: true });
    const safeAgencyName = (brief.agencyName || agencyBrand?.agencyName || '').trim() || 'YOUR AGENCY / STUDIO NAME';
    const safeAgencyEmail = (brief.agencyEmail || agencyBrand?.email || '').trim() || 'contact@youragency.com';

    const pdfBrand = {
      ...agencyBrand,
      agencyName: safeAgencyName,
      tagline: (brief.agencyTagline || agencyBrand?.tagline || '').trim() || 'Executive B2B Commercial Proposal',
      email: safeAgencyEmail,
      accentColor: accent,
    };

    const logoJpeg =
      agencyBrand?.enabled && (agencyBrand?.logoDataUrl || brief.agencyLogo)
        ? await imageUrlToPdfJpeg(agencyBrand.logoDataUrl || brief.agencyLogo, 240, 240, 0.9)
        : null;

    // --- PAGE 1: EXECUTIVE COVER + SCOPE / TIERS & PRICING TABLE ---
    drawAgencyPdfHeader(pdf, pdfBrand, {
      title: brief.projectTitle || 'EXECUTIVE B2B PROPOSAL',
      subtitle: `VALID UNTIL: ${brief.validUntil}  |  CURRENCY: ${financials.currency}`,
      docRef: `REF: ${brief.proposalRef}`,
      logoJpeg,
      isProUnlocked,
    });

    // Client & Summary Block
    pdf.text('PREPARED EXCLUSIVELY FOR', 40, 118, { size: 8, font: 'F2', color: accent });
    pdf.text(brief.clientCompany || 'Client Organization', 40, 136, { size: 15, font: 'F2', color: '#111827' });
    pdf.text(brief.clientContact || '', 40, 152, { size: 9.5, font: 'F1', color: '#4B5563' });

    const afterSummaryY = pdf.paragraph(brief.executiveSummary, 40, 174, {
      size: 9.2,
      leading: 13,
      maxChars: 92,
      font: 'F1',
      color: '#374151',
    });

    let ty = Math.max(220, afterSummaryY + 12);

    if (financials.useTiers) {
      pdf.text(`SELECTED PACKAGE & 3-TIER ARCHITECTURE (${financials.currency})`, 40, ty, {
        size: 8.5,
        font: 'F2',
        color: '#0F172A',
      });
      ty += 10;
      const colW = 165;
      brief.packages.forEach((pkg, idx) => {
        const px = 40 + idx * (colW + 10);
        const isSelected = pkg.id === financials.activeTier?.id;
        pdf.rect(px, ty, colW, 146, {
          fill: isSelected ? '#FFFBEB' : '#F8FAFC',
          stroke: isSelected ? accent : '#CBD5E1',
          lineWidth: isSelected ? 1.4 : 0.7,
        });
        pdf.rect(px, ty, colW, 24, { fill: isSelected ? '#0D1119' : '#1E293B' });
        pdf.text(`${pkg.name.toUpperCase()}${isSelected ? ' (ACTIVE)' : ''}`, px + 8, ty + 15, {
          size: 8.2,
          font: 'F2',
          color: isSelected ? accent : '#E2E8F0',
        });
        pdf.text(pdfFmt(pkg.basePrice), px + 8, ty + 46, { size: 14, font: 'F2', color: '#0F172A' });
        pdf.text(`Est. Turn: ${pkg.timelineLabel || `${pkg.timelineDays} Business Days`}`, px + 8, ty + 60, {
          size: 7.3,
          font: 'F1',
          color: '#64748B',
        });
        let by = ty + 76;
        (pkg.deliverables || []).slice(0, 3).forEach((line) => {
          by = pdf.paragraph(`* ${line}`, px + 8, by, {
            size: 7.2,
            leading: 9.5,
            maxChars: 28,
            font: 'F1',
            color: '#334155',
          }) + 2;
        });
      });
      ty += 158;

      if (brief.addons.length > 0) {
        const shownAddons = financials.activeAddons.length > 0 ? financials.activeAddons : brief.addons.slice(0, 4);
        pdf.rect(40, ty, 515, 20, { fill: '#111827' });
        pdf.text(
          financials.activeAddons.length > 0
            ? 'SELECTED OPTIONAL ACCELERATORS & ADD-ONS'
            : 'OPTIONAL ACCELERATORS & ADD-ONS (AVAILABLE)',
          50,
          ty + 13,
          { size: 8, font: 'F2', color: '#FFFFFF' }
        );
        pdf.text('INVESTMENT', 545, ty + 13, { size: 8, font: 'F2', color: '#FFFFFF', align: 'right' });
        ty += 20;
        for (const a of shownAddons.slice(0, 4)) {
          pdf.rect(40, ty, 515, 23, { fill: a.enabled ? '#FFFBEB' : '#F8FAFC', stroke: '#E5E7EB', lineWidth: 0.5 });
          pdf.text(`${a.enabled ? '[SELECTED] ' : '+ '}${a.title}`, 50, ty + 14.5, {
            size: 8.2,
            font: a.enabled ? 'F2' : 'F1',
            color: '#111827',
          });
          pdf.text(`+${pdfFmt(a.price)}`, 545, ty + 14.5, {
            size: 8.6,
            font: 'F2',
            color: '#111827',
            align: 'right',
          });
          ty += 24;
        }
      }
    } else {
      pdf.rect(40, ty, 515, 24, { fill: '#111827' });
      pdf.text('DELIVERABLE & SCOPE', 50, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF' });
      pdf.text('DAYS', 402, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      pdf.text('QTY', 446, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      pdf.text('INVESTMENT', 545, ty + 15, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
      ty += 26;

      for (const item of brief.deliverables.filter((d) => d.enabled)) {
        pdf.rect(40, ty, 515, 44, { fill: '#F8FAFC', stroke: '#E5E7EB', lineWidth: 0.6 });
        pdf.text(item.title, 50, ty + 14, { size: 9.5, font: 'F2', color: '#111827' });
        pdf.paragraph(item.scope, 50, ty + 27, {
          size: 7.8,
          leading: 10,
          maxChars: 68,
          font: 'F1',
          color: '#4B5563',
        });
        pdf.text(`${item.days}d`, 402, ty + 22, { size: 8.8, font: 'F1', color: '#374151', align: 'right' });
        pdf.text(String(item.qty), 446, ty + 22, { size: 8.8, font: 'F1', color: '#374151', align: 'right' });
        pdf.text(pdfFmt(item.qty * item.unitPrice), 545, ty + 22, {
          size: 9.5,
          font: 'F2',
          color: '#111827',
          align: 'right',
        });
        ty += 48;
      }
    }

    // Milestones + Totals Summary
    ty = Math.min(ty + 12, 686);
    pdf.rect(40, ty, 265, 92, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.6 });
    pdf.text('DELIVERY MILESTONES SCHEDULE', 50, ty + 16, { size: 8, font: 'F2', color: '#0F172A' });
    let my = ty + 32;
    financials.milestones.slice(0, 4).forEach((m, idx) => {
      pdf.text(`${idx + 1}. ${m.title} (${m.pct}%)`, 50, my, { size: 7.8, font: 'F1', color: '#334155' });
      pdf.text(pdfFmt(m.amount), 296, my, { size: 8, font: 'F2', color: '#0F172A', align: 'right' });
      my += 15;
    });

    pdf.rect(318, ty, 237, 92, { fill: '#0D1119' });
    pdf.text('SUBTOTAL', 330, ty + 18, { size: 8, font: 'F1', color: '#9CA3AF' });
    pdf.text(pdfFmt(financials.subtotal), 544, ty + 18, { size: 9, font: 'F2', color: '#FFFFFF', align: 'right' });
    if (financials.discount > 0) {
      pdf.text(`DISCOUNT (${financials.discountPct}%)`, 330, ty + 32, { size: 7.8, font: 'F1', color: '#9CA3AF' });
      pdf.text(`-${pdfFmt(financials.discount)}`, 544, ty + 32, { size: 8.5, font: 'F2', color: '#34D399', align: 'right' });
    }
    if (financials.tax > 0) {
      pdf.text(`TAX / VAT (${financials.taxPct}%)`, 330, ty + 46, { size: 7.8, font: 'F1', color: '#9CA3AF' });
      pdf.text(`+${pdfFmt(financials.tax)}`, 544, ty + 46, { size: 8.5, font: 'F2', color: '#FFFFFF', align: 'right' });
    }
    pdf.text(`TOTAL (${financials.currency})`, 330, ty + 68, { size: 9.5, font: 'F2', color: accent });
    pdf.text(pdfFmt(financials.grandTotal), 544, ty + 68, { size: 13.5, font: 'F2', color: accent, align: 'right' });
    pdf.text(`Est. Delivery: ${financials.totalDays} business days`, 330, ty + 83, {
      size: 7.8,
      font: 'F1',
      color: '#9CA3AF',
    });

    // --- PAGE 2: EXECUTIVE ROI MODEL + VISUAL MOODBOARD + COMMERCIAL LICENSE ---
    pdf.addPage('#FFFFFF');
    drawAgencyPdfHeader(pdf, pdfBrand, {
      title: 'ROI FORECAST, VISUAL DIRECTION & COMMERCIAL LICENSE',
      subtitle: `REF: ${brief.proposalRef}  |  CURRENCY: ${financials.currency}`,
      docRef: `TIER: ${financials.activeTier?.name?.toUpperCase() || 'PRO'}`,
      logoJpeg,
      isProUnlocked,
    });

    const kpis = [
      { label: `ANNUAL INCREMENTAL REV (${financials.currency})`, val: pdfFmt(roiMetrics.annualIncrementalRev) },
      { label: 'FIRST-YEAR NET ROI', val: `${roiMetrics.firstYearRoiPct}%` },
      { label: 'PAYBACK PERIOD', val: `${roiMetrics.paybackDays} Days` },
      { label: `SAVINGS VS AGENCY (${financials.currency})`, val: pdfFmt(roiMetrics.costSavings) },
    ];
    kpis.forEach((k, idx) => {
      const kx = 40 + idx * 131;
      pdf.rect(kx, 108, 122, 58, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
      pdf.rect(kx, 108, 122, 4, { fill: accent });
      pdf.text(k.label, kx + 8, 125, { size: 6.1, font: 'F2', color: '#64748B' });
      pdf.text(k.val, kx + 8, 151, { size: 12.2, font: 'F2', color: '#0F172A' });
    });

    const showMoodInPdf = brief.showMoodboard !== false && brief.moodboard.length > 0;
    let licY = 194;

    if (showMoodInPdf) {
      pdf.text('03 · VISUAL DIRECTION & CAMPAIGN MOODBOARD', 40, 190, { size: 9, font: 'F2', color: '#0F172A' });
      const tiles = brief.moodboard.slice(0, 4);
      for (let i = 0; i < tiles.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const tx = 40 + col * 262;
        const tyImg = 200 + row * 136;
        const jpeg = await imageUrlToPdfJpeg(tiles[i].url, 520, 320, 0.84);
        pdf.rect(tx, tyImg, 252, 126, { fill: '#0F172A', stroke: '#CBD5E1', lineWidth: 0.6 });
        if (jpeg) pdf.addJpegImage(jpeg, tx + 2, tyImg + 2, 248, 102);
        pdf.text(tiles[i].caption || `Moodboard Study ${i + 1}`, tx + 8, tyImg + 118, {
          size: 7.8,
          font: 'F2',
          color: '#F8FAFC',
        });
      }
      licY = tiles.length > 2 ? 484 : 348;
    }

    const licHeight = Math.max(240, 778 - licY);
    pdf.rect(40, licY, 515, licHeight, { fill: '#F8FAFC', stroke: accent, lineWidth: 1.1 });
    pdf.rect(40, licY, 515, 26, { fill: '#0D1119' });
    pdf.text(`04 · COMMERCIAL LICENSE — ${effectiveLicense.title.toUpperCase()}`, 50, licY + 17, {
      size: 8.2,
      font: 'F2',
      color: accent,
    });

    let cy = licY + 46;
    effectiveLicense.clauses.forEach((clause, idx) => {
      if (cy < licY + licHeight - 66) {
        cy = pdf.paragraph(`${idx + 1}. ${clause}`, 52, cy, {
          size: 8.4,
          leading: 12,
          maxChars: 86,
          font: 'F1',
          color: '#1F2937',
        }) + 5;
      }
    });

    const sigY = licY + licHeight - 52;
    pdf.line(54, sigY, 260, sigY, { stroke: '#64748B', lineWidth: 0.8 });
    pdf.text(`AUTHORIZED BY AGENCY: ${safeAgencyName}`, 54, sigY + 14, { size: 7.8, font: 'F2', color: '#334155' });
    pdf.text(safeAgencyEmail, 54, sigY + 26, { size: 7.4, font: 'F1', color: '#64748B' });

    pdf.line(316, sigY, 538, sigY, { stroke: '#64748B', lineWidth: 0.8 });
    pdf.text(`ACCEPTED BY CLIENT: ${brief.clientCompany || 'Client Organization'}`, 316, sigY + 14, {
      size: 7.8,
      font: 'F2',
      color: '#334155',
    });
    pdf.text(brief.clientContact || '', 316, sigY + 26, { size: 7.4, font: 'F1', color: '#64748B' });

    // --- OPTIONAL PAGE 3: ATTACHED OFFICIAL PDF DOCUMENT ANNEX ---
    if (brief.attachedPdf && brief.attachedPdf.showOnProposal !== false) {
      const annex = brief.attachedPdf;
      pdf.addPage('#FFFFFF');
      drawAgencyPdfHeader(pdf, pdfBrand, {
        title: '05 · ATTACHED OFFICIAL PDF DOCUMENT ANNEX',
        subtitle: `REF: ${brief.proposalRef}  |  FILE: ${annex.name}`,
        docRef: `SHA-256: ${annex.sha256Short || 'VERIFIED'}`,
        logoJpeg,
        isProUnlocked,
      });

      pdf.rect(40, 108, 515, 68, { fill: '#F8FAFC', stroke: accent, lineWidth: 1.0 });
      pdf.rect(40, 108, 6, 68, { fill: accent });
      pdf.text((annex.title || 'OFFICIAL CLIENT SPECIFICATION / CONTRACT ANNEX').toUpperCase(), 56, 126, {
        size: 8.5,
        font: 'F2',
        color: '#0F172A',
      });
      pdf.text(`Attached Filename: ${annex.name}`, 56, 143, { size: 9.5, font: 'F2', color: '#1E293B' });
      pdf.text(
        `Pages: ${annex.pageCount || 1}   |   File Size: ${formatFileSize(annex.sizeBytes)}   |   SHA-256 Digest: ${annex.sha256Short || 'LOCAL-VERIFIED'}`,
        56,
        160,
        { size: 8, font: 'F1', color: '#475569' }
      );

      let ay = 198;
      const visualCards = buildPdfMoodboardVisualCards(annex, accent).slice(0, 2);
      if (visualCards.length > 0) {
        pdf.text('VISUAL DOCUMENT PREVIEW PLATES', 40, ay, { size: 8.5, font: 'F2', color: '#0F172A' });
        ay += 10;
        for (let i = 0; i < visualCards.length; i++) {
          const vx = 40 + i * 262;
          const vJpeg = await imageUrlToPdfJpeg(visualCards[i].url, 520, 330, 0.84);
          pdf.rect(vx, ay, 252, 162, { fill: '#0F172A', stroke: '#CBD5E1', lineWidth: 0.7 });
          if (vJpeg) pdf.addJpegImage(vJpeg, vx + 2, ay + 2, 248, 138);
          pdf.text(visualCards[i].caption, vx + 8, ay + 154, { size: 7.5, font: 'F2', color: '#F8FAFC' });
        }
        ay += 182;
      }

      if (annex.extractedText) {
        pdf.text('EXTRACTED SPECIFICATION / CONTRACT SUMMARY', 40, ay, { size: 8.5, font: 'F2', color: '#0F172A' });
        ay += 10;
        const boxH = Math.max(180, 768 - ay);
        pdf.rect(40, ay, 515, boxH, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.7 });
        let py = ay + 18;
        const excerptLines = (annex.extractedParagraphs || [annex.extractedText]).slice(0, 9);
        for (const pLine of excerptLines) {
          if (py > ay + boxH - 22) break;
          py = pdf.paragraph(pLine, 52, py, {
            size: 8.2,
            leading: 11.8,
            maxChars: 88,
            font: 'F1',
            color: '#1E293B',
          }) + 6;
        }
      }
    }

    return pdf.buildBlob();
  };

  const handleExportExecutivePdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const blob = await buildExecutiveProposalPdfBlob();
      triggerDownload(blob, `${brief.proposalRef || 'V10-Proposal'}-Executive-License.pdf`);
      notify(
        brief.attachedPdf
          ? 'Exported Executive Proposal + License + Attached PDF Annex.'
          : 'Exported multi-page Executive Proposal + Commercial License PDF.'
      );
    } catch {
      notify('Could not build PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportProposalWithPdfZip = async () => {
    if (exportingZipBundle || !brief.attachedPdf) return;
    setExportingZipBundle(true);
    try {
      const proposalFilename = `${brief.proposalRef || 'V10-Proposal'}-Executive-License.pdf`;
      const proposalPdfBlob = await buildExecutiveProposalPdfBlob();
      const zipBlob = await buildProposalAndAnnexZip({
        proposalPdfBlob,
        proposalFilename,
        attachedPdf: brief.attachedPdf,
      });
      triggerDownload(zipBlob, `${brief.proposalRef || 'V10-Proposal'}-Complete-PDF-Bundle.zip`);
      notify('Downloaded Complete Bundle .ZIP (Proposal PDF + Original Attached PDF).');
    } catch {
      notify('Could not create PDF Bundle .ZIP.');
    } finally {
      setExportingZipBundle(false);
    }
  };

  // Loading state for ?proposal= URL
  if (loadingRemoteProposal) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#07090f] text-zinc-200 p-8 gap-3">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        <div className="text-sm font-black uppercase tracking-widest text-amber-300">
          Loading Executive Deal Room ({proposalIdFromUrl})…
        </div>
      </div>
    );
  }

  // Proposal Not Found fallback when ?proposal= is invalid
  if (proposalIdFromUrl && remoteNotFound) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#07090f] text-zinc-200 p-8 text-center space-y-4">
        <div className="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/40 text-rose-300 text-xs font-black uppercase tracking-widest">
          Proposal Link Unavailable
        </div>
        <h2 className="text-2xl font-black text-white">We couldn&apos;t locate proposal &ldquo;{proposalIdFromUrl}&rdquo;</h2>
        <p className="text-sm text-zinc-400 max-w-md">
          Please ask your agency representative to re-copy the full live client proposal link (including its snapshot hash) or republish the brief.
        </p>
      </div>
    );
  }

  // Dedicated Clean Client Deal View (?proposal= in URL OR Preview Client View toggle ON)
  if (proposalIdFromUrl || previewClientMode) {
    return (
      <>
        <ClientDealRoomView
          brief={brief}
          agencyBrand={agencyBrand}
          proposalId={publishedProposalId || proposalIdFromUrl || brief.proposalRef}
          liveUrl={liveShareUrl}
          isPreviewMode={!proposalIdFromUrl && previewClientMode}
          isProUnlocked={effectiveProUnlocked}
          executedContract={executedContract}
          onSelectTier={(tierId) => setBrief((b) => ({ ...b, selectedTierId: tierId, pricingMode: 'tiers' }))}
          onToggleAddon={toggleAddon}
          onChangeCurrency={(code) => setBrief((b) => ({ ...b, currency: normalizeCurrencyCode(code) }))}
          onSignAndLock={handleSignAndLockContract}
          onDownloadExecutedPdf={handleDownloadExecutedContractPdf}
          onExitPreview={() => setPreviewClientMode(false)}
          onCopyLiveUrl={handleCopyLiveUrl}
          onOpenLicenseModal={openLicenseModal}
          signing={signingContract}
          exportingContractPdf={exportingContractPdf}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  const editingTier = brief.packages.find((p) => p.id === editingTierId) || brief.packages[1] || brief.packages[0];
  const hasAgencyIdentity = Boolean((brief.agencyName || '').trim() || brief.agencyLogo);
  const replaceTargetTile = replaceTileId ? brief.moodboard.find((t) => t.id === replaceTileId) : null;

  // Reusable Client PDF Upload / Attach Drag & Drop Zone & 2-Scenario Action Card
  const renderPdfAttachCard = () => (
    <div
      data-testid="v10-pdf-attach-card"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingPdf(true);
      }}
      onDragLeave={() => setIsDraggingPdf(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingPdf(false);
        const dropped = Array.from(e.dataTransfer.files || []).find(
          (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')
        );
        if (dropped) handleUploadClientPdf(dropped);
        else notify('Please drop a valid .PDF file.');
      }}
      className={`rounded-2xl border-2 border-dashed p-3 space-y-2.5 transition-all ${
        isDraggingPdf
          ? 'border-sky-400 bg-sky-500/20'
          : brief.attachedPdf
            ? 'border-emerald-400/50 bg-emerald-500/[0.07]'
            : 'border-sky-400/45 bg-sky-500/[0.07] hover:bg-sky-500/10'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-sky-300 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-sky-400" />
          <span>Client PDF Spec / Contract Annex</span>
        </span>
        {brief.attachedPdf && (
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] font-black uppercase">
            Attached
          </span>
        )}
      </div>

      {!brief.attachedPdf ? (
        <>
          <button
            type="button"
            disabled={processingPdf}
            data-testid="v10-upload-pdf-left-btn"
            onClick={() => pdfUploadInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 hover:brightness-110 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>{processingPdf ? 'Reading PDF Locally…' : '↑ Upload / Attach Your PDF'}</span>
          </button>
          <p className="text-[10px] text-zinc-400 leading-snug text-center">
            Drag &amp; drop a <strong className="text-zinc-200">.PDF</strong> spec, portfolio, or contract · Attach with live viewer, render pages to Moodboard, or extract clauses (100% browser-local).
          </p>
        </>
      ) : (
        <div className="space-y-2">
          <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate">{brief.attachedPdf.name}</div>
                  <div className="text-[9.5px] font-mono text-zinc-400">
                    {formatFileSize(brief.attachedPdf.sizeBytes)} · {brief.attachedPdf.pageCount || 1}p · SHA {brief.attachedPdf.sha256Short}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveAttachedPdf}
                title="Remove attached PDF"
                className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <input
              value={brief.attachedPdf.title || ''}
              onChange={(e) =>
                setBrief((b) => ({
                  ...b,
                  attachedPdf: b.attachedPdf ? { ...b.attachedPdf, title: e.target.value } : null,
                }))
              }
              placeholder="Annex Label (e.g. Official Technical Spec)"
              className="w-full rounded-lg bg-black/60 border border-white/10 focus:border-sky-400 px-2 py-1 text-[10.5px] text-zinc-200 outline-none"
            />

            <label className="flex items-center gap-2 text-[10px] text-zinc-300 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={brief.attachedPdf.showOnProposal !== false}
                onChange={(e) =>
                  setBrief((b) => ({
                    ...b,
                    attachedPdf: b.attachedPdf ? { ...b.attachedPdf, showOnProposal: e.target.checked } : null,
                  }))
                }
                className="accent-emerald-400"
              />
              <span>Show Live PDF Preview on Proposal &amp; Client Link</span>
            </label>
          </div>

          {/* Scenario B: Render PDF Pages to Moodboard OR Extract Text to Scope / License Terms */}
          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              data-testid="v10-pdf-to-moodboard-btn"
              onClick={handleRenderPdfPagesToMoodboard}
              className="w-full py-1.5 px-2.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 hover:text-black border border-amber-400/40 text-amber-200 text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>+ Render PDF Pages into Moodboard</span>
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="v10-pdf-to-summary-btn"
                onClick={handleExtractPdfTextToSummary}
                className="py-1.5 px-2 rounded-lg bg-white/5 hover:bg-sky-400/20 border border-white/10 hover:border-sky-400/50 text-zinc-200 hover:text-sky-200 text-[9.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>→ Text to Summary</span>
              </button>
              <button
                type="button"
                data-testid="v10-pdf-to-terms-btn"
                onClick={handleExtractPdfTextToLicenseTerms}
                className="py-1.5 px-2 rounded-lg bg-white/5 hover:bg-emerald-400/20 border border-white/10 hover:border-emerald-400/50 text-zinc-200 hover:text-emerald-200 text-[9.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>→ Clauses to Terms</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => pdfUploadInputRef.current?.click()}
              className="w-full py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer"
            >
              ↑ Replace Attached PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Reusable B2B Industry Preset Selector Strip (shown at top of BRAND & PRICING tabs)
  const renderPresetsBar = () => (
    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[9.5px] font-black uppercase tracking-widest text-amber-400">
          B2B Industry Presets
        </span>
        <button
          type="button"
          data-testid="v10-start-custom-proposal-btn"
          onClick={handleStartCustomProposal}
          className={`px-2 py-1 rounded-lg text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
            activePresetId === 'custom'
              ? 'bg-emerald-400 text-black'
              : 'bg-emerald-500/15 hover:bg-emerald-400 text-emerald-300 hover:text-black border border-emerald-400/40'
          }`}
        >
          <Plus className="w-3 h-3" />
          <span>Start Custom Proposal</span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {B2B_PROPOSAL_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyIndustryPreset(preset)}
              className={`px-2 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-black/40 border-white/10 text-zinc-300 hover:border-amber-400/50 hover:text-white'
              }`}
            >
              <div className="text-[10px] font-bold truncate">{preset.shortLabel}</div>
              <div className="text-[8.5px] text-zinc-500 truncate">{preset.badge}</div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* Hidden Direct Slot Upload Input (for document hover overlay) */}
      <input
        ref={slotUploadInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const targetId = pendingSlotUploadId;
          setPendingSlotUploadId(null);
          if (e.target.files?.length) {
            handleUploadMoodboardFiles(e.target.files, targetId);
          }
          e.target.value = '';
        }}
      />

      {/* Hidden Client PDF Attachment Input */}
      <input
        ref={pdfUploadInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUploadClientPdf(file);
          e.target.value = '';
        }}
      />

      {/* Unified White-Label Agency Bar (delegates Customize & Clear to single BRAND tab — zero duplicate inputs!) */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-white/10 bg-[#090c13] space-y-2.5 print:hidden">
        <WhiteLabelAgencyBar
          brand={agencyBrand}
          onChange={handleAgencyBrandChange}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
          onCustomizeClick={focusAgencyBranding}
          onClearAgency={focusAgencyBranding}
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Multi-Currency Live Switcher */}
            <div className="inline-flex items-center rounded-xl bg-black/50 border border-white/10 p-0.5 gap-0.5">
              <span className="px-2 text-[9.5px] font-black uppercase tracking-wider text-zinc-400">
                Currency
              </span>
              {CURRENCY_LIST.map((c) => {
                const active = financials.currency === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    data-testid={`v10-currency-${c.code}`}
                    onClick={() => setBrief((b) => ({ ...b, currency: c.code }))}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-colors cursor-pointer ${
                      active ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            {executedContract && (
              <button
                type="button"
                disabled={exportingContractPdf}
                onClick={handleDownloadExecutedContractPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 text-[10.5px] font-black uppercase tracking-wider cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Signed · {executedContract.contractId} · Download Contract PDF</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {liveShareUrl && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-[10.5px] text-emerald-200">
                <span className="font-mono font-bold">{publishedProposalId}</span>
                <button
                  type="button"
                  onClick={handleCopyLiveUrl}
                  title="Copy live client link"
                  className="p-1 rounded hover:bg-white/10 text-emerald-300 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <a
                  href={liveShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Open live client deal room in new tab"
                  className="p-1 rounded hover:bg-white/10 text-emerald-300"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <button
              type="button"
              data-testid="v10-toolbar-upload-pdf-btn"
              onClick={() => pdfUploadInputRef.current?.click()}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                brief.attachedPdf
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/50 text-emerald-300'
                  : 'bg-sky-500/15 hover:bg-sky-400 hover:text-black border-sky-400/45 text-sky-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {brief.attachedPdf ? `PDF: ${brief.attachedPdf.name.slice(0, 18)}` : '↑ Upload / Attach Your PDF'}
              </span>
            </button>

            <button
              type="button"
              data-testid="v10-preview-client-view-btn"
              onClick={() => setPreviewClientMode(true)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 hover:text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>Preview Client View</span>
            </button>

            <button
              type="button"
              data-testid="v10-publish-client-link-btn"
              disabled={publishingLink}
              onClick={handlePublishLiveLink}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{publishingLink ? 'Publishing…' : 'Publish & Copy Live Client Link'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left Agency Rail + Live Executive Proposal Preview */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0 max-w-full overflow-x-hidden">
        {/* Left Rail — 5-Tab Proposal Controls */}
        <aside className="w-full lg:w-[430px] shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] flex flex-col overflow-hidden print:hidden">
          {/* 5 Section Tabs: BRAND | PRICING | MOODBOARD | ROI | SIGNOFF */}
          <div className="grid grid-cols-5 border-b border-white/10 bg-black/30 p-1.5 gap-1">
            {[
              { id: 'brand', label: 'Brand', icon: Briefcase },
              { id: 'scope', label: 'Pricing', icon: FileSignature },
              { id: 'moodboard', label: 'Moodboard', icon: ImageIcon },
              { id: 'roi', label: 'ROI', icon: Calculator },
              { id: 'signoff', label: 'Signoff', icon: ShieldCheck },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`v10-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 rounded-lg text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                  activeTab === tab.id ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {/* ── TAB 1: BRAND ─────────────────────────────────────────────── */}
            {activeTab === 'brand' && (
              <>
                {renderPresetsBar()}

                {renderPdfAttachCard()}

                <div
                  className={`p-3 rounded-xl border space-y-2.5 transition-all ${
                    brandHighlight
                      ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/40'
                      : 'bg-black/35 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                      White-Label Agency Branding
                    </span>
                    {!hasAgencyIdentity && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                        Enter Your Agency
                      </span>
                    )}
                  </div>

                  {/* Prominent Colored Logo Upload + Accent Picker */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      data-testid="v10-upload-agency-logo-btn"
                      onClick={() => logoInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{brief.agencyLogo ? 'Replace Agency Logo' : 'Upload Agency Logo'}</span>
                    </button>
                    {brief.agencyLogo && (
                      <button
                        type="button"
                        onClick={() => updateBriefBrandField('agencyLogo', '')}
                        title="Remove uploaded logo"
                        className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-300 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadLogo(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />

                    <div className="flex items-center gap-1 ml-auto">
                      {ACCENT_SWATCHES.map((s) => (
                        <button
                          key={s.hex}
                          type="button"
                          title={s.label}
                          onClick={() => updateBriefBrandField('accentColor', s.hex)}
                          className={`w-5 h-5 rounded-full border cursor-pointer ${
                            brief.accentColor?.toLowerCase() === s.hex.toLowerCase()
                              ? 'border-white scale-110'
                              : 'border-white/25'
                          }`}
                          style={{ backgroundColor: s.hex }}
                        />
                      ))}
                      <input
                        type="color"
                        title="Custom accent color"
                        value={brief.accentColor || '#d9a441'}
                        onChange={(e) => updateBriefBrandField('accentColor', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                      />
                    </div>
                  </div>

                  <input
                    ref={agencyNameInputRef}
                    value={brief.agencyName}
                    onChange={(e) => updateBriefBrandField('agencyName', e.target.value)}
                    placeholder="Your Agency / Studio Name (e.g. Atelier Vance)"
                    className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3 py-2 text-white font-bold outline-none"
                  />
                  <input
                    value={brief.agencyTagline}
                    onChange={(e) => updateBriefBrandField('agencyTagline', e.target.value)}
                    placeholder="Agency Tagline / Specialty"
                    className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={brief.agencyEmail}
                      onChange={(e) => updateBriefBrandField('agencyEmail', e.target.value)}
                      placeholder="hello@youragency.com"
                      className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 outline-none"
                    />
                    <input
                      value={brief.agencyWebsite || ''}
                      onChange={(e) => updateBriefBrandField('agencyWebsite', e.target.value)}
                      placeholder="youragency.com"
                      className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 outline-none"
                    />
                  </div>
                </div>

                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 pt-1">
                  Client &amp; Proposal Details
                </div>
                <input
                  value={brief.clientCompany}
                  onChange={(e) => setBrief((b) => ({ ...b, clientCompany: e.target.value }))}
                  placeholder="Client Company Name"
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-amber-400 px-3 py-2 text-white font-bold outline-none"
                />
                <input
                  value={brief.clientContact}
                  onChange={(e) => setBrief((b) => ({ ...b, clientContact: e.target.value }))}
                  placeholder="Client Executive Name & Role"
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 outline-none"
                />
                <input
                  value={brief.clientEmail || ''}
                  onChange={(e) => setBrief((b) => ({ ...b, clientEmail: e.target.value }))}
                  placeholder="Client Signer Email"
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 outline-none"
                />
                <input
                  value={brief.projectTitle}
                  onChange={(e) => setBrief((b) => ({ ...b, projectTitle: e.target.value }))}
                  placeholder="Project Title"
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-amber-400 px-3 py-2 text-white font-semibold outline-none"
                />
                <textarea
                  rows={3}
                  value={brief.executiveSummary}
                  onChange={(e) => setBrief((b) => ({ ...b, executiveSummary: e.target.value }))}
                  placeholder="Executive Summary"
                  className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-amber-400 px-3 py-2 text-zinc-200 resize-none outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-0.5">Proposal Ref</span>
                    <input
                      value={brief.proposalRef}
                      onChange={(e) => setBrief((b) => ({ ...b, proposalRef: e.target.value }))}
                      placeholder="Ref ID"
                      className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200 font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-0.5">Valid Until</span>
                    <input
                      type="date"
                      value={brief.validUntil}
                      onChange={(e) => setBrief((b) => ({ ...b, validUntil: e.target.value }))}
                      className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200"
                    />
                  </div>
                </div>
              </>
            )}

            {/* ── TAB 2: PRICING ───────────────────────────────────────────── */}
            {activeTab === 'scope' && (
              <>
                {renderPresetsBar()}

                {/* Pricing Mode Toggle: 3-Tier Package Architect vs Legacy Itemized Quote */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setBrief((b) => ({ ...b, pricingMode: 'tiers' }))}
                    className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                      brief.pricingMode !== 'itemized' ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    3-Tier Packages
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrief((b) => ({ ...b, pricingMode: 'itemized' }))}
                    className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                      brief.pricingMode === 'itemized' ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Itemized Quote
                  </button>
                </div>

                {/* Currency, Discount %, Tax/VAT % */}
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-0.5">Currency</span>
                    <select
                      value={financials.currency}
                      onChange={(e) => setBrief((b) => ({ ...b, currency: e.target.value }))}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white"
                    >
                      {CURRENCY_LIST.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-0.5">Discount %</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={brief.discountPct}
                      onChange={(e) => setBrief((b) => ({ ...b, discountPct: parseFloat(e.target.value) || 0 }))}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-0.5">Tax / VAT %</span>
                    <input
                      type="number"
                      min={0}
                      max={35}
                      value={brief.taxPct}
                      onChange={(e) => setBrief((b) => ({ ...b, taxPct: parseFloat(e.target.value) || 0 }))}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-white"
                    />
                  </div>
                </div>

                {brief.pricingMode !== 'itemized' ? (
                  <>
                    {/* 3-Tier Package Architect */}
                    <div className="pt-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                          3-Tier Package Architect
                        </span>
                        <span className="text-[9.5px] text-zinc-400">
                          Editing: <strong className="text-white">{editingTier?.name}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1">
                        {brief.packages.map((pkg) => {
                          const isEditing = editingTier?.id === pkg.id;
                          return (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() => {
                                setEditingTierId(pkg.id);
                                setBrief((b) => ({ ...b, selectedTierId: pkg.id }));
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-center cursor-pointer transition-all ${
                                isEditing
                                  ? 'bg-amber-500/20 border-amber-400 text-white'
                                  : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                              }`}
                            >
                              <div className="text-[10.5px] font-black truncate">{pkg.name}</div>
                              <div className="text-[9.5px] font-mono text-amber-300">{fmt(pkg.basePrice)}</div>
                            </button>
                          );
                        })}
                      </div>

                      {editingTier && (
                        <div className="p-3 rounded-xl bg-black/45 border border-white/10 space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Tier Name</span>
                              <input
                                value={editingTier.name}
                                onChange={(e) => updatePackage(editingTier.id, { name: e.target.value })}
                                className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white font-bold"
                              />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Badge Label</span>
                              <input
                                value={editingTier.badge || ''}
                                onChange={(e) => updatePackage(editingTier.id, { badge: e.target.value })}
                                placeholder="e.g. Recommended"
                                className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-amber-200"
                              />
                            </div>
                          </div>

                          <div>
                            <span className="text-[9px] text-zinc-500 block">Package Subtitle / Positioning</span>
                            <input
                              value={editingTier.subtitle || ''}
                              onChange={(e) => updatePackage(editingTier.id, { subtitle: e.target.value })}
                              placeholder="Short positioning summary for this tier"
                              className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-zinc-200"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Base Price ({currencyCfg.label})</span>
                              <input
                                type="number"
                                min={0}
                                value={editingTier.basePrice}
                                onChange={(e) => updatePackage(editingTier.id, { basePrice: parseFloat(e.target.value) || 0 })}
                                className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-amber-300 font-mono font-bold"
                              />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Est. Turn (Business Days)</span>
                              <input
                                type="number"
                                min={1}
                                value={editingTier.timelineDays}
                                onChange={(e) => {
                                  const d = parseInt(e.target.value, 10) || 1;
                                  updatePackage(editingTier.id, { timelineDays: d, timelineLabel: `${d} Business Days` });
                                }}
                                className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white"
                              />
                            </div>
                          </div>

                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(editingTier.recommended)}
                              onChange={(e) => updatePackage(editingTier.id, { recommended: e.target.checked })}
                              className="accent-amber-400"
                            />
                            <span className="text-[10.5px] font-bold text-zinc-300">Highlight as Recommended Package</span>
                          </label>

                          {/* Individual Editable Bullet Deliverables */}
                          <div className="space-y-1.5 pt-1 border-t border-white/10">
                            <div className="flex items-center justify-between">
                              <span className="text-[9.5px] font-black uppercase tracking-wider text-zinc-400">
                                Package Deliverables ({(editingTier.deliverables || []).length})
                              </span>
                              <button
                                type="button"
                                onClick={() => addTierDeliverableRow(editingTier.id)}
                                className="px-2 py-0.5 rounded-md bg-amber-400/15 hover:bg-amber-400 hover:text-black text-amber-300 text-[9.5px] font-black uppercase flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Plus className="w-3 h-3" /> Add Bullet
                              </button>
                            </div>
                            <div className="space-y-1.5">
                              {(editingTier.deliverables || []).map((line, idx) => (
                                <div key={idx} className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-mono text-zinc-500 w-4 shrink-0">{idx + 1}.</span>
                                  <input
                                    value={line}
                                    onChange={(e) => updateTierDeliverableRow(editingTier.id, idx, e.target.value)}
                                    className="flex-1 min-w-0 rounded-lg bg-black/60 border border-white/15 focus:border-amber-400 px-2 py-1 text-[11px] text-zinc-100 outline-none"
                                  />
                                  <button
                                    type="button"
                                    title="Remove deliverable bullet"
                                    onClick={() => removeTierDeliverableRow(editingTier.id, idx)}
                                    className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  /* Legacy Itemized Deliverables (100% preserved) */
                  <>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Itemized Deliverables</span>
                      <button type="button" onClick={addDeliverable} className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer">
                        <Plus className="w-3 h-3" /> Add Item
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {brief.deliverables.map((d) => (
                        <div key={d.id} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                          <div className="flex items-center gap-2">
                            <input type="checkbox" checked={d.enabled} onChange={(e) => updateDeliverable(d.id, { enabled: e.target.checked })} className="accent-amber-400" />
                            <input value={d.title} onChange={(e) => updateDeliverable(d.id, { title: e.target.value })} className="flex-1 bg-transparent font-bold text-white outline-none border-b border-transparent focus:border-amber-400" />
                            <button type="button" onClick={() => setBrief((b) => ({ ...b, deliverables: b.deliverables.filter((x) => x.id !== d.id) }))} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <textarea rows={2} value={d.scope} onChange={(e) => updateDeliverable(d.id, { scope: e.target.value })} className="w-full rounded-lg bg-black/50 border border-white/10 px-2 py-1 text-[11px] text-zinc-300 resize-none" />
                          <div className="grid grid-cols-3 gap-1.5">
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Unit ({currencyCfg.symbol.trim()})</span>
                              <input type="number" value={d.unitPrice} onChange={(e) => updateDeliverable(d.id, { unitPrice: parseFloat(e.target.value) || 0 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Qty</span>
                              <input type="number" min={1} value={d.qty} onChange={(e) => updateDeliverable(d.id, { qty: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Days</span>
                              <input type="number" min={1} value={d.days} onChange={(e) => updateDeliverable(d.id, { days: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Optional Accelerators & Add-Ons */}
                <div ref={addonsSectionRef} className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                      Optional Accelerators &amp; Add-Ons
                    </span>
                    <button type="button" onClick={addAddon} className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-[10px] font-bold text-amber-300 flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3 h-3" /> Add-On
                    </button>
                  </div>

                  {brief.addons.map((addon) => (
                    <div key={addon.id} className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(addon.enabled)}
                          onChange={() => toggleAddon(addon.id)}
                          className="accent-amber-400 cursor-pointer shrink-0"
                        />
                        <input
                          value={addon.title}
                          onChange={(e) => updateAddon(addon.id, { title: e.target.value })}
                          placeholder="Add-on title"
                          className="flex-1 bg-transparent font-bold text-white outline-none min-w-0 border-b border-transparent focus:border-amber-400"
                        />
                        <div className="flex items-center rounded-md bg-black/60 border border-white/15 px-1.5 py-0.5 shrink-0">
                          <span className="text-[10px] font-mono text-amber-400 mr-0.5">{currencyCfg.prefix}</span>
                          <input
                            type="number"
                            value={addon.price}
                            onChange={(e) => updateAddon(addon.id, { price: parseFloat(e.target.value) || 0 })}
                            className="w-16 bg-transparent text-right font-mono text-amber-300 outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          title="Delete add-on"
                          onClick={() => setBrief((b) => ({ ...b, addons: b.addons.filter((x) => x.id !== addon.id) }))}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          value={addon.description}
                          onChange={(e) => updateAddon(addon.id, { description: e.target.value })}
                          placeholder="Add-on scope description"
                          className="flex-1 min-w-0 rounded-md bg-black/50 border border-white/10 px-2 py-1 text-[10.5px] text-zinc-300"
                        />
                        <label className="flex items-center gap-1 shrink-0 text-[9.5px] text-zinc-400" title="Timeline impact in business days">
                          <span>Days</span>
                          <input
                            type="number"
                            value={addon.daysDelta}
                            onChange={(e) => updateAddon(addon.id, { daysDelta: parseInt(e.target.value, 10) || 0 })}
                            className="w-11 rounded-md bg-black/60 border border-white/15 px-1 py-1 text-center font-mono text-zinc-200"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Milestones Schedule */}
                <div ref={milestonesSectionRef} className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-sky-400 flex items-center gap-1.5">
                      <span>Delivery Milestones</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[9px] ${
                          financials.totalMilestonePct === 100
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {financials.totalMilestonePct}%
                      </span>
                    </span>
                    <button type="button" onClick={addMilestone} className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-[10px] font-bold text-sky-300 flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3 h-3" /> Split
                    </button>
                  </div>

                  {/* Quick Split Presets (30/40/30, 50/50, 50/30/20) */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] text-zinc-500 uppercase font-bold">Quick Split:</span>
                    {MILESTONE_SPLIT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyMilestoneSplitPreset(preset)}
                        className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-sky-400/20 border border-white/10 hover:border-sky-400/50 text-[9.5px] font-mono font-bold text-zinc-300 hover:text-sky-200 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {brief.milestones.map((m) => (
                    <div key={m.id} className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          value={m.title}
                          onChange={(e) => updateMilestone(m.id, { title: e.target.value })}
                          className="flex-1 bg-transparent font-bold text-white outline-none min-w-0"
                        />
                        <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                          {fmt((financials.grandTotal * (Number(m.pct) || 0)) / 100)}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={m.pct}
                          onChange={(e) => updateMilestone(m.id, { pct: parseFloat(e.target.value) || 0 })}
                          className="w-14 rounded-md bg-black/60 border border-white/15 px-1.5 py-0.5 text-right font-mono text-sky-300"
                        />
                        <span className="text-[10px] text-zinc-400">%</span>
                        {brief.milestones.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setBrief((b) => ({ ...b, milestones: b.milestones.filter((x) => x.id !== m.id) }))}
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        value={m.trigger}
                        onChange={(e) => updateMilestone(m.id, { trigger: e.target.value })}
                        placeholder="Payment trigger"
                        className="w-full rounded-md bg-black/50 border border-white/10 px-2 py-1 text-[10.5px] text-zinc-400"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── TAB 3: MOODBOARD ─────────────────────────────────────────── */}
            {activeTab === 'moodboard' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    03 · Visual Direction &amp; Moodboard
                  </div>
                  <button
                    type="button"
                    data-testid="v10-toggle-moodboard-btn"
                    onClick={() => setBrief((b) => ({ ...b, showMoodboard: b.showMoodboard === false }))}
                    className={`px-2.5 py-1 rounded-lg border text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                      brief.showMoodboard !== false
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                        : 'bg-white/5 border-white/15 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {brief.showMoodboard !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{brief.showMoodboard !== false ? 'Section Visible' : 'Section Hidden'}</span>
                  </button>
                </div>

                {replaceTargetTile && (
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-300">
                        Replacing Moodboard Slot
                      </div>
                      <div className="text-[11px] text-white truncate">
                        Upload a photo or click any V10 scene to replace &ldquo;{replaceTargetTile.caption}&rdquo;
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplaceTileId(null)}
                      className="px-2 py-1 rounded-lg bg-black/50 text-zinc-300 hover:text-white text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Prominent Drag & Drop + Click Upload Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingMood(true);
                  }}
                  onDragLeave={() => setIsDraggingMood(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingMood(false);
                    if (e.dataTransfer.files?.length) {
                      handleUploadMoodboardFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`rounded-2xl border-2 border-dashed p-3.5 text-center transition-all ${
                    isDraggingMood
                      ? 'border-amber-400 bg-amber-500/20'
                      : 'border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15'
                  }`}
                >
                  <button
                    type="button"
                    data-testid="v10-upload-moodboard-btn"
                    onClick={() => moodInputRef.current?.click()}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>↑ Upload Your Moodboard Photos (JPG / PNG / WebP)</span>
                  </button>
                  <p className="text-[10px] text-amber-200/80 mt-2">
                    Drag &amp; drop files here or click above · Auto-optimized for PDF &amp; Live Client Links
                  </p>
                  <input
                    ref={moodInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        handleUploadMoodboardFiles(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </div>

                {/* Pick From V10 Luxury Vault Button */}
                <button
                  type="button"
                  data-testid="v10-pick-luxury-vault-btn"
                  onClick={() => {
                    setShowVaultPicker((v) => !v);
                    setTimeout(() => {
                      vaultPickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 50);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-amber-400/40 text-amber-200 font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    + Pick From V10 Luxury Vault ({V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)
                  </span>
                </button>

                {/* Quick PDF Import into Moodboard */}
                <button
                  type="button"
                  onClick={() =>
                    brief.attachedPdf
                      ? handleRenderPdfPagesToMoodboard()
                      : pdfUploadInputRef.current?.click()
                  }
                  className="w-full py-2 px-3 rounded-xl bg-sky-500/10 hover:bg-sky-400 hover:text-black border border-sky-400/40 text-sky-200 font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {brief.attachedPdf
                      ? `+ Render "${brief.attachedPdf.name.slice(0, 22)}" Pages to Moodboard`
                      : '↑ Upload / Attach Your PDF (Render to Moodboard)'}
                  </span>
                </button>

                {/* Active Moodboard Tiles Manager (Captions + Replace + Delete) */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                      Active Moodboard Slots ({brief.moodboard.length})
                    </span>
                    {brief.moodboard.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setBrief((b) => ({ ...b, moodboard: [] }))}
                        className="text-[9.5px] font-bold text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  {brief.moodboard.length === 0 ? (
                    <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-center text-[11px] text-zinc-400">
                      No moodboard photos yet. Upload your own or pick clean luxury scenes below.
                    </div>
                  ) : (
                    brief.moodboard.map((tile, idx) => (
                      <div
                        key={tile.id}
                        className={`flex items-center gap-2 p-2 rounded-xl border ${
                          replaceTileId === tile.id
                            ? 'bg-amber-500/15 border-amber-400'
                            : 'bg-black/40 border-white/10'
                        }`}
                      >
                        <img src={tile.url} alt={tile.caption} className="w-12 h-9 rounded object-cover shrink-0 bg-black" />
                        <div className="flex-1 min-w-0">
                          <input
                            value={tile.caption}
                            onChange={(e) =>
                              setBrief((b) => ({
                                ...b,
                                moodboard: b.moodboard.map((t) =>
                                  t.id === tile.id ? { ...t, caption: e.target.value } : t
                                ),
                              }))
                            }
                            placeholder={`Caption #${idx + 1}`}
                            className="w-full bg-transparent text-xs text-white outline-none border-b border-white/10 focus:border-amber-400 pb-0.5"
                          />
                        </div>
                        <button
                          type="button"
                          title="Replace photo from PC"
                          onClick={() => {
                            setPendingSlotUploadId(tile.id);
                            slotUploadInputRef.current?.click();
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-amber-400 hover:text-black text-amber-300 cursor-pointer shrink-0"
                        >
                          <Upload className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          title="Replace from V10 Luxury Vault"
                          onClick={() => handleOpenVaultForSlot(tile.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-amber-400 hover:text-black text-zinc-300 cursor-pointer shrink-0"
                        >
                          <Sparkles className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          title="Delete moodboard slot"
                          onClick={() => {
                            if (replaceTileId === tile.id) setReplaceTileId(null);
                            setBrief((b) => ({
                              ...b,
                              moodboard: b.moodboard.filter((t) => t.id !== tile.id),
                            }));
                          }}
                          className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* 1-Click Clean Luxury Moodboard Packs (Zero blank billboards/walls/plaques!) */}
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase text-zinc-400">
                    1-Click Clean Luxury Moodboard Packs (0 Blank Mockups)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {MOODBOARD_PACKS.map((pack) => (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => {
                          setBrief((b) => ({
                            ...b,
                            showMoodboard: true,
                            moodboard: pack.items.slice(0, 4).map((it, idx) => ({
                              id: `mb-${pack.id}-${idx}-${Date.now()}`,
                              url: it.url,
                              caption: it.label,
                            })),
                          }));
                          setReplaceTileId(null);
                          notify(`Loaded clean "${pack.name}" 4-tile moodboard pack.`);
                        }}
                        className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/60 text-left transition-colors cursor-pointer"
                      >
                        <div className="text-[10.5px] font-bold text-white truncate">{pack.name}</div>
                        <div className="text-[9px] text-amber-300">Load 4 clean scenes →</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Strict Clean V10 Luxury Vault Picker (itemFilter={isAdCampaignCleanScene}) */}
                {showVaultPicker && (
                  <div ref={vaultPickerRef} className="pt-2 border-t border-white/10">
                    <V10AssetPicker
                      title={`V10 Luxury Vault (${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)`}
                      itemFilter={isAdCampaignCleanScene}
                      selectedSrc={brief.moodboard[0]?.url || ''}
                      pageSize={12}
                      columns={3}
                      compact
                      onSelect={handleSelectVaultMoodScene}
                    />
                  </div>
                )}
              </>
            )}

            {/* ── TAB 4: ROI ───────────────────────────────────────────────── */}
            {activeTab === 'roi' && (
              <>
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    02 · Production ROI Model ({financials.currency})
                  </div>
                  <span className="text-[10px] font-mono text-amber-300 font-bold">
                    {currencyCfg.label}
                  </span>
                </div>

                {/* Live Mini ROI Summary Card in Active Currency */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-black/45 border border-white/10">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-zinc-400">Annual Incremental Rev</div>
                    <div className="text-sm font-black text-emerald-300 mt-0.5">
                      {fmt(roiMetrics.annualIncrementalRev)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold uppercase text-zinc-400">Savings vs Agency</div>
                    <div className="text-sm font-black text-amber-300 mt-0.5">
                      {fmt(roiMetrics.costSavings)}
                    </div>
                  </div>
                </div>

                {[
                  {
                    key: 'monthlyVisitors',
                    label: 'Monthly Qualified Visitors',
                    min: 1000,
                    max: 200000,
                    step: 1000,
                    display: (v) => Number(v || 0).toLocaleString('en-US'),
                  },
                  {
                    key: 'currentConvPct',
                    label: 'Baseline Conversion Rate (%)',
                    min: 0.2,
                    max: 10,
                    step: 0.1,
                    display: (v) => `${v}%`,
                  },
                  {
                    key: 'projectedLiftPct',
                    label: 'Projected Conversion Lift (+%)',
                    min: 5,
                    max: 150,
                    step: 1,
                    display: (v) => `+${v}%`,
                  },
                  {
                    key: 'avgDealValue',
                    label: `Average Deal / Order Value (${financials.currency})`,
                    min: 100,
                    max: 25000,
                    step: 50,
                    display: (v) => fmt(v),
                  },
                  {
                    key: 'traditionalCost',
                    label: `Traditional Agency Quote (${financials.currency})`,
                    min: 5000,
                    max: 150000,
                    step: 1000,
                    display: (v) => fmt(v),
                  },
                  {
                    key: 'traditionalWeeks',
                    label: 'Traditional Agency Timeline (Weeks)',
                    min: 2,
                    max: 32,
                    step: 1,
                    display: (v) => `${v} wks`,
                  },
                ].map((ctrl) => (
                  <div key={ctrl.key} className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-300 font-semibold">{ctrl.label}</span>
                      <span className="font-mono text-amber-300 font-bold shrink-0">
                        {ctrl.display(brief.roi[ctrl.key])}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step}
                      value={brief.roi[ctrl.key]}
                      onChange={(e) =>
                        setBrief((b) => ({
                          ...b,
                          roi: { ...b.roi, [ctrl.key]: parseFloat(e.target.value) },
                        }))
                      }
                      className="w-full accent-amber-400"
                    />
                  </div>
                ))}
              </>
            )}

            {/* ── TAB 5: SIGNOFF (Editable Commercial License & Terms + Execution) */}
            {activeTab === 'signoff' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    04 · Commercial License &amp; Terms
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectLicenseTier(brief.licenseTier)}
                    title="Reset clauses to selected license template defaults"
                    className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[9.5px] font-bold text-zinc-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div>
                  <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-1">
                    License Preset Template
                  </span>
                  <select
                    value={brief.licenseTier}
                    onChange={(e) => handleSelectLicenseTier(e.target.value)}
                    className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-white"
                  >
                    {Object.values(LICENSE_SCHEDULES).map((l) => (
                      <option key={l.id} value={l.id}>{l.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-1">
                    License Schedule Heading
                  </span>
                  <input
                    value={effectiveLicense.title}
                    onChange={(e) => setBrief((b) => ({ ...b, licenseTitle: e.target.value }))}
                    placeholder="Commercial License Heading"
                    className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-emerald-400 px-3 py-2 text-white font-bold outline-none"
                  />
                </div>

                {/* Editable Individual Contract & License Clauses */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] font-black uppercase tracking-wider text-zinc-400">
                      Editable Contract Clauses ({effectiveLicense.clauses.length})
                    </span>
                    <button
                      type="button"
                      data-testid="v10-add-license-clause-btn"
                      onClick={addLicenseClause}
                      className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-400 hover:text-black text-emerald-300 text-[9.5px] font-black uppercase flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Add Clause
                    </button>
                  </div>

                  {effectiveLicense.clauses.map((clause, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <span className="text-[10px] font-mono text-emerald-400 pt-2 w-4 shrink-0">
                        {idx + 1}.
                      </span>
                      <textarea
                        rows={2}
                        value={clause}
                        onChange={(e) => updateLicenseClause(idx, e.target.value)}
                        className="flex-1 min-w-0 rounded-xl bg-black/50 border border-white/15 focus:border-emerald-400 px-2.5 py-1.5 text-[11px] text-zinc-200 resize-none outline-none"
                      />
                      {effectiveLicense.clauses.length > 1 && (
                        <button
                          type="button"
                          title="Delete clause"
                          onClick={() => removeLicenseClause(idx)}
                          className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Signatory Block Quick Edit */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  {renderPdfAttachCard()}

                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 pt-1">
                    Signatory &amp; Live e-Sign Room
                  </div>
                  <input
                    value={brief.clientCompany}
                    onChange={(e) => setBrief((b) => ({ ...b, clientCompany: e.target.value }))}
                    placeholder="Client Legal Entity"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-white font-semibold"
                  />
                  <input
                    value={brief.clientContact}
                    onChange={(e) => setBrief((b) => ({ ...b, clientContact: e.target.value }))}
                    placeholder="Authorized Client Signer & Title"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200"
                  />
                  <input
                    value={brief.clientEmail || ''}
                    onChange={(e) => setBrief((b) => ({ ...b, clientEmail: e.target.value }))}
                    placeholder="Authorized Client Email"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200"
                  />

                  <div className="grid grid-cols-1 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewClientMode(true)}
                      className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-100 font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>Open Interactive Canvas e-Sign Preview</span>
                    </button>
                    <button
                      type="button"
                      disabled={publishingLink}
                      onClick={handlePublishLiveLink}
                      className="w-full py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-400 hover:text-black border border-emerald-400/45 text-emerald-300 font-black text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{publishingLink ? 'Publishing…' : 'Publish & Copy Live Client Link'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-white/10 bg-black/30 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={handleSaveJson} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
                <Save className="w-3.5 h-3.5 text-amber-400" /> Save .JSON
              </button>
              <button type="button" onClick={() => projectInputRef.current?.click()} className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer">
                <FolderOpen className="w-3.5 h-3.5 text-emerald-400" /> Open .JSON
              </button>
              <input ref={projectInputRef} type="file" accept=".json" className="hidden" onChange={(e) => handleLoadJson(e.target.files?.[0])} />
            </div>

            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleExportExecutivePdf}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>
                {exportingPdf
                  ? 'Building Executive PDF…'
                  : brief.attachedPdf
                    ? 'Export Proposal + License + PDF Annex'
                    : 'Export Proposal + License PDF'}
              </span>
            </button>

            {brief.attachedPdf && (
              <button
                type="button"
                data-testid="v10-export-pdf-zip-bundle-btn"
                disabled={exportingZipBundle}
                onClick={handleExportProposalWithPdfZip}
                className="w-full py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-400 hover:text-black border border-sky-400/45 text-sky-200 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              >
                <Package className="w-3.5 h-3.5" />
                <span>
                  {exportingZipBundle ? 'Packaging .ZIP…' : 'Download Proposal + Original PDF (.ZIP)'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" /> Print / Full-Bleed Browser PDF
            </button>

            {!isProUnlocked && (
              <button
                type="button"
                onClick={openLicenseModal}
                className="w-full py-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Unlock White-Label ($399 Pro / $1,490 WL)</span>
              </button>
            )}
          </div>
        </aside>

        {/* Live Executive Proposal Preview Canvas */}
        <section className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#0a0d14] relative">
          <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.7)] overflow-hidden">
            {/* Executive Cover Band */}
            <div className="bg-[#0d1119] text-white p-8 border-b-4" style={{ borderColor: brief.accentColor }}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                {hasAgencyIdentity ? (
                  <div className="flex items-center gap-4">
                    {brief.agencyLogo ? (
                      <img
                        src={brief.agencyLogo}
                        alt={brief.agencyName || 'Agency Logo'}
                        className="h-12 w-auto object-contain rounded-lg bg-white/10 p-1.5"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-black shrink-0"
                        style={{ backgroundColor: brief.accentColor }}
                      >
                        {(brief.agencyName || 'AG').trim().slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="text-lg font-black tracking-wider uppercase" style={{ color: brief.accentColor }}>
                        {brief.agencyName || '[YOUR AGENCY / STUDIO NAME]'}
                      </div>
                      {brief.agencyTagline && (
                        <div className="text-xs text-slate-300">{brief.agencyTagline}</div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Elegant Placeholder when user clicked CLEAR / CUSTOM AGENCY (no empty hole!) */
                  <button
                    type="button"
                    data-testid="v10-agency-placeholder-block"
                    onClick={focusAgencyBranding}
                    className="flex items-center gap-4 px-4 py-3 rounded-2xl border border-dashed border-amber-400/60 bg-amber-500/[0.08] hover:bg-amber-500/15 transition-colors text-left cursor-pointer group"
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center border border-amber-400/50 bg-black/50 shrink-0"
                      style={{ color: brief.accentColor }}
                    >
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-base font-black tracking-wider uppercase" style={{ color: brief.accentColor }}>
                        [YOUR AGENCY / STUDIO NAME]
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {brief.agencyTagline || 'Your Agency Tagline · contact@youragency.com'}
                      </div>
                      <span className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black uppercase tracking-wider group-hover:brightness-110">
                        <Upload className="w-3 h-3" />
                        <span>Click to Set Agency Logo &amp; Name</span>
                      </span>
                    </div>
                  </button>
                )}

                <div className="text-right text-xs text-slate-400 font-mono space-y-1">
                  <div className="text-white font-bold">{brief.proposalRef}</div>
                  <div>Valid until {brief.validUntil}</div>
                  <div>{brief.agencyEmail || 'contact@youragency.com'}</div>
                  <div className="print:hidden pt-1 flex justify-end">
                    {brief.attachedPdf ? (
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById('v10-attached-pdf-section')?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 text-[10px] font-sans font-black uppercase tracking-wider cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>PDF Attached · View ↓</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid="v10-doc-header-upload-pdf-btn"
                        onClick={() => pdfUploadInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-400 hover:text-black border border-sky-400/45 text-sky-300 text-[10px] font-sans font-black uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        <Upload className="w-3 h-3" />
                        <span>↑ Upload / Attach Your PDF</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="md:col-span-2">
                  <div className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: brief.accentColor }}>
                    Prepared Exclusively For
                  </div>
                  <div className="text-2xl font-black mt-1">{brief.clientCompany}</div>
                  <div className="text-xs text-slate-300">{brief.clientContact}</div>
                </div>
                <div className="md:text-right">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Total Investment ({financials.currency})
                  </div>
                  <div data-testid="v10-doc-grand-total" className="text-3xl font-black" style={{ color: brief.accentColor }}>
                    {fmt(financials.grandTotal)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {financials.useTiers ? `${financials.activeTier?.name} Tier` : `${financials.count} Deliverables`} · Est. Turn: {financials.totalDays} Business Days
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8">
              {/* Project Title & Summary */}
              <div>
                <h1 className="text-2xl font-black text-slate-900">{brief.projectTitle}</h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{brief.executiveSummary}</p>
              </div>

              {/* Section 01: 3-Tier Packages + Add-Ons (or Itemized Scope) + Milestones */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>01 · Commercial Investment Architecture ({financials.currency})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scope')}
                    className="print:hidden px-2 py-0.5 rounded-md bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit Pricing
                  </button>
                </div>

                {financials.useTiers ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {brief.packages.map((pkg) => {
                        const active = pkg.id === financials.activeTier?.id;
                        return (
                          <div
                            key={pkg.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setBrief((b) => ({ ...b, selectedTierId: pkg.id }));
                              setEditingTierId(pkg.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setBrief((b) => ({ ...b, selectedTierId: pkg.id }));
                                setEditingTierId(pkg.id);
                              }
                            }}
                            className={`text-left rounded-xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between group ${
                              active
                                ? 'bg-amber-50/70 border-amber-500 shadow-md'
                                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-[9.5px] font-black uppercase tracking-widest text-amber-700">
                                  {pkg.badge || (pkg.recommended ? 'Recommended' : 'Package')}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingTierId(pkg.id);
                                      setBrief((b) => ({ ...b, selectedTierId: pkg.id }));
                                      setActiveTab('scope');
                                    }}
                                    className="print:hidden opacity-0 group-hover:opacity-100 px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[9px] font-bold cursor-pointer transition-opacity"
                                  >
                                    Edit
                                  </button>
                                  {active && (
                                    <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center">
                                      <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-base font-black text-slate-900">{pkg.name}</div>
                              {pkg.subtitle && (
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{pkg.subtitle}</p>
                              )}
                              <div className="text-xl font-black text-slate-900 mt-2">{fmt(pkg.basePrice)}</div>
                              <div className="text-[10.5px] text-slate-500 font-mono mb-3">
                                Est. Turn: {pkg.timelineLabel || `${pkg.timelineDays} Business Days`}
                              </div>
                              <ul className="space-y-1.5 text-[11px] text-slate-700">
                                {(pkg.deliverables || []).map((line, i) => (
                                  <li key={i} className="flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>{line}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Interactive Optional Accelerators & Add-Ons Strip */}
                    {brief.addons.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                            Optional Accelerators &amp; Add-Ons (Client-Toggleable)
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('scope');
                              setTimeout(() => addonsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
                            }}
                            className="print:hidden text-[10px] font-bold text-slate-500 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit Add-Ons
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {brief.addons.map((a) => (
                            <label
                              key={a.id}
                              data-testid={`v10-doc-addon-${a.id}`}
                              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                                a.enabled ? 'bg-amber-50 border-amber-400 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(a.enabled)}
                                onChange={() => toggleAddon(a.id)}
                                className="mt-0.5 accent-amber-500 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-bold text-slate-900 leading-snug">{a.title}</span>
                                  <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-[11px] font-mono text-amber-900 font-black shrink-0">
                                    + {fmt(a.price)}
                                  </span>
                                </div>
                                {a.description && (
                                  <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{a.description}</p>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-white uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="py-3 px-4">Deliverable</th>
                          <th className="py-3 px-3 text-right">Days</th>
                          <th className="py-3 px-3 text-right">Qty</th>
                          <th className="py-3 px-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {brief.deliverables.filter((d) => d.enabled).map((d) => (
                          <tr key={d.id} className="bg-white">
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">{d.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{d.scope}</div>
                            </td>
                            <td className="py-3.5 px-3 text-right font-mono text-slate-600">{d.days}d</td>
                            <td className="py-3.5 px-3 text-right font-mono text-slate-600">{d.qty}</td>
                            <td className="py-3.5 px-4 text-right font-bold text-slate-900">{fmt(d.qty * d.unitPrice)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Milestones + Financial Summary */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div className="md:col-span-7 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-black text-slate-800 uppercase tracking-wider text-[10px]">
                        Delivery Milestone Payment Schedule
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('scope');
                          setTimeout(() => milestonesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
                        }}
                        className="print:hidden text-[10px] font-bold text-slate-500 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit Schedule
                      </button>
                    </div>
                    {financials.milestones.map((m, idx) => (
                      <div key={m.id} className="flex items-center justify-between gap-2 text-[11px] text-slate-700 border-b border-slate-200/70 pb-1 last:border-0">
                        <span className="truncate">
                          <strong>{idx + 1}. {m.title}</strong> ({m.pct}%)
                        </span>
                        <span className="font-mono font-bold text-slate-900 shrink-0">{fmt(m.amount)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="md:col-span-5 md:text-right space-y-0.5 flex flex-col justify-center">
                    <div className="text-slate-500">Subtotal: {fmt(financials.subtotal)}</div>
                    {financials.discount > 0 && (
                      <div className="text-emerald-700">Discount ({financials.discountPct}%): -{fmt(financials.discount)}</div>
                    )}
                    {financials.tax > 0 && (
                      <div className="text-slate-500">Tax / VAT ({financials.taxPct}%): +{fmt(financials.tax)}</div>
                    )}
                    <div className="text-lg font-black text-slate-900 pt-1">
                      Grand Total: {fmt(financials.grandTotal)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 02: Executive Production ROI Forecast (100% Currency-Synced) */}
              <div data-testid="v10-roi-forecast-section">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>02 · Executive Production ROI Forecast ({financials.currency})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('roi')}
                    className="print:hidden px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Tune ROI
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      id: 'annual-rev',
                      label: 'Annual Incremental Rev',
                      val: fmt(roiMetrics.annualIncrementalRev),
                      sub: `+${roiMetrics.extraMonthlyLeads} extra leads/mo`,
                    },
                    {
                      id: 'net-roi',
                      label: 'First-Year Net ROI',
                      val: `${roiMetrics.firstYearRoiPct}%`,
                      sub: 'Projected return multiple',
                    },
                    {
                      id: 'payback',
                      label: 'Payback Period',
                      val: `${roiMetrics.paybackDays} Days`,
                      sub: 'Capital recovery speed',
                    },
                    {
                      id: 'savings',
                      label: 'Savings vs Agency',
                      val: fmt(roiMetrics.costSavings),
                      sub: `${roiMetrics.speedMultiplier}× faster launch`,
                    },
                  ].map((k) => (
                    <div
                      key={k.id}
                      data-testid={`v10-roi-kpi-${k.id}`}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 border-t-4"
                      style={{ borderTopColor: brief.accentColor }}
                    >
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{k.label}</div>
                      <div className="text-xl font-black text-slate-900 mt-1">{k.val}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{k.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 03: Clean Visual Direction & Campaign Moodboard (Zero Blank Mockups + Hover Upload/Vault Overlay) */}
              {brief.showMoodboard !== false && (
                <div data-testid="v10-moodboard-section">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                      <span>03 · Visual Direction &amp; Campaign Moodboard</span>
                    </h2>
                    <div className="print:hidden flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moodInputRef.current?.click()}
                        className="px-2 py-0.5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" /> Upload Photos
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenVaultForSlot(null)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-amber-600" /> V10 Vault ({V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+)
                      </button>
                    </div>
                  </div>

                  {brief.moodboard.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {brief.moodboard.map((tile) => (
                        <div
                          key={tile.id}
                          className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm"
                        >
                          <div className="relative h-36 w-full overflow-hidden bg-slate-950">
                            <img
                              src={tile.url}
                              alt={tile.caption}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* Direct Hover Overlay: ↑ Upload Photo / Pick V10 Scene */}
                            <div className="print:hidden absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setPendingSlotUploadId(tile.id);
                                  slotUploadInputRef.current?.click();
                                }}
                                className="w-full py-1.5 px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Upload className="w-3 h-3" />
                                <span>↑ Upload Photo</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenVaultForSlot(tile.id)}
                                className="w-full py-1.5 px-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3 text-amber-300" />
                                <span>Pick V10 Scene</span>
                              </button>
                            </div>
                          </div>
                          <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-100 truncate">
                            {tile.caption}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="print:hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-3">
                      <div className="text-xs font-bold text-slate-600">
                        Add your own client visuals or pick from {V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ clean luxury V10 scenes
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => moodInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>↑ Upload Your Moodboard Photos</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenVaultForSlot(null)}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>+ Pick From V10 Luxury Vault</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Section 04: Commercial License & Terms (100% Editable via SIGNOFF tab) */}
              <div
                data-testid="v10-license-section"
                className="rounded-2xl border-2 p-6 bg-slate-50"
                style={{ borderColor: brief.accentColor }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>04 · Commercial License &amp; Terms — {effectiveLicense.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('signoff')}
                    className="print:hidden px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 border border-slate-200 text-slate-600 hover:text-emerald-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit Terms
                  </button>
                </div>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
                  {effectiveLicense.clauses.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ol>

                <div className="mt-8 pt-6 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
                  <div>
                    <div className="border-b border-slate-400 h-8" />
                    <div className="font-bold text-slate-900 mt-2">Authorized Agency Representative</div>
                    <div className="text-slate-500">
                      {brief.agencyName || '[YOUR AGENCY / STUDIO NAME]'} · {brief.agencyEmail || 'contact@youragency.com'}
                    </div>
                  </div>
                  <div>
                    {executedContract?.signatureDataUrl ? (
                      <img src={executedContract.signatureDataUrl} alt="Client signature" className="h-10 object-contain border-b border-emerald-500 pb-1" />
                    ) : (
                      <div className="border-b border-slate-400 h-8" />
                    )}
                    <div className="font-bold text-slate-900 mt-2">
                      {executedContract ? `Signed: ${executedContract.signerName} (${executedContract.contractId})` : 'Client Approval & Acceptance'}
                    </div>
                    <div className="text-slate-500">{brief.clientCompany} · {brief.clientContact}</div>
                  </div>
                </div>
              </div>
              {/* Section 05: Attached Official PDF Document (Live Preview + Fullscreen + Download + Remove) */}
              <AttachedPdfViewerSection
                attachedPdf={brief.attachedPdf}
                accentColor={brief.accentColor}
                theme="light"
                canManage
                onRemove={handleRemoveAttachedPdf}
                onReplace={() => pdfUploadInputRef.current?.click()}
                sectionNumber="05"
              />
            </div>
          </div>

          {toast && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-black/90 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 shadow-2xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
