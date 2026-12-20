import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth'
import { doc, getDocFromServer } from 'firebase/firestore'
import {
  Aperture, Archive, ArrowRight, ChevronRight, CirclePlay, FolderOpen,
  KeyRound, LogIn, LogOut, Play, Plus, Sparkles, UserCheck,
} from 'lucide-react'
import { auth, db, provider } from '../../firebase'
import { V10StudioShell } from '../shared/V10StudioShell'
import { V10_CLEAN_CAMPAIGN_COUNT } from '../shared/V10AssetLibrary'
import './vault.css'
import { VAULT_PRODUCTS, useEntitlement } from './entitlements'
import { useClientRoom, useShield, useStudioRooms } from './live'
import { saveWatermarkPrefs } from './media'
import { archiveRoom, endVisit, enterRoom, gold, messageFor, money, promoteRoom, roomsPath, saveRoom } from './rooms'
import VideoGuide from './VideoGuide'
import { CopyLink, Dialog, RoomView } from './Review'
import SampleRoom, { UploadZone } from './SampleRoom'
import RoomWizard from './RoomWizard'

const SHELL_PRODUCTS = {
  pro: VAULT_PRODUCTS.studio,
  whitelabel: VAULT_PRODUCTS.agency,
}

function Dashboard({ rooms, plan, create, open, onArchive, loading, onTest, onOpenSandbox, canPaste, children }) {
  const onboarding = !loading && !rooms.length
  return <main className={'cv-wrap cv-dashboard' + (onboarding ? ' cv-onboarding' : '')}>
    <div className="cv-page-head">
      <div>
        <div className="cv-kicker">{plan.checking ? 'Checking access' : plan.pro ? 'Pro studio' : 'Free studio'}</div>
        <h1>My Client Rooms</h1>
        <p>{plan.pro ? 'Unlimited live rooms · Up to 25 images per room · Custom watermarks & unlocked .ZIP delivery' :
          'One free live room with up to 3 images. Share a private link and a separate PIN.'}</p>
      </div>
      <button className="cv-btn primary" disabled={plan.checking || loading} onClick={create}><Plus/>Create Client Room</button>
    </div>
    {onboarding && <section className="cv-try">
      <h2>Test with your own image(s) or {V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ V10 Luxury Scenes</h2>
      <p>No sign-in needed. Drag &amp; drop multiple images, press <strong>Ctrl+V</strong>, or explore 6 luxury samples + V10 Vault.</p>
      <UploadZone onOpen={onTest} enablePaste={canPaste}/>
      <button type="button" className="cv-btn cv-open-sandbox-btn" onClick={onOpenSandbox}>
        <Sparkles size={15}/>Open Interactive Sample Room (6 Luxury Proofs + {V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Vault)
      </button>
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

function Workspace({ user, plan, upgrade, signIn, guideRef, test, setTest, signingIn, authError }) {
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
    setWizard({ initial: null, initialFile: test.file, initialFiles: test.files })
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
    // Google sign-in remounts the keyed Workspace. Resume only for this upload batch and account.
    setTest(active => active?.file === test.file ? { ...active, targetUid: buyer.uid, owner: buyer.uid } : active)
  }

  function closeWizard() {
    setWizard(null)
    if (test) setTest({ ...test, targetUid: null })
  }

  async function save(values) {
    try {
      const id = await saveRoom(values, wizard.initial, plan)
      if (id && (values.watermarkText || values.watermarkDensity)) {
        saveWatermarkPrefs(id, {
          watermarkText: values.watermarkText,
          watermarkDensity: values.watermarkDensity,
        })
      }
      setTest(null)
      setWizard(null)
      open(id)
    } catch (e) { throw new Error(messageFor(e)) }
  }

  const guide = <VideoGuide ref={guideRef} collapsible={loading || rooms.length > 0}
    suspended={!!(test || archive || wizard)} onTour={() => startTest()}/>

  const testSessionKey = test?.assets?.map(a => a.id).join(',') || test?.asset?.url || 'samples'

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
        onArchive={setArchive} onTest={startTest} onOpenSandbox={() => startTest()}
        canPaste={!test && !wizard && !archive}>{guide}</Dashboard>}
    {!!rooms.length && !current && <div className="cv-wrap cv-dashboard">
      <button className="cv-text" onClick={() => startTest()}><CirclePlay size={16}/>Open Interactive Sample Room (6 Luxury Proofs + {V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Vault)</button>
    </div>}
    {test && <SampleRoom key={testSessionKey} test={test} onOpen={startTest} onClose={() => setTest(null)}
      onShare={shareTest} suspended={!!wizard} waiting={waiting} notice={notice}
      onUpgrade={atLimit && !error && !offline ? upgrade : null}/>}
    {wizard && <RoomWizard initial={wizard.initial} initialFile={wizard.initialFile} initialFiles={wizard.initialFiles}
      pro={pro} onSave={save} onClose={closeWizard} onUpgrade={upgrade}/>}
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

function Studio() {
  const guideRef = useRef(null)
  const [test, setTest] = useState(null)
  const [user, setUser] = useState(() => (auth.currentUser?.isAnonymous ? null : auth.currentUser))
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const plan = useEntitlement(user)

  const localUrls = useMemo(() => {
    const urls = []
    if (test?.asset?.url && String(test.asset.url).startsWith('blob:')) urls.push(test.asset.url)
    if (Array.isArray(test?.assets)) {
      for (const a of test.assets) {
        if (a?.url && String(a.url).startsWith('blob:') && !urls.includes(a.url)) urls.push(a.url)
      }
    }
    return urls
  }, [test])

  useEffect(() => () => {
    localUrls.forEach((u) => URL.revokeObjectURL(u))
  }, [localUrls])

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
    } finally {
      setSigningIn(false)
    }
  }

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        data-testid="cv-watch-guide-btn"
        aria-controls="cv-video-guide"
        onClick={() => guideRef.current?.watch()}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-400 border border-emerald-400/45 text-emerald-200 hover:text-black text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0 whitespace-nowrap"
      >
        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
        <span className="hidden md:inline">Watch 30s Video Guide</span>
        <span className="md:hidden">30s Guide</span>
      </button>

      {user ? (
        <span
          title={user.email || user.displayName}
          className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10.5px] font-bold text-zinc-300 max-w-[140px] truncate shrink-0"
        >
          <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{user.displayName || user.email}</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={signIn}
          disabled={signingIn}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 hover:text-white text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <LogIn className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{signingIn ? 'Signing in…' : 'Sign in'}</span>
        </button>
      )}
    </div>
  )

  return (
    <V10StudioShell
      appName="V10 · Client Proofing Vault"
      appSubtitle={`Private PIN rooms · ${V10_CLEAN_CAMPAIGN_COUNT.toLocaleString()}+ Clean Luxury Scenes · Custom Watermarks & Invoice-Gated .ZIP`}
      appPath="/apps/client-vault"
      metaTitle="V10 · Client Proofing Vault | Private PIN Rooms & Invoice-Gated ZIP Delivery"
      metaDescription="Branded PIN-gated client proofing rooms with 1,366+ clean V10 luxury scenes, custom studio watermarks, draggable comment pins, 3x optical loupe, and invoice-gated unlocked .PNG/.ZIP delivery ($199 Pro / $690 White-Label)."
      ogImage="/og/og-ui-ux-vault.jpg"
      accentClass="from-amber-400 to-emerald-400"
      products={SHELL_PRODUCTS}
      entitlement={plan}
      headerActions={headerActions}
      unlockButtonLabel="Unlock Pro ($199) / White-Label ($690)"
    >
      {({ isProUnlocked, isAdmin, isSimulatingBuyer, openLicenseModal }) => {
        const effectivePlan = isSimulatingBuyer
          ? { ...plan, pro: false, isAdmin: false, source: 'trial', orderId: '' }
          : { ...plan, pro: isProUnlocked, isAdmin }

        return (
          <div className="v10-client-vault-app cv-in-shell">
            <div className="cv-surface">
              {authError && !test && <p className="cv-wrap cv-error" role="alert">{authError}</p>}
              <Workspace
                key={user?.uid || 'guest'}
                user={user}
                plan={effectivePlan}
                signIn={signIn}
                upgrade={openLicenseModal}
                guideRef={guideRef}
                test={test}
                setTest={setTest}
                signingIn={signingIn}
                authError={authError}
              />
              {!effectivePlan.pro && <footer className="cv-footer">Powered by AI Tools Pro Smart</footer>}
            </div>
          </div>
        )
      }}
    </V10StudioShell>
  )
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
  const id = params.get('room')
  if (id !== null) {
    return <div className="v10-client-vault-app"><ClientPortal key={id} id={id}/></div>
  }
  return <Studio />
}
