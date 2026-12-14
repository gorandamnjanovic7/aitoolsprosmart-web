import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth'
import { doc, getDocFromServer } from 'firebase/firestore'
import {
  Aperture, Archive, ArrowLeft, ArrowRight, ChevronRight, CirclePlay, FolderOpen,
  Home, KeyRound, LogIn, LogOut, Play, Plus, Sparkles,
} from 'lucide-react'
import { auth, db, provider } from '../../firebase'
import './vault.css'
import { useEntitlement } from './entitlements'
import { useClientRoom, useShield, useStudioRooms } from './live'
import { archiveRoom, endVisit, enterRoom, gold, messageFor, money, promoteRoom, roomsPath, saveRoom } from './rooms'
import VideoGuide from './VideoGuide'
import { CopyLink, Dialog, RoomView } from './Review'
import SampleRoom, { UploadZone } from './SampleRoom'
import Licensing from './Licensing'
import RoomWizard from './RoomWizard'

function StudioHeader({ user, signIn, pro, upgrade, watch }) {
  return <header className="cv-top">
    <div className="cv-wrap cv-studio-nav">
      <div className="cv-brand"><Aperture size={31}/><div>Client Proofing Vault<small>V10 Studio</small></div></div>
      <Link className="cv-btn cv-pdf" to="/apps/pdf"><ArrowLeft/>PDF Translator</Link>
      <Link className="cv-btn cv-home" to="/"><Home/>Home</Link>
      <button className="cv-btn primary cv-watch" onClick={watch} aria-controls="cv-video-guide">
        <Play fill="currentColor"/>Watch 30s Video Guide
      </button>
      {user ? <span className="cv-account cv-user" title={user.email}>{user.displayName || user.email}</span>
        : <button className="cv-btn cv-account" onClick={signIn}><LogIn/>Sign in</button>}
      <button className="cv-btn cv-upgrade" onClick={upgrade}><Sparkles/>{pro ? 'Licenses' : 'Upgrade to Pro'}</button>
    </div>
  </header>
}

function Dashboard({ rooms, plan, create, open, onArchive, loading, onTest, children }) {
  const onboarding = !loading && !rooms.length
  return <main className={'cv-wrap cv-dashboard' + (onboarding ? ' cv-onboarding' : '')}>
    <div className="cv-page-head">
      <div>
        <div className="cv-kicker">{plan.checking ? 'Checking access' : plan.pro ? 'Pro studio' : 'Free studio'}</div>
        <h1>My Client Rooms</h1>
        <p>{plan.pro ? 'Unlimited live rooms · Up to 25 images per room' :
          'One free live room with up to 3 images. Share a private link and a separate PIN.'}</p>
      </div>
      <button className="cv-btn primary" disabled={plan.checking || loading} onClick={create}><Plus/>Create Client Room</button>
    </div>
    {onboarding && <section className="cv-try">
      <h2>Test with your own image</h2>
      <p>No sign-in needed. Your image stays on this device until you create a room.</p>
      <UploadZone onOpen={onTest}/>
    </section>}
    {children}
    {loading ? <p role="status">Loading your rooms…</p> :
      rooms.length > 0 ? <section className="cv-room-list">
        {rooms.map(room => <article key={room.id} className="cv-card cv-line">
          <button className="cv-open" onClick={() => open(room.id)}>
            <span className="cv-folder"><FolderOpen/></span>
            <span><strong>{room.projectTitle}</strong><small>{room.clientName} · {room.assetCount} {room.assetCount === 1 ? 'image' : 'images'} · {money(room)}</small></span>
          </button>
          <div className="cv-actions">
            <span className="cv-tag">{room.stage === 'draft' ? 'Draft' : room.uploading ? 'Upload pending' : room.approval ? 'Approved' : 'In review'}</span>
            <span className={'cv-tag' + (room.invoiceStatus === 'PAID' ? ' ok' : '')}>{room.invoiceStatus}</span>
            {room.stage === 'live' && <CopyLink id={room.id}/>}
            <button className="cv-icon" title="Archive room" aria-label={'Archive ' + room.projectTitle} onClick={() => onArchive(room)}><Archive size={17}/></button>
            <button className="cv-icon" title="Open room" aria-label={'Open ' + room.projectTitle} onClick={() => open(room.id)}><ChevronRight/></button>
          </div>
        </article>)}
      </section> : null}
  </main>
}

