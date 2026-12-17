import { useEffect, useRef, useState } from 'react'
import {
  Check, ChevronRight, Copy, Crown, ImagePlus, KeyRound, Layers, Loader2,
  LockKeyhole, Mail, ShieldCheck, Sparkles, Upload, Wand2
} from 'lucide-react'
import { Dialog, Toggle } from './Controls'
import { agencyConfig } from '../agencyConfig'
import { fileData } from '../project'
import { RIM_FINISHES, buildPhoto3DGroup, processPhotoCutout } from '../engine/photoHero'

const AI_PROVIDERS = [
  {
    id: 'fal',
    name: 'Fal.ai (Trellis / Hunyuan3D)',
    placeholder: 'Key xxxxxxxx-xxxx:xxxxxxxx',
    hint: 'Uses queue.fal.run/fal-ai/trellis with Authorization: Key <API_KEY>',
  },
  {
    id: 'tripo',
    name: 'Tripo3D v2.5 API',
    placeholder: 'tsk_xxxxxxxxxxxxxxxx',
    hint: 'Uses api.tripo3d.ai/v2/openapi/task with Bearer token',
  },
  {
    id: 'meshy',
    name: 'Meshy Image-to-3D API',
    placeholder: 'msy_xxxxxxxxxxxxxxxx',
    hint: 'Uses api.meshy.ai/openapi/v1/image-to-3d with Bearer token',
  },
]

const CONCIERGE_TIERS = [
  {
    paketId: 'v10-custom-glb-single',
    name: 'Commission Custom 360° .GLB Model (48h Turnkey)',
    price: 290,
    desc: 'Studio-grade custom PBR .GLB modeled from your product photos with clean UV label surface.',
  },
  {
    paketId: 'v10-custom-glb-bundle',
    name: 'Flagship 3D .GLB + 60FPS Video + Web Embed Bundle',
    price: 690,
    desc: 'Custom 360° .GLB + 4K PBR stills + 60FPS 1080p turntable video + white-label storefront embed.',
  },
]

const INDUSTRIES = [
  'Luxury Packaging & Perfume',
  'Watches & Haute Joaillerie',
  'Beverage, Wine & Spirits',
  'Cosmetics & Clinical Skincare',
  'Consumer Electronics & Audio',
  'Hospitality, Fashion & Industrial',
]

const MATERIALS = [
  'Optical Crystal Glass & 24K Brushed Gold',
  'Machined Titanium, Carbon & Matte Obsidian',
  'Brushed Aluminum & Edge-to-Edge OLED Glass',
  'Porcelain / Ceramic & Brushed Brass',
  'Soft-Touch Linen Carton & Embossed Foil',
]

