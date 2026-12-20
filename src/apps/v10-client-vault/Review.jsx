import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Check, CheckCircle2, Copy, Download, FileCheck2, LockKeyhole, MessageSquare, Reply, Settings2, Shield, X } from 'lucide-react'
import ProofCanvas from './ProofCanvas'
import { useProofs } from './live'
import { WATERMARK_DENSITIES, loadWatermarkPrefs, saveWatermarkPrefs } from './media'
import { answerPin, approve, getMaster, httpsLink, linkFor, markPaid, messageFor, money, postPin } from './rooms'

export function Dialog({ title, onClose, children, wide = false, suspended = false }) {
  const ref = useRef(null)
  useEffect(() => {
    if (suspended) return
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [suspended])
  return <dialog className={'cv-modal' + (wide ? ' cv-wide' : '')} ref={ref} aria-label={title} onCancel={onClose}>
    <header className="cv-line"><h2>{title}</h2><button type="button" className="cv-icon" onClick={onClose} aria-label="Close"><X size={18}/></button></header>
    {children}
  </dialog>
}

export function CopyLink({ id }) {
  const [state, setState] = useState('')
  useEffect(() => {
    if (state !== 'copied') return
    const timer = setTimeout(() => setState(''), 2600)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try { await navigator.clipboard.writeText(linkFor(id)); setState('copied') }
    catch { setState('manual') }
  }
  return <>
    <button className="cv-btn" onClick={copy}>{state === 'copied' ? <><Check/>Link copied</> : <><Copy/>Copy Client Share Link</>}</button>
    {state === 'manual' && <Dialog title="Client share link" onClose={() => setState('')}>
      <p>Copy this link and send the PIN separately.</p>
      <input readOnly aria-label="Client share link" value={linkFor(id)} onFocus={e => e.target.select()}/>
    </Dialog>}
  </>
}

function receipt(room, assets) {
  const { name, signedAt, revision } = room.approval
  const lines = [
    'Design approval receipt', room.agencyName, room.clientName, room.projectTitle,
    'Room ' + room.id + ' • revision ' + revision,
    'Approved by ' + name, signedAt.toDate().toISOString(), '',
    ...assets.map((a, i) => (i + 1) + '. ' + a.name),
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Approval-' + room.id + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function SignOff({ room, store, close }) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('signature').trim()
    if (!name) return setError('Enter your full name.')
    setPending(true)
    try { await approve(store, room, name); close() }
    catch (e) { setPending(false); setError(messageFor(e)) }
  }
  return <Dialog title="Approve Final Design" onClose={close}>
    <p>{room.projectTitle} · {room.assetCount} {room.assetCount === 1 ? 'proof' : 'proofs'}</p>
    <form onSubmit={submit} className="cv-stack">
      <label>Full name<input required name="signature" maxLength={120} placeholder="Your signature" autoComplete="name"/></label>
      <label className="cv-consent"><input type="checkbox" required/>I approve all current proofs for {room.clientName}. This locks the designs and closes new feedback.</label>
      {error && <p className="cv-error" role="alert">{error}</p>}
      <button disabled={pending} className="cv-btn primary"><FileCheck2/>Confirm approval</button>
    </form>
  </Dialog>
}

function Feedback({ room, comments, owner, focus }) {
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function update(id, changes) {
    setError('')
    setBusy(true)
    try { await answerPin(room.id, id, changes); setEditing(null) }
    catch (e) { setError(messageFor(e)) }
    finally { setBusy(false) }
  }
  return <section className="cv-card cv-comments">
    <h2><MessageSquare/>Feedback <span>{comments.length}</span></h2>
    {!comments.length && <p>{room.approval ? 'No comments.' : 'Select Drop pin and click a point on the image to start a conversation.'}</p>}
    {error && <p className="cv-error" role="alert">{error}</p>}
    <div className="cv-thread">
      {comments.map((pin, i) => <article key={pin.id}>
        <button className="cv-pin-link" onClick={() => focus({ ...pin })}>
          <span>{i + 1}</span>
          <span><strong>{pin.role === 'studio' ? room.agencyName : room.clientName}</strong>
            <small>Image {pin.assetId} · X {pin.x.toFixed(1)}% · Y {pin.y.toFixed(1)}%</small>
            <span>{pin.text}</span></span>
          {pin.resolved && <CheckCircle2 aria-label="Resolved" size={16}/>}
        </button>
        {pin.reply && <blockquote><strong>{room.agencyName}</strong>{pin.reply}</blockquote>}
        {owner && <div className="cv-actions">
          <button className="cv-text" onClick={() => setEditing(editing === pin.id ? null : pin.id)}><Reply size={14}/>{editing === pin.id ? 'Cancel' : pin.reply ? 'Edit reply' : 'Reply'}</button>
          <button className="cv-text" disabled={busy} onClick={() => update(pin.id, { resolved: !pin.resolved })}>{pin.resolved ? 'Reopen' : 'Resolve'}</button>
        </div>}
        {owner && editing === pin.id && <form className="cv-stack" onSubmit={event => {
          event.preventDefault()
          const reply = new FormData(event.currentTarget).get('reply').trim()
          if (reply) update(pin.id, { reply })
        }}>
          <textarea name="reply" required maxLength={1200} defaultValue={pin.reply} rows={2} aria-label="Studio reply"/>
          <button disabled={busy} className="cv-btn">Send reply</button>
        </form>}
      </article>)}
    </div>
  </section>
}

function Delivery({ room, owner, master, ready }) {
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const paid = room.invoiceStatus === 'PAID'
  const payment = httpsLink(room.paymentUrl)
  async function unlock() {
    setPending(true)
    try { await markPaid(room); setConfirm(false) }
    catch (e) { setError(messageFor(e)) }
    finally { setPending(false) }
  }
  return <section className="cv-card cv-stack">
    <h2>{paid ? <CheckCircle2/> : <LockKeyhole/>}Invoice &amp; delivery</h2>
    <div className="cv-line"><strong className="cv-amount">{money(room)}</strong><span className={'cv-tag' + (paid ? ' ok' : '')}>{paid ? 'Paid' : 'Unpaid'}</span></div>
    {owner ? paid ? <p>Your client can now download the master ZIP.</p> :
      <button className="cv-btn primary" disabled={!ready || room.stage !== 'live'} onClick={() => { setError(''); setConfirm(true) }}>Mark Invoice Paid &amp; Unlock Master ZIP</button> :
      paid ? master ? <a className="cv-btn primary" href={master} target="_blank" rel="noopener noreferrer"><Download/>Download Master ZIP</a> :
        <p>Checking delivery access…</p> :
        <>
          {room.instructions && <p className="cv-instructions">{room.instructions}</p>}
          {payment && <a className="cv-btn primary" href={payment} target="_blank" rel="noopener noreferrer">Pay {room.agencyName}<ArrowUpRight/></a>}
          <small>The studio releases the master ZIP after confirming payment.</small>
        </>}
    {owner && confirm && <Dialog title="Release the master ZIP?" onClose={() => setConfirm(false)}>
      <p>Confirm that you received {money(room)} from {room.clientName}. This permanently unlocks the master link for clients with the PIN.</p>
      {error && <p className="cv-error" role="alert">{error}</p>}
      <button className="cv-btn primary" disabled={pending} onClick={unlock}>Confirm payment and unlock</button>
    </Dialog>}
  </section>
}

export function RoomView({ store, room, owner = false, onEdit, onBack }) {
  const { assets, comments, master, error } = useProofs(store, room, !owner)
  const [focusPin, setFocusPin] = useState(null)
  const [signingRevision, setSigningRevision] = useState(null)
  const [loading, setLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [pinOffsets, setPinOffsets] = useState({})
  const [wmPrefs, setWmPrefs] = useState(() => {
    const saved = loadWatermarkPrefs(room.id)
    return {
      watermarkText: saved.watermarkText || `${(room.agencyName || 'MAISON STUDIO').toUpperCase()} · UNPAID PROOF`,
      watermarkDensity: saved.watermarkDensity || 'standard',
    }
  })

  useEffect(() => {
    saveWatermarkPrefs(room.id, wmPrefs)
  }, [room.id, wmPrefs])

  const effectiveComments = useMemo(
    () => comments.map((c) => (pinOffsets[c.id] ? { ...c, ...pinOffsets[c.id] } : c)),
    [comments, pinOffsets]
  )

  const ready = assets.length === room.assetCount && !error
  const paid = room.invoiceStatus === 'PAID'
  async function edit() {
    setLoading(true)
    setEditError('')
    try { onEdit({ ...room, assets, masterUrl: await getMaster(room.id) }) }
    catch (e) { setEditError(messageFor(e)) }
    finally { setLoading(false) }
  }
  return <main className="cv-wrap cv-review" style={{ '--accent': room.brandAccent }}>
    {owner && <button className="cv-text" onClick={onBack}><ArrowLeft size={15}/>My Client Rooms</button>}
    <div className="cv-page-head">
      <div><div className="cv-kicker">{room.clientName}</div><h1>{room.projectTitle}</h1></div>
      {owner && <div className="cv-actions">
        <button className="cv-btn" disabled={!ready || loading} onClick={edit}><Settings2/>Room settings</button>
        {room.stage === 'live' && <CopyLink id={room.id}/>}
      </div>}
    </div>
    {owner && room.uploading && <p className="cv-error">Upload incomplete. Open Room settings to add the remaining images and save.</p>}
    {(error || editError) && <p role="alert" className="cv-error">{error || editError}</p>}
    <div className="cv-review-grid">
      <div className="cv-stack">
        {ready ? <ProofCanvas assets={assets} comments={effectiveComments} paid={paid}
          agencyName={room.agencyName}
          watermarkText={wmPrefs.watermarkText}
          watermarkDensity={wmPrefs.watermarkDensity}
          approved={!!room.approval} focusPin={focusPin}
          onComment={pin => postPin(store, room.id, owner, pin)}
          onMovePin={(pinId, coords) => setPinOffsets(prev => ({ ...prev, [pinId]: coords }))}/> : !error && <p role="status">Loading proofs…</p>}
        {owner && !paid && ready && (
          <div className="cv-wm-controls" aria-label="Room watermark controls">
            <label className="cv-wm-input-wrap">
              <span><Shield size={13} /> Custom Watermark Studio Name</span>
              <input
                type="text"
                maxLength={64}
                value={wmPrefs.watermarkText}
                onChange={(e) => setWmPrefs((prev) => ({ ...prev, watermarkText: e.target.value }))}
                placeholder="MAISON STUDIO · UNPAID PROOF"
              />
            </label>
            <div className="cv-wm-density" role="group" aria-label="Watermark density">
              <span className="cv-wm-density-label">Protection</span>
              <div className="cv-wm-pills">
                {Object.entries(WATERMARK_DENSITIES).map(([key, meta]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={wmPrefs.watermarkDensity === key}
                    onClick={() => setWmPrefs((prev) => ({ ...prev, watermarkDensity: key }))}
                  >
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <aside className="cv-stack">
        <section className="cv-card cv-stack">
          <h2><FileCheck2/>Design approval</h2>
          {room.approval ? <>
            <p>Approved by <strong>{room.approval.name}</strong><br/>{room.approval.signedAt?.toDate().toLocaleString()}</p>
            {(owner || paid) && <button className="cv-btn" disabled={!ready || !room.approval.signedAt} onClick={() => receipt(room, assets)}><Download/>Download Approval Receipt</button>}
          </> : room.uploading ? <p role="status">Approval will be available when the studio finishes uploading proofs.</p>
            : owner ? <p>Waiting for the client's signature.</p> :
            <button className="cv-btn primary" disabled={!ready} onClick={() => setSigningRevision(room.revision)}><Check/>Approve Final Design</button>}
        </section>
        <Feedback room={room} comments={effectiveComments} owner={owner} focus={setFocusPin}/>
        <Delivery room={room} owner={owner} master={master} ready={ready && !room.uploading}/>
      </aside>
    </div>
    {!owner && ready && signingRevision === room.revision && !room.uploading && !room.approval &&
      <SignOff store={store} room={room} close={() => setSigningRevision(null)}/>}
  </main>
}
