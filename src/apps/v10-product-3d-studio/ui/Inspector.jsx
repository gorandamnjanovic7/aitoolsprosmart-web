import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CloudUpload, Image as ImageIcon, Sun, SlidersHorizontal, Sparkles, Scan, X,
  Blend, Aperture, Grid2X2, Layers, Box, Palette, Search, ChevronDown, ChevronUp
} from 'lucide-react'
import { Section, Toggle, Reset, Slider, Color, Select, Drop, Tick } from './Controls'
import { patterns, patternPreview, artworkDefaults, presets } from '../engine/surfaces'
import { rigs, defaultStudio } from '../project'
import {
  ALL_V10_ASSETS,
  V10_CATEGORIES,
  V10_CATEGORY_META,
  V10StockMasterBadge,
  normalizeV10AssetItem,
} from '../../shared/V10AssetLibrary'

const FIRESTORE_PROJECT = 'ai-tools-pro-smart'
const LIVE_STOCK_COLLECTIONS = [
  { name: 'v8_stock_paketi', stockRoute: '/stock' },
  { name: 'v8_stock2_paketi', stockRoute: '/stock-2' },
  { name: 'v8_standard_mockups', stockRoute: '/standard-mockup' },
]

function toCloudinaryWebp(url, width = 1200) {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed || /\.(mp4|webm|mov|m4v|avi|mkv)(?:[?#].*)?$/i.test(trimmed)) return ''
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/upload/')) return trimmed
  const clean = trimmed.replace(/\/upload\/(?:f_[^/]+|q_[^/]+|w_[^/]+|c_[^/]+)(?:,[^/]+)*\//, '/upload/')
  return clean.replace('/upload/', `/upload/f_webp,q_auto:good,w_${width}/`)
}

function classifyLiveBundle(colName, f) {
  const title = f.nazivEn?.stringValue || ''
  const cat = f.kategorijaEn?.stringValue || ''
  const fmt = f.format?.stringValue || ''
  const vol = f.volTitle?.stringValue || f.volume?.stringValue || ''
  const hay = `${fmt} | ${cat} | ${title} | ${vol}`.toUpperCase()
  if (hay.includes('VIDEO AD') || hay.includes('MOTION AD') || hay.includes('.MP4') || hay.includes('.WEBM')) return null
  if (colName === 'v8_standard_mockups') {
    if (hay.includes('PLAQUE') || hay.includes('GLASS DISPLAY')) return 'glassPlaques'
    if (hay.includes('URBAN BILLBOARD') || hay.includes('MEGA-SCALE')) return 'urbanDisplays'
    if (hay.includes('BILLBOARD')) return 'billboards'
    if (hay.includes('HOSPITALITY') || hay.includes('LOUNGE')) return 'hospitalityWalls'
    if (hay.includes('WALL MOCKUP') || hay.includes('ARCHITECTURAL WALL')) return 'walls'
    if (hay.includes('DEVICE') || hay.includes('SAAS') || hay.includes('TECH') || hay.includes('HOME TECH') || hay.includes('FINTECH')) return 'saasMockups'
    if (hay.includes('NATURE') || hay.includes('ALPINE') || hay.includes('SCENIC')) return 'nature'
    if (hay.includes('SURREAL') || hay.includes('MYTHIC') || hay.includes('FANTASY')) return 'creativeAndSurreal'
    if (hay.includes('ARCHITECTURE')) return 'architecture'
    return 'walls'
  }
  if (colName === 'v8_stock2_paketi') {
    if (hay.includes('ARCHITECTURE') || hay.includes('INTERIOR') || hay.includes('REAL ESTATE')) return 'architecture'
    if (hay.includes('LANDSCAPE') || hay.includes('NATURE') || hay.includes('MACRO') || hay.includes('ALPINE')) return 'nature'
    return 'cinemaAndRelics'
  }
  if (hay.includes('WATCH') || hay.includes('HOROLOG') || hay.includes('TOURBILLON')) return 'watches'
  if (hay.includes('AUTO') || hay.includes('CARBON') || hay.includes('DRIFT') || hay.includes('SUPERCAR')) return 'automotive'
  if (hay.includes('HOME TECH') || hay.includes('LUXURY TECH') || hay.includes('SMART-HOME') || hay.includes('SAAS')) return 'saasMockups'
  if (hay.includes('YACHT') || hay.includes('JET') || hay.includes('AVIATION') || hay.includes('MARITIME')) return 'yachtsAndJets'
  if (hay.includes('GASTRONOMY') || hay.includes('CULINARY') || hay.includes('MICHELIN') || hay.includes('FOOD') || hay.includes('BEVERAGE') || hay.includes('COCKTAIL')) return 'culinary'
  if (hay.includes('HOSPITALITY') || hay.includes('BOUTIQUE HOTEL')) return 'hospitalityWalls'
  if (hay.includes('VILLA') || hay.includes('REAL ESTATE') || hay.includes('INTERIOR') || hay.includes('PENTHOUSE') || hay.includes('ARCHITECTURE')) {
    if (hay.includes('JOAILLERIE') || hay.includes('GEMSTONE') || hay.includes('DIAMOND')) return 'creativeAndSurreal'
    return 'architecture'
  }
  if (hay.includes('IMPERIAL') || hay.includes('CINEMA')) return 'cinemaAndRelics'
  if (hay.includes('NATURE') || hay.includes('ALPINE')) return 'nature'
  return 'creativeAndSurreal'
}

let cachedLiveExtras = null
let liveExtrasPromise = null

function fetchLiveStockExtras() {
  if (cachedLiveExtras) return Promise.resolve(cachedLiveExtras)
  if (liveExtrasPromise) return liveExtrasPromise
  liveExtrasPromise = (async () => {
    const byCat = Object.fromEntries(V10_CATEGORY_META.map(m => [m.key, []]))
    const existing = new Set(ALL_V10_ASSETS.map(a => a.src.toLowerCase()))
    try {
      const results = await Promise.allSettled(
        LIVE_STOCK_COLLECTIONS.map(async col => {
          const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/(default)/documents/${col.name}?pageSize=200`
          const res = await fetch(url, { signal: AbortSignal.timeout(9000) })
          if (!res.ok) return []
          const json = await res.json()
          return (json.documents || []).map(doc => ({ doc, col }))
        })
      )
      for (const r of results) {
        if (r.status !== 'fulfilled') continue
        for (const { doc, col } of r.value) {
          const f = doc.fields || {}
          if (f.published?.booleanValue === false) continue
          const catKey = classifyLiveBundle(col.name, f)
          if (!catKey || !byCat[catKey]) continue
          const docId = doc.name?.split('/').pop() || 'live'
          const title = (f.nazivEn?.stringValue || 'V10 Stock').replace(/^150MP\s+/i, '').trim()
          const bundleCategory = (f.kategorijaEn?.stringValue || '').trim()
          const cover = f.previewUrl?.stringValue || ''
          const primeri = (f.primeri?.arrayValue?.values || []).map(v => v.stringValue).filter(Boolean)
          const urls = [cover, ...primeri].filter(Boolean)
          let idx = 0
          for (const raw of urls) {
            const src = toCloudinaryWebp(raw, 1200)
            const thumb = toCloudinaryWebp(raw, 480)
            const item = normalizeV10AssetItem({
              id: `live-${catKey.slice(0, 4)}-${docId.slice(0, 10)}-${++idx}`,
              label: idx === 1 ? `${title} — Hero` : `${title} #${String(idx).padStart(2, '0')}`,
              bundle: title,
              bundleCategory,
              category: catKey,
              src,
              thumb,
              source: 'firestore-live',
              stockRoute: col.stockRoute,
              isStockVault: true,
            })
            if (!item) continue
            const k = item.src.toLowerCase()
            if (existing.has(k)) continue
            existing.add(k)
            byCat[catKey].push(item)
          }
        }
      }
    } catch {
      // Offline / blocked network: seamlessly fall back to built-in 1,396 verified assets
    }
    cachedLiveExtras = byCat
    return byCat
  })()
  return liveExtrasPromise
}

function StockThumbCard({ item, isActive, fallbackSrc, onSelect, onFailed }) {
  const [loadedSrc, setLoadedSrc] = useState('')
  const imgRef = useRef(null)
  const imgSrc = fallbackSrc ? item.src : item.thumb || item.src
  const isRemote = /^https?:\/\//i.test(imgSrc)
  const isLoaded = loadedSrc === imgSrc

  useEffect(() => {
    const el = imgRef.current
    if (!el || !el.complete) return
    if (el.naturalWidth > 0) {
      const id = window.requestAnimationFrame(() => setLoadedSrc(imgSrc))
      return () => window.cancelAnimationFrame(id)
    }
    onFailed(item)
    return undefined
  }, [imgSrc, item, onFailed])

  return (
    <button
      type="button"
      className={'v-stock-card' + (isActive ? ' active' : '') + (isLoaded ? ' loaded' : '')}
      title={`${item.label} — ${item.bundle || ''}`}
      onClick={() => onSelect?.(item)}
    >
      <img
        ref={imgRef}
        key={imgSrc}
        src={imgSrc}
        alt={item.label}
        decoding="async"
        crossOrigin={isRemote ? 'anonymous' : undefined}
        onLoad={e => {
          if (e.currentTarget.naturalWidth > 0) setLoadedSrc(imgSrc)
          else onFailed(item)
        }}
        onError={() => onFailed(item)}
      />
    </button>
  )
}

const tabs=[['art','Artwork & UV',ImageIcon],['material','Materials',Blend],['studio','Studio',Sun]]
export default function Inspector(props) {
  return <aside className="v-inspector v-dock">
    <div className="v-tabs">
      {tabs.map(([key,label,tabIcon])=>{
        const TabIcon = tabIcon
        return <button key={key} className={props.tab===key?'current':''}
          onClick={()=>props.setTab(key)} title={key==='studio'?'Studio & Variants':label}>
          <TabIcon size={16}/>{label}</button>
      })}
    </div>
    <div className="v-scroll" key={props.tab}>
      {props.tab==='art'?<Artwork {...props}/>:props.tab==='material'?<Materials {...props}/>:<Studio {...props}/>}
    </div>
  </aside>
}

const STOCK_PAGE_SIZE = 18

function Artwork({p,artKey,setArt,upload,applyCatalogArt,activeCatalogSrc,selectPart}) {
  const input=useRef()
  const [expandPatterns,setExpandPatterns]=useState(false)
  const [catKey,setCatKey]=useState('creativeAndSurreal')
  const [stockQuery,setStockQuery]=useState('')
  const [shownCount,setShownCount]=useState(STOCK_PAGE_SIZE)
  const [liveExtras,setLiveExtras]=useState(() => cachedLiveExtras)
  const [failedIds,setFailedIds]=useState(() => new Set())
  const [fallbackIds,setFallbackIds]=useState(() => new Set())

  useEffect(() => {
    let active = true
    if (!cachedLiveExtras) {
      fetchLiveStockExtras().then(res => {
        if (active && res) setLiveExtras(res)
      })
    }
    return () => { active = false }
  }, [])

  const categoriesMap = useMemo(() => {
    const out = {}
    for (const meta of V10_CATEGORY_META) {
      const base = V10_CATEGORIES[meta.key] || []
      const extra = liveExtras?.[meta.key] || []
      out[meta.key] = extra.length ? [...base, ...extra] : base
    }
    return out
  }, [liveExtras])

  const allMergedAssets = useMemo(() => {
    const seen = new Set()
    const merged = []
    for (const meta of V10_CATEGORY_META) {
      for (const item of categoriesMap[meta.key] || []) {
        const k = item.src.toLowerCase()
        if (seen.has(k)) continue
        seen.add(k)
        merged.push(item)
      }
    }
    return merged
  }, [categoriesMap])

  const stockCategories = useMemo(() => ([
    { key: 'all', label: 'ALL', count: allMergedAssets.filter(x => !failedIds.has(x.id)).length },
    ...V10_CATEGORY_META.map(m => ({
      key: m.key,
      label: m.short,
      count: (categoriesMap[m.key] || []).filter(x => !failedIds.has(x.id)).length,
    })),
  ]), [allMergedAssets, categoriesMap, failedIds])

  const filteredStock = useMemo(() => {
    const base = catKey === 'all' ? allMergedAssets : (categoriesMap[catKey] || [])
    const q = stockQuery.trim().toLowerCase()
    return base.filter(item => {
      if (!item || failedIds.has(item.id)) return false
      if (!q) return true
      const hay = `${item.label || ''} ${item.bundle || ''} ${item.bundleCategory || ''} ${item.category || ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [catKey, allMergedAssets, categoriesMap, stockQuery, failedIds])

  const handleThumbFailed = useCallback((item) => {
    if (item.thumb && item.src && item.thumb !== item.src && !fallbackIds.has(item.id)) {
      setFallbackIds(prev => {
        const next = new Set(prev)
        next.add(item.id)
        return next
      })
      return
    }
    setFailedIds(prev => {
      if (prev.has(item.id)) return prev
      const next = new Set(prev)
      next.add(item.id)
      return next
    })
  }, [fallbackIds])

  const art=p.artworks[artKey] || {...artworkDefaults,source:null,foil:false}
  const edit=delta=>setArt(artKey,{...art,...delta})
  const custom=art.source?.startsWith('data:')
  const params=[['Scale X','scaleX',.1,3],['Scale Y','scaleY',.1,3],['Offset X','offsetX',-1,1],['Offset Y','offsetY',-1,1],['Rotation','rotation',-180,180,1,'°'],['Wrap Opacity','opacity'],['Background Blend','blend']]
  return <>
    <section className="v-section v-art-start">
      {p.source && <Select label="Target mesh" options={Object.fromEntries(Object.entries(p.parts).filter(([k])=>k!=='pedestal'))} value={artKey} change={selectPart}/>}
      <input hidden type="file" ref={input} accept=".png,.jpg,.jpeg,.webp,.svg" onChange={e=>{upload(e.target.files[0]); e.target.value=''}}/>
      <Drop className="v-art-drop" onClick={()=>input.current.click()} onFiles={files=>upload(files[0])} title="Upload label / packaging design">
        {custom?<img src={art.source} alt="Uploaded label" />:<CloudUpload size={25}/>}
        <strong>{custom?'Replace label artwork':'Upload label artwork'}</strong>
        <span>PNG, JPG, WebP or SVG</span>
      </Drop>
      <div className="v-section-h">
        <h3>Pattern Presets ({patterns.length})</h3>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <button type="button" className="v-text" onClick={()=>setExpandPatterns(v=>!v)}>
            {expandPatterns ? <><ChevronUp size={12}/>Compact</> : <><ChevronDown size={12}/>All {patterns.length}</>}
          </button>
          {art.source && <button type="button" className="v-text" onClick={()=>edit({source:null})}><X size={12}/>Clear</button>}
        </div>
      </div>
      <div className={'v-presets' + (expandPatterns ? ' expanded' : '')}>
        {patterns.map(({id,name,short,defaultFoil})=><button type="button" className={art.source===id?'chosen':''} key={id} title={name} aria-label={name}
          onClick={()=>edit({source:id, foil:defaultFoil!==false, opacity:1})}>
          <div><img src={patternPreview(id)} alt="" decoding="async"/>{art.source===id&&<Tick/>}</div>
          <span>{short||name}</span>
        </button>)}
      </div>
    </section>
    <Section title={`V10 Stock Label Archive (${allMergedAssets.length.toLocaleString('en-US')})`} icon={Layers}>
      <div className="v-stock-cats">
        {stockCategories.map(({key,label,count})=>(
          <button key={key} type="button" onClick={()=>{setCatKey(key);setShownCount(STOCK_PAGE_SIZE)}}
            className={catKey===key?'active':''}>
            {label} ({count})
          </button>
        ))}
      </div>
      <div className="v-stock-search">
        <Search size={13}/>
        <input
          type="text"
          value={stockQuery}
          onChange={e=>{setStockQuery(e.target.value);setShownCount(STOCK_PAGE_SIZE)}}
          placeholder="Search stock (Watches, Gold, Home Tech, Jets...)"
          aria-label="Search V10 stock images"
        />
        {stockQuery && (
          <button type="button" aria-label="Clear stock search" onClick={()=>{setStockQuery('');setShownCount(STOCK_PAGE_SIZE)}}>
            <X size={12}/>
          </button>
        )}
      </div>
      {filteredStock.length === 0 ? (
        <div className="v-stock-empty">No matching stock scenes found.</div>
      ) : (
        <div className="v-stock-grid">
          {filteredStock.slice(0, shownCount).map(item => (
            <StockThumbCard
              key={item.id}
              item={item}
              isActive={activeCatalogSrc === item.src}
              fallbackSrc={fallbackIds.has(item.id)}
              onSelect={applyCatalogArt}
              onFailed={handleThumbFailed}
            />
          ))}
        </div>
      )}
      {filteredStock.length > shownCount && (
        <button type="button" className="v-btn full" style={{marginTop:'8px',fontSize:'11px'}}
          onClick={()=>setShownCount(c=>c+STOCK_PAGE_SIZE)}>
          Load More ({filteredStock.length-shownCount} more)
        </button>
      )}
      {activeCatalogSrc && (
        <div style={{marginTop:'8px'}}>
          <V10StockMasterBadge src={activeCatalogSrc} compact />
        </div>
      )}
    </Section>
    <Section title="UV Transform" icon={Scan} extra={<Reset name="UV transform" onClick={()=>edit(Object.fromEntries(params.map(([,id])=>[id,artworkDefaults[id]])))}/>}>
      {params.map(([label,id,min,max,step,unit])=><Slider key={id} label={label} value={art[id]} min={min} max={max} step={step} unit={unit} percent={min==null} change={v=>edit({[id]:v})}/>)}
    </Section>
    <Section title="Foil & Emboss" icon={Sparkles} extra={<Reset name="foil and emboss" onClick={()=>edit({foil:true,emboss:.35,foilColor:'#ffcb73'})}/>}>
      <Toggle label="Metallic Foil Stamping" checked={art.foil} change={foil=>edit({foil})}/>
      {art.foil && <Color label="Foil Color" value={art.foilColor||'#ffcb73'} change={foilColor=>edit({foilColor})}/>}
      <Slider label="3D Emboss Relief" value={art.emboss} percent change={emboss=>edit({emboss})}/>
    </Section>
  </>
}

function Materials({p,selectPart,patch}) {
  const mat=p.surfaces[p.target]
  const edit=delta=>patch({surfaces:{...p.surfaces,[p.target]:{...mat,...delta}}},'material-'+p.target)
  const fields=[['Metalness','metalness'],['Roughness','roughness'],['Clearcoat','clearcoat'],['Coat Roughness','clearcoatRoughness'],['Glass Transmission','transmission'],['Refraction IOR','ior',1,2.33],['Micro-grain','grain']]
  return <>
    <Section icon={Box} title="Target Part">
      <Select options={p.parts} value={p.target} change={selectPart}/>
    </Section>
    <Section title="Material Presets" icon={Grid2X2}>
      <div className="v-materials">
        {presets.map(({id,name,color},i)=><button key={id} title={name} onClick={()=>edit(presets[i])}
          className={id===mat.id?'chosen':''} aria-label={name}>
          <i className={'mat-'+id} style={{'--metal':color}}/>{id===mat.id && <Tick/>}
          <span>{['24K Gold','Rose Gold','Titanium','Obsidian','Crystal','Amber','Frosted','Carton','Porcelain'][i]}</span>
        </button>)}
      </div>
    </Section>
    <Section title="Surface Properties" icon={SlidersHorizontal} extra={<Reset name="surface" onClick={()=>edit(p.variants[p.active].surfaces[p.target])}/>}>
      <Color label="Base Color" value={mat.color} change={color=>edit({color,...(mat.id==='decal'?{id:'paper'}:{})})}/>
      {fields.map(([label,id,min,max])=><Slider key={id} label={label} value={mat[id]} min={min} max={max} change={v=>edit({[id]:v})}/>)}
    </Section>
  </>
}
function Studio({p,setStudio,openVariants}) {
  const s=p.studio
  const fields=[['Key Light Azimuth','azimuth',0,360,1,'°'],['Key Light Intensity','power',0,8,.1],['Rim Light Power','rimPower',0,10,.1],['Ambient Fill','fill',0,3]]
  return <>
    <Section title="Lighting Rig" icon={Sun} extra={<Reset name="lighting" onClick={()=>setStudio(rigs[0])}/>}>
      <Select value={s.name} options={Object.fromEntries(rigs.map(r=>[r.name,r.name]))} change={name=>setStudio({...rigs.find(r=>r.name===name),transparent:false,gradient:true})}/>
      {fields.map(([label,id,min,max,step,unit])=><Slider key={id} label={label} value={s[id]} min={min} max={max} step={step} unit={unit} change={v=>setStudio({[id]:v})}/>)}
      <Color label="Rim Light Color" value={s.rim} change={rim=>setStudio({rim})}/>
    </Section>
    <Section title="Background" icon={Layers}>
      <Toggle label="Transparent Background" checked={s.transparent} change={transparent=>setStudio({transparent})}/>
      {!s.transparent && <>
        <Toggle label="Gradient" checked={s.gradient} change={gradient=>setStudio({gradient})}/>
        <Color label="Background Color" value={s.bg} change={bg=>setStudio({bg})}/>
        {s.gradient && <Color label="Center Color" value={s.glow} change={glow=>setStudio({glow})}/>}
      </>}
    </Section>
    <Section icon={Aperture} title="Camera & Stage" extra={<Reset name="camera and stage" onClick={()=>setStudio({focal:defaultStudio.focal,pedestal:'marble',spin:false,speed:4})}/>}>
      <Select label="Pedestal" value={s.pedestal} options={{marble:'Dark Marble Cylinder',metal:'Brushed Metal Plinth',shadow:'Floating Shadow',hidden:'Hidden'}} change={pedestal=>setStudio({pedestal})}/>
      <Slider label="Focal Length" min={24} max={85} step={1} unit="mm" value={s.focal} change={focal=>setStudio({focal})}/>
      <Toggle label="Turntable Auto-Spin" checked={s.spin} change={spin=>setStudio({spin})}/>
      <Slider label="Speed (rpm)" min={1} max={16} step={1} value={s.speed} change={speed=>setStudio({speed})}/>
    </Section>
    <Section icon={Palette} title="Colorway Variants">
      <button className="v-btn full" onClick={openVariants}>Manage variants · {p.variants.length} / 4</button>
    </Section>
  </>
}