export function PhotoHeroDialog({ close, initialSource, onApply }) {
  const inputRef = useRef()
  const [name, setName] = useState(initialSource?.name || '2D Product Hero')
  const [photoDataUrl, setPhotoDataUrl] = useState(initialSource?.photoDataUrl || '')
  const [cutoutPreview, setCutoutPreview] = useState('')
  const [alreadyTransparent, setAlreadyTransparent] = useState(false)
  const [removeBg, setRemoveBg] = useState(initialSource?.removeBg ?? true)
  const [tolerance, setTolerance] = useState(initialSource?.tolerance ?? 34)
  const [feather, setFeather] = useState(initialSource?.feather ?? 18)
  const [depth, setDepth] = useState(initialSource?.depth ?? 0.28)
  const [reliefStrength, setReliefStrength] = useState(initialSource?.reliefStrength ?? 1.6)
  const [rimFinish, setRimFinish] = useState(initialSource?.rimFinish || 'gold')
  const [building, setBuilding] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!photoDataUrl) { setCutoutPreview(''); return }
    let active = true
    const timer = setTimeout(() => {
      processPhotoCutout(photoDataUrl, { removeBg, tolerance, feather })
        .then(res => {
          if (!active) return
          setCutoutPreview(res.cutoutDataUrl)
          setAlreadyTransparent(res.alreadyTransparent)
          setErr('')
        })
        .catch(e => { if (active) setErr(e?.message || 'Could not process cutout.') })
    }, 90)
    return () => { active = false; clearTimeout(timer) }
  }, [photoDataUrl, removeBg, tolerance, feather])

  async function pickFile(file) {
    if (!file) return
    try {
      const dataUrl = await fileData(file)
      setPhotoDataUrl(dataUrl)
      setName(file.name.replace(/\.[^.]+$/, '') || '2D Product Hero')
      setErr('')
    } catch (e) {
      setErr(e?.message || 'Choose a PNG, JPG, or WebP photo.')
    }
  }

  async function handleBuild() {
    if (!photoDataUrl || building) return
    setBuilding(true)
    setErr('')
    try {
      const spec = {
        type: 'photo3d',
        name,
        photoDataUrl,
        removeBg,
        tolerance,
        feather,
        depth,
        reliefStrength,
        rimFinish,
      }
      const { group } = await buildPhoto3DGroup(spec)
      onApply({ group, spec })
    } catch (e) {
      setErr(e?.message || 'Could not construct 3D hero mesh.')
    } finally {
      setBuilding(false)
    }
  }

  return (
    <Dialog
      title="2D Photo → 3D Studio Hero ($0 API Cost)"
      description="Extrude any PNG, JPG, or WebP product photo into a real Three.js beveled 3D hero with luminance relief lighting."
      close={close}
      className="v-wide"
    >
      <input
        hidden
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        onChange={e => { pickFile(e.target.files?.[0]); e.target.value = '' }}
      />
      <div className="v-hero-grid">
        <div
          className="v-hero-drop"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); pickFile(e.dataTransfer.files?.[0]) }}
          onClick={() => inputRef.current?.click()}
        >
          {cutoutPreview ? (
            <div className="v-hero-preview">
              <img src={cutoutPreview} alt="Cutout preview" />
              <span className="v-hero-badge">
                {alreadyTransparent ? 'PNG Alpha Preserved' : removeBg ? 'Smart Cutout Active' : 'Full Frame'}
              </span>
            </div>
          ) : (
            <div className="v-hero-empty">
              <ImagePlus size={30} />
              <b>Upload or Drop Product Photo</b>
              <small>PNG (transparent or solid), JPG, or WebP</small>
            </div>
          )}
        </div>

        <div className="v-hero-controls">
          <label className="v-field">
            Hero Name
            <input value={name} onChange={e => setName(e.target.value)} maxLength={64} />
          </label>

          <Toggle
            label="1-Click Smart Background Remover"
            checked={removeBg}
            change={setRemoveBg}
          />

          {removeBg && !alreadyTransparent && (
            <>
              <label className="v-hero-range">
                <span>Backdrop Tolerance</span>
                <input type="range" min={8} max={95} value={tolerance} onChange={e => setTolerance(Number(e.target.value))} />
                <b>{tolerance}</b>
              </label>
              <label className="v-hero-range">
                <span>Edge Feathering</span>
                <input type="range" min={2} max={40} value={feather} onChange={e => setFeather(Number(e.target.value))} />
                <b>{feather}px</b>
              </label>
            </>
          )}

          <label className="v-hero-range">
            <span>Extruded 3D Depth</span>
            <input type="range" min={0.08} max={0.75} step={0.02} value={depth} onChange={e => setDepth(Number(e.target.value))} />
            <b>{depth.toFixed(2)}</b>
          </label>

          <label className="v-hero-range">
            <span>Luminance Relief</span>
            <input type="range" min={0} max={3} step={0.1} value={reliefStrength} onChange={e => setReliefStrength(Number(e.target.value))} />
            <b>{reliefStrength.toFixed(1)}×</b>
          </label>

          <div className="v-field">
            <span>Beveled 3D Rim Finish</span>
            <div className="v-rim-pills">
              {Object.values(RIM_FINISHES).map(r => (
                <button
                  key={r.id}
                  type="button"
                  className={rimFinish === r.id ? 'chosen' : ''}
                  onClick={() => setRimFinish(r.id)}
                >
                  <i style={{ background: r.color }} />
                  <span>{r.name.replace(' Rim', '')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {err && <div className="v-inline-error">{err}</div>}

      <div className="v-modal-actions">
        <button type="button" className="v-btn" onClick={() => inputRef.current?.click()}>
          <Upload size={14} /> {photoDataUrl ? 'Change Photo' : 'Select Photo'}
        </button>
        <button type="button" className="v-btn gold" disabled={!photoDataUrl || building} onClick={handleBuild}>
          {building ? <Loader2 size={15} className="v-spin-icon" /> : <Layers size={15} />}
          <span>{building ? 'Extruding 3D Mesh…' : 'Build 3D Studio Hero'}</span>
        </button>
      </div>
    </Dialog>
  )
}

/**
 * Polls Fal.ai / Tripo3D / Meshy image-to-3D endpoints using the Admin/Pro user's
 * own local browser API key and returns a binary .GLB File ready for importProduct().
 */
async function runLiveAiGlbJob({ provider, apiKey, photoDataUrl, onStatus }) {
  const key = apiKey.trim()
  if (!key) throw Error('Enter your local provider API key first.')

  if (provider === 'fal') {
    onStatus('Submitting job to Fal.ai Trellis…')
    const submitRes = await fetch('https://queue.fal.run/fal-ai/trellis', {
      method: 'POST',
      headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_url: photoDataUrl, texture_size: 1024, mesh_simplify: 0.95 }),
    })
    if (!submitRes.ok) throw Error(`Fal.ai error (${submitRes.status}): verify key & CORS access.`)
    const job = await submitRes.json()
    const statusUrl = job.status_url
    const responseUrl = job.response_url
    if (!statusUrl || !responseUrl) throw Error('Fal.ai did not return queue polling URLs.')

    for (let attempt = 0; attempt < 90; attempt++) {
      await new Promise(r => setTimeout(r, 3000))
      const st = await fetch(statusUrl, { headers: { Authorization: `Key ${key}` } }).then(r => r.json())
      onStatus(`Fal.ai Trellis status: ${st.status || 'IN_PROGRESS'}…`)
      if (st.status === 'COMPLETED') break
      if (st.status === 'FAILED') throw Error(st.error || 'Fal.ai 3D generation failed.')
    }
    const result = await fetch(responseUrl, { headers: { Authorization: `Key ${key}` } }).then(r => r.json())
    const glbUrl = result?.model_mesh?.url || result?.glb?.url
    if (!glbUrl) throw Error('No .GLB URL found in Fal.ai response.')
    onStatus('Downloading generated .GLB mesh…')
    const blob = await fetch(glbUrl).then(r => r.blob())
    return new File([blob], 'fal-trellis-3d.glb', { type: 'model/gltf-binary' })
  }

  if (provider === 'meshy') {
    onStatus('Submitting job to Meshy Image-to-3D…')
    const submitRes = await fetch('https://api.meshy.ai/openapi/v1/image-to-3d', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_url: photoDataUrl, enable_pbr: true, should_remesh: true }),
    })
    if (!submitRes.ok) throw Error(`Meshy error (${submitRes.status}): verify API key.`)
    const { result: taskId } = await submitRes.json()
    if (!taskId) throw Error('Meshy did not return a task ID.')

    for (let attempt = 0; attempt < 90; attempt++) {
      await new Promise(r => setTimeout(r, 3500))
      const st = await fetch(`https://api.meshy.ai/openapi/v1/image-to-3d/${taskId}`, {
        headers: { Authorization: `Bearer ${key}` },
      }).then(r => r.json())
      onStatus(`Meshy 3D progress: ${st.progress ?? 0}% (${st.status})…`)
      if (st.status === 'SUCCEEDED') {
        const glbUrl = st.model_urls?.glb
        if (!glbUrl) throw Error('Meshy completed without a .GLB URL.')
        onStatus('Downloading generated .GLB mesh…')
        const blob = await fetch(glbUrl).then(r => r.blob())
        return new File([blob], 'meshy-3d.glb', { type: 'model/gltf-binary' })
      }
      if (st.status === 'FAILED' || st.status === 'EXPIRED') throw Error(st.task_error?.message || 'Meshy task failed.')
    }
    throw Error('Meshy job timed out.')
  }

  // Tripo3D v2.5
  onStatus('Submitting job to Tripo3D v2.5…')
  const base64 = photoDataUrl.split(',')[1] || ''
  const mime = photoDataUrl.match(/^data:([^;]+);/)?.[1] || 'image/png'
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg'
  const submitRes = await fetch('https://api.tripo3d.ai/v2/openapi/task', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'image_to_model', file: { type: ext, data: base64 } }),
  })
  if (!submitRes.ok) throw Error(`Tripo3D error (${submitRes.status}): verify API key.`)
  const created = await submitRes.json()
  const taskId = created?.data?.task_id
  if (!taskId) throw Error('Tripo3D did not return a task ID.')

  for (let attempt = 0; attempt < 90; attempt++) {
    await new Promise(r => setTimeout(r, 3500))
    const st = await fetch(`https://api.tripo3d.ai/v2/openapi/task/${taskId}`, {
      headers: { Authorization: `Bearer ${key}` },
    }).then(r => r.json())
    const status = st?.data?.status
    onStatus(`Tripo3D status: ${status || 'running'} (${st?.data?.progress ?? 0}%)…`)
    if (status === 'success') {
      const glbUrl = st?.data?.output?.model || st?.data?.output?.pbr_model
      if (!glbUrl) throw Error('Tripo3D completed without a .GLB URL.')
      onStatus('Downloading generated .GLB mesh…')
      const blob = await fetch(glbUrl).then(r => r.blob())
      return new File([blob], 'tripo3d-model.glb', { type: 'model/gltf-binary' })
    }
    if (status === 'failed' || status === 'cancelled') throw Error('Tripo3D generation failed.')
  }
  throw Error('Tripo3D task timed out.')
}

