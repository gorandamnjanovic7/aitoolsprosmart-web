import { useRef, useState } from 'react'
import { ArrowRight, Check, FileSignature, LockKeyhole, LockKeyholeOpen, MapPin, Plus, ScanSearch, UploadCloud } from 'lucide-react'
import { Dialog } from './Review'
import ProofCanvas from './ProofCanvas'
import { sampleAssets } from './sample'
import { isProofFile, loadImage } from './media'
import { useShield } from './live'
import './sample.css'

// Keep the original File in memory. Only the real room wizard encodes a proof for Firestore.
export function UploadZone({ onOpen, children }) {
  const input = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')

  async function pick(files) {
    if (reading || !files.length) return
    const file = files[0]
    if (files.length !== 1 || !isProofFile(file)) {
      setError('Choose one JPG, PNG or WebP image.')
      return
    }
    setError('')
    setReading(true)
    const url = URL.createObjectURL(file)
    try {
      await loadImage(url)
      if (input.current) onOpen({ file, asset: { id: 'local', name: file.name, url } })
      else URL.revokeObjectURL(url)
    } catch {
      URL.revokeObjectURL(url)
      setError('This image could not be opened. Choose another JPG, PNG or WebP file.')
    } finally {
      setReading(false)
    }
  }

  return <div className="cv-test-drop" data-dragging={dragging}
    onDragOver={event => {
      event.preventDefault()
      if (event.dataTransfer.types.includes('Files')) setDragging(true)
    }}
    onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
    onDrop={event => {
      event.preventDefault()
      setDragging(false)
      pick(event.dataTransfer.files)
    }}>
    <input hidden type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      aria-label="Choose a local test image" ref={input} onChange={event => {
        pick(event.target.files)
        event.target.value = ''
      }}/>
    <button className="cv-test-upload" type="button" disabled={reading} onClick={() => input.current.click()}>
      <span><Plus size={17}/>{reading ? 'Opening image…' : 'Upload Your Own Image from PC (Instant Live Test)'}</span>
      <small><UploadCloud size={16}/>{dragging ? 'Drop your image here' : 'Or drop a JPG, PNG or WebP here'}</small>
    </button>
    {error && <p role="alert" className="cv-error">{error}</p>}
    {children}
  </div>
}

function TestSignature({ asset, signature, onChange, close }) {
  const [name, setName] = useState(signature || '')
  return <Dialog title="Test Client Approval Signature" onClose={close}>
    <p>Sign off on “{asset.name}” in this local test. Your signature stays in this tab.</p>
    <form className="cv-stack" onSubmit={event => {
      event.preventDefault()
      if (name.trim()) onChange(name.trim())
    }}>
      <label>Full name<input required autoFocus autoComplete="off" value={name} maxLength={120}
        onChange={event => setName(event.target.value)} placeholder="Type your signature"/></label>
      <button type="submit" disabled={!name.trim()} className="cv-btn primary"><Check/>Approve test design</button>
      {signature && <button type="button" className="cv-text" onClick={() => onChange('')}>Remove test signature</button>}
    </form>
  </Dialog>
}

export default function SampleRoom({ test, onOpen, onClose, onShare, suspended, waiting, notice, onUpgrade }) {
  const [presets] = useState(sampleAssets)
  const [selected, setSelected] = useState(test.asset || presets[0])
  const [reviews, setReviews] = useState({})
  const [signing, setSigning] = useState(false)
  const { paid = false, signature, comments = [] } = reviews[selected.id] || {}
  const local = selected === test.asset
  useShield(!paid && !suspended)

  function change(values) {
    setReviews(prev => ({ ...prev, [selected.id]: { ...prev[selected.id], ...values } }))
  }

  return <Dialog title="Interactive sample room" wide onClose={onClose} suspended={suspended}>
    <div className="cv-test" data-protected={!paid}>
      <UploadZone onOpen={onOpen}>
        <div className="cv-test-presets" role="group" aria-label="Choose a proof">
          {(test.asset ? [test.asset, ...presets] : presets).map(asset =>
            <button type="button" key={asset.id} aria-pressed={selected === asset}
              title={asset.name} onClick={() => setSelected(asset)}>
              {asset === test.asset ? 'Your image' : asset.name}
            </button>)}
        </div>
        <ProofCanvas key={selected.id} assets={[selected]} agencyName="Private proof" comments={comments}
          paid={paid} onComment={pin => change({ comments: [...comments, { ...pin, id: String(comments.length + 1), role: 'client' }] })}
          renderToolbar={({ loupe, setLoupe, fullscreen }) => <div className="cv-test-bar">
            <div className="cv-test-state">
              <span role="status" data-paid={paid}>{paid ? <LockKeyholeOpen/> : <LockKeyhole/>}
                {paid ? 'PAID: WATERMARK REMOVED + ZIP UNLOCKED' : 'CLIENT VIEW: UNPAID & WATERMARKED'}
              </span>
              {local && <button type="button" className="cv-btn primary" disabled={waiting} onClick={onShare}>
                {waiting ? 'Checking access…' : 'Save & Generate Real Shareable Client Link'}<ArrowRight/>
              </button>}
              {fullscreen}
            </div>
            {local && notice && <p className="cv-test-notice" role="alert">{notice}
              {onUpgrade && <button type="button" className="cv-text" onClick={onUpgrade}>Upgrade to Pro</button>}
            </p>}
            <div className="cv-test-tools" role="group" aria-label="Test review tools">
              <button type="button" aria-pressed={loupe} onClick={() => setLoupe(true)}
                title="Move over the image to inspect details"><ScanSearch/>Test 3x Loupe</button>
              <button type="button" aria-pressed={!loupe} onClick={() => setLoupe(false)}>
                <MapPin/>Click Image to Drop Comment Pin</button>
              <button type="button" aria-pressed={!!signature} onClick={() => setSigning(true)}>
                <FileSignature/>Test Client Approval Signature</button>
              <button type="button" aria-pressed={paid} onClick={() => change({ paid: !paid })}>
                {paid ? <LockKeyhole/> : <LockKeyholeOpen/>}
                {paid ? 'Restore Unpaid View (Add Watermark)' : 'Simulate Invoice Paid (Remove Watermark)'}
              </button>
            </div>
            {signature && <p className="cv-test-signed" role="status">Test approval signed by {signature}</p>}
          </div>}/>
      </UploadZone>
      <p className="cv-test-hint">Only your image carries over to a new room. Test pins, signatures and payment status stay on this device.</p>
    </div>
    {signing && <TestSignature asset={selected} signature={signature} close={() => setSigning(false)}
      onChange={value => { change({ signature: value }); setSigning(false) }}/>}
  </Dialog>
}
