import { artworkDefaults, getSurfaces, extractSurface } from './engine/surfaces'
import { createProduct, restoreProduct } from './engine/models'

export const products = [
  { id:'perfume', title:'Perfume', name:'Perfume Flacon', description:'A sculpted glass vessel with a fluted cap and precision metal collar.', price:'$185', specs:'100 ml · Eau de parfum' },
  { id:'serum', title:'Serum', name:'Serum Dropper', description:'A cylindrical vessel with a satin dropper and polished shoulder ring.', price:'$85', specs:'30 ml · Facial serum' },
  { id:'can', title:'Beverage Can', name:'Beverage Can', description:'A slim aluminum silhouette with a seamless full-wrap finish.', price:'$12', specs:'330 ml · Sparkling beverage' },
  { id:'box', title:'Luxury Box', name:'Luxury Box', description:'A rigid presentation case with chamfered edges and a slim metal reveal.', price:'$65', specs:'Rigid board · Two-piece box' },
  { id:'card', title:'Metal Card', name:'Metal Card', description:'A finely machined card with a satin edge and precision contact pad.', price:'$120', specs:'85.6 × 54 mm · Metal' },
]
export const partNames = { body:'Body', hardware:'Cap / Hardware', label:'Label Surface', trim:'Accent Trim', liquid:'Liquid Core', bulb:'Dropper Bulb', pedestal:'Pedestal' }
export const rigs = [
  { name:'Dark Gold Rim Studio', bg:'#191a1e', glow:'#605951', azimuth:310, power:2.2, rim:'#ffcf89', rimPower:3.6, fill:0.78, key:'#fff3e5' },
  { name:'Clean Architectural Daylight', bg:'#858f9c', glow:'#edf3f8', azimuth:325, power:2.7, rim:'#cbe6ff', rimPower:2.6, fill:1.22, key:'#f5fbff' },
  { name:'Warm Editorial Luxury', bg:'#442d26', glow:'#eeb482', azimuth:42, power:2.4, rim:'#ffac6c', rimPower:4.8, fill:0.92, key:'#ffe3c5' },
  { name:'Electric Cyan / Amber Edge', bg:'#0c1525', glow:'#1f5469', azimuth:300, power:3.9, rim:'#ff983c', rimPower:6.5, fill:0.56, key:'#52e4ff' },
  { name:'Pure White E-Commerce Cyclorama', bg:'#ffffff', glow:'#ffffff', azimuth:32, power:2.6, rim:'#ffffff', rimPower:1.8, fill:1.34, key:'#ffffff' },
]
export const defaultStudio = { ...rigs[0], gradient:true, transparent:false, pedestal:'marble', focal:55, spin:false, speed:4, grid:false }
export const variantNames = ['Obsidian Gold','Titanium Crystal','Emerald Brass']
export function variant(name,surfaces,artworks) {
  const main = (surfaces.body?.transmission>.5 && surfaces.liquid) || surfaces.body || surfaces.custom0
  return { name, surfaces, artworks, colors:[main?.color || '#222222', surfaces.trim?.color || surfaces.custom1?.color || '#d5b67a'] }
}
export function meshList(group) {
  const parts = {}, sorted = {}
  group.traverse(m => {
    if (m.isMesh && m.userData.part) parts[m.userData.part] = partNames[m.userData.part] || m.name || m.userData.part
  })
  for (const key of [...Object.keys(partNames), ...Object.keys(parts)]) if (parts[key]) sorted[key]=parts[key]
  return { ...sorted, pedestal:partNames.pedestal }
}
export function newProject(product, group, source = null) {
  const parts = meshList(group)
  const id = product.id
  const variants = variantNames.map((name,i) => {
    let surfaces = getSurfaces(id === 'custom' ? 'perfume' : id,i)
    let artworks = { label:{ ...artworkDefaults, foilColor:['#ffcb73','#e6edf8','#f6c97b'][i] } }
    if (source) {
      const original = {}
      group.traverse(m => {
        if (m.isMesh && m.userData.part) original[m.userData.part] = extractSurface(m)
      })
      const custom = { pedestal:surfaces.pedestal }
      Object.keys(original).forEach((key,index) => {
        custom[key] = !i ? original[key] : (index%2 ? surfaces.trim : surfaces.liquid || surfaces.body)
      })
      surfaces=custom
      artworks={}
      if (!i) name='Original'
    }
    return variant(name, surfaces, artworks)
  })
  const { surfaces, artworks } = variants[0]
  return {
    version:1, name:'Untitled Project', product, source, parts, variants, active:0,
    surfaces, artworks, studio:{...defaultStudio}, hidden:[], target:source ? Object.keys(parts)[0] : 'label',
  }
}

