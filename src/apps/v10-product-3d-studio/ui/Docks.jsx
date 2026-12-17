/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import {
  Box, Boxes, ChevronDown, ChevronRight, CircleDot, Cylinder, Droplet, Eye, EyeOff, Hand, Image, ImagePlus, Layers, MousePointer2,
  Orbit, Play, Pause, Plus, RotateCcw, Scan, Wand2, ZoomIn, ZoomOut, Grid2X2, Maximize, Minimize, PanelLeft, PanelRight,
  Palette, Disc3, Ellipsis
} from 'lucide-react'
import { Section, IconButton, Drop, Tick } from './Controls'
import Miniature from './Miniature'
import { products, productCategories } from '../project'
const partIcons={body:Cylinder,hardware:Box,label:Image,trim:CircleDot,liquid:Droplet,bulb:Droplet,pedestal:Disc3}
export function Library({p,patch,selectPart,changeModel,importFiles,importRef,openPhotoHero,openAiGlb}) {
  const [open,setOpen]=useState(true)
  const [cat,setCat]=useState('all')
  const toggle=k=>patch({hidden:p.hidden.includes(k)?p.hidden.filter(x=>x!==k):[...p.hidden,k]})
  const visibleProducts=cat==='all'?products:products.filter(item=>item.category===cat)
  return <aside className="v-library v-dock">
    <div className="v-scroll">
      <Section icon={Boxes} title={`Product Library (${products.length})`} fold className="v-products">
        <div className="v-zero-glb-bar">
          <Drop className={'v-import '+(p.product.id==='custom'?'chosen':'')} onClick={()=>importRef.current.click()} onFiles={importFiles} title="Import .GLB / .GLTF">
            <Plus size={18}/><span>Import .GLB</span><small>.GLB / .GLTF</small>
          </Drop>
          <button type="button" className={'v-import v-photo-hero-btn '+(p.product.id==='photo3d'?'chosen':'')} onClick={openPhotoHero} title="Turn any 2D product photo into a beveled 3D hero ($0 API)">
            <ImagePlus size={18}/><span>Import 2D Photo</span><small>2D → 3D Hero · $0</small>
          </button>
          <button type="button" className="v-import v-ai-glb-btn" onClick={openAiGlb} title="AI Photo to 360° .GLB Generator or B2B Custom 3D Concierge">
            <Wand2 size={17}/><span>AI Photo → 3D (.GLB)</span><small>Pro AI / B2B Custom</small>
          </button>
        </div>
        <div className="v-cat-pills" role="tablist" aria-label="Product categories">
          {productCategories.map(({id,label})=>{
            const count=id==='all'?products.length:products.filter(item=>item.category===id).length
            return <button key={id} type="button" role="tab" aria-selected={cat===id}
              className={cat===id?'active':''} onClick={()=>setCat(id)}>
              {id==='all'?`${label} (${count})`:label}
            </button>
          })}
        </div>
        <div className="v-grid">
          {visibleProducts.map(({id,title,name})=><button key={id} title={name} className={id===p.product.id?'chosen':''} onClick={()=>changeModel(id)}>
            <Miniature id={id}/><span>{title}</span>{id===p.product.id&&<Tick/>}
          </button>)}
        </div>
      </Section>
      <Section title="Scene Tree" icon={Layers} fold className="v-scene">
        <button className="v-scene-root" onClick={()=>setOpen(!open)}>
          {open?<ChevronDown size={14}/>:<ChevronRight size={14}/>} <Box size={16}/><b>{p.product.name}</b>
        </button>
        {Object.entries(p.parts).map(([key,name])=>{
          if(!open && key!=='pedestal') return null
          const hidden=p.hidden.includes(key)
          const Icon=partIcons[key]||Box
          return <div key={key} className={'v-node '+(p.target===key?'selected ':'')+(key==='pedestal'?'stage ':'')+(hidden?'muted':'')}>
            <button onClick={()=>selectPart(key)} title={name}><Icon size={15}/><span>{name}</span></button>
            <IconButton size={14} title={(hidden?'Show ':'Hide ')+name} icon={hidden?EyeOff:Eye} onClick={()=>toggle(key)}/>
          </div>
        })}
      </Section>
    </div>
  </aside>
}

export function ColorSwatch({colors}) {
  return <span className="v-swatch" style={{'--a':colors[0],'--b':colors[1]}}/>
}

