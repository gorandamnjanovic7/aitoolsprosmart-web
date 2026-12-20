import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, CloudUpload, Eye, EyeOff,
  Link2, LockKeyhole, Shield, Sparkles, X, Zap,
} from 'lucide-react';
import { V10AssetPicker, V10_CLEAN_CAMPAIGN_COUNT, isAdCampaignCleanScene } from '../shared/V10AssetLibrary';
import {
  WATERMARK_DENSITIES, catalogProof, httpsUrl, isProofFile,
  linkedProof, loadWatermarkPrefs, uploadedProof,
} from './media';
import './wizard.css';

const steps = ['1. Client & PIN', '2. Proofs & Vault', '3. Invoice & ZIP'];
const defaultAccent = '#e3bd7b';

function ProofItem({ asset, remove }) {
  const image = useRef(null);
  useEffect(() => {
    if (!asset.blob) return;
    const preview = URL.createObjectURL(asset.blob);
    if (image.current) image.current.src = preview;
    return () => URL.revokeObjectURL(preview);
  }, [asset.blob]);
  return <li>
    <img ref={image} src={asset.url || undefined} alt="" referrerPolicy="no-referrer" />
    <span title={asset.name}>{asset.name}</span>
    {asset.id ? <LockKeyhole size={15} aria-label="Existing proof" /> :
      <button type="button" className="cv-icon" aria-label={'Remove ' + asset.name} onClick={remove}><X size={16} /></button>}
  </li>;
}

