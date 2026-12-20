import { useEffect, useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImageOff, Images, MapPin, Maximize, Minimize, ScanSearch, Send, X } from 'lucide-react'
import { WATERMARK_DENSITIES } from './media'
import './canvas.css'

function Watermark({ agencyName, watermarkText, watermarkDensity = 'standard' }) {
  const id = 'cv-watermark-' + useId().replace(/[^a-z0-9]/gi, '')
  const cfg = WATERMARK_DENSITIES[watermarkDensity] || WATERMARK_DENSITIES.standard
  const raw = String(watermarkText || '').trim()
  let line1 = agencyName?.trim().slice(0, 32) || 'MAISON STUDIO'
  let line2 = 'UNPAID PROOF'
  if (raw) {
    const parts = raw.split(/\s*[·|•—]\s*/).filter(Boolean)
    if (parts.length >= 2) {
      line1 = parts[0].slice(0, 34)
      line2 = parts.slice(1).join(' · ').slice(0, 34)
    } else {
      line1 = raw.slice(0, 36)
      line2 = /unpaid|proof|preview|draft/i.test(raw) ? 'PROTECTED PREVIEW' : 'UNPAID PROOF'
    }
  }
  const cx = cfg.tileW / 2
  const y1 = Math.round(cfg.tileH * 0.43)
  const y2 = Math.round(cfg.tileH * 0.62)
  return <svg className="cv-watermark" width="100%" height="100%" aria-hidden="true"
    data-density={watermarkDensity} style={{ opacity: cfg.opacity }}>
    <defs>
      <pattern id={id} width={cfg.tileW} height={cfg.tileH} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <g fill="white" stroke="#080a10" strokeWidth={cfg.strokeWidth} paintOrder="stroke" textAnchor="middle" fontWeight="700">
          <text x={cx} y={y1} fontSize={Math.min(13, (cfg.tileW * 0.96) / Math.max(8, line1.length))}>{line1}</text>
          <text x={cx} y={y2} fontSize={Math.min(9.5, (cfg.tileW * 0.92) / Math.max(10, line2.length))} letterSpacing="1.6">{line2}</text>
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={'url(#' + id + ')'}/>
  </svg>
}

function PinNote({ pin, close, onComment }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    setError('')
    try {
      const { assetId, x, y } = pin
      await onComment({ assetId, x, y, text: text.trim() })
      close()
    } catch (err) {
      setError(err.message || 'Unable to save. Please try again.')
      setSending(false)
    }
  }

  return <div className="cv-pin-note" role="dialog" aria-label="Pin feedback" data-side={pin.x > 50 ? 'left' : 'right'}>
    <div className="cv-pin-head">
      <strong>{pin.id ? 'Pin ' + pin.number : 'New pin'}</strong>
      <span>X {pin.x.toFixed(1)}% · Y {pin.y.toFixed(1)}%</span>
      <button type="button" className="cv-icon" aria-label="Close pin" onClick={close}><X size={16}/></button>
    </div>
    {pin.id ? <>
      <p>{pin.text}</p>
      {pin.reply && <p><strong>Studio reply</strong><br/>{pin.reply}</p>}
      <small>{pin.role} · {pin.resolved ? 'Resolved' : 'Open'} · Drag pin to move</small>
    </> : <form onSubmit={submit}>
      <textarea autoFocus aria-label="Pin comment" rows={3} maxLength={1200} required
        placeholder="What needs changing here?" value={text} onChange={e => setText(e.target.value)}/>
      {error && <p role="alert" className="cv-error">{error}</p>}
      <button className="cv-btn primary" disabled={sending || !text.trim()}>
        <Send size={15}/>{sending ? 'Saving…' : 'Save comment'}
      </button>
    </form>}
  </div>
}

// Work in the actual image bounds so the same point survives resizing and letterboxing.
function pointInRect(clientX, clientY, rect) {
  const percent = fraction => Math.round(Math.min(0.99, Math.max(0.01, fraction)) * 10000) / 100
  return {
    x: percent((clientX - rect.left) / Math.max(1, rect.width)),
    y: percent((clientY - rect.top) / Math.max(1, rect.height)),
  }
}