export function Colorways({p,activate,openVariants,saveVariant}) {
  return <div className="v-colorways">
    <button className="v-variants-label" title="Manage colorways" onClick={openVariants}><Palette size={16}/><span>Colorways</span></button>
    <div className="v-choices">
      {p.variants.map((v,i)=><button key={i} className={i===p.active?'chosen':''} onClick={()=>activate(i)} onDoubleClick={openVariants} title={v.name}>
        <ColorSwatch colors={v.colors}/><span>{v.name}</span>
      </button>)}
    </div>
    <IconButton icon={p.variants.length<4?Plus:Ellipsis} title={p.variants.length<4?'Save current as variant':'Manage variants'} onClick={p.variants.length<4?saveVariant:openVariants}/>
  </div>
}

export function drawGizmo(ref,camera,zoom) {
  if(!ref) return
  const m=camera.matrixWorldInverse.elements
  for(const [i,id] of ['x','y','z'].entries()) {
    const line=ref.querySelector('.axis-'+id)
    if(!line) continue
    const [x,y,z]=[m[4*i]*28,-m[4*i+1]*28,m[4*i+2]]
    line.querySelector('line').setAttribute('x2',x)
    line.querySelector('line').setAttribute('y2',y)
    line.querySelector('g').setAttribute('transform','translate('+x+','+y+')')
    line.style.opacity=z<-.25 ? .68 : 1
  }
  ref.setAttribute('aria-label','Camera orientation, '+zoom+'%')
}
export function HUD({p,setStudio,view,engine,focus,toggleFocus,gizmoRef,openMobile}) {
  const [tool,setTool]=useState('orbit')
  function selectTool(id) {setTool(id); engine.current?.setTool(id)}
  const frame=name=>engine.current?.frameView(name)
  return <>
    <div className="v-hud">
      <IconButton icon={PanelLeft} className="v-mobile" title="Product library" onClick={()=>openMobile('left')}/>
      <label className="v-cam">
        <Box size={15}/><span>{view}</span><ChevronDown size={13}/>
        <select value={view} aria-label="Camera view" onChange={e=>frame(e.target.value)}>
          {['Perspective','Front','Right','Back','Left','Top'].map(v=><option key={v}>{v}</option>)}
        </select>
      </label>
      <div className="v-active"><span/>{p.parts[p.target]}</div>
      <div className="v-spacer"/>
      <div className="v-hud-right">
        <IconButton icon={Grid2X2} title="Toggle grid" active={p.studio.grid} onClick={()=>setStudio({grid:!p.studio.grid})}/>
        <IconButton icon={focus?Minimize:Maximize} title={focus?'Exit focus mode':'Focus mode'} onClick={toggleFocus}/>
      </div>
      <IconButton icon={PanelRight} className="v-mobile" title="Inspector" onClick={()=>openMobile('right')}/>
    </div>
    <svg className="v-gizmo" viewBox="-40 -40 80 80" ref={gizmoRef}>
      {['x','y','z'].map((id,i)=><g key={id} className={'axis-'+id} color={['#e9857e','#93cd95','#82acf2'][i]} onClick={()=>frame(['Right','Top','Front'][i])}>
        <line x1="0" y1="0" stroke="currentColor" strokeWidth="1.4"/>
        <g><circle r="8.2" fill="currentColor"/><text y="3.1" textAnchor="middle">{id.toUpperCase()}</text></g>
      </g>)}
      <circle r="3.2" fill="#c8c8c8"/>
    </svg>
    <div className="v-toolbar">
      {[[MousePointer2,'Select','select'],[Orbit,'Orbit','orbit'],[Hand,'Pan','pan']].map(([icon,name,id])=>
        <IconButton key={id} icon={icon} title={name} size={17} active={tool===id} onClick={()=>selectTool(id)}/>)}
      <i/>
      <IconButton icon={ZoomOut} title="Zoom out" size={17} onClick={()=>engine.current?.zoom(1.12)}/>
      <IconButton icon={ZoomIn} title="Zoom in" size={17} onClick={()=>engine.current?.zoom(.89)}/>
      <IconButton icon={Scan} title="Fit to view" size={17} onClick={()=>frame(view)}/>
      <IconButton icon={RotateCcw} title="Reset camera" size={16} onClick={()=>{setStudio({focal:55});requestAnimationFrame(()=>frame('Perspective'))}}/>
      <i/>
      <button title="Turntable auto-spin" className={'v-spin '+(p.studio.spin?'active':'')} onClick={()=>setStudio({spin:!p.studio.spin})}>
        {p.studio.spin?<Pause size={14}/>:<Play size={14}/>}<span>Auto-spin</span>
      </button>
    </div>
  </>
}
