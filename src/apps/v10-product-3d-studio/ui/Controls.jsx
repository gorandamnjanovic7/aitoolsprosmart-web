import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronRight, RotateCcw, X } from 'lucide-react'

export function IconButton({icon, title, size=16, className='', active, ...props}) {
  const Icon = icon
  return <button aria-label={title} title={title} className={'v-icon '+(active?'active ':'')+className} {...props}><Icon size={size}/></button>
}

export function Section({icon,title,children,extra,fold=false,className=''}) {
  const Icon = icon
  const [closed,setClosed]=useState(false)
  return <section className={'v-section '+className}>
    <div className="v-section-h">
      <button className="v-heading" disabled={!fold} onClick={()=>setClosed(!closed)}>
        {Icon && <Icon size={16}/>}{title}
        {fold && (closed?<ChevronRight size={15}/>:<ChevronDown size={15}/>)}
      </button>
      {extra}
    </div>
    {!closed && children}
  </section>
}
export function Reset({onClick,name}) {
  return <IconButton title={'Reset '+name} icon={RotateCcw} size={14} onClick={onClick} />
}
export function Slider({label,value,min=0,max=1,step=.01,change,unit='',percent=false}) {
  const [draft,setDraft]=useState(null)
  const factor=percent?100:1
  const formatted=percent?Math.round(value*100):Number(value).toFixed(step<.1?2:step<1?1:0)
  const clamp=n=>Math.max(min,Math.min(max,n))
  return <div className="v-slider">
    <span>{label}</span>
    <input aria-label={label} type="range" min={min} max={max} step={step} value={value}
      style={{'--pc':(value-min)/(max-min)*100+'%'}} onChange={e=>change(+e.target.value)} />
    <label className="v-num">
      <input aria-label={label+' value'} value={draft??formatted} inputMode="decimal" onFocus={e=>e.target.select()}
        onChange={e=>setDraft(e.target.value)}
        onBlur={()=>{if(draft?.trim() && Number.isFinite(+draft))change(clamp(+draft/factor)); setDraft(null)}}
        onKeyDown={e=>{if(e.key==='Enter')e.target.blur();if(e.key==='Escape') setDraft(null)}}/>
      {(percent||unit) && <span>{percent?'%':unit}</span>}
    </label>
  </div>
}
export function Toggle({label,checked,change,icon:Icon,children}) {
  return <div className="v-line">
    <button className="v-toggle" role="switch" aria-checked={checked} onClick={()=>change(!checked)}>
      {Icon && <Icon size={15}/>}{label}<i/>
    </button>{children}
  </div>
}

export function Color({label,value,change}) {
  const [draft,setDraft]=useState(null)
  return <div className="v-line v-color">
    {label}
    <div className="v-color-input">
      <label title={'Pick '+label} style={{backgroundColor:value}}><input type="color" aria-label={label} value={value} onChange={e=>change(e.target.value)}/></label>
      <input aria-label={label+' HEX'} value={draft??value.toUpperCase()} onChange={e=>setDraft(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter') e.target.blur()}}
        onBlur={()=>{const hex=draft?.replace('#','');if(/^[a-f\d]{6}$/i.test(hex))change('#'+hex);setDraft(null)}}/>
    </div>
  </div>
}
export function Select({label,value,options,change}) {
  return <label className="v-select">{label && <span>{label}</span>}
    <select aria-label={label||'Select option'} value={value} onChange={e=>change(e.target.value)}>
      {Object.entries(options).map(([val,name])=><option key={val} value={val}>{name}</option>)}
    </select><ChevronDown size={14}/>
  </label>
}
export function Drop({onFiles,children,className='',...props}) {
  const [over,setOver]=useState(false)
  return <button {...props} className={className+(over?' dragging':'')} onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)}
    onDrop={e=>{e.preventDefault();e.stopPropagation();setOver(false);onFiles(Array.from(e.dataTransfer.files))}}>{children}</button>
}
export function Tick() {
  return <span className="v-tick"><Check size={10} strokeWidth={3.2}/></span>
}
export function Dialog({title,description,close,children,className=''}) {
  const ref=useRef()
  useEffect(()=>{
    const modal=ref.current
    modal.showModal()
    return ()=>modal.close()
  },[])
  return <dialog ref={ref} className={'v-dialog '+className} aria-label={title}
    onCancel={e=>{e.preventDefault();close?.()}} onClick={e=>{if(e.target===ref.current)close?.()}}>
    <div>
      <div className="v-modal-heading">
        <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
        {close && <IconButton title="Close" icon={X} size={19} onClick={close}/>}
      </div>
      {children}
    </div>
  </dialog>
}