function point(event) {
  return pointInRect(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
}

const position = pin => ({ left: pin.x + '%', top: pin.y + '%' })

function ProofImage({
  asset, pins, selected, select, paid, agencyName, watermarkText, watermarkDensity,
  loupe, editable, onMovePin,
}) {
  const [ratio, setRatio] = useState(null)
  const [draggingPin, setDraggingPin] = useState(null)
  const boxRef = useRef(null)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)

  if (!asset.url || ratio === 0) return <p className="cv-missing"><ImageOff size={19}/>Image unavailable</p>

  function magnify(event) {
    if (!loupe) return
    const { x, y } = point(event)
    event.currentTarget.style.setProperty('--lens-x', x + '%')
    event.currentTarget.style.setProperty('--lens-y', y + '%')
  }

  function startPinDrag(event, pin, isNew = false) {
    if (loupe || !editable) return
    if (!isNew && !onMovePin) return
    if (event.button !== 0) return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      id: isNew ? '__new__' : pin.id,
      isNew,
      pin,
      startX: event.clientX,
      startY: event.clientY,
      x: pin.x,
      y: pin.y,
      moved: false,
    }
  }

  function movePinDrag(event) {
    const active = dragRef.current
    if (!active || !boxRef.current) return
    const dist = Math.hypot(event.clientX - active.startX, event.clientY - active.startY)
    if (!active.moved && dist < 4) return
    active.moved = true
    const coords = pointInRect(event.clientX, event.clientY, boxRef.current.getBoundingClientRect())
    active.x = coords.x
    active.y = coords.y
    setDraggingPin({ id: active.id, x: coords.x, y: coords.y })
  }

  function endPinDrag(event) {
    const active = dragRef.current
    if (!active) return
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setDraggingPin(null)
    if (active.moved) {
      suppressClickRef.current = true
      setTimeout(() => { suppressClickRef.current = false }, 50)
      if (active.isNew) {
        select({ ...active.pin, x: active.x, y: active.y })
      } else if (onMovePin) {
        onMovePin(active.id, { x: active.x, y: active.y })
        if (selected?.id === active.id) {
          select({ ...active.pin, x: active.x, y: active.y })
        }
      }
    }
  }

  const canDragExisting = editable && Boolean(onMovePin)

  return <div ref={boxRef} className="cv-image" style={{ '--ratio': ratio || 1.75 }}
    data-tool={loupe ? 'loupe' : editable ? 'pin' : 'view'}
    onPointerMove={magnify} onPointerDown={magnify}>
    <img className="cv-original" alt={asset.name} src={asset.url} draggable={false} referrerPolicy="no-referrer"
      onLoad={e => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
      onError={() => setRatio(0)}
      onClick={e => {
        if (suppressClickRef.current) return
        if (selected) select(null)
        else if (editable && ratio) select({ assetId: asset.id, ...point(e) })
      }}
      tabIndex={editable ? 0 : -1}
      onKeyDown={e => {
        if (editable && ratio && e.key === 'Enter') select({ assetId: asset.id, x: 50, y: 50 })
      }}/>
    {loupe && ratio &&
      <div className="cv-loupe" aria-hidden="true">
        <img src={asset.url} alt="" referrerPolicy="no-referrer" draggable={false}/>
        <span className="cv-lens-ring"/>
      </div>}
    {!paid && <Watermark agencyName={agencyName} watermarkText={watermarkText} watermarkDensity={watermarkDensity}/>}
    {!loupe && pins.map(pin => {
      const liveCoords = draggingPin?.id === pin.id ? draggingPin : pin
      return (
        <button type="button" className="cv-point" key={pin.id} style={position(liveCoords)}
          data-resolved={!!pin.resolved}
          data-draggable={canDragExisting ? 'true' : undefined}
          data-dragging={draggingPin?.id === pin.id ? 'true' : undefined}
          title={canDragExisting ? `Pin ${pin.number} — Click to inspect · Drag to reposition` : `Pin ${pin.number}`}
          aria-label={'Pin ' + pin.number}
          aria-pressed={selected?.id === pin.id}
          onPointerDown={e => startPinDrag(e, pin, false)}
          onPointerMove={movePinDrag}
          onPointerUp={endPinDrag}
          onPointerCancel={endPinDrag}
          onClick={e => {
            e.stopPropagation()
            if (suppressClickRef.current) return
            select(selected?.id === pin.id ? null : pin)
          }}>
          {pin.number}
        </button>
      )
    })}
    {selected && !selected.id && (
      <span className="cv-point" style={position(draggingPin?.id === '__new__' ? draggingPin : selected)}
        data-draggable="true"
        data-dragging={draggingPin?.id === '__new__' ? 'true' : undefined}
        title="Drag to adjust new pin placement"
        onPointerDown={e => startPinDrag(e, selected, true)}
        onPointerMove={movePinDrag}
        onPointerUp={endPinDrag}
        onPointerCancel={endPinDrag}>
        <MapPin size={15}/>
      </span>
    )}
  </div>
}

