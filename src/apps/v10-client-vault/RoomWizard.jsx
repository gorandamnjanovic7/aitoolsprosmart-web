import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CloudUpload, Eye, EyeOff, Link2, LockKeyhole, X } from 'lucide-react';
import { httpsUrl, linkedProof, uploadedProof } from './media';
import './wizard.css';

const steps = ['Room details', 'Proofs', 'Delivery'];
const defaultAccent = '#e3bd7b';

function ProofItem({ asset, remove }) {
  const image = useRef(null);
  useEffect(() => {
    if (!asset.blob) return;
    const preview = URL.createObjectURL(asset.blob);
    image.current.src = preview;
    return () => URL.revokeObjectURL(preview);
  }, [asset.blob]);
  return <li>
    <img ref={image} src={asset.url || undefined} alt="" referrerPolicy="no-referrer" />
    <span title={asset.name}>{asset.name}</span>
    {asset.id ? <LockKeyhole size={15} aria-label="Existing proof" /> :
      <button type="button" className="cv-icon" aria-label={'Remove ' + asset.name} onClick={remove}><X size={16} /></button>}
  </li>;
}

export default function RoomWizard({ initial, initialFile, pro, onSave, onClose, onUpgrade, suspended }) {
  const dialog = useRef(null);
  const files = useRef(null);
  const content = useRef(null);
  const [starterFile] = useState(() => initial ? null : initialFile);
  const starterProof = useRef(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(starterFile ? 'Preparing image…' : '');
  const [showPin, setShowPin] = useState(false);
  const [link, setLink] = useState('');
  const [dragging, setDragging] = useState(false);
  const [assets, setAssets] = useState(() => initial?.assets || []);
  const [fields, setFields] = useState(() => ({
    agencyName: initial?.agencyName || '',
    brandAccent: initial?.brandAccent || defaultAccent,
    clientName: initial?.clientName || '',
    projectTitle: initial?.projectTitle || '',
    pin: '',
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
    if (!starterFile) return;
    // Reuse the same conversion if React replays the mount effect.
    let active = true;
    starterProof.current ??= uploadedProof(starterFile);
    starterProof.current.then(proof => {
      if (active) setAssets([proof]);
    }).catch(err => {
      if (active) setError(err.message || 'Could not prepare your image. Choose another file in the Proofs step.');
    }).finally(() => {
      if (active) setBusy('');
    });
    return () => { active = false; };
  }, [starterFile]);

  useEffect(() => {
    if (suspended) return;
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, [suspended]);
  useEffect(() => {
    content.current.scrollTop = 0;
    content.current.querySelector('input:not([type=hidden], [type=file], [type=color], [disabled]), button:not([disabled])')?.focus();
  }, [step]);

  async function addProofs(selected) {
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
        const remote = typeof item === 'string';
        setBusy(remote ? 'Checking image…' : 'Preparing image ' + (next.length + 1) + ' of ' + selected.length + '…');
        next.push(await (remote ? linkedProof(item) : uploadedProof(item)));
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
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    const data = {
      ...fields, agencyName: fields.agencyName.trim(), clientName: fields.clientName.trim(),
      projectTitle: fields.projectTitle.trim(), instructions: fields.instructions.trim(),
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
      } else if (!assets.length) return setError('Add at least one image for review.');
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

  return <dialog ref={dialog} className="cv-wizard" aria-labelledby="cv-wizard-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
    <form onSubmit={submit}>
      <header>
        <div>
          <span className="cv-kicker">Step {step + 1} of 3</span>
          <h2 id="cv-wizard-title">{initial ? 'Edit client room' : 'Create client room'}</h2>
        </div>
        <button type="button" className="cv-icon" aria-label="Close" onClick={onClose} disabled={!!busy}><X size={19} /></button>
      </header>
      <ol>
        {steps.map((name, index) => <li key={name} aria-current={step === index ? 'step' : undefined} data-done={index < step}>
          {index < step && <Check size={13} />}{name}
        </li>)}
      </ol>
      <div className="cv-wizard-body" ref={content}>
        {step === 0 && <>
          {!initial && assets.length > 0 && <p role="status">
            {assets.length === 1 ? 'One image is ready' : assets.length + ' images are ready'} for review in the next step.
          </p>}
          {starterFile && <p>Client links require published Vault Firestore rules and Anonymous Authentication in Firebase. If clients cannot connect, ask the site administrator to check both settings.</p>}
          <div className="cv-studio-row">
            <label>Studio display name<input required maxLength={120} autoComplete="organization" {...field('agencyName')} /></label>
            {pro && <label>Accent<input type="color" {...field('brandAccent')} /></label>}
          </div>
          <label>Client name<input required maxLength={120} disabled={approved} {...field('clientName')} /></label>
          <label>Project title<input required maxLength={120} disabled={approved} {...field('projectTitle')} /></label>
          {approved && <p>The client, project title and proofs are locked after approval.</p>}
          <div>
            <label htmlFor="cv-room-pin">{initial ? 'Change client PIN' : 'Client PIN'}</label>
            <div className="cv-pin-row">
              <input id="cv-room-pin" type={showPin ? 'text' : 'password'} inputMode="numeric" autoComplete="new-password"
                pattern="[0-9]{4,8}" maxLength={8} required={!initial} placeholder="4–8 digits" {...field('pin')} />
              <button className="cv-icon" type="button" aria-label={showPin ? 'Hide PIN' : 'Show PIN'} onClick={() => setShowPin(v => !v)}>
                {showPin ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <p>{initial ? 'Leave blank to keep the current PIN.' : 'Send this PIN to your client separately from the room link.'}</p>
          </div>
        </>}
        {step === 1 && <>
          <div className="cv-quota"><strong>Images for review</strong><span>{assets.length} / {limit}</span></div>
          {!approved && remaining > 0 && <>
            <input ref={files} type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" aria-label="Select image files" hidden
              onChange={e => { const selected = Array.from(e.target.files); e.target.value = ''; addProofs(selected); }} />
            <button className="cv-drop" type="button" disabled={!!busy} data-over={dragging} onClick={() => files.current.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); addProofs(Array.from(e.dataTransfer.files)); }}>
              <CloudUpload size={25} />
              <strong>Choose images or drop them here</strong>
              <span>JPEG, PNG or WebP</span>
            </button>
            <div>
              <div className="cv-url-row">
                <input type="url" value={link} aria-label="Direct image URL" placeholder="Direct image URL" maxLength={2048} disabled={!!busy}
                  onChange={e => { setLink(e.target.value); setError(''); }}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addProofs([link]); } }} />
                <button type="button" className="cv-btn" disabled={!!busy || !link.trim()} onClick={() => addProofs([link])}><Link2 size={16} />Add URL</button>
              </div>
              <p>Clients can access linked files directly. Use a preview image and keep the master ZIP for delivery.</p>
            </div>
          </>}
          {!pro && !approved && onUpgrade && <button type="button" className="cv-upgrade" disabled={!!busy} onClick={onUpgrade}>Upgrade to Pro for up to 25 images per room <ArrowRight size={15} /></button>}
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
            <label>Invoice amount<input required min="0" max="999999999" type="number" step="0.01" inputMode="decimal" placeholder="0.00" {...field('amount')} /></label>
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