function Workspace({ user, plan, upgrade, licensing, signIn, guideRef, test, setTest, signingIn, authError }) {
  const { rooms, loading, error, offline } = useStudioRooms(user?.uid)
  const [openId, open] = useState(null)
  const [wizard, setWizard] = useState(null)
  const [archive, setArchive] = useState(null)
  const [failure, setFailure] = useState('')
  const current = rooms.find(room => room.id === openId)
  const trialId = rooms.find(room => !room.pro)?.id
  const { pro, source, orderId } = plan
  const sharing = !!test?.targetUid && test.targetUid === user?.uid
  const waiting = signingIn || (sharing && (loading || plan.checking))
  const atLimit = sharing && !waiting && !pro && rooms.length > 0
  const notice = !sharing ? authError : error || (offline ? 'Reconnect to create a shareable room. Your image is still here.'
    : atLimit ? 'Your free room is in use. Archive it or upgrade to create another room.' : '')
  // Once opened, keep all wizard input intact across subsequent connection/plan changes.
  if (sharing && !waiting && !notice && !wizard) {
    setWizard({ initial: null, initialFile: test.file })
  }

  useEffect(() => {
    if (pro && trialId) {
      promoteRoom(trialId, { pro, source, orderId }).catch(e => setFailure(messageFor(e)))
    }
  }, [trialId, pro, source, orderId])

  function create() {
    if (!user) return signIn()
    if (!pro && rooms.length) return upgrade()
    setWizard({ initial: null })
  }

  function startTest(image = {}) {
    setTest({ ...image, owner: user?.uid })
  }

  async function shareTest() {
    const buyer = user || await signIn()
    if (!buyer) return
    // Google sign-in remounts the keyed Workspace. Resume only for this file and account.
    setTest(active => active?.file === test.file ? { ...active, targetUid: buyer.uid, owner: buyer.uid } : active)
  }

  function closeWizard() {
    setWizard(null)
    if (test) setTest({ ...test, targetUid: null })
  }

  async function save(values) {
    try {
      const id = await saveRoom(values, wizard.initial, plan)
      setTest(null)
      setWizard(null)
      open(id)
    } catch (e) { throw new Error(messageFor(e)) }
  }

  const guide = <VideoGuide ref={guideRef} collapsible={loading || rooms.length > 0}
    suspended={!!(test || archive || wizard || licensing)} onTour={() => startTest()}/>

  return <>
    <div className="cv-wrap" role="status">
      {(error || failure || plan.error || offline) && <p className="cv-error">
        {error || failure || plan.error || 'Offline. Reconnect to sync changes.'}
      </p>}
    </div>
    {current ? <>
      {guide}
      <RoomView key={current.id} store={db} room={current} owner onBack={() => open(null)}
        onEdit={initial => setWizard({ initial })}/>
    </> :
      <Dashboard plan={plan} rooms={rooms} loading={loading} create={create} open={open}
        onArchive={setArchive} onTest={startTest}>{guide}</Dashboard>}
    {!!rooms.length && !current && <div className="cv-wrap cv-dashboard">
      <button className="cv-text" onClick={() => startTest()}><CirclePlay size={16}/>Open Interactive Sample Tour</button>
    </div>}
    {test && <SampleRoom key={test.asset?.url || 'samples'} test={test} onOpen={startTest} onClose={() => setTest(null)}
      onShare={shareTest} suspended={licensing || !!wizard} waiting={waiting} notice={notice}
      onUpgrade={atLimit && !error && !offline ? upgrade : null}/>}
    {wizard && <RoomWizard initial={wizard.initial} initialFile={wizard.initialFile}
      pro={pro} onSave={save} suspended={licensing} onClose={closeWizard} onUpgrade={upgrade}/>}
    {archive && <Dialog title="Archive this room?" onClose={() => setArchive(null)}>
      <p>Archiving {archive.projectTitle} removes it from your dashboard and turns off the client link, including access to any released files.</p>
      <button className="cv-btn" onClick={async () => {
        try { await archiveRoom(archive) }
        catch (e) { setFailure(messageFor(e)) }
        setArchive(null)
      }}>Archive and disable link</button>
    </Dialog>}
  </>
}

