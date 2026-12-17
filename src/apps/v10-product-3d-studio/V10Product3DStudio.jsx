import { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft, ChevronDown, CircleHelp, Crown, Download, Eye, FolderOpen, Home,
  Orbit, Pencil, Redo2, Save, Undo2, Upload, X
} from 'lucide-react'
import '@fontsource-variable/inter'
import { agencyConfig } from './agencyConfig'
import { createStudio, releaseCopy } from './engine/studio'
import { createProduct, importProduct } from './engine/models'
import { artworkDefaults } from './engine/surfaces'
import { newProject, products, variant, fileData, readProject, saveFile } from './project'
import { normalizeV10AssetUrl } from '../shared/V10AssetLibrary'
import Inspector from './ui/Inspector'
import { Library, HUD, Colorways, drawGizmo } from './ui/Docks'
import { IconButton, Dialog } from './ui/Controls'
import { ExportHub, Progress, Variants, Storefront, ProductDetails, Licenses } from './ui/Dialogs'
import { PhotoHeroDialog, AiPhotoToGlbDialog } from './ui/ZeroGlbDialogs'
import './studio.css'
import './inspector.css'
import './overlays.css'

function Mark(){
  return <svg className="v-mark" width="34" height="36" viewBox="0 0 42 42" fill="currentColor" fillRule="evenodd" aria-hidden>
    <path d="M21 1 39 11 21 21 3 11ZM10.5 11 21 16.8 31.5 11 21 5.2ZM3 14l16 9v18L3 32Zm4 6.5v9.2l8 4.5v-9.3ZM39 14l-16 9v18l16-9zm-4 6.5v9.2l-8 4.5v-9.3Z"/>
  </svg>
}