export async function readProject(file) {
  const p=JSON.parse(await file.text())
  const id=p.product?.id, custom=id==='custom'
  const validColor=value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)
  const numeric=(obj,fields)=>fields.every(key=>Number.isFinite(obj?.[key]))
  const validPose=point=>Array.isArray(point)&&point.length===3&&point.every(Number.isFinite)
  const validArtworkSource=/^(wave|grid|satin|data:image\/(svg\+xml|jpe?g|png|webp)(?:;[^;,]+)*;base64,.+)$/i
  if (p.version !== 1 || (!custom && !products.some(item=>item.id===id)) || !Array.isArray(p.variants) ||
    p.variants.length<1 || p.variants.length>4 || !Number.isInteger(p.active) || !p.variants[p.active] || !p.studio || !Array.isArray(p.hidden) ||
    typeof p.name!=='string' || ['name','description','price','specs'].some(k=>typeof p.product[k]!=='string') ||
    !numeric(p.studio,['focal','speed','azimuth','power','rimPower','fill']) || p.studio.focal<24 || p.studio.focal>85 ||
    !['bg','glow','rim','key'].every(key=>validColor(p.studio[key])) ||
    (p.pose && (!validPose(p.pose.camera)||!validPose(p.pose.center)||!Number.isFinite(p.pose.angle)))) throw Error('Choose a valid studio project JSON.')
  p.studio={...defaultStudio,...p.studio}
  const group=custom ? await restoreProduct(p.source) : createProduct(id)
  p.parts=meshList(group)
  if(!Object.hasOwn(p.parts,p.target)) p.target=custom ? Object.keys(p.parts)[0] : 'label'
  p.hidden=p.hidden.filter(key=>typeof key==='string' && Object.hasOwn(p.parts,key))
  for (const state of [p,...p.variants]) {
    if(typeof state.name!=='string' || !state.artworks || typeof state.artworks!=='object') throw Error('Incomplete project data.')
    for (const key of Object.keys(p.parts)) {
      const material=state.surfaces?.[key]
      if(!validColor(material?.color) || !numeric(material,['metalness','roughness','clearcoat','clearcoatRoughness','transmission','ior','grain','thickness'])) throw Error('Invalid surface in project.')
    }
    if(state!==p) state.colors=variant(state.name,state.surfaces,state.artworks).colors
    for (const [artKey, art] of Object.entries(state.artworks)) {
      if (art == null) { delete state.artworks[artKey]; continue }
      if (!numeric(art,['scaleX','scaleY','offsetX','offsetY','rotation','opacity','blend','emboss']) ||
        (art.source && !validArtworkSource.test(art.source))) throw Error('Invalid artwork in project.')
      if (art.foilColor && !validColor(art.foilColor)) art.foilColor='#ffcb73'
    }
  }
  return { project:p, group }
}

export function fileData(file) {
  const ext=file.name.toLowerCase().split('.').pop()
  const mimeType=({ 'image/png':'png', 'image/jpeg':'jpeg', 'image/jpg':'jpeg', 'image/webp':'webp', 'image/svg+xml':'svg+xml' })[(file.type||'').toLowerCase()]
  const type = ({ png:'png', jpg:'jpeg', jpeg:'jpeg', webp:'webp', svg:'svg+xml' })[ext] || mimeType
  if (!type) throw Error('Choose a PNG, JPG, WebP or SVG image.')
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onerror=()=>reject(Error('Could not read image.'))
    reader.onload=()=>{
      const image=new Image()
      image.onload=()=>resolve(image.src)
      image.onerror=()=>reject(Error('This image could not be decoded.'))
      image.src='data:image/'+type+';base64,'+reader.result.split(',')[1]
    }
    reader.readAsDataURL(file)
  })
}
export function saveFile(blob,filename) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=filename
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