function Studio({ portalTarget }) {
  const guideRef = useRef(null)
  const [test, setTest] = useState(null)
  const localUrl = test?.asset?.url
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [licensing, setLicensing] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const plan = useEntitlement(user)
  useEffect(() => () => { if (localUrl) URL.revokeObjectURL(localUrl) }, [localUrl])
  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current?.isAnonymous ? null : current)
    setTest(active => active?.owner && active.owner !== current?.uid ? null : active)
  }), [])

  async function signIn() {
    if (signingIn) return
    try {
      const popup = signInWithPopup(auth, provider)
      setAuthError('')
      setSigningIn(true)
      return (await popup).user
    } catch (e) {
      setAuthError(e.code === 'auth/operation-not-allowed' ? 'Google sign-in is disabled. Ask the site administrator to enable it in Firebase.' : messageFor(e))
    }
    finally { setSigningIn(false) }
  }

  const upgrade = () => setLicensing(true)
  return <>
    <Helmet><title>V10 Client Proofing Vault | AI Tools Pro Smart</title></Helmet>
    <div className="cv-surface" inert={licensing}>
      <StudioHeader user={user} signIn={signIn} pro={plan.pro} upgrade={upgrade} watch={() => guideRef.current?.watch()}/>
      {authError && !test && <p className="cv-wrap cv-error" role="alert">{authError}</p>}
      <Workspace key={user?.uid || 'guest'} user={user} plan={plan} signIn={signIn} licensing={licensing} upgrade={upgrade}
        guideRef={guideRef} test={test} setTest={setTest} signingIn={signingIn} authError={authError}/>
      {!plan.pro && <footer className="cv-footer">Powered by AI Tools Pro Smart</footer>}
    </div>
    {licensing && <Licensing portalTarget={portalTarget} onClose={() => setLicensing(false)}/>}
  </>
}

function PinGate({ id, unlock }) {
  useShield(true)
  const validId = /^[a-zA-Z0-9]{20}$/.test(id)
  const [gate, setGate] = useState(validId ? null : false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  useEffect(() => {
    let active = true
    if (!validId) return
    getDocFromServer(doc(db, roomsPath, id, 'public', 'gate')).then(snap => {
      if (active) setGate(snap.data() || false)
    }).catch(() => { if (active) setGate(false) })
    return () => { active = false }
  }, [id, validId])
  async function submit(event) {
    event.preventDefault()
    const pin = new FormData(event.currentTarget).get('pin')
    setPending(true)
    setError('')
    try { unlock(await enterRoom(id, pin)) }
    catch (e) { setPending(false); setError(messageFor(e)) }
  }
  return <main className="cv-gate" style={{ '--accent': gate?.brandAccent || gold }}>
    <form className="cv-card cv-stack" onSubmit={submit}>
      <KeyRound size={36}/>
      {gate ? <>
        <div className="cv-kicker">Private client room</div>
        <h1>{gate.agencyName}</h1>
        <p>Enter the PIN provided by your studio to review your project.</p>
        <input name="pin" aria-label="Client PIN" required pattern="[0-9]{4,8}" type="password" autoFocus
          inputMode="numeric" autoComplete="off" placeholder="••••" maxLength={8}/>
        {error && <span role="alert" className="cv-error">{error}</span>}
        <button className="cv-btn primary" disabled={pending}>{pending ? 'Checking PIN…' : 'Open client room'}<ArrowRight/></button>
      </> : gate === null ? <p role="status">Opening private room…</p> : <>
        <h2>Room unavailable</h2><p>Check your connection or request a current link from your studio.</p>
      </>}
    </form>
  </main>
}

function ClientSession({ id, visit, leave }) {
  const { room, error } = useClientRoom(visit.store, id)
  const protectedView = room?.invoiceStatus !== 'PAID'
  useShield(protectedView)
  return <div className="cv-surface" data-protected={protectedView} style={{ '--accent': room?.brandAccent || gold }}>
    <header className="cv-top"><div className="cv-wrap cv-line">
      <div className="cv-brand"><Aperture/>{room?.agencyName || 'Client review'}</div>
      <button className="cv-btn" onClick={leave}><LogOut/>Exit room</button>
    </div></header>
    {room ? <>
      <RoomView room={room} store={visit.store}/>
      {!room.pro && <footer className="cv-footer">Powered by AI Tools Pro Smart</footer>}
    </> : <p className="cv-wrap" role="status">{error || 'Loading proofs…'}</p>}
  </div>
}

function ClientPortal({ id }) {
  const [visit, setVisit] = useState(null)
  function leave() {
    setVisit(null)
    endVisit(visit.session).catch(() => {})
  }
  return <>
    <Helmet><title>Private client review</title><meta name="robots" content="noindex,nofollow"/><meta name="referrer" content="no-referrer"/></Helmet>
    {visit ? <ClientSession id={id} visit={visit} leave={leave}/> :
      <div className="cv-surface"><PinGate id={id} unlock={setVisit}/></div>}
  </>
}

export default function ClientVault() {
  const [params] = useSearchParams()
  const [root, setRoot] = useState(null)
  const id = params.get('room')
  return <div className="v10-client-vault-app" ref={setRoot}>
    {id !== null ? <ClientPortal key={id} id={id}/> : <Studio portalTarget={root}/>}
  </div>
}
