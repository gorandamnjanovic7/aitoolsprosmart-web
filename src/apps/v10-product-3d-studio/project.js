import { artworkDefaults, getSurfaces, extractSurface, patterns } from './engine/surfaces'
import { createProduct, restoreProduct } from './engine/models'
import { buildPhoto3DGroup } from './engine/photoHero'

export const productCategories = [
  { id: 'all', label: 'ALL' },
  { id: 'cosmetics', label: 'COSMETICS' },
  { id: 'spirits', label: 'SPIRITS & BEV' },
  { id: 'packaging', label: 'PACKAGING' },
  { id: 'tech', label: 'TECH' },
  { id: 'luxury', label: 'LUXURY & AWARDS' },
]

export const products = [
  { id:'perfume', category:'cosmetics', title:'Perfume', name:'Perfume Flacon', description:'A sculpted glass vessel with a fluted cap and precision metal collar.', price:'$185', specs:'100 ml · Eau de parfum' },
  { id:'serum', category:'cosmetics', title:'Serum', name:'Serum Dropper', description:'A cylindrical vessel with a satin dropper and polished shoulder ring.', price:'$85', specs:'30 ml · Facial serum' },
  { id:'can', category:'spirits', title:'Beverage Can', name:'Beverage Can', description:'A slim aluminum silhouette with a seamless full-wrap finish.', price:'$12', specs:'330 ml · Sparkling beverage' },
  { id:'box', category:'packaging', title:'Luxury Box', name:'Luxury Box', description:'A rigid presentation case with chamfered edges and a slim metal reveal.', price:'$65', specs:'Rigid board · Two-piece box' },
  { id:'card', category:'luxury', title:'Metal Card', name:'Metal Card', description:'A finely machined card with a satin edge and precision contact pad.', price:'$120', specs:'85.6 × 54 mm · Metal' },
  { id:'champagne', category:'spirits', title:'Champagne', name:'Champagne Bottle', description:'Grand Cru sloped-shoulder glass bottle with metallic foil neck capsule and wrap label.', price:'$240', specs:'750 ml · Brut Millésime' },
  { id:'decanter', category:'spirits', title:'Decanter', name:'Crystal Whiskey Decanter', description:'Heavy architectural crystal decanter with faceted stopper and amber spirit core.', price:'$390', specs:'700 ml · Lead-free crystal' },
  { id:'creamjar', category:'cosmetics', title:'Cream Jar', name:'Cosmetic Cream Jar', description:'Wide luxury skincare vessel with beveled metallic screw lid and precision reveal ring.', price:'$145', specs:'50 ml · Cellular cream' },
  { id:'watchbox', category:'luxury', title:'Watch Box', name:'Watch Presentation Box', description:'Wide chamfered horology presentation case with brushed metal clasp and emblem crest.', price:'$290', specs:'Lacquer wood · Clasp case' },
  { id:'artbook', category:'luxury', title:'Art Book', name:'Hardcover Art Book', description:'Standing collector hardcover monograph with gilded page block and spine bands.', price:'$160', specs:'320 pages · Linen board' },
  { id:'shoppingbag', category:'packaging', title:'Retail Bag', name:'Boutique Shopping Bag', description:'Tapered luxury retail carrier bag with satin rope handles and brass eyelets.', price:'$35', specs:'350 gsm · Matte laminated' },
  { id:'pouch', category:'packaging', title:'Stand Pouch', name:'Stand-Up Coffee Pouch', description:'Gusseted stand-up specialty pouch with heat-sealed fin and degassing aroma valve.', price:'$28', specs:'500 g · Barrier matte foil' },
  { id:'candle', category:'luxury', title:'Candle', name:'Architectural Candle', description:'Heavy matte ceramic candle vessel with recessed soy wax pool and brushed brass rim.', price:'$95', specs:'280 g · Hand-poured soy' },
  { id:'smartphone', category:'tech', title:'Smartphone', name:'Flagship Smartphone', description:'Machined titanium flagship device with triple sapphire lenses and edge-to-edge OLED screen.', price:'$1,290', specs:'6.7" OLED · Grade 5 Titanium' },
  { id:'laptop', category:'tech', title:'Laptop', name:'Executive Laptop', description:'Precision milled unibody ultrabook with backlit deck and 16:10 Retina display surface.', price:'$2,490', specs:'16" Retina · CNC Aluminum' },
  { id:'chronowatch', category:'luxury', title:'Chrono Watch', name:'Chrono Watch', description:'Sculpted luxury chronograph case with fluted bezel, pushers, and sapphire dial face.', price:'$14,500', specs:'41 mm · Mechanical Chrono' },
  { id:'droppervial', category:'cosmetics', title:'Dropper Vial', name:'Essence Dropper Vial', description:'Slender apothecary glass essence ampoule with fluted metallic collar and precision pipette.', price:'$110', specs:'20 ml · Concentrated Essence' },
  { id:'lipstick', category:'cosmetics', title:'Lipstick Tube', name:'Couture Lipstick Tube', description:'Weighted obsidian & 24K gold cosmetic cylinder with sculpted beveled satin bullet.', price:'$68', specs:'3.5 g · Velvet Couture' },
  { id:'lotionpump', category:'cosmetics', title:'Lotion Pump', name:'Skincare Lotion Pump', description:'Tall architectural skincare dispenser vessel with sculpted metallic collar and actuator spout.', price:'$130', specs:'200 ml · Cellular Emulsion' },
  { id:'spiritsbottle', category:'spirits', title:'Spirits Bottle', name:'Reserve Spirits Bottle', description:'Heavy crystal-punt whiskey and reserve spirits bottle with T-bar closure and wrap label.', price:'$280', specs:'700 ml · Heavy Flint Glass' },
  { id:'reeddiffuser', category:'luxury', title:'Reed Diffuser', name:'Luxury Reed Diffuser', description:'Weighted apothecary fragrance vessel with brushed metallic collar and fanned charcoal reeds.', price:'$125', specs:'250 ml · Home Fragrance' },
  { id:'coffeetin', category:'spirits', title:'Coffee Tin', name:'Metallic Coffee Tin', description:'Matte architectural cylindrical coffee and matcha canister with airtight stepped press lid.', price:'$48', specs:'250 g · Airtight Tin' },
  { id:'cylindertube', category:'packaging', title:'Cylinder Tube', name:'Luxury Cylinder Tube', description:'Telescopic rigid board luxury presentation tube with recessed metallic gold neck reveal.', price:'$55', specs:'Rigid Board · Telescopic' },
  { id:'supplementjar', category:'cosmetics', title:'Supplement Jar', name:'Apothecary Supplement Jar', description:'Wide-mouth UV-shield dark amber and obsidian nutraceutical jar with fluted screw cap.', price:'$92', specs:'60 Capsules · UV Amber' },
  { id:'glassplaque', category:'luxury', title:'Glass Plaque', name:'Executive Glass Plaque', description:'Thick beveled optical crystal executive award monolith mounted on a weighted plinth base.', price:'$210', specs:'25 mm · Optical Crystal' },
  { id:'ultrawide', category:'tech', title:'Ultrawide Display', name:'Curved Ultrawide Display', description:'Curved 21:9 studio reference monitor on a CNC milled aluminum spine and weighted base.', price:'$1,890', specs:'38" 21:9 · Curved OLED' },
  { id:'protablet', category:'tech', title:'Pro Tablet', name:'Pro Studio Tablet', description:'Ultra-thin CNC aluminum slate display with docked magnetic stylus and edge-to-edge screen.', price:'$1,190', specs:'13" Tandem OLED · 5.1 mm' },
  { id:'studiospeaker', category:'tech', title:'Studio Speaker', name:'Acoustic Studio Speaker', description:'Architectural cylindrical acoustic speaker monolith with milled brass halo and touch disc.', price:'$790', specs:'360° Acoustic · Anodized' },
  { id:'vipcardcase', category:'packaging', title:'VIP Card Case', name:'VIP Card Presentation Case', description:'Rigid magnetic luxury invitation and metal card presentation folio with foil clasp reveal.', price:'$140', specs:'Magnetic Folio · Cotton Board' },
  { id:'boutiquetag', category:'luxury', title:'Boutique Tag', name:'Foil-Rimmed Boutique Tag', description:'Thick foil-edged luxury apparel hang-tag with brass eyelet grommet and braided silk cord.', price:'$18', specs:'700 gsm · Hot-Foil Rim' },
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
    if (m.isMesh && m.userData.part) {
      const id = m.userData.part
      parts[id] = (id === 'label' && m.name) ? m.name : (partNames[id] || m.name || id)
    }
  })
  for (const key of [...Object.keys(partNames), ...Object.keys(parts)]) if (parts[key]) sorted[key]=parts[key]
  return { ...sorted, pedestal:partNames.pedestal }
}

