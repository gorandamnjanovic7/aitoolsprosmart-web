import { useRef, useState } from 'react'
import {
  CloudUpload, Image as ImageIcon, Sun, SlidersHorizontal, Sparkles, Scan, X,
  Blend, Aperture, Grid2X2, Layers, Box, Palette
} from 'lucide-react'
import { Section, Toggle, Reset, Slider, Color, Select, Drop, Tick, IconButton } from './Controls'
import { patterns, patternPreview, artworkDefaults, presets } from '../engine/surfaces'
import { rigs, defaultStudio } from '../project'
import { V10_CATEGORIES, V10StockMasterBadge } from '../../shared/V10AssetLibrary'

const STUDIO3D_CATS = [
  ['watches', 'Watches'],
  ['automotive', 'Auto'],
  ['creativeAndSurreal', 'Obsidian & Gold'],
  ['culinary', 'Culinary'],
  ['architecture', 'Architecture'],
  ['glassPlaques', 'Plaques'],
]

const tabs=[['art','Artwork & UV',ImageIcon],['material','Materials',Blend],['studio','Studio',Sun]]
export default function Inspector(props) {
  return <aside className="v-inspector v-dock">
    <div className="v-tabs">
      {tabs.map(([key,label,Icon])=><button key={key} className={props.tab===key?'current':''}
        onClick={()=>props.setTab(key)} title={key==='studio'?'Studio & Variants':label}>
        <Icon size={16}/>{label}</button>)}
    </div>
    <div className="v-scroll" key={props.tab}>
      {props.tab==='art'?<Artwork {...props}/>:props.tab==='material'?<Materials {...props}/>:<Studio {...props}/>}
    </div>
  </aside>
}

function Artwork({p,artKey,setArt,upload,applyCatalogArt,activeCatalogSrc,selectPart}) {
  const input=useRef()
  const [catKey,setCatKey]=useState('creativeAndSurreal')
  const [shownCount,setShownCount]=useState(6)
  const catalogList=V10_CATEGORIES[catKey]||[]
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
        <h3>Pattern Presets</h3>
        {art.source && <button className="v-text" onClick={()=>edit({source:null})}><X size={12}/>Clear</button>}
      </div>
      <div className="v-presets">
        {patterns.map(({id,name},index)=><button className={art.source===id?'chosen':''} key={id} title={name} aria-label={name}
          onClick={()=>edit({source:id, foil:id!=='satin',opacity:1})}>
          <div><img src={patternPreview(id)} alt=""/>{art.source===id&&<Tick/>}</div>
          <span>{['Gold Wave','Geo Grid','Satin'][index]}</span>
        </button>)}
      </div>
    </section>
    <Section title="V10 /stock Label Archive" icon={Layers}>
      <div style={{display:'flex',flexWrap:'wrap',gap:'4px',marginBottom:'8px'}}>
        {STUDIO3D_CATS.map(([k,lbl])=>(
          <button key={k} type="button" onClick={()=>{setCatKey(k);setShownCount(6)}}
            style={{padding:'3px 7px',fontSize:'10px',fontWeight:700,borderRadius:'6px',cursor:'pointer',
              background:catKey===k?'#f59e0b':'rgba(255,255,255,0.06)',
              color:catKey===k?'#090b10':'#d4d4d8',
              border:'1px solid rgba(255,255,255,0.12)'}}>
            {lbl} ({(V10_CATEGORIES[k]||[]).length})
          </button>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'6px'}}>
        {catalogList.slice(0,shownCount).map(item=>(
          <button key={item.id} type="button" title={`${item.label} — ${item.bundle}`}
            onClick={()=>applyCatalogArt && applyCatalogArt(item)}
            style={{padding:0,overflow:'hidden',borderRadius:'6px',cursor:'pointer',background:'#090b10',
              border:activeCatalogSrc===item.src?'2px solid #f59e0b':'1px solid rgba(255,255,255,0.14)'}}>
            <img src={item.thumb||item.src} alt={item.label} loading="lazy" style={{width:'100%',height:'46px',objectFit:'cover',display:'block'}}/>
          </button>
        ))}
      </div>
      {catalogList.length>shownCount && (
        <button type="button" className="v-btn full" style={{marginTop:'8px',fontSize:'11px'}}
          onClick={()=>setShownCount(c=>c+12)}>
          Load More ({catalogList.length-shownCount} more)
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
