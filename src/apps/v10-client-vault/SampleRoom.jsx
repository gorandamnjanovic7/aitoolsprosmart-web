import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, Check, ChevronDown, ChevronUp, Download, FileSignature, FolderArchive,
  Lock, LockKeyhole, LockKeyholeOpen, MapPin, ScanSearch, Shield, Sparkles, UploadCloud,
} from 'lucide-react'
import { V10AssetPicker, V10_CLEAN_CAMPAIGN_COUNT, isAdCampaignCleanScene } from '../shared/V10AssetLibrary'
import { Dialog } from './Review'
import ProofCanvas from './ProofCanvas'
import { sampleAssets } from './sample'
import {
  WATERMARK_DENSITIES, downloadCleanMasterPng, downloadUnlockedMasterZip,
  isProofFile, loadImage, loadWatermarkPrefs, saveWatermarkPrefs,
} from './media'
import { useShield } from './live'
import './sample.css'

// Keep original Files in memory. Only the real room wizard encodes proofs for Firestore.
export function UploadZone({ onOpen, onToggleVault, vaultOpen = false, showVaultBtn = false, enablePaste = false, children }) {
  const input = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')

  const pick = useCallback(async (fileList) => {
    const incoming = Array.from(fileList || [])
    if (reading || !incoming.length) return
    const validFiles = incoming.filter(isProofFile)
    if (!validFiles.length) {
      setError('Choose one or more JPG, PNG or WebP images.')
      return
    }
    setError('')
    setReading(true)
    const loadedAssets = []
    const loadedFiles = []
    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i]
        const url = URL.createObjectURL(file)
        try {
          await loadImage(url)
          loadedFiles.push(file)
          loadedAssets.push({
            id: `local-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name || `Uploaded Proof ${i + 1}`,
            url,
            isLocal: true,
          })
        } catch {
          URL.revokeObjectURL(url)
        }
      }
      if (!loadedAssets.length) {
        setError('This image could not be opened. Choose another JPG, PNG or WebP file.')
        return
      }
      if (input.current) {
        onOpen({
          file: loadedFiles[0],
          files: loadedFiles,
          asset: loadedAssets[0],
          assets: loadedAssets,
        })
      } else {
        loadedAssets.forEach((a) => URL.revokeObjectURL(a.url))
      }
    } finally {
      setReading(false)
    }
  }, [onOpen, reading])

  useEffect(() => {
    if (!enablePaste) return undefined
    const onPaste = (event) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase()
      if (activeTag === 'input' || activeTag === 'textarea') return
      const items = Array.from(event.clipboardData?.items || [])
      const pastedFiles = items
        .filter((it) => it.kind === 'file' && it.type.startsWith('image/'))
        .map((it) => it.getAsFile())
        .filter(Boolean)
      if (!pastedFiles.length) return
      event.preventDefault()
      pick(pastedFiles)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [enablePaste, pick])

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
    <input hidden type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      aria-label="Choose local test images" ref={input} onChange={event => {
        pick(event.target.files)
        event.target.value = ''
      }}/>
    <div className="cv-upload-action-row">
      <button className="cv-test-upload" type="button" disabled={reading} onClick={() => input.current.click()}>
        <span><UploadCloud size={17}/>{reading ? 'Opening image(s)…' : '↑ Upload Your Own Image(s) from PC'}</span>
        <small>{dragging ? 'Drop image(s) here' : 'Batch JPG / PNG / WebP · Drag & Drop or Ctrl+V Paste'}</small>
      </button>
      {showVaultBtn && (
        <button
          type="button"
          className="cv-vault-pick-btn"
          aria-expanded={vaultOpen}
          data-testid="cv-sample-vault-toggle"
          onClick={onToggleVault}
        >
          <Sparkles size={16} />
          <span>+ Pick From V10 Luxury Vault ({V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Scenes)</span>
          {vaultOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      )}
    </div>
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
  const initialCustomAssets = useMemo(() => {
    if (Array.isArray(test.assets) && test.assets.length) return test.assets
    return test.asset ? [test.asset] : []
  }, [test.asset, test.assets])

  const [vaultPicks, setVaultPicks] = useState([])
  const [selected, setSelected] = useState(() => initialCustomAssets[0] || presets[0])
  const [reviews, setReviews] = useState({})
  const [signing, setSigning] = useState(false)
  const [vaultOpen, setVaultOpen] = useState(false)
  const [downloading, setDownloading] = useState('')
  const [downloadError, setDownloadError] = useState('')

  const [watermarkText, setWatermarkText] = useState(
    () => loadWatermarkPrefs('sample').watermarkText || 'MAISON STUDIO · UNPAID PROOF'
  )
  const [watermarkDensity, setWatermarkDensity] = useState(
    () => loadWatermarkPrefs('sample').watermarkDensity || 'standard'
  )

  useEffect(() => {
    saveWatermarkPrefs('sample', { watermarkText, watermarkDensity })
  }, [watermarkText, watermarkDensity])

  const allTabs = useMemo(() => {
    const out = [...initialCustomAssets, ...vaultPicks, ...presets]
    const seen = new Set()
    return out.filter((item) => {
      if (!item || !item.id || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }, [initialCustomAssets, vaultPicks, presets])

  const activeAsset = allTabs.find((a) => a.id === selected?.id) || allTabs[0]
  const { paid = false, signature, comments = [] } = reviews[activeAsset.id] || {}
  const isLocalUpload = Boolean(activeAsset?.isLocal || activeAsset === test.asset)
  useShield(!paid && !suspended)

  function change(values) {
    setReviews(prev => ({ ...prev, [activeAsset.id]: { ...prev[activeAsset.id], ...values } }))
  }

  function handleMovePin(pinId, coords) {
    setReviews((prev) => {
      const cur = prev[activeAsset.id] || {}
      const nextComments = (cur.comments || []).map((c) =>
        c.id === pinId ? { ...c, x: coords.x, y: coords.y } : c
      )
      return { ...prev, [activeAsset.id]: { ...cur, comments: nextComments } }
    })
  }

  function handlePickFromVault(item) {
    if (!item?.src) return
    const assetId = `vault-${item.id}`
    const existing = vaultPicks.find((v) => v.id === assetId)
    if (existing) {
      setSelected(existing)
      setVaultOpen(false)
      return
    }
    const created = {
      id: assetId,
      name: item.label || 'V10 Luxury Scene',
      shortName: `Vault: ${(item.label || 'Scene').slice(0, 26)}`,
      url: item.src,
      isVault: true,
    }
    setVaultPicks((prev) => [created, ...prev])
    setSelected(created)
    setVaultOpen(false)
  }

  async function handleDownloadZip() {
    if (!paid || downloading) return
    setDownloadError('')
    setDownloading('zip')
    try {
      await downloadUnlockedMasterZip({
        asset: activeAsset,
        comments,
        signature,
        watermarkText,
      })
    } catch (err) {
      setDownloadError(err.message || 'Could not export unlocked .ZIP archive.')
    } finally {
      setDownloading('')
    }
  }

  async function handleDownloadPng() {
    if (!paid || downloading) return
    setDownloadError('')
    setDownloading('png')
    try {
      await downloadCleanMasterPng(activeAsset)
    } catch (err) {
      setDownloadError(err.message || 'Could not export unlocked .PNG master.')
    } finally {
      setDownloading('')
    }
  }

  return <Dialog title="Interactive sample room · 150MP Luxury Proofing Sandbox" wide onClose={onClose} suspended={suspended}>
    <div className="cv-test" data-protected={!paid}>
      <UploadZone
        onOpen={onOpen}
        showVaultBtn
        vaultOpen={vaultOpen}
        enablePaste={!suspended && !signing}
        onToggleVault={() => setVaultOpen((v) => !v)}
      >
        {vaultOpen && (
          <div className="cv-vault-drawer" data-testid="cv-sample-vault-drawer">
            <V10AssetPicker
              title="V10 Luxury Vault · Clean Commercial Scenes (0 Devices · 0 Blank Mockups)"
              itemFilter={isAdCampaignCleanScene}
              selectedSrc={activeAsset?.url}
              onSelect={handlePickFromVault}
              columns={4}
              compact
              showUpsell={false}
              searchPlaceholder="Search 1,366+ clean luxury scenes (Villa, Watch, Supercar, Yacht, Culinary, Jewelry)..."
            />
          </div>
        )}

        <div className="cv-test-presets" role="group" aria-label="Choose a luxury proof">
          {allTabs.map(asset =>
            <button type="button" key={asset.id} aria-pressed={activeAsset.id === asset.id}
              data-custom={asset.isLocal || asset.isVault ? 'true' : undefined}
              title={asset.name} onClick={() => setSelected(asset)}>
              {asset.isLocal ? `↑ ${asset.name.slice(0, 24)}` : (asset.shortName || asset.name)}
            </button>)}
        </div>

        <ProofCanvas
          key={activeAsset.id}
          assets={[activeAsset]}
          agencyName="Maison Studio"
          watermarkText={watermarkText}
          watermarkDensity={watermarkDensity}
          comments={comments}
          paid={paid}
          onComment={pin => change({ comments: [...comments, { ...pin, id: String(Date.now()), role: 'client' }] })}
          onMovePin={handleMovePin}
          renderToolbar={({ loupe, setLoupe, fullscreen }) => <div className="cv-test-bar">
            <div className="cv-test-state">
              <span role="status" data-paid={paid}>
                {paid ? <LockKeyholeOpen/> : <LockKeyhole/>}
                {paid ? 'PAID: WATERMARK REMOVED · ZIP UNLOCKED' : 'CLIENT VIEW: UNPAID & WATERMARKED'}
              </span>

              <div className="cv-download-group">
                {paid ? (
                  <>
                    <button
                      type="button"
                      className="cv-btn cv-btn-unlock-dl"
                      data-testid="cv-download-unlocked-zip"
                      disabled={!!downloading}
                      onClick={handleDownloadZip}
                    >
                      <FolderArchive size={16} />
                      <span>{downloading === 'zip' ? 'Packaging .ZIP…' : '⬇ Download Unlocked Master (.ZIP)'}</span>
                    </button>
                    <button
                      type="button"
                      className="cv-btn cv-btn-unlock-png"
                      data-testid="cv-download-unlocked-png"
                      disabled={!!downloading}
                      onClick={handleDownloadPng}
                    >
                      <Download size={15} />
                      <span>{downloading === 'png' ? 'Exporting…' : 'Master .PNG'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="cv-btn cv-btn-locked-dl"
                    data-testid="cv-download-locked-btn"
                    disabled
                    title="Click 'Simulate Invoice Paid (Remove Watermark)' below to unlock clean .PNG / .ZIP master delivery"
                  >
                    <Lock size={15} />
                    <span>🔒 Download Locked Until Invoice Paid</span>
                  </button>
                )}

                {isLocalUpload && <button type="button" className="cv-btn primary" disabled={waiting} onClick={onShare}>
                  {waiting ? 'Checking access…' : 'Save & Generate Shareable Link'}<ArrowRight/>
                </button>}
                {fullscreen}
              </div>
            </div>

            {downloadError && <p className="cv-error" role="alert">{downloadError}</p>}

            {isLocalUpload && notice && <p className="cv-test-notice" role="alert">{notice}
              {onUpgrade && <button type="button" className="cv-text" onClick={onUpgrade}>Upgrade to Pro</button>}
            </p>}

            <div className="cv-test-tools" role="group" aria-label="Test review tools">
              <button type="button" aria-pressed={loupe} onClick={() => setLoupe(true)}
                title="Move over the image to inspect 150MP details"><ScanSearch/>Test 3× Loupe</button>
              <button type="button" aria-pressed={!loupe} onClick={() => setLoupe(false)}
                title="Click anywhere to drop a pin, then drag placed pins to reposition">
                <MapPin/>Drop / Drag Comment Pin</button>
              <button type="button" aria-pressed={!!signature} onClick={() => setSigning(true)}>
                <FileSignature/>Test Client Approval Signature</button>
              <button type="button" aria-pressed={paid} data-testid="cv-simulate-paid-btn" onClick={() => change({ paid: !paid })}>
                {paid ? <LockKeyhole/> : <LockKeyholeOpen/>}
                {paid ? 'Restore Unpaid View (Add Watermark)' : 'Simulate Invoice Paid (Remove Watermark)'}
              </button>
            </div>

            {/* Custom Watermark Studio Name + Protection Density Controls */}
            <div className="cv-wm-controls" aria-label="Watermark protection controls">
              <label className="cv-wm-input-wrap">
                <span><Shield size={13} /> Custom Watermark Studio Name</span>
                <input
                  type="text"
                  value={watermarkText}
                  maxLength={64}
                  data-testid="cv-watermark-text-input"
                  onChange={(e) => setWatermarkText(e.target.value)}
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
                      data-testid={`cv-wm-density-${key}`}
                      aria-pressed={watermarkDensity === key}
                      onClick={() => setWatermarkDensity(key)}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {signature && <p className="cv-test-signed" role="status">Test approval signed by {signature}</p>}
          </div>}/>
      </UploadZone>
      <p className="cv-test-hint">
        Tip: Drag any placed numbered pin to reposition it. Press <strong>Ctrl+V</strong> to paste screenshots directly from clipboard. Test pins, watermarks &amp; payment state stay private in this browser tab.
      </p>
    </div>
    {signing && <TestSignature asset={activeAsset} signature={signature} close={() => setSigning(false)}
      onChange={value => { change({ signature: value }); setSigning(false) }}/>}
  </Dialog>
}
