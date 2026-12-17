import { useState, useEffect, useRef } from 'react'
import { Box, Crown, Check, ChevronRight, Download, FileJson, Film, Image, LockKeyhole, Monitor, Pencil, Plus, Store, Trash2 } from 'lucide-react'
import { Dialog, IconButton, Toggle } from './Controls'
import { ColorSwatch } from './Docks'
import { tiers, agencyConfig } from '../agencyConfig'
import { releaseCopy } from '../engine/studio'
import { mountConfigurator } from '../exports/viewer'
import '../exports/viewer.css'

export function Licenses({close,checkout}) {
  return <Dialog title="Enterprise Licensing" description="One-time licenses for studios and agencies." close={close} className="v-wide">
    <div className="v-tiers">
      {tiers.map(t=><section key={t.paketId}>
        <Crown size={22}/><h3>{t.name}</h3>
        <strong>${t.price.toLocaleString('en-US')}</strong>
        {t.features.map(feature=><div key={feature}><Check size={15}/>{feature}</div>)}
        {checkout ? <button className="v-btn gold" onClick={()=>checkout({...t})}>Choose license <ChevronRight size={16}/></button>
        : <a className="v-btn gold" href={'mailto:'+agencyConfig.supportEmail+'?subject='+encodeURIComponent('License inquiry — '+t.name)+'&body='+encodeURIComponent('Please send checkout details for '+t.name+' ($'+t.price+' USD).')}>Request license <ChevronRight size={16}/></a>}
      </section>)}
    </div>
    {!checkout && <p>Contact {agencyConfig.supportEmail} for purchase and activation.</p>}
  </Dialog>
}
export function ExportHub({close,pro,run,open,isPhoto3D}) {
  const [preview,setPreview]=useState(false)
  const [videoMotion,setVideoMotion]=useState(isPhoto3D?'pendulum':'spin')
  const ultra=pro||preview
  const items=[
    [Image,'Export Studio PNG Render',ultra?'3840 × 2160 · 4K Ultra HD · Clean':'1280 × 720 · Demo preview','png'],
    [Film,videoMotion==='pendulum'?'Record Front-Arc Showcase Video':'Record 360° Turntable', (pro?'1920 × 1080':'1280 × 720 preview')+' · WebM · 60 fps · 360 frames','video'],
    [Box,'Export 3D Model','Binary GLB · Embedded materials and maps','glb',!pro],
    [Store,'Preview Live Storefront','Interactive 3D product page and colorways','preview'],
    [Monitor,'Export Client Embed Package','Standalone HTML, React component and GLBs','widget',!pro],
    [FileJson,'Save Project','Editable JSON including local assets','save'],
  ]
  return <Dialog title="Export Studio" close={close} description={pro?'Commercial outputs unlocked':'Demo mode · Preview your work before licensing'}>
    <div className="v-motion-switch">
      <span>Video Motion Path</span>
      <div>
        <button type="button" className={videoMotion==='spin'?'chosen':''} onClick={()=>setVideoMotion('spin')}>360° Full Spin</button>
        <button type="button" className={videoMotion==='pendulum'?'chosen':''} onClick={()=>setVideoMotion('pendulum')}>Front-Arc Pendulum</button>
      </div>
    </div>
    <div className="v-export-list">
      {items.map(([itemIcon,label,desc,id,locked])=>{
        const ItemIcon = itemIcon
        return <button key={id} onClick={()=>locked?open('license'):id==='preview'?open('preview'):run(id,preview,videoMotion)}>
          <ItemIcon size={20}/><span><b>{label}</b><small>{desc}</small></span>
          {locked?<LockKeyhole size={15}/>:id==='preview'?<ChevronRight size={16}/>:<Download size={16}/>}
        </button>
      })}
    </div>
    {!pro && <Toggle label="Preview Pro Output (4K PNG)" checked={preview} change={setPreview}/>}
  </Dialog>
}
export function Progress({job,videoPreview}) {
  return <Dialog title={job.title}>
    {job.cancel && <canvas className="v-record-preview" width="320" height="180" ref={videoPreview}/>}
    <div className={'v-progress '+(job.percent===undefined?'pending':'')}><i style={{width:(job.percent??35)+'%'}}/></div>
    <div className="v-line">{job.percent!==undefined?<span>{job.percent}%</span>:<span>Preparing output…</span>}
      {job.cancel && <button className="v-text" onClick={job.cancel}>Cancel</button>}
    </div>
  </Dialog>
}

export function Storefront({p,variants,engine,close,open,pro,run}) {
  const node=useRef()
  useEffect(()=>mountConfigurator(node.current,{product:p.product,variants,activeIndex:p.active,
    load:engine.current.buildGroup,disposeModel:releaseCopy}),[engine,p.active,p.product,variants])
  return <Dialog title="Live Storefront Preview" close={close} className="v-preview">
    <div className="v10-3d-studio-app v10-shop-container"><div className="v10-shop" ref={node}/></div>
    <div className="v-modal-actions">
      <button className="v-btn" onClick={()=>open('specs')}><Pencil size={14}/>Edit product details</button>
      <button className="v-btn gold" onClick={()=>pro?run('widget'):open('license')}><Download size={15}/>Export client embed package</button>
    </div>
  </Dialog>
}

export function ProductDetails({p,patch,open}) {
  const [info,set]=useState(p.product)
  return <Dialog title="Storefront Details" close={()=>open('preview')}>
    <form onSubmit={e=>{e.preventDefault();patch({product:info});open('preview')}}>
      {Object.entries({name:'Product name',price:'Price',description:'Description',specs:'Product specifications'}).map(([key,label])=>
        <label key={key} className="v-field">{label}
          {['description','specs'].includes(key)?<textarea value={info[key]} onChange={e=>set({...info,[key]:e.target.value})}/>
            :<input required value={info[key]} onChange={e=>set({...info,[key]:e.target.value})}/>}
        </label>)}
      <button className="v-btn gold full">Save details</button>
    </form>
  </Dialog>
}

export function Variants({p,patch,close,saveVariant,activate}) {
  function remove(i) {
    const variants=p.variants.filter((_,idx)=>idx!==i)
    const active=Math.max(0,p.active-(i<=p.active?1:0))
    patch({variants,active,...(p.active===i?{surfaces:variants[active].surfaces,artworks:variants[active].artworks}:{})})
  }
  return <Dialog title="Colorway Variants" description="Save up to four finishes for your storefront." close={close}>
    {p.variants.map((item,i)=>
      <div className={'v-variant-row '+(p.active===i?'chosen':'')} key={i}>
        <button onClick={()=>activate(i)} aria-label={'Switch to '+item.name}><ColorSwatch colors={item.colors}/></button>
        <input aria-label={'Variant '+(i+1)+' name'} maxLength={48} value={item.name} onChange={e=>patch({variants:p.variants.map((v,j)=>j===i?{...v,name:e.target.value}:v)},'variant-name'+i)}/>
        <IconButton title="Apply variant" icon={Check} onClick={()=>activate(i)}/>
        <IconButton title="Delete variant" icon={Trash2} disabled={p.variants.length===1} onClick={()=>remove(i)}/>
      </div>)}
    <div className="v-modal-actions">
      <button className="v-btn" onClick={saveVariant} disabled={p.variants.length>=4}><Plus size={15}/>Save current as variant</button>
      <button className="v-btn gold" onClick={close}>Done</button>
    </div>
  </Dialog>
}