export function V10Product3DStudio({
  isProUnlocked=false,isAdmin=false,whiteLabelMode=agencyConfig.whiteLabelMode,onRequestCheckout,onNavigatePrevApp,onNavigateHome,
}) {
  const pro=isProUnlocked||whiteLabelMode
  const canvas=useRef(),engine=useRef(),gizmoRef=useRef(),importRef=useRef(),loadRef=useRef(),notifyTimer=useRef(),pending=useRef()
  const [p,setProject]=useState(()=>{
    pending.current=createProduct('perfume')
    return newProject(products[0],pending.current)
  })
  const history=useRef({past:[],future:[]})
  const videoPreview=useRef()
  const [tab,setTab]=useState('art'), [modal,open]=useState(''), [view,setView]=useState('Perspective')
  const [focus,setFocus]=useState(false), [menu,setMenu]=useState(false), [help,setHelp]=useState(false)
  const [job,setJob]=useState(), [toast,setToast]=useState(''), [stats,setStats]=useState(), [mobile,setMobile]=useState('')
  const [failure,setFailure]=useState(''), [rendered,setRendered]=useState(false)
  const [activeCatalogSrc,setActiveCatalogSrc]=useState('')
  const artKey=p.source?(p.target==='pedestal'?Object.keys(p.parts)[0]:p.target):'label'
  function notify(message){
    clearTimeout(notifyTimer.current)
    setToast(message)
    notifyTimer.current=setTimeout(()=>setToast(''),3900)
  }
  const errorRef = useRef()
  const error = e => { if (e?.name !== 'AbortError') notify(e?.message || 'Something went wrong. Please try again.') }
  useEffect(() => { errorRef.current = error })
  function patch(delta,key) {
    const h=history.current
    const time=performance.now()
    if(!key || key!==h.key || time-h.time>500) {
      h.past.push(p)
      if(h.past.length>60) h.past.shift()
    }
    h.key=key
    h.time=time
    h.future=[]
    setProject({...p,...delta})
  }
  function travel(back=true){
    const h=history.current
    const [from,to]=back?[h.past,h.future]:[h.future,h.past]
    if(from.length){to.push(p); setProject(from.pop()); h.key=null}
  }
  function setStudio(delta){patch({studio:{...p.studio,...delta}},'studio-'+Object.keys(delta)[0])}
  function selectPart(target){
    setProject(v=>({...v,target}))
    setTab(t=>target==='label' || (target.startsWith('custom') && t==='art') ? 'art':'material')
  }
  function activate(i){
    if(p.active===i) return
    const picked=p.variants[i]
    patch({variants:liveVariants(),active:i,surfaces:picked.surfaces,artworks:picked.artworks})
  }
  function current(name) {return variant(name,p.surfaces,p.artworks)}
  function liveVariants(){return p.variants.map((v,i)=>i===p.active?current(v.name):v)}
  function saveVariant(){
    if(p.variants.length>=4) return open('variants')
    patch({variants:[...p.variants,current('Custom '+(p.variants.length+1))],active:p.variants.length})
    open('variants')
  }
  function setArt(key,art) {
    patch({artworks:{...p.artworks,[key]:art},target:key,hidden:p.hidden.includes(key)?p.hidden.filter(v=>v!==key):p.hidden},'artwork')
  }
  async function upload(file) {
    if(!file) return
    try {
      const source=await fileData(file)
      setActiveCatalogSrc('')
      setArt(artKey,{...artworkDefaults,source,foil:false,emboss:0})
      setTab('art')
    } catch(e) {error(e)}
  }
  async function applyCatalogArt(item) {
    const primaryUrl = normalizeV10AssetUrl(item?.src)
    const fallbackUrl = normalizeV10AssetUrl(item?.thumb)
    const candidates = [...new Set([primaryUrl, fallbackUrl].filter(Boolean))]
    if (!candidates.length) return

    const loadImageDirect = (url) => new Promise((resolve, reject) => {
      const el = new Image()
      if (/^https?:\/\//i.test(url)) el.crossOrigin = 'anonymous'
      el.onload = () => (el.naturalWidth > 0 ? resolve(el) : reject(new Error('Empty image')))
      el.onerror = () => reject(new Error('Direct load failed'))
      el.src = url
    })

    const loadImageViaFetch = async (url) => {
      const res = await fetch(url, { mode: 'cors', cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      try {
        return await new Promise((resolve, reject) => {
          const el = new Image()
          el.onload = () => (el.naturalWidth > 0 ? resolve(el) : reject(new Error('Empty blob image')))
          el.onerror = () => reject(new Error('Blob decode failed'))
          el.src = objectUrl
        })
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }

    try {
      let img = null
      for (const url of candidates) {
        try {
          img = await loadImageDirect(url)
          break
        } catch {
          try {
            img = await loadImageViaFetch(url)
            break
          } catch {
            // Try next candidate URL
          }
        }
      }
      if (!img) throw new Error('Could not load V10 texture image')

      const maxDim = 1536
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
      const c = document.createElement('canvas')
      c.width = Math.max(64, Math.round((img.naturalWidth || 512) * scale))
      c.height = Math.max(64, Math.round((img.naturalHeight || 512) * scale))
      const ctx = c.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, c.width, c.height)
      const dataUrl = c.toDataURL('image/jpeg', 0.94)
      setActiveCatalogSrc(primaryUrl || fallbackUrl)
      setArt(artKey, { ...artworkDefaults, source: dataUrl, foil: false, emboss: 0.12 })
      setTab('art')
      notify(`Applied "${item.label}" to 3D product surface`)
    } catch (e) { error(e) }
  }
  function replace(project,group) {
    history.current={past:[],future:[]}
    pending.current=group
    setProject(project)
    setTab('art')
    setMobile('')
  }
  function changeModel(id) {
    if(id===p.product.id) return
    const group=createProduct(id)
    const next=newProject(products.find(item=>item.id===id),group)
    replace({...next,studio:p.studio,name:p.name}, group)
  }
  async function loadFiles(files){
    if(!files?.length) return
    try {
      if(files[0].name.toLowerCase().endsWith('.json')){
        const {project,group}=await readProject(files[0])
        replace(project,group)
        notify('Project loaded')
      } else if(files.some(f=>/\.(glb|gltf)$/i.test(f.name))) {
        const {source,group}=await importProduct(files)
        const model={id:'custom',name:source.name.replace(/\.[^.]+$/,''),description:'Explore the design in 3D.',specs:'',price:''}
        replace(newProject(model,group,source),group)
        notify('Model imported')
      } else await upload(files[0])
    } catch(e){error(e)}
  }

  function save(){
    const variants=liveVariants()
    const activeVariant=variants[p.active]
    const snapshot={
      ...p,
      variants,
      surfaces:activeVariant?.surfaces||p.surfaces,
      artworks:activeVariant?.artworks||p.artworks,
      pose:engine.current?.pose(),
    }
    const blob=new Blob([JSON.stringify(snapshot)],{type:'application/json'})
    const filename=(p.name||'project').replace(/[\\/:*?"<>|]+/g,'-').trim()||'project'
    saveFile(blob,filename+'.json')
  }
  function applyPhotoHero({ group, spec }) {
    const model = {
      id: 'photo3d',
      name: spec.name || '2D Product Hero',
      description: 'Client-side 3D beveled silhouette hero with luminance relief lighting.',
      specs: `Depth ${Number(spec.depth || 0.28).toFixed(2)} · ${spec.rimFinish} rim`,
      price: '',
    }
    replace(newProject(model, group, spec), group)
    setTab('material')
    open('')
    notify('2D Photo extruded into 3D Studio Hero')
  }

  async function run(id,preview=false,motion='spin'){
    open('')
    if(id==='save') return save()
    if(!pro && (id==='widget'||id==='glb')) return open('license')
    const title=({png:'Rendering PNG',video:motion==='pendulum'?'Recording front-arc showcase':'Recording 360° turntable',glb:'Preparing 3D model',widget:'Building storefront package'})[id]
    const cancel=new AbortController()
    setJob({title,cancel:id==='video'?()=>cancel.abort():null})
    const onProgress=(percent,status)=>setJob(old=>old && {...old,percent,title:status||title})
    try {
      await new Promise(resolve=>setTimeout(resolve,65))
      if(id==='png'||id==='video') {
        const video=id==='video'
        const blob=await engine.current.capture({pro:pro||(!video&&preview), video, motion, onProgress,signal:cancel.signal,preview:videoPreview})
        saveFile(blob,p.product.name+(video?(motion==='pendulum'?'-showcase.webm':'-360.webm'):'.png'))
      } else {
        const {downloadGLB,downloadWidget}=await import('./exports/index')
        if(id==='glb') {
          const group=await engine.current.buildGroup(p)
          try{await downloadGLB(group,p.product.name)}finally{releaseCopy(group)}
        } else await downloadWidget({variants:liveVariants(),activeIndex:p.active,buildGroup:engine.current.buildGroup,product:p.product,onProgress})
      }
      notify('Export ready')
    } catch(e){error(e)}finally{setJob(null)}
  }

  useEffect(()=>{
    let first=true
    try {
      engine.current=createStudio(canvas.current,{
        onSelect:selectPart,onView:setView,onError:e=>errorRef.current?.(e),onStats:setStats,
        onRender:(camera,zoom)=>{
          drawGizmo(gizmoRef.current,camera,zoom)
          if(first) { setRendered(true); first=false }
        },
      })
    } catch(e) {setFailure('WebGL 2 is unavailable. Enable hardware acceleration and reload.'); console.error(e)}
    return ()=>{engine.current?.dispose();clearTimeout(notifyTimer.current)}
  },[])
  useEffect(()=>{
    engine.current?.update(p,pending.current)
  },[p])
  useEffect(()=>{
    function keydown(e){
      if(job || modal || e.target.closest('input,select,textarea')) return
      if(e.key==='Escape'){setFocus(false);setMenu(false);setMobile('');setHelp(false)}
      if(e.ctrlKey||e.metaKey) {
        const key=e.key.toLowerCase()
        if(['z','y','s','o'].includes(key))e.preventDefault()
        if(key==='z'||key==='y') travel(key==='z'&&!e.shiftKey)
        if(key==='s') save()
        if(key==='o') loadRef.current.click()
      }
    }
    document.addEventListener('keydown',keydown)
    return ()=>document.removeEventListener('keydown',keydown)
  })
  function step(i) {
    if(i===3){open('export');return}
    setTab(['art','art','studio'][i])
    setMobile(i===0?'left':'right')
    if(i===0)importRef.current.focus()
    if(i===1) selectPart(artKey)
  }
  const close=()=>open('')
  const common={p,patch,selectPart}
  return <div className={'v10-3d-studio-app v-root '+(focus?'v-focus ':'')+(mobile?'show-'+mobile:'')} style={{'--gold':agencyConfig.accentColor}}
    onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();loadFiles([...e.dataTransfer.files])}}
    onClick={e=>{if(!e.target.closest('.v-project'))setMenu(false)}}>
    <input hidden ref={importRef} type="file" multiple accept=".glb,.gltf,.bin,.jpg,.jpeg,.png,.webp" onChange={e=>{loadFiles([...e.target.files]);e.target.value=''}}/>
    <input hidden ref={loadRef} type="file" accept=".json" onChange={e=>{loadFiles([...e.target.files]);e.target.value=''}}/>
    <header className="v-header">
      {onNavigatePrevApp&&<IconButton icon={ArrowLeft} title="Previous app" onClick={onNavigatePrevApp}/>}
      {onNavigateHome&&<IconButton icon={Home} title="Home" onClick={onNavigateHome}/>}
      <div className="v-brand"><Mark/>{(!whiteLabelMode||agencyConfig.brandName!=='V10')&&<strong>{agencyConfig.brandName}</strong>}<span>3D Product Studio</span></div>
      <div className="v-project">
        <button onClick={()=>setMenu(!menu)} title="Project menu"><span>{p.name}</span><ChevronDown size={14}/></button>
        {menu&&<div className="v-menu" onClick={()=>setMenu(false)}>
          <button onClick={()=>open('rename')}><Pencil size={15}/>Rename project</button>
          <button onClick={save}><Save size={15}/>Save project <small>Ctrl S</small></button>
          <button onClick={()=>loadRef.current.click()}><FolderOpen size={15}/>Open project <small>Ctrl O</small></button>
          <button onClick={()=>importRef.current.click()}><Upload size={15}/>Import .GLB / .GLTF</button>
        </div>}
      </div>
      <div className="v-history">
        <IconButton icon={Undo2} title="Undo" onClick={()=>travel()} disabled={!history.current.past.length}/>
        <IconButton icon={Redo2} title="Redo" onClick={()=>travel(false)} disabled={!history.current.future.length}/>
      </div>
      <div className="v-spacer"/>
      <button className={'v-link '+(help?'active':'')} onClick={()=>setHelp(!help)} title="How it works"><CircleHelp size={16}/><span>How it works</span></button>
      {!whiteLabelMode&&<button className="v-link v-license" onClick={()=>open('license')} title="Licensing"><Crown size={16}/><span>Licensing</span></button>}
      <button className="v-btn v-preview-button" onClick={()=>open('preview')} title="Preview live e-commerce storefront widget"><Eye size={16}/><span>Preview</span></button>
      <button className="v-btn gold v-export-button" onClick={()=>open('export')}><Download size={16}/>Export<ChevronDown size={14}/></button>
    </header>
    {help&&<div className="v-help">
      {['Choose a product or import GLB','Upload artwork and set foil or glass','Save colorways and adjust lighting','Export a render, video or widget'].map((name,i)=>
        <button key={name} onClick={()=>step(i)}><b>{i+1}</b>{name}</button>)}
      <IconButton title="Dismiss guide" icon={X} onClick={()=>setHelp(false)}/>
    </div>}
    <main className="v-workspace">
      {mobile&&<button className="v-scrim" title="Close panel" onClick={()=>setMobile('')}/>}
      <Library {...common} changeModel={changeModel} importFiles={loadFiles} importRef={importRef} openPhotoHero={()=>open('photo-hero')} openAiGlb={()=>open('ai-glb')}/>
      <div className="v-center">
        <div className={'v-viewport '+(p.studio.transparent?'v-transparent':'')}>
          <canvas ref={canvas} aria-label="Interactive product viewport" />
          <HUD {...{p,setStudio,view,engine,focus,gizmoRef}} toggleFocus={()=>{setFocus(!focus);setMobile('')}} openMobile={setMobile}/>
          {!rendered && <div className="v-loading">{failure||'Preparing studio…'}</div>}
        </div>
        <Colorways p={{...p,variants:liveVariants()}} {...{activate,saveVariant}} openVariants={()=>open('variants')}/>
      </div>
      <Inspector {...common} {...{tab,setTab,artKey,setArt,upload,applyCatalogArt,activeCatalogSrc,setStudio}} openVariants={()=>open('variants')}/>
    </main>
    <footer className="v-status">
      <span className="v-status-live"><i/>{rendered?'Engine ready':'Initializing'}</span>
      {stats&&<><span>{stats.meshes} meshes</span><span>{stats.triangles.toLocaleString('en-US')} triangles</span></>}
      <div className="v-spacer"/><div className="v-gestures"><Orbit size={13}/>Drag to orbit<i/>Right-drag to pan<i/>Scroll to zoom</div>
      <div className="v-spacer"/><span>WebGL 2.0</span><span>{pro?'Pro':'Demo'} mode</span>
    </footer>
    {toast&&<div role="status" className="v-toast">{toast}</div>}
    {modal==='license'&&!whiteLabelMode&&<Licenses close={close} checkout={onRequestCheckout ? tier=>{close();onRequestCheckout(tier)}:undefined}/>}
    {modal==='export'&&<ExportHub {...{close,pro,run,open}} isPhoto3D={p.product.id==='photo3d'}/>}
    {modal==='photo-hero'&&<PhotoHeroDialog close={close} initialSource={p.product.id==='photo3d'?p.source:null} onApply={applyPhotoHero}/>}
    {modal==='ai-glb'&&<AiPhotoToGlbDialog close={close} pro={pro} isAdmin={isAdmin} checkout={onRequestCheckout ? tier=>{close();onRequestCheckout(tier)}:undefined} onLoadGlbFile={async file=>{close();await loadFiles([file])}} onSwitchToPhotoHero={()=>open('photo-hero')}/>}
    {modal==='preview'&&<Storefront {...{p,engine,close,open,pro,run}} variants={liveVariants()}/>}
    {modal==='specs'&&<ProductDetails {...{p,patch,open}}/>}
    {modal==='variants'&&<Variants {...{p,patch,close,saveVariant,activate}}/>}
    {modal==='rename'&&<Dialog title="Rename Project" close={close}><form onSubmit={e=>{e.preventDefault();patch({name:e.target.elements.project.value.trim()||'Untitled Project'});close()}}>
      <label className="v-field">Project name<input name="project" defaultValue={p.name} maxLength={80} required autoFocus/></label><button className="v-btn gold full">Save name</button>
    </form></Dialog>}
    {job&&<Progress job={job} videoPreview={videoPreview}/>}
  </div>
}
export default V10Product3DStudio