export function AiPhotoToGlbDialog({ close, pro, isAdmin, checkout, onLoadGlbFile, onSwitchToPhotoHero }) {
  const canUseLiveAi = Boolean(isAdmin || pro)
  const [tab, setTab] = useState(canUseLiveAi ? 'ai' : 'concierge')
  const fileRef = useRef()
  const [photoDataUrl, setPhotoDataUrl] = useState('')
  const [photoName, setPhotoName] = useState('')

  // Local browser-only Admin/Pro connector settings (never hardcoded)
  const [provider, setProvider] = useState(() => {
    try { return localStorage.getItem('v10_ai3d_provider') || 'fal' } catch { return 'fal' }
  })
  const [apiKey, setApiKey] = useState(() => {
    try { return localStorage.getItem('v10_ai3d_key_' + (localStorage.getItem('v10_ai3d_provider') || 'fal')) || '' } catch { return '' }
  })
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const [err, setErr] = useState('')

  // B2B Custom 3D Concierge state
  const [industry, setIndustry] = useState(INDUSTRIES[0])
  const [material, setMaterial] = useState(MATERIALS[0])
  const [notes, setNotes] = useState('')
  const [copied, setCopied] = useState(false)

  function handleProviderChange(next) {
    setProvider(next)
    try {
      localStorage.setItem('v10_ai3d_provider', next)
      setApiKey(localStorage.getItem('v10_ai3d_key_' + next) || '')
    } catch { /* ignore storage errors */ }
  }

  function handleKeyChange(val) {
    setApiKey(val)
    try { localStorage.setItem('v10_ai3d_key_' + provider, val) } catch { /* ignore storage errors */ }
  }

  async function pickPhoto(file) {
    if (!file) return
    try {
      const dataUrl = await fileData(file)
      setPhotoDataUrl(dataUrl)
      setPhotoName(file.name)
      setErr('')
    } catch (e) {
      setErr(e?.message || 'Select a PNG, JPG, or WebP photo.')
    }
  }

  async function handleRunAi() {
    if (!canUseLiveAi || !photoDataUrl || running) return
    setRunning(true)
    setErr('')
    try {
      const glbFile = await runLiveAiGlbJob({
        provider,
        apiKey,
        photoDataUrl,
        onStatus: setStatus,
      })
      onLoadGlbFile(glbFile)
    } catch (e) {
      setErr(e?.message || 'AI 3D generation failed.')
    } finally {
      setRunning(false)
    }
  }

  const briefText =
    `V10 CUSTOM 360° .GLB COMMISSION BRIEF\n` +
    `Product Reference: ${photoName || 'Attached product photos'}\n` +
    `Industry: ${industry}\n` +
    `Target Materials: ${material}\n` +
    `Notes: ${notes || 'Standard UV-ready label surface + clean PBR topology for V10 3D Studio.'}`

  const mailtoHref =
    `mailto:${agencyConfig.supportEmail}?subject=${encodeURIComponent('Commission Custom 360° .GLB Model — V10 3D Studio')}` +
    `&body=${encodeURIComponent(briefText)}`

  const activeProvider = AI_PROVIDERS.find(p => p.id === provider) || AI_PROVIDERS[0]

  return (
    <Dialog
      title="AI Photo → 360° .GLB & Custom 3D Concierge"
      description="Generate true 360° .GLB meshes via your Admin/Pro AI connector, or commission a turnkey B2B 3D hero."
      close={close}
      className="v-wide"
    >
      <input
        hidden
        ref={fileRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        onChange={e => { pickPhoto(e.target.files?.[0]); e.target.value = '' }}
      />

      <div className="v-ai-tabs">
        <button type="button" className={tab === 'concierge' ? 'chosen' : ''} onClick={() => setTab('concierge')}>
          <Crown size={14} /> Commission Custom 360° .GLB (B2B Concierge)
        </button>
        <button type="button" className={tab === 'ai' ? 'chosen' : ''} onClick={() => setTab('ai')}>
          {canUseLiveAi ? <Wand2 size={14} /> : <LockKeyhole size={14} />} Live AI .GLB Connector {canUseLiveAi ? '(Unlocked)' : '(Pro / Admin)'}
        </button>
      </div>

      {/* Shared Photo Upload Bar */}
      <div className="v-ai-photo-bar">
        <div className="v-ai-thumb" onClick={() => fileRef.current?.click()}>
          {photoDataUrl ? <img src={photoDataUrl} alt="Reference" /> : <ImagePlus size={22} />}
        </div>
        <div className="v-ai-photo-info">
          <b>{photoName || 'Upload Product Reference Photo'}</b>
          <small>PNG, JPG, or WebP · Want instant $0 client-side 3D instead?</small>
        </div>
        <button type="button" className="v-btn" onClick={() => fileRef.current?.click()}>
          <Upload size={14} /> {photoDataUrl ? 'Replace' : 'Upload Photo'}
        </button>
        <button type="button" className="v-btn" onClick={onSwitchToPhotoHero}>
          <Layers size={14} /> Try Free 2D→3D Hero
        </button>
      </div>

      {tab === 'ai' ? (
        canUseLiveAi ? (
          <div className="v-ai-panel">
            <div className="v-ai-banner ok">
              <ShieldCheck size={16} />
              <span>
                {isAdmin ? 'Admin Master Access Active' : 'Studio Pro Entitlement Verified'} — Connect your local API key below (saved strictly in browser localStorage; zero server credit drain).
              </span>
            </div>

            <div className="v-ai-form-row">
              <label className="v-field">
                3D AI Provider
                <select value={provider} onChange={e => handleProviderChange(e.target.value)}>
                  {AI_PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>

              <label className="v-field">
                Local API Key <small>({activeProvider.hint})</small>
                <div className="v-key-input">
                  <KeyRound size={14} />
                  <input
                    type="password"
                    value={apiKey}
                    onChange={e => handleKeyChange(e.target.value)}
                    placeholder={activeProvider.placeholder}
                    autoComplete="off"
                  />
                </div>
              </label>
            </div>

            {status && <div className="v-ai-status"><Sparkles size={14} /> {status}</div>}
            {err && <div className="v-inline-error">{err}</div>}

            <div className="v-modal-actions">
              {!apiKey.trim() && (
                <button type="button" className="v-btn" onClick={() => setTab('concierge')}>
                  No API Key? Use B2B 3D Concierge <ChevronRight size={14} />
                </button>
              )}
              <button
                type="button"
                className="v-btn gold"
                disabled={!photoDataUrl || !apiKey.trim() || running}
                onClick={handleRunAi}
              >
                {running ? <Loader2 size={15} className="v-spin-icon" /> : <Wand2 size={15} />}
                <span>{running ? 'Generating 360° .GLB…' : 'Generate & Load .GLB onto Stage'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="v-ai-panel">
            <div className="v-ai-banner locked">
              <LockKeyhole size={16} />
              <span>
                Live AI .GLB generation is strictly reserved for <b>Studio Pro</b> &amp; <b>Admin Master</b> accounts to prevent unauthorized API drain. You can commission a studio-grade custom 360° .GLB immediately below or use our free client-side 2D Photo → 3D Hero engine.
              </span>
            </div>
            <div className="v-modal-actions">
              <button type="button" className="v-btn" onClick={onSwitchToPhotoHero}>
                <Layers size={14} /> Use $0 2D Photo → 3D Hero
              </button>
              <button type="button" className="v-btn gold" onClick={() => setTab('concierge')}>
                <Crown size={14} /> Commission Custom 360° .GLB
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="v-ai-panel">
          <div className="v-ai-form-row">
            <label className="v-field">
              Industry Vertical
              <select value={industry} onChange={e => setIndustry(e.target.value)}>
                {INDUSTRIES.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="v-field">
              Target PBR Materials
              <select value={material} onChange={e => setMaterial(e.target.value)}>
                {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
          </div>

          <label className="v-field">
            Model Dimensions, Engraving or Label Requirements
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="E.g. 100ml faceted bottle, embossed gold cap, UV-mapped front label ready for artwork swaps…"
            />
          </label>

          <div className="v-concierge-cards">
            {CONCIERGE_TIERS.map(t => (
              <div key={t.paketId} className="v-concierge-card">
                <div>
                  <b>{t.name}</b>
                  <small>{t.desc}</small>
                </div>
                <div className="v-concierge-cta">
                  <strong>${t.price}</strong>
                  {checkout ? (
                    <button
                      type="button"
                      className="v-btn gold"
                      onClick={() => checkout({ paketId: t.paketId, name: t.name, price: t.price })}
                    >
                      Order Turnkey <ChevronRight size={14} />
                    </button>
                  ) : (
                    <a className="v-btn gold" href={mailtoHref}>
                      Request <ChevronRight size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="v-modal-actions">
            <button
              type="button"
              className="v-btn"
              onClick={() => {
                navigator.clipboard?.writeText(briefText)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Brief Copied' : 'Copy 3D Brief'}</span>
            </button>
            <a className="v-btn gold" href={mailtoHref}>
              <Mail size={14} />
              <span>Send Brief to {agencyConfig.supportEmail}</span>
            </a>
          </div>
        </div>
      )}
    </Dialog>
  )
}