export function newProject(product, group, source = null) {
  const parts = meshList(group)
  const id = product.id
  const isCustomOrPhoto = Boolean(source)
  const variants = variantNames.map((name,i) => {
    let surfaces = getSurfaces(isCustomOrPhoto ? 'perfume' : id,i)
    let artworks = { label:{ ...artworkDefaults, foilColor:['#ffcb73','#e6edf8','#f6c97b'][i] } }
    if (isCustomOrPhoto) {
      const original = {}
      group.traverse(m => {
        if (m.isMesh && m.userData.part) original[m.userData.part] = extractSurface(m)
      })
      const custom = { pedestal:surfaces.pedestal }
      Object.keys(original).forEach((key,index) => {
        if (id === 'photo3d') {
          // Keep Photo Hero faces intact; let colorways swap the 3D beveled rim finish cleanly
          custom[key] = key === 'custom1' && i > 0 ? (i === 1 ? surfaces.trim : surfaces.hardware) : original[key]
        } else {
          custom[key] = !i ? original[key] : (index%2 ? surfaces.trim : surfaces.liquid || surfaces.body)
        }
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
    surfaces, artworks, studio:{...defaultStudio}, hidden:[], target:isCustomOrPhoto ? (parts.custom1 ? 'custom1' : Object.keys(parts)[0]) : 'label',
  }
}

export async function readProject(file) {
  const p=JSON.parse(await file.text())
  const id=p.product?.id, custom=id==='custom', photo3d=id==='photo3d'
  const validColor=value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)
  const numeric=(obj,fields)=>fields.every(key=>Number.isFinite(obj?.[key]))
  const validPose=point=>Array.isArray(point)&&point.length===3&&point.every(Number.isFinite)
  const validPatternIds = patterns.map(item => item.id).join('|')
  const validArtworkSource = new RegExp(`^(${validPatternIds}|data:image\\/(svg\\+xml|jpe?g|png|webp)(?:;[^;,]+)*;base64,.+)$`, 'i')
  if (p.version !== 1 || (!custom && !photo3d && !products.some(item=>item.id===id)) || !Array.isArray(p.variants) ||
    p.variants.length<1 || p.variants.length>4 || !Number.isInteger(p.active) || !p.variants[p.active] || !p.studio || !Array.isArray(p.hidden) ||
    typeof p.name!=='string' || ['name','description','price','specs'].some(k=>typeof p.product[k]!=='string') ||
    !numeric(p.studio,['focal','speed','azimuth','power','rimPower','fill']) || p.studio.focal<24 || p.studio.focal>85 ||
    !['bg','glow','rim','key'].every(key=>validColor(p.studio[key])) ||
    (p.pose && (!validPose(p.pose.camera)||!validPose(p.pose.center)||!Number.isFinite(p.pose.angle)))) throw Error('Choose a valid studio project JSON.')
  p.studio={...defaultStudio,...p.studio}
  let group
  if (photo3d) {
    if (!p.source?.photoDataUrl) throw Error('Project is missing embedded 2D photo data.')
    const built = await buildPhoto3DGroup(p.source)
    group = built.group
  } else if (custom) {
    group = await restoreProduct(p.source)
  } else {
    group = createProduct(id)
  }
  p.parts=meshList(group)
  if(!Object.hasOwn(p.parts,p.target)) p.target=(custom||photo3d) ? Object.keys(p.parts)[0] : 'label'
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
