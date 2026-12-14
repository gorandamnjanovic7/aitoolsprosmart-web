import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { ArrowRight, ChevronUp, Play, RotateCcw, Volume2 } from 'lucide-react'
import { sampleCover } from './sample'
import './guide.css'

const steps = ['Lock & Set PIN', 'Send Client Link', '3x Loupe, Pins & Sign-Off', 'Mark Paid & Unlock ZIP']

function GuidePoster({ state, onPlay }) {
  const [cover] = useState(sampleCover)
  const failed = state === 'unavailable'
  const replay = state === 'ended'
  return <div className="cv-guide-poster">
    <img src={cover} alt="" draggable={false}/>
    <div>
      <span className="cv-kicker">Studio guide</span>
      {failed ? <p role="status">Video unavailable. Try the sample room below.</p>
        : <h2>From proof<br/>to delivery</h2>}
      <button type="button" onClick={onPlay} className="cv-guide-play">
        <span>{failed || replay ? <RotateCcw/> : <Play fill="currentColor"/>}</span>
        {failed ? 'Try again' : replay ? 'Replay guide' : 'Play guide'}
      </button>
    </div>
    {!failed && <span className="cv-guide-duration"><Volume2 size={15}/>00:30</span>}
  </div>
}

export default function VideoGuide({ ref, collapsible, suspended, onTour }) {
  const video = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [state, setState] = useState('poster')
  const visible = !collapsible || expanded

  useEffect(() => {
    if (!visible || suspended) video.current.pause()
  }, [visible, suspended])

  function play() {
    const player = video.current
    if (!player.paused && !player.ended) return
    if (player.error) player.load()
    if (player.ended) player.currentTime = 0
    player.muted = false
    setState('video')
    player.play().catch(error => {
      if (error.name === 'NotAllowedError') return // Native controls remain available.
      if (error.name !== 'AbortError') setState('unavailable')
    })
  }

  // Start playback in the original click handler so mobile browsers allow sound.
  useImperativeHandle(ref, () => ({
    watch() {
      setExpanded(true)
      play()
      requestAnimationFrame(() => {
        video.current?.scrollIntoView({ block: 'center' })
        video.current?.focus({ preventScroll: true })
      })
    },
  }))

  return <section id="cv-video-guide" aria-label="30-second video guide" className="cv-guide" hidden={!visible}>
    <div className="cv-guide-frame">
      <video ref={video} src="/videos/v10-client-vault-guide.mp4" aria-label="Client Vault video guide"
        controls playsInline preload="none" muted={false} tabIndex={state === 'video' ? 0 : -1}
        onPlay={() => setState('video')} onEnded={() => setState('ended')} onError={() => setState('unavailable')}/>
      {visible && state !== 'video' && <GuidePoster state={state} onPlay={play}/>}
    </div>
    <ol className="cv-guide-steps">
      {steps.map((step, index) => <li key={step}><b>{index + 1}.</b> {step}</li>)}
    </ol>
    <div className="cv-guide-actions">
      <button className="cv-btn" type="button" onClick={onTour}>Try Interactive Sample Room<ArrowRight/></button>
      {collapsible ? <button className="cv-text" type="button" onClick={() => setExpanded(false)}><ChevronUp size={16}/>Hide guide</button>
        : <small>No sign-in needed</small>}
    </div>
  </section>
}
