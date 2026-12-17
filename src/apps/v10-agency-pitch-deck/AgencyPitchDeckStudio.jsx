import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase, Calculator, Check, CheckCircle2, Copy, Crown, Download, ExternalLink,
  Eye, FileCheck2, FileSignature, FolderOpen, Image as ImageIcon, Link2, Loader2,
  Plus, Printer, Save, ShieldCheck, Sparkles, Trash2, TrendingUp, Upload
} from 'lucide-react';
import {
  CURRENCY_LIST,
  DEFAULT_PITCH_BRIEF,
  LICENSE_SCHEDULES,
  MOODBOARD_PACKS,
  formatCurrencyAmount,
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
import { VectorPdfBuilder, imageUrlToPdfJpeg, triggerDownload } from '../shared/vectorPdf';
import { V10AssetPicker, V10_TOTAL_IMAGES } from '../shared/V10AssetLibrary';
import {
  DEFAULT_AGENCY_BRAND,
  WhiteLabelAgencyBar,
  drawAgencyPdfHeader,
} from '../shared/WhiteLabelAgencyBar';

export default function AgencyPitchDeckStudio({
  isProUnlocked = false,
  isAdmin = false,
  openLicenseModal,
  proposalIdFromUrl = '',
}) {
  const logoInputRef = useRef(null);
  const moodInputRef = useRef(null);
  const projectInputRef = useRef(null);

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

  const [activeTab, setActiveTab] = useState('brand'); // 'brand' | 'scope' | 'roi' | 'moodboard'
  const [editingTierId, setEditingTierId] = useState('pro');
  const [previewClientMode, setPreviewClientMode] = useState(false);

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
      return targetKey ? { ...ab, [targetKey]: value } : ab;
    });
  }, []);

  const financials = useMemo(() => computeProposalFinancials(brief), [brief]);
  const { roiMetrics } = financials;
  const licenseObj = LICENSE_SCHEDULES[brief.licenseTier] || LICENSE_SCHEDULES.whitelabel;
  const fmt = useCallback(
    (amount) => formatCurrencyAmount(amount, financials.currency),
    [financials.currency]
  );

  // Entitlement effective state (for live ?proposal= links, respect the publisher's Pro status too)
  const effectiveProUnlocked = Boolean(isProUnlocked || (proposalIdFromUrl && loadedProposalPro));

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

  const handleUploadMoodboardFiles = (fileList) => {
    if (!fileList?.length) return;
    Array.from(fileList).forEach((file) => {
      const r = new FileReader();
      r.onload = () => {
        setBrief((b) => ({
          ...b,
          moodboard: [
            ...b.moodboard,
            {
              id: `mb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              url: String(r.result || ''),
              caption: file.name.replace(/\.[^.]+$/, ''),
            },
          ],
        }));
      };
      r.readAsDataURL(file);
    });
    notify(`Added ${fileList.length} moodboard visual(s).`);
  };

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
        agencyName: data.agencyBrand?.agencyName || hydrated.agencyName,
        tagline: data.agencyBrand?.tagline || hydrated.agencyTagline,
        email: data.agencyBrand?.email || hydrated.agencyEmail,
        accentColor: data.agencyBrand?.accentColor || hydrated.accentColor,
        logoDataUrl: data.agencyBrand?.logoDataUrl || hydrated.agencyLogo,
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

  // Client Deal Room: Sign & Lock B2B Contract + Auto-Download Executed PDF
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

  // Existing Multi-page Executive Vector PDF Proposal + Commercial License Export (preserved & enhanced)
  const handleExportExecutivePdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const pdf = new VectorPdfBuilder({ width: 595.28, height: 841.89, bgHex: '#FFFFFF' });
      const accent = (agencyBrand?.enabled && agencyBrand?.accentColor) || brief.accentColor || '#d9a441';
      const pdfFmt = (n) => formatCurrencyAmount(n, financials.currency, { pdfSafe: true });

      const logoJpeg =
        agencyBrand?.enabled && (agencyBrand?.logoDataUrl || brief.agencyLogo)
          ? await imageUrlToPdfJpeg(agencyBrand.logoDataUrl || brief.agencyLogo, 240, 240, 0.9)
          : null;

      // --- PAGE 1: EXECUTIVE COVER + SCOPE / TIERS & PRICING TABLE ---
      drawAgencyPdfHeader(pdf, agencyBrand, {
        title: brief.projectTitle || 'EXECUTIVE B2B PROPOSAL',
        subtitle: `VALID UNTIL: ${brief.validUntil}  |  CURRENCY: ${financials.currency}`,
        docRef: `REF: ${brief.proposalRef}`,
        logoJpeg,
        isProUnlocked,
      });

      // Client & Summary Block
      pdf.text('PREPARED EXCLUSIVELY FOR', 40, 118, { size: 8, font: 'F2', color: accent });
      pdf.text(brief.clientCompany, 40, 136, { size: 15, font: 'F2', color: '#111827' });
      pdf.text(brief.clientContact, 40, 152, { size: 9.5, font: 'F1', color: '#4B5563' });

      const afterSummaryY = pdf.paragraph(brief.executiveSummary, 40, 174, {
        size: 9.2,
        leading: 13,
        maxChars: 92,
        font: 'F1',
        color: '#374151',
      });

      let ty = Math.max(220, afterSummaryY + 12);

      if (financials.useTiers) {
        // 3-Tier Package Comparison Summary + Selected Add-Ons
        pdf.text('SELECTED PACKAGE & 3-TIER ARCHITECTURE', 40, ty, { size: 8.5, font: 'F2', color: '#0F172A' });
        ty += 10;
        const colW = 165;
        brief.packages.forEach((pkg, idx) => {
          const px = 40 + idx * (colW + 10);
          const isSelected = pkg.id === financials.activeTier?.id;
          pdf.rect(px, ty, colW, 138, {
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
          pdf.text(pkg.timelineLabel || `${pkg.timelineDays} Business Days`, px + 8, ty + 60, {
            size: 7.5,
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
        ty += 152;

        if (financials.activeAddons.length > 0) {
          pdf.rect(40, ty, 515, 20, { fill: '#111827' });
          pdf.text('SELECTED OPTIONAL ADD-ONS', 50, ty + 13, { size: 8, font: 'F2', color: '#FFFFFF' });
          pdf.text('INVESTMENT', 545, ty + 13, { size: 8, font: 'F2', color: '#FFFFFF', align: 'right' });
          ty += 20;
          for (const a of financials.activeAddons) {
            pdf.rect(40, ty, 515, 24, { fill: '#F8FAFC', stroke: '#E5E7EB', lineWidth: 0.5 });
            pdf.text(`+ ${a.title}`, 50, ty + 15, { size: 8.5, font: 'F2', color: '#111827' });
            pdf.text(pdfFmt(a.price), 545, ty + 15, { size: 8.8, font: 'F2', color: '#111827', align: 'right' });
            ty += 25;
          }
        }
      } else {
        // Legacy Itemized Pricing Table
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
      ty += 12;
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
      drawAgencyPdfHeader(pdf, agencyBrand, {
        title: 'ROI FORECAST, VISUAL DIRECTION & COMMERCIAL LICENSE',
        subtitle: `REF: ${brief.proposalRef}`,
        docRef: `TIER: ${financials.activeTier?.name?.toUpperCase() || 'PRO'}`,
        logoJpeg,
        isProUnlocked,
      });

      const kpis = [
        { label: 'ANNUAL INCREMENTAL REV', val: pdfFmt(roiMetrics.annualIncrementalRev) },
        { label: 'FIRST-YEAR NET ROI', val: `${roiMetrics.firstYearRoiPct}%` },
        { label: 'PAYBACK PERIOD', val: `${roiMetrics.paybackDays} Days` },
        { label: 'COST SAVINGS VS AGENCY', val: pdfFmt(roiMetrics.costSavings) },
      ];
      kpis.forEach((k, idx) => {
        const kx = 40 + idx * 131;
        pdf.rect(kx, 108, 122, 58, { fill: '#F8FAFC', stroke: '#CBD5E1', lineWidth: 0.75 });
        pdf.rect(kx, 108, 122, 4, { fill: accent });
        pdf.text(k.label, kx + 8, 126, { size: 6.6, font: 'F2', color: '#64748B' });
        pdf.text(k.val, kx + 8, 152, { size: 13, font: 'F2', color: '#0F172A' });
      });

      pdf.text('CURATED CAMPAIGN MOODBOARD', 40, 190, { size: 9, font: 'F2', color: '#0F172A' });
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

      const licY = 486;
      pdf.rect(40, licY, 515, 290, { fill: '#F8FAFC', stroke: accent, lineWidth: 1.1 });
      pdf.rect(40, licY, 515, 26, { fill: '#0D1119' });
      pdf.text(`COMMERCIAL LICENSE SCHEDULE — ${licenseObj.title.toUpperCase()}`, 50, licY + 17, {
        size: 8.2,
        font: 'F2',
        color: accent,
      });

      let cy = licY + 46;
      licenseObj.clauses.forEach((clause, idx) => {
        cy = pdf.paragraph(`${idx + 1}. ${clause}`, 52, cy, {
          size: 8.6,
          leading: 12.5,
          maxChars: 86,
          font: 'F1',
          color: '#1F2937',
        }) + 6;
      });

      const sigY = licY + 236;
      pdf.line(54, sigY, 260, sigY, { stroke: '#64748B', lineWidth: 0.8 });
      pdf.text(`AUTHORIZED BY AGENCY: ${brief.agencyName}`, 54, sigY + 14, { size: 7.8, font: 'F2', color: '#334155' });
      pdf.text(brief.agencyEmail, 54, sigY + 26, { size: 7.4, font: 'F1', color: '#64748B' });

      pdf.line(316, sigY, 538, sigY, { stroke: '#64748B', lineWidth: 0.8 });
      pdf.text(`ACCEPTED BY CLIENT: ${brief.clientCompany}`, 316, sigY + 14, { size: 7.8, font: 'F2', color: '#334155' });
      pdf.text(brief.clientContact, 316, sigY + 26, { size: 7.4, font: 'F1', color: '#64748B' });

      const blob = pdf.buildBlob();
      triggerDownload(blob, `${brief.proposalRef || 'V10-Proposal'}-Executive-License.pdf`);
      notify('Exported multi-page Executive Proposal + Commercial License PDF.');
    } catch {
      notify('Could not build PDF.');
    } finally {
      setExportingPdf(false);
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

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 max-w-full overflow-x-hidden bg-[#080a0f]">
      {/* White-Label Agency Bar + Live Deal Toolbar */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-white/10 bg-[#090c13] space-y-2.5 print:hidden">
        <WhiteLabelAgencyBar
          brand={agencyBrand}
          onChange={handleAgencyBrandChange}
          isProUnlocked={isProUnlocked}
          isAdmin={isAdmin}
          openLicenseModal={openLicenseModal}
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
        {/* Left Rail — Proposal Controls */}
        <aside className="w-full lg:w-[410px] shrink-0 min-w-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0c0f16] flex flex-col overflow-hidden print:hidden">
          {/* Section Tabs */}
          <div className="grid grid-cols-4 border-b border-white/10 bg-black/30 p-1.5 gap-1">
            {[
              { id: 'brand', label: 'Brand', icon: Briefcase },
              { id: 'scope', label: 'Pricing', icon: FileSignature },
              { id: 'roi', label: 'ROI', icon: Calculator },
              { id: 'moodboard', label: 'Board', icon: ImageIcon },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-wider flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                  activeTab === tab.id ? 'bg-amber-400 text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {activeTab === 'brand' && (
              <>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Agency Branding</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-amber-400" /> Agency Logo
                  </button>
                  <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadLogo(e.target.files?.[0])} />
                  <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 ml-auto">
                    <span>Accent</span>
                    <input
                      type="color"
                      value={brief.accentColor}
                      onChange={(e) => updateBriefBrandField('accentColor', e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                </div>
                <input value={brief.agencyName} onChange={(e) => updateBriefBrandField('agencyName', e.target.value)} placeholder="Agency Name" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-bold" />
                <input value={brief.agencyTagline} onChange={(e) => updateBriefBrandField('agencyTagline', e.target.value)} placeholder="Agency Tagline" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
                <input value={brief.agencyEmail} onChange={(e) => updateBriefBrandField('agencyEmail', e.target.value)} placeholder="Agency Email" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />

                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 pt-2">Client &amp; Proposal Info</div>
                <input value={brief.clientCompany} onChange={(e) => setBrief((b) => ({ ...b, clientCompany: e.target.value }))} placeholder="Client Company" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-bold" />
                <input value={brief.clientContact} onChange={(e) => setBrief((b) => ({ ...b, clientContact: e.target.value }))} placeholder="Client Executive Name & Role" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
                <input value={brief.clientEmail || ''} onChange={(e) => setBrief((b) => ({ ...b, clientEmail: e.target.value }))} placeholder="Client Signer Email" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200" />
                <input value={brief.projectTitle} onChange={(e) => setBrief((b) => ({ ...b, projectTitle: e.target.value }))} placeholder="Project Title" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-white font-semibold" />
                <textarea rows={3} value={brief.executiveSummary} onChange={(e) => setBrief((b) => ({ ...b, executiveSummary: e.target.value }))} placeholder="Executive Summary" className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-zinc-200 resize-none" />
                <div className="grid grid-cols-2 gap-2">
                  <input value={brief.proposalRef} onChange={(e) => setBrief((b) => ({ ...b, proposalRef: e.target.value }))} placeholder="Ref ID" className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200 font-mono" />
                  <input type="date" value={brief.validUntil} onChange={(e) => setBrief((b) => ({ ...b, validUntil: e.target.value }))} className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-zinc-200" />
                </div>

                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 pt-2">Commercial License Tier</div>
                <select
                  value={brief.licenseTier}
                  onChange={(e) => setBrief((b) => ({ ...b, licenseTier: e.target.value }))}
                  className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-white"
                >
                  {Object.values(LICENSE_SCHEDULES).map((l) => (
                    <option key={l.id} value={l.id}>{l.title}</option>
                  ))}
                </select>
              </>
            )}

            {activeTab === 'scope' && (
              <>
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
                          Active: <strong className="text-white">{financials.activeTier?.name}</strong>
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
                        <div className="p-3 rounded-xl bg-black/45 border border-white/10 space-y-2">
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
                              <span className="text-[9px] text-zinc-500 block">Base Price ({financials.currency})</span>
                              <input
                                type="number"
                                min={0}
                                value={editingTier.basePrice}
                                onChange={(e) => updatePackage(editingTier.id, { basePrice: parseFloat(e.target.value) || 0 })}
                                className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-amber-300 font-mono font-bold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-[9px] text-zinc-500 block">Timeline (Business Days)</span>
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
                            <label className="flex items-end gap-2 pb-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(editingTier.recommended)}
                                onChange={(e) => updatePackage(editingTier.id, { recommended: e.target.checked })}
                                className="accent-amber-400"
                              />
                              <span className="text-[10.5px] font-bold text-zinc-300">Recommended Default</span>
                            </label>
                          </div>

                          <div>
                            <span className="text-[9px] text-zinc-500 block">Deliverables (one per line)</span>
                            <textarea
                              rows={4}
                              value={(editingTier.deliverables || []).join('\n')}
                              onChange={(e) =>
                                updatePackage(editingTier.id, {
                                  deliverables: e.target.value.split('\n').filter((line) => line.trim().length > 0),
                                })
                              }
                              className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-[11px] text-zinc-200 resize-none"
                            />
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
                              <span className="text-[9px] text-zinc-500 block">Unit Price</span>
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

                {/* Optional Add-Ons Checklist */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                      Client-Toggleable Add-Ons
                    </span>
                    <button type="button" onClick={addAddon} className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-[10px] font-bold text-amber-300 flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3 h-3" /> Add-On
                    </button>
                  </div>

                  {brief.addons.map((addon) => (
                    <div key={addon.id} className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(addon.enabled)}
                          onChange={() => toggleAddon(addon.id)}
                          className="accent-amber-400 cursor-pointer"
                        />
                        <input
                          value={addon.title}
                          onChange={(e) => updateAddon(addon.id, { title: e.target.value })}
                          className="flex-1 bg-transparent font-bold text-white outline-none min-w-0"
                        />
                        <input
                          type="number"
                          value={addon.price}
                          onChange={(e) => updateAddon(addon.id, { price: parseFloat(e.target.value) || 0 })}
                          className="w-20 rounded-md bg-black/60 border border-white/15 px-1.5 py-0.5 text-right font-mono text-amber-300"
                        />
                        <button
                          type="button"
                          onClick={() => setBrief((b) => ({ ...b, addons: b.addons.filter((x) => x.id !== addon.id) }))}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        value={addon.description}
                        onChange={(e) => updateAddon(addon.id, { description: e.target.value })}
                        placeholder="Add-on description"
                        className="w-full rounded-md bg-black/50 border border-white/10 px-2 py-1 text-[10.5px] text-zinc-400"
                      />
                    </div>
                  ))}
                </div>

                {/* Delivery Milestones Schedule */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-sky-400">
                      Delivery Milestones ({financials.totalMilestonePct}%)
                    </span>
                    <button type="button" onClick={addMilestone} className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-[10px] font-bold text-sky-300 flex items-center gap-1 cursor-pointer">
                      <Plus className="w-3 h-3" /> Split
                    </button>
                  </div>

                  {brief.milestones.map((m) => (
                    <div key={m.id} className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          value={m.title}
                          onChange={(e) => updateMilestone(m.id, { title: e.target.value })}
                          className="flex-1 bg-transparent font-bold text-white outline-none min-w-0"
                        />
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

            {activeTab === 'roi' && (
              <>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Production ROI Model</div>
                {[
                  { key: 'monthlyVisitors', label: 'Monthly Qualified Visitors', min: 1000, max: 200000, step: 1000 },
                  { key: 'currentConvPct', label: 'Baseline Conversion Rate (%)', min: 0.2, max: 10, step: 0.1 },
                  { key: 'projectedLiftPct', label: 'Projected V10 Conversion Lift (+%)', min: 5, max: 150, step: 1 },
                  { key: 'avgDealValue', label: 'Average Deal / Order Value', min: 100, max: 25000, step: 50 },
                  { key: 'traditionalCost', label: 'Traditional Agency Production Quote', min: 5000, max: 150000, step: 1000 },
                  { key: 'traditionalWeeks', label: 'Traditional Agency Timeline (Weeks)', min: 2, max: 32, step: 1 },
                ].map((ctrl) => (
                  <div key={ctrl.key} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-zinc-300 font-semibold">{ctrl.label}</span>
                      <span className="font-mono text-amber-300 font-bold">{brief.roi[ctrl.key]}</span>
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

            {activeTab === 'moodboard' && (
              <>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">Visual Moodboard Grid</div>
                <button
                  type="button"
                  onClick={() => moodInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl border border-dashed border-amber-400/50 bg-amber-500/10 text-amber-200 font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> Upload Custom Visuals
                </button>
                <input ref={moodInputRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUploadMoodboardFiles(e.target.files)} />

                <div className="text-[10px] font-bold uppercase text-zinc-400 pt-1">
                  1-Click V10 Moodboard Packs &amp; Full /stock Vault ({V10_TOTAL_IMAGES} Assets)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {MOODBOARD_PACKS.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => {
                        setBrief((b) => ({
                          ...b,
                          moodboard: pack.items.slice(0, 4).map((it, idx) => ({
                            id: `mb-${pack.id}-${idx}-${Date.now()}`,
                            url: it.url,
                            caption: it.label,
                          })),
                        }));
                        notify(`Loaded ${pack.name} moodboard pack.`);
                      }}
                      className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/60 text-left transition-colors cursor-pointer"
                    >
                      <div className="text-[10.5px] font-bold text-white truncate">{pack.name}</div>
                      <div className="text-[9px] text-amber-300">Load 4-tile grid →</div>
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10">
                  <V10AssetPicker
                    title="All V10 /stock Moodboard Strips"
                    selectedSrc={brief.moodboard[0]?.url || ''}
                    pageSize={9}
                    columns={3}
                    compact
                    onSelect={(item) => {
                      setBrief((b) => ({
                        ...b,
                        moodboard: [
                          ...b.moodboard,
                          { id: `mb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, url: item.src, caption: item.label },
                        ],
                      }));
                      notify(`Added "${item.label}" to proposal moodboard.`);
                    }}
                  />
                </div>

                <div className="space-y-2 pt-2">
                  {brief.moodboard.map((tile) => (
                    <div key={tile.id} className="flex items-center gap-2 p-2 rounded-xl bg-black/40 border border-white/10">
                      <img src={tile.url} alt="" className="w-12 h-9 rounded object-cover shrink-0" />
                      <input
                        value={tile.caption}
                        onChange={(e) =>
                          setBrief((b) => ({
                            ...b,
                            moodboard: b.moodboard.map((t) => (t.id === tile.id ? { ...t, caption: e.target.value } : t)),
                          }))
                        }
                        className="flex-1 bg-transparent text-xs text-white outline-none border-b border-white/10 focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setBrief((b) => ({ ...b, moodboard: b.moodboard.filter((t) => t.id !== tile.id) }))}
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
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
              <span>{exportingPdf ? 'Building Executive PDF…' : 'Export Proposal + License PDF'}</span>
            </button>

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
                <span>Unlock White-Label Agency Deck</span>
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
                <div className="flex items-center gap-4">
                  {brief.agencyLogo ? (
                    <img src={brief.agencyLogo} alt={brief.agencyName} className="h-12 w-auto object-contain rounded-lg bg-white/10 p-1.5" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-black shrink-0" style={{ backgroundColor: brief.accentColor }}>
                      {brief.agencyName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="text-lg font-black tracking-wider uppercase" style={{ color: brief.accentColor }}>{brief.agencyName}</div>
                    <div className="text-xs text-slate-300">{brief.agencyTagline}</div>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400 font-mono">
                  <div className="text-white font-bold">{brief.proposalRef}</div>
                  <div>Valid until {brief.validUntil}</div>
                  <div>{brief.agencyEmail}</div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="md:col-span-2">
                  <div className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: brief.accentColor }}>Prepared Exclusively For</div>
                  <div className="text-2xl font-black mt-1">{brief.clientCompany}</div>
                  <div className="text-xs text-slate-300">{brief.clientContact}</div>
                </div>
                <div className="md:text-right">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Total Investment ({financials.currency})
                  </div>
                  <div className="text-3xl font-black" style={{ color: brief.accentColor }}>{fmt(financials.grandTotal)}</div>
                  <div className="text-[11px] text-slate-400">
                    {financials.useTiers ? `${financials.activeTier?.name} Tier` : `${financials.count} Deliverables`} · {financials.totalDays} Business Days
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
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>01 · Commercial Investment Architecture ({financials.currency})</span>
                </h2>

                {financials.useTiers ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {brief.packages.map((pkg) => {
                        const active = pkg.id === financials.activeTier?.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => {
                              setBrief((b) => ({ ...b, selectedTierId: pkg.id }));
                              setEditingTierId(pkg.id);
                            }}
                            className={`text-left rounded-xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between ${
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
                                {active && (
                                  <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center">
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  </span>
                                )}
                              </div>
                              <div className="text-base font-black text-slate-900">{pkg.name}</div>
                              <div className="text-xl font-black text-slate-900 mt-1">{fmt(pkg.basePrice)}</div>
                              <div className="text-[10.5px] text-slate-500 font-mono mb-3">
                                {pkg.timelineLabel || `${pkg.timelineDays} Business Days`}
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
                          </button>
                        );
                      })}
                    </div>

                    {/* Interactive Optional Add-Ons Strip */}
                    {brief.addons.length > 0 && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                          Optional Accelerators &amp; Add-Ons (Client-Toggleable)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {brief.addons.map((a) => (
                            <label
                              key={a.id}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer ${
                                a.enabled ? 'bg-amber-50 border-amber-400' : 'bg-white border-slate-200'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(a.enabled)}
                                onChange={() => toggleAddon(a.id)}
                                className="mt-0.5 accent-amber-500"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-slate-900 truncate">{a.title}</div>
                                <div className="text-[10.5px] font-mono text-amber-700 font-bold">+{fmt(a.price)}</div>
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
                    <div className="font-black text-slate-800 uppercase tracking-wider text-[10px]">
                      Delivery Milestones Payment Schedule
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

              {/* Production ROI Forecast */}
              <div>
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" /> 02 · Executive Production ROI Forecast
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Annual Incremental Rev', val: fmt(roiMetrics.annualIncrementalRev), sub: `+${roiMetrics.extraMonthlyLeads} extra leads/mo` },
                    { label: 'First-Year Net ROI', val: `${roiMetrics.firstYearRoiPct}%`, sub: 'Projected return multiple' },
                    { label: 'Payback Period', val: `${roiMetrics.paybackDays} Days`, sub: 'Capital recovery speed' },
                    { label: 'Savings vs Agency', val: fmt(roiMetrics.costSavings), sub: `${roiMetrics.speedMultiplier}× faster launch` },
                  ].map((k) => (
                    <div key={k.label} className="p-4 rounded-xl bg-slate-50 border border-slate-200 border-t-4" style={{ borderTopColor: brief.accentColor }}>
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{k.label}</div>
                      <div className="text-xl font-black text-slate-900 mt-1">{k.val}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{k.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Moodboard Grid */}
              {brief.moodboard.length > 0 && (
                <div>
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">03 · Visual Direction &amp; Campaign Moodboard</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {brief.moodboard.map((tile) => (
                      <div key={tile.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                        <img src={tile.url} alt={tile.caption} className="w-full h-32 object-cover" />
                        <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-200 truncate">{tile.caption}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Commercial License Schedule */}
              <div className="rounded-2xl border-2 p-6 bg-slate-50" style={{ borderColor: brief.accentColor }}>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900 mb-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>04 · {licenseObj.title}</span>
                </div>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
                  {licenseObj.clauses.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ol>

                <div className="mt-8 pt-6 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
                  <div>
                    <div className="border-b border-slate-400 h-8" />
                    <div className="font-bold text-slate-900 mt-2">Authorized Agency Representative</div>
                    <div className="text-slate-500">{brief.agencyName} · {brief.agencyEmail}</div>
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