export default function RoomWizard({ initial, initialFile, initialFiles, pro, onSave, onClose, onUpgrade, suspended }) {
  const dialog = useRef(null);
  const files = useRef(null);
  const content = useRef(null);
  const [starterFiles] = useState(() => {
    if (initial) return [];
    if (Array.isArray(initialFiles) && initialFiles.length) return initialFiles;
    return initialFile ? [initialFile] : [];
  });
  const starterProof = useRef(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(starterFiles.length ? 'Preparing image(s)…' : '');
  const [showPin, setShowPin] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [link, setLink] = useState('');
  const [dragging, setDragging] = useState(false);
  const [assets, setAssets] = useState(() => initial?.assets || []);

  const initialWm = initial?.id ? loadWatermarkPrefs(initial.id) : loadWatermarkPrefs('sample');
  const [fields, setFields] = useState(() => ({
    agencyName: initial?.agencyName || '',
    brandAccent: initial?.brandAccent || defaultAccent,
    clientName: initial?.clientName || '',
    projectTitle: initial?.projectTitle || '',
    pin: '',
    watermarkText: initialWm.watermarkText || (initial?.agencyName ? `${initial.agencyName.toUpperCase()} · UNPAID PROOF` : ''),
    watermarkDensity: initialWm.watermarkDensity || 'standard',
    amount: initial?.amount ?? '',
    currency: initial?.currency || 'USD',
    paymentUrl: initial?.paymentUrl || '',
    instructions: initial?.instructions || '',
    masterUrl: initial?.masterUrl || '',
  }));

  const approved = Boolean(initial?.approval);
  const limit = pro ? 25 : 3;
  const remaining = limit - assets.length;
  const field = key => ({
    value: fields[key],
    onChange: e => {
      const value = e.target.value;
      setFields(prev => ({ ...prev, [key]: value }));
      setError('');
    },
  });

  useEffect(() => {
    if (!starterFiles.length) return;
    let active = true;
    starterProof.current ??= Promise.all(starterFiles.slice(0, limit).map(uploadedProof));
    starterProof.current.then(proofs => {
      if (active) setAssets(proofs);
    }).catch(err => {
      if (active) setError(err.message || 'Could not prepare your image. Choose another file in the Proofs step.');
    }).finally(() => {
      if (active) setBusy('');
    });
    return () => { active = false; };
  }, [starterFiles, limit]);

  useEffect(() => {
    if (suspended) return;
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, [suspended]);

  useEffect(() => {
    if (!content.current) return;
    content.current.scrollTop = 0;
    content.current.querySelector('input:not([type=hidden], [type=file], [type=color], [disabled]), button:not([disabled])')?.focus();
  }, [step]);

  const addProofs = useCallback(async (selected) => {
    if (busy || approved || !selected.length) return false;
    if (selected.length > remaining) {
      setError('You can add ' + remaining + ' more ' + (remaining === 1 ? 'proof.' : 'proofs.'));
      return false;
    }
    setError('');
    try {
      const next = [];
      for (const item of selected) {
        if (!dialog.current) return false;
        if (typeof item === 'string') {
          setBusy('Checking image URL…');
          next.push(await linkedProof(item));
        } else if (item && item.__v10Catalog) {
          setBusy('Adding V10 Luxury Vault scene…');
          next.push(await catalogProof(item));
        } else {
          setBusy('Preparing image ' + (next.length + 1) + ' of ' + selected.length + '…');
          next.push(await uploadedProof(item));
        }
      }
      setAssets(prev => [...prev, ...next]);
      if (typeof selected[0] === 'string' || next.length === remaining) setLink('');
      return true;
    } catch (err) {
      setError(err.message || 'Could not add these images. Please try again.');
      return false;
    } finally {
      setBusy('');
    }
  }, [approved, busy, remaining]);

  // Ctrl+V clipboard paste support in Step 2 (Proofs)
  useEffect(() => {
    if (step !== 1 || suspended || approved) return undefined;
    const onPaste = (event) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;
      const items = Array.from(event.clipboardData?.items || []);
      const pasted = items
        .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
        .map((it) => it.getAsFile())
        .filter((f) => f && isProofFile(f));
      if (!pasted.length) return;
      event.preventDefault();
      addProofs(pasted);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [step, suspended, approved, addProofs]);

  function handleAutoFillDemo() {
    setError('');
    setShowPin(true);
    setFields((prev) => ({
      ...prev,
      agencyName: 'Maison Aurelia Studio',
      clientName: 'Maison Aurelia',
      projectTitle: 'Geneva Flagship Campaign',
      pin: '2026',
      watermarkText: 'MAISON AURELIA · UNPAID PROOF',
      watermarkDensity: 'standard',
      amount: '4800',
      currency: 'USD',
      paymentUrl: 'https://aitoolsprosmart.com/apps/client-vault',
      instructions: 'Wire transfer or invoice settlement. Full unwatermarked 150MP Master .ZIP unlocks immediately upon confirmation.',
      masterUrl: 'https://aitoolsprosmart.com/apps/client-vault',
    }));
    setStatusMsg('Demo client loaded: Maison Aurelia · Geneva Flagship Campaign · PIN 2026. Click Continue to add proofs.');
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    const data = {
      ...fields,
      agencyName: fields.agencyName.trim(),
      clientName: fields.clientName.trim(),
      projectTitle: fields.projectTitle.trim(),
      instructions: fields.instructions.trim(),
      watermarkText: (fields.watermarkText || '').trim() || `${fields.agencyName.trim().toUpperCase()} · UNPAID PROOF`,
      watermarkDensity: WATERMARK_DENSITIES[fields.watermarkDensity] ? fields.watermarkDensity : 'standard',
      brandAccent: pro ? fields.brandAccent : defaultAccent,
    };
    if (step === 0) {
      if (!data.agencyName || !data.clientName || !data.projectTitle) return setError('Enter the studio, client and project names.');
      if ((!initial || data.pin) && !/^\d{4,8}$/.test(data.pin)) return setError('Use 4 to 8 digits for the client PIN.');
      setStep(1);
      return;
    }
    if (step === 1) {
      if (link.trim() && !approved && remaining > 0) {
        if (!await addProofs([link])) return;
      } else if (!assets.length) return setError('Add at least one image from your PC or the V10 Luxury Vault.');
      setVaultOpen(false);
      setStep(2);
      return;
    }
    try {
      data.amount = Number(data.amount);
      if (!Number.isFinite(data.amount) || data.amount < 0 || data.amount > 999999999) {
        throw new Error('Enter a valid invoice amount.');
      }
      data.paymentUrl = httpsUrl(data.paymentUrl, 'payment');
      data.masterUrl = httpsUrl(data.masterUrl, 'the master ZIP');
      if (data.amount > 0 && !data.paymentUrl && !data.instructions) {
        throw new Error('Add a payment link or instructions for your client.');
      }
      setBusy('Saving room…');
      await onSave({ ...data, assets });
    } catch (err) {
      setError(err.message || 'Could not save the room. Please try again.');
    } finally {
      setBusy('');
    }
  }

  return <dialog ref={dialog} className="cv-wizard" data-vault-open={vaultOpen && step === 1 ? 'true' : undefined}
    aria-labelledby="cv-wizard-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
    <form onSubmit={submit}>
      <header>
        <div>
          <span className="cv-kicker">Step {step + 1} of 3</span>
          <h2 id="cv-wizard-title">{initial ? 'Edit client room' : 'Create client room'}</h2>
        </div>
        <div className="cv-wizard-head-actions">
          {!initial && step === 0 && (
            <button
              type="button"
              className="cv-autofill-btn"
              data-testid="cv-autofill-demo-btn"
              disabled={!!busy}
              onClick={handleAutoFillDemo}
            >
              <Zap size={14} />
              <span>⚡ Auto-Fill Sample Client &amp; PIN</span>
            </button>
          )}
          <button type="button" className="cv-icon" aria-label="Close" onClick={onClose} disabled={!!busy}><X size={19} /></button>
        </div>
      </header>
      <ol>
        {steps.map((name, index) => <li key={name} aria-current={step === index ? 'step' : undefined} data-done={index < step}>
          {index < step && <Check size={13} />}{name}
        </li>)}
      </ol>
      <div className="cv-wizard-body" ref={content}>
        {step === 0 && <>
          {statusMsg && <p className="cv-wizard-status" role="status">{statusMsg}</p>}
          {!initial && assets.length > 0 && <p role="status">
            {assets.length === 1 ? 'One image is ready' : assets.length + ' images are ready'} for review in Step 2.
          </p>}
          <div className="cv-studio-row">
            <label>Studio display name<input required maxLength={120} autoComplete="organization" placeholder="e.g. Maison Aurelia Studio" {...field('agencyName')} /></label>
            {pro && <label>Accent<input type="color" {...field('brandAccent')} /></label>}
          </div>
          <label>Client name<input required maxLength={120} disabled={approved} placeholder="e.g. Maison Aurelia" {...field('clientName')} /></label>
          <label>Project title<input required maxLength={120} disabled={approved} placeholder="e.g. Geneva Flagship Campaign" {...field('projectTitle')} /></label>
          {approved && <p>The client, project title and proofs are locked after approval.</p>}
          <div>
            <label htmlFor="cv-room-pin">{initial ? 'Change client PIN' : 'Client PIN'}</label>
            <div className="cv-pin-row">
              <input id="cv-room-pin" type={showPin ? 'text' : 'password'} inputMode="numeric" autoComplete="new-password"
                pattern="[0-9]{4,8}" maxLength={8} required={!initial} placeholder="4–8 digits (e.g. 2026)" {...field('pin')} />
              <button className="cv-icon" type="button" aria-label={showPin ? 'Hide PIN' : 'Show PIN'} onClick={() => setShowPin(v => !v)}>
                {showPin ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <p>{initial ? 'Leave blank to keep the current PIN.' : 'Send this PIN to your client separately from the room link.'}</p>
          </div>
          <div className="cv-wizard-wm-box">
            <label>
              <span><Shield size={14} /> Custom Watermark Studio Name</span>
              <input
                type="text"
                maxLength={64}
                placeholder="MAISON STUDIO · UNPAID PROOF"
                {...field('watermarkText')}
              />
            </label>
            <div className="cv-wizard-density-row">
              <span>Watermark Protection Density</span>
              <div className="cv-wm-pills" role="group" aria-label="Watermark density">
                {Object.entries(WATERMARK_DENSITIES).map(([key, meta]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={fields.watermarkDensity === key}
                    onClick={() => setFields((prev) => ({ ...prev, watermarkDensity: key }))}
                  >
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>}
        {step === 1 && <>
          <div className="cv-quota"><strong>Proofs for client review</strong><span>{assets.length} / {limit}</span></div>
          {!approved && remaining > 0 && <>
            <input ref={files} type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" aria-label="Select image files" hidden
              onChange={e => { const selected = Array.from(e.target.files); e.target.value = ''; addProofs(selected); }} />
            <div className="cv-wizard-proof-actions">
              <button className="cv-drop cv-drop-emerald" type="button" disabled={!!busy} data-over={dragging} onClick={() => files.current.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); addProofs(Array.from(e.dataTransfer.files)); }}>
                <CloudUpload size={22} />
                <strong>↑ Upload Your Own Image(s) from PC</strong>
                <span>Batch JPG, PNG or WebP · Drag &amp; Drop or Ctrl+V Paste</span>
              </button>
              <button
                type="button"
                className="cv-vault-pick-btn cv-wizard-vault-btn"
                aria-expanded={vaultOpen}
                data-testid="cv-wizard-vault-toggle"
                disabled={!!busy}
                onClick={() => setVaultOpen((v) => !v)}
              >
                <Sparkles size={16} />
                <span>+ Pick From V10 Luxury Vault ({V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)</span>
                {vaultOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            </div>

            {vaultOpen && (
              <div className="cv-vault-drawer" data-testid="cv-wizard-vault-drawer">
                <V10AssetPicker
                  title="V10 Luxury Vault · Clean Commercial Scenes (0 Devices · 0 Blank Mockups)"
                  itemFilter={isAdCampaignCleanScene}
                  onSelect={(item) => addProofs([{ ...item, __v10Catalog: true }])}
                  columns={4}
                  compact
                  showUpsell={false}
                  searchPlaceholder="Search 1,366+ clean luxury scenes to add into this client room..."
                />
              </div>
            )}

            <div>
              <div className="cv-url-row">
                <input type="url" value={link} aria-label="Direct image URL" placeholder="Or paste a direct HTTPS image URL" maxLength={2048} disabled={!!busy}
                  onChange={e => { setLink(e.target.value); setError(''); }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addProofs([link]); } }} />
                <button type="button" className="cv-btn" disabled={!!busy || !link.trim()} onClick={() => addProofs([link])}><Link2 size={16} />Add URL</button>
              </div>
              <p>Clients see watermarked proofs during review. Clean master delivery unlocks only after invoice settlement.</p>
            </div>
          </>}
          {!pro && !approved && onUpgrade && <button type="button" className="cv-upgrade" disabled={!!busy} onClick={onUpgrade}>Upgrade to Pro ($199) for up to 25 images per room <ArrowRight size={15} /></button>}
          {!!assets.length && <ul>
            {assets.map((asset, i) => <ProofItem key={asset.id || 'new-' + i} asset={asset} remove={() => {
              if (busy || approved) return;
              setAssets(prev => prev.filter((_, n) => i !== n));
              setError('');
            }} />)}
          </ul>}
          {initial && <p>{approved ? 'These proofs have been approved.' : 'Existing proofs stay in place to preserve client feedback.'}</p>}
        </>}
        {step === 2 && <>
          <div className="cv-invoice-row">
            <label>Invoice amount<input required min="0" max="999999999" type="number" step="0.01" inputMode="decimal" placeholder="4800.00" {...field('amount')} /></label>
            <label>Currency<select {...field('currency')}>{['USD', 'EUR', 'GBP'].map(code => <option key={code}>{code}</option>)}</select></label>
          </div>
          <label>Payment link<input type="url" placeholder="https://…" maxLength={2048} {...field('paymentUrl')} /></label>
          <label>Bank or payment instructions<textarea rows={3} maxLength={2000} placeholder="Provide a payment link above or enter instructions here." {...field('instructions')} /></label>
          <div>
            <label><span><LockKeyhole size={14} />Master ZIP link</span>
              <input type="url" placeholder="https://…" maxLength={2048} required={initial?.invoiceStatus === 'PAID'} {...field('masterUrl')} />
            </label>
            <p>Use a Google Drive, Dropbox or WeTransfer link. Clients receive it only after you mark the invoice paid.</p>
          </div>
        </>}
      </div>
      {error && <p className="cv-error" role="alert">{error}</p>}
      <footer>
        <button type="button" className="cv-btn" disabled={!!busy} onClick={() => {
          setError('');
          if (step) setStep(step - 1);
          else onClose();
        }}>{step ? <><ArrowLeft size={16} />Back</> : 'Cancel'}</button>
        <button type="submit" className="cv-btn primary" disabled={!!busy} aria-live="polite">
          {busy || (step === 2 ? (initial ? 'Save changes' : 'Create room') : <>Continue<ArrowRight size={16} /></>)}
        </button>
      </footer>
    </form>
  </dialog>;
}
