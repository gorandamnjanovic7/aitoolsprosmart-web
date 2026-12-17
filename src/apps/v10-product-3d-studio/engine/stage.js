import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { applySurface } from './surfaces'

export function rendererFor(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true, preserveDrawingBuffer:true, powerPreference:'high-performance' })
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.12
  renderer.setClearColor(0,0)
  return renderer
}

export function environment(renderer) {
  const gen=new T.PMREMGenerator(renderer)
  const room=new RoomEnvironment()
  room.traverse(node=>{
    if(node.isPointLight) node.intensity=210
    if(node.material?.isMeshLambertMaterial) node.material.emissiveIntensity*=.55
  })
  // Elongated softboxes make continuous studio reflections on curved glass.
  for (const [x,z,w,h,intensity,color] of [
    [-3.4,3.3,1.25,6,10,'#fff6df'], [4,1.3,0.66,6,11,'#ffffff'], [2,-3,.48,5,6,'#ffd39b'],
    [-2.65,4,.14,5,3.6,'#fffcf8'], [1.25,4,.65,6,3.5,'#ffe0b1'],
    [-.56,4.3,.34,6,1.25,'#fff8eb'], [-3.95,-1,.5,6,7,'#ffdeb0'],
  ]) {
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide}))
    panel.position.set(x,0,z)
    panel.lookAt(0,0,0)
    room.add(panel)
  }
  const texture=gen.fromScene(room,0.015)
  room.dispose()
  gen.dispose()
  return texture
}

function backdrop() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  function update(s) {
    const grad=ctx.createRadialGradient(524,560,30,510,528,660)
    grad.addColorStop(0,s.glow)
    grad.addColorStop(1,s.bg)
    ctx.fillStyle=s.gradient ? grad : s.bg
    ctx.fillRect(0,0,1024,1024)
    if (s.gradient && s.bg!==s.glow) {
      const g=ctx.createLinearGradient(0,650,0,1024)
      g.addColorStop(0,'rgba(2,3,6,0)')
      g.addColorStop(0.55,'rgba(2,3,6,0.32)')
      g.addColorStop(1,'rgba(2,3,6,0.55)')
      ctx.fillStyle=g
      ctx.fillRect(0,0,1024,1024)
      const pixels=ctx.getImageData(0,0,1024,1024)
      for(let i=0;i<pixels.data.length;i+=4) {
        const noise=(Math.random()-0.5)*3
        for(let j=0;j<3;j++) pixels.data[i+j]+=noise
      }
      ctx.putImageData(pixels,0,0)
    }
    texture.needsUpdate=true
  }
  return { texture, update }
}

function shadow(radius,alpha,inner) {
  const c=document.createElement('canvas')
  c.width=c.height=256
  const ctx=c.getContext('2d')
  const g=ctx.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#000')
  g.addColorStop(inner,'#000')
  g.addColorStop((inner+1)/2,'#0005')
  g.addColorStop(1,'#0000')
  ctx.fillStyle=g
  ctx.fillRect(0,0,256,256)
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:alpha,depthWrite:false})
  const plane=new T.Mesh(new T.PlaneGeometry(radius*2,radius*2),mat)
  plane.rotation.x=-Math.PI/2
  plane.renderOrder=-2
  return plane
}

export function buildStage(scene) {
  const key=new T.DirectionalLight(), rim=new T.DirectionalLight(), fill=new T.HemisphereLight(0xe7ecff,0xf2dbb8)
  const bg=backdrop()
  const pedestal=new T.Group(), stone=new T.Group()
  stone.scale.set(.94,1,.94)
  const gold=new T.MeshPhysicalMaterial({metalness:1, roughness:0.22, color:0xdab578})
  const lathe=(points,mat)=>{
    const mesh=new T.Mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),192),mat)
    mesh.userData.part='pedestal'
    stone.add(mesh)
    return mesh
  }
  const base=lathe([[0,-.315],[2.14,-.315],[2.19,-.3],[2.21,-.28],[2.21,-.045],[2.205,-.024],[2.19,-.007],[2.165,0]])
  const top=new T.Mesh(new T.CircleGeometry(2.166,192))
  top.rotation.x=-Math.PI/2
  top.userData.part='pedestal'
  stone.add(top)
  lathe([[2.209,-.27],[2.213,-.266],[2.213,-.243],[2.209,-.239]],gold)
  lathe([[2.209,-.215],[2.213,-.21],[2.213,-.205],[2.209,-.2]],gold)
  const ground=shadow(3.3,.8,.6)
  ground.position.y=-.315
  const contact=shadow(1.94,.9,.43)
  contact.scale.y=.71
  contact.position.y=.002
  const grid=new T.GridHelper(24,40,0x999999,0x999999)
  grid.material.transparent=true
  grid.material.opacity=.13
  grid.material.depthWrite=false
  grid.position.y=-.31
  pedestal.add(ground,stone,contact)
  scene.add(key,rim,fill,pedestal,grid)
  let last={}, surface
  function update(s,settings,hidden,model) {
    const angle=T.MathUtils.degToRad(s.azimuth)
    key.position.set(Math.sin(angle)*6,6,Math.cos(angle)*6)
    key.color.set(s.key)
    key.intensity=s.power
    rim.position.set(4,3,-4)
    rim.intensity=s.rimPower
    rim.color.set(s.rim)
    fill.intensity=s.fill*.58
    scene.environmentIntensity=s.fill*1.05
    if(s.bg!==last.bg || s.glow!==last.glow || s.gradient!==last.gradient) bg.update(s)
    scene.background=s.transparent ? null : bg.texture
    grid.visible=s.grid
    pedestal.visible=!hidden && s.pedestal!=='hidden'
    stone.visible=s.pedestal!=='shadow'
    ground.visible=stone.visible
    ground.scale.setScalar(s.pedestal==='metal' ? .92 : 1)
    contact.position.y=stone.visible ? .002 : -.12
    const wide = ['card','watchbox','laptop','shoppingbag','photo3d','ultrawide','protablet','vipcardcase','glassplaque'].includes(model)
    const round = ['can','serum','champagne','creamjar','candle','droppervial','lipstick','lotionpump','spiritsbottle','reeddiffuser','coffeetin','cylindertube','supplementjar','studiospeaker'].includes(model)
    contact.scale.set(wide ? 1.25 : 1, (model==='card'||model==='boutiquetag') ? .3 : model==='photo3d' ? .42 : round ? .9 : .78, 1)
    if (settings!==surface || last.pedestal!==s.pedestal) {
      const data=s.pedestal==='metal' && settings.id==='pedestal' ? {...settings,color:'#aaa49c',metalness:.95,roughness:.35,grain:.6} : {...settings,marble:s.pedestal==='marble'}
      for (const mesh of [base,top]) applySurface(mesh,data)
      stone.scale.y=s.pedestal==='metal'?1.3:1
      ground.position.y=-.315*stone.scale.y
      surface=settings
    }
    last=s
  }
  return { update, pedestal, grid, dispose:()=>{ bg.texture.dispose(); grid.dispose(); ground.material.map.dispose(); contact.material.map.dispose() } }
}