function Thumbnail({ item, index, active, choose }) {
  const ref = useRef(null)
  useEffect(() => {
    if (active) {
      const button = ref.current
      const strip = button.parentElement
      strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2
    }
  }, [active])
  return <button type="button" ref={ref} aria-pressed={active} aria-label={item.name}
    title={item.name} onClick={choose}>
    {item.url && <img loading="lazy" alt="" src={item.url} draggable={false} referrerPolicy="no-referrer"/>}
    <span>{String(index + 1).padStart(2, '0')}</span>
  </button>
}

export default function ProofCanvas({
  assets, comments, paid, agencyName, watermarkText, watermarkDensity = 'standard',
  approved, focusPin, onComment, onMovePin, renderToolbar,
}) {
  const root = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [view, setView] = useState({ assetId: focusPin?.assetId, pin: focusPin, focusPin, loupe: false })
  if (view.focusPin !== focusPin) {
    setView(focusPin ? { assetId: focusPin.assetId, pin: focusPin, focusPin, loupe: false } : { ...view, focusPin })
  }
  const asset = assets.find(item => item.id === view.assetId) || assets[0]
  const index = assets.indexOf(asset)
  const pins = comments.map((pin, i) => ({ ...pin, number: i + 1 })).filter(pin => pin.assetId === asset?.id)
  const editable = !approved && !view.loupe && !!onComment
  const selected = view.pin?.id
    ? pins.find(pin => pin.id === view.pin.id)
    : editable && view.pin?.assetId === asset?.id ? view.pin : null
  const select = pin => setView({ ...view, pin })
  const setLoupe = loupe => setView({ ...view, loupe, pin: null })
  const choose = assetId => setView({ ...view, assetId, pin: null })
  const cycle = delta => choose(assets[(index + delta + assets.length) % assets.length].id)
  function closePin() {
    setView(current => current.pin === view.pin ? { ...current, pin: null } : current)
  }

  useEffect(() => {
    if (focusPin) root.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [focusPin])

  function keyboard(event) {
    if (event.key === 'Escape' && (selected || expanded)) {
      event.preventDefault()
      event.stopPropagation()
      if (selected) closePin()
      else setExpanded(false)
    }
    if (event.target.matches('textarea,input')) return
    if (event.key === 'ArrowRight') cycle(1)
    if (event.key === 'ArrowLeft') cycle(-1)
  }

  if (!asset) return <section className="cv-proof"><p className="cv-missing"><Images size={20}/>No proofs available</p></section>
  const fullscreen = <button type="button" className="cv-icon" aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
    onClick={() => setExpanded(!expanded)}>
    {expanded ? <Minimize size={17}/> : <Maximize size={17}/>}
  </button>
  return <section ref={root} className="cv-proof" aria-label="Proofing canvas" data-expanded={expanded} onKeyDown={keyboard}>
    {renderToolbar ? renderToolbar({ loupe: view.loupe, setLoupe, fullscreen }) : <div className="cv-proof-tools">
      <strong title={asset.name}><Images size={18}/>{asset.name}</strong>
      <div className="cv-tools" role="group" aria-label="Review tool">
        <button type="button" aria-pressed={!view.loupe}
          onClick={() => setLoupe(false)}>
          <MapPin size={15}/>{approved ? 'Pins' : 'Drop / Drag pin'}
        </button>
        <button type="button" aria-label="3x Optical Loupe" aria-pressed={view.loupe}
          onClick={() => setLoupe(true)}>
          <ScanSearch size={16}/>3× Loupe
        </button>
      </div>
      {fullscreen}
    </div>}
    <div className="cv-proof-body">
      <div className="cv-proof-stage">
        <ProofImage key={asset.url || asset.id} asset={asset} pins={pins} selected={selected} select={select}
          paid={paid} agencyName={agencyName} watermarkText={watermarkText} watermarkDensity={watermarkDensity}
          loupe={view.loupe} editable={editable} onMovePin={onMovePin}/>
      </div>
      {selected && <PinNote key={selected.id || 'new'} pin={selected} close={closePin} onComment={onComment}/>}
    </div>
    {(!renderToolbar || assets.length > 1) && <div className="cv-proof-strip">
      <div className="cv-thumbs">
        {assets.map((item, i) => <Thumbnail key={item.id} item={item} index={i}
          active={item === asset} choose={() => choose(item.id)}/>)}
      </div>
      {assets.length > 1 && <>
        <button type="button" className="cv-icon" aria-label="Previous proof" onClick={() => cycle(-1)}><ChevronLeft size={17}/></button>
        <span>{index + 1} / {assets.length}</span>
        <button type="button" className="cv-icon" aria-label="Next proof" onClick={() => cycle(1)}><ChevronRight size={17}/></button>
      </>}
    </div>}
  </section>
}
