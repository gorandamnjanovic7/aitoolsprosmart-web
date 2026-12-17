import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { buildStage, environment, rendererFor } from './stage'
import { hitArtwork, applySurface, disposeSurface } from './surfaces'

const vec = (...args)=>new T.Vector3(...args)
const now = ()=>performance.now()
const traverse = (group,fn)=>group.traverse(m=>{if(m.isMesh) fn(m,m.userData.part)})
const release = group=>traverse(group,(m,key)=>{
  m.geometry.dispose()
  disposeSurface(m)
  if(key?.startsWith('custom')) for(const item of Object.values(m.material)) if(item?.isTexture) item.dispose()
  m.material.dispose()
})
export const releaseCopy = group=>traverse(group,m=>{disposeSurface(m); m.material.dispose()})

export function createStudio(canvas, callbacks) {
  const renderer=rendererFor(canvas)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(30,1,.05,150)
  const controls=new OrbitControls(camera,canvas)
  const stage=buildStage(scene)
  const env=environment(renderer)
  scene.environment=env.texture
  controls.minDistance=2
  controls.maxDistance=42
  controls.maxPolarAngle=Math.PI*.58
  controls.enableDamping=true
  controls.dampingFactor=.14
  controls.zoomSpeed=.85
  const turntable=new T.Group()
  scene.add(turntable)

  let current, group, original, frame, mark=true, busy=false, ready=Promise.resolve(), lastTime=now()
  let startPoint, tool='orbit', tween, flash, fade=[], disposed=false, view='Perspective'
  let width=1,height=1, fitDistance=10
  const request=()=>{mark=true}
  controls.addEventListener('change',request)
  controls.addEventListener('start',()=>{
    tween=null
    if(tool==='orbit') {view='Perspective';callbacks.onView(view)}
  })
  function lens(focal) {
    const angle=2*Math.atan(12/focal)
    camera.fov=T.MathUtils.radToDeg(angle)
    camera.updateProjectionMatrix()
  }
  function resize() {
    width=canvas.clientWidth
    height=canvas.clientHeight
    if (!width||!height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.updateProjectionMatrix()
    request()
  }
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)

  function frameView(name='Perspective',animated=true) {
    view=name
    callbacks.onView(view)
    const id = current?.product.id
    const lowWide = ['card','watchbox','creamjar','laptop','candle','ultrawide','protablet','vipcardcase','chronowatch'].includes(id)
    const isPhoto = id === 'photo3d'
    const facing={Front:[0,.018,1],Right:[1,.018,0],Left:[-1,.018,0],Top:[0,1,.001],Back:[0,.018,-1],Perspective:isPhoto?[.22,.14,1]:[.37,.205,1]}[name]
    const center=vec(0,id==='ultrawide' ? 1.48 : lowWide ? 1.12 : isPhoto ? 1.52 : 1.31,0)
    const extent=Math.max(id==='ultrawide' ? 5.6 : lowWide ? 5.0 : 5.9,(id==='ultrawide' ? 6.2 : lowWide ? 5.4 : 4.72)/camera.aspect)
    fitDistance=extent/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)))
    const end=vec(...facing).normalize().multiplyScalar(fitDistance).add(center)
    turntable.rotation.y=0
    if (animated) {
      const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      const to=new T.Spherical().setFromVector3(end.clone().sub(center))
      to.theta=from.theta+Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta))
      tween={ from, to, start:now(), target:controls.target.clone(), center }
    } else {
      tween=null
      camera.position.copy(end)
      controls.target.copy(center)
      controls.update()
    }
    request()
  }

  function pose() {
    return { camera:camera.position.toArray(), center:controls.target.toArray(), angle:turntable.rotation.y }
  }
  function restorePose(saved) {
    if(!saved) return
    tween=null
    const damping=controls.enableDamping
    controls.enableDamping=false
    camera.position.fromArray(saved.camera)
    controls.target.fromArray(saved.center)
    turntable.rotation.y=saved.angle
    controls.update()
    controls.enableDamping=damping
    request()
  }
  const meshes=new Map()
  function unflash() {
    if(flash) for (const {mat,emissive} of flash.values) mat.emissive.copy(emissive)
    flash=null
    request()
  }
  function highlight(part) {
    unflash()
    const values=[]
    const add=(m,key)=>{
      const mat=m.material
      if(part===key && mat.emissive) {
        values.push({mat,emissive:mat.emissive.clone()})
        mat.emissive.add(new T.Color(0x604922))
      }
    }
    traverse(group,add)
    traverse(stage.pedestal,add)
    flash={start:now(),values}
  }
  function settle(){
    for (const item of fade) item.material.color.copy(item.to)
    fade=[]
    unflash()
  }
  async function apply(p,next) {
    const prev=current
    current=p
    const change=next && next!==group
    if(change) {
      if(original) releaseCopy(original)
      if(group) {
        turntable.remove(group)
        release(group)
      }
      meshes.clear()
      group=next
      original=clone(next)
      traverse(original,m=>{m.material=m.material.clone()})
      let triangles=0
      traverse(group,(m,key)=>{
        meshes.set(m,key)
        triangles+=(m.geometry.index?.count ?? m.geometry.attributes.position.count)/3
      })
      callbacks.onStats({meshes:meshes.size,triangles:Math.round(triangles)})
      turntable.add(group)
    }
    const s=p.studio
    if (change || prev?.studio.focal!==s.focal) lens(s.focal)
    if(change) {
      frameView('Perspective',false)
      restorePose(p.pose)
    }
    stage.update(s,p.surfaces.pedestal,p.hidden.includes('pedestal'),p.product.id)
    const pending=[]
    const switching=prev && !change && prev.active!==p.active
    if(change || prev?.surfaces!==p.surfaces || prev?.artworks!==p.artworks) settle()
    for(const [m,key] of meshes) {
      const data=p.surfaces[key], art=p.artworks[key]
      const visible=!p.hidden.includes(key)
      if(change || prev.surfaces[key]!==data || prev.artworks[key]!==art || prev.hidden!==p.hidden) {
        const from=switching && m.material.color?.clone()
        pending.push(Promise.resolve(applySurface(m,data,art)).then(()=>{
          if(disposed || group!==m.parent && !meshes.has(m)) return
          if (current.surfaces[key]!==data || current.artworks[key]!==art) return
          m.visible=visible && !(data.id==='decal' && !art?.source)
          if (from && m.material.color) {
            fade.push({material:m.material,from,to:m.material.color.clone(),start:now()})
            m.material.color.copy(from)
          }
          request()
        }))
      }
    }
    if(!change && prev.target!==p.target) highlight(p.target)
    request()
    await Promise.all(pending)
    request()
  }
  function update(p,next) {
    ready=apply(p,next)
    ready.catch(callbacks.onError)
  }

  function tick(time) {
    if(disposed) return
    frame=requestAnimationFrame(tick)
    const dt=Math.min(.1,(time-lastTime)/1000)
    lastTime=time
    if(!current||busy) return
    if(tween) {
      const t=T.MathUtils.smootherstep(time-tween.start,0,410)
      const {from,to,target,center}=tween
      controls.target.lerpVectors(target,center,t)
      const point=new T.Spherical(...['radius','phi','theta'].map(k=>T.MathUtils.lerp(from[k],to[k],t)))
      camera.position.setFromSpherical(point).add(controls.target)
      if(t>=1) tween=null
      request()
    }
    if(flash && time-flash.start>300) unflash()
    if(fade.length) {
      fade=fade.filter(item=>{
        const t=T.MathUtils.smoothstep(time-item.start,0,360)
        item.material.color.lerpColors(item.from,item.to,t)
        return t<1
      })
      request()
    }
    if(current.studio.spin) {
      if (current.product.id === 'photo3d') {
        turntable.rotation.y = Math.sin(time * 0.00055 * (current.studio.speed / 4)) * (Math.PI * 0.24)
      } else {
        turntable.rotation.y+=dt*current.studio.speed*Math.PI/30
      }
      request()
    }
    controls.update()
    if(mark && width && height) {
      renderer.render(scene,camera)
      callbacks.onRender?.(camera, Math.round(100*fitDistance/controls.getDistance()))
      mark=false
    }
  }
  frame=requestAnimationFrame(tick)
  function pointerDown(e) {
    startPoint=e.button===0 ? [e.clientX,e.clientY] : null
  }
  function pointerUp(e) {
    if(!startPoint || !group || busy || Math.hypot(e.clientX-startPoint[0],e.clientY-startPoint[1])>4) return
    startPoint=null
    const ray=new T.Raycaster()
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
    const hit=ray.intersectObjects([group,stage.pedestal],true).find(({object,uv})=>{
      const key=object.userData.part
      if(!key || !object.visible || (key==='label' && !hitArtwork(object,uv))) return false
      for(let n=object.parent;n;n=n.parent) if(!n.visible) return false
      return true
    })
    if(hit) callbacks.onSelect(hit.object.userData.part)
  }
  canvas.addEventListener('pointerdown',pointerDown)
  canvas.addEventListener('pointerup',pointerUp)
  function setTool(next) {
    tool=next
    controls.mouseButtons.LEFT={pan:T.MOUSE.PAN,zoom:T.MOUSE.DOLLY,orbit:T.MOUSE.ROTATE,select:null}[tool]
  }
  async function buildGroup(variant) {
    await ready
    settle()
    const copy=clone(original)
    const work=[]
    traverse(copy,(m,key)=>{
      m.material=m.material.clone()
      const data=variant.surfaces[key], art=variant.artworks[key]
      work.push(Promise.resolve(applySurface(m,data,art)).then(()=>{
        m.visible=!current.hidden.includes(key) && !(data.id==='decal' && !art?.source)
      }))
    })
    await Promise.all(work)
    return copy
  }
  async function capture(task) {
    await ready
    settle()
    busy=true
    controls.enabled=false
    const initial=turntable.rotation.y
    const grid=stage.grid.visible
    stage.grid.visible=false
    try {
      const { captureFrames }=await import('./capture')
      return await captureFrames({scene,camera,turntable,initial, ...task})
    } finally {
      turntable.rotation.y=initial
      stage.grid.visible=grid
      scene.environment=env.texture
      controls.enabled=true
      busy=false
      request()
    }
  }
  function dispose(){
    disposed=true
    cancelAnimationFrame(frame)
    observer.disconnect()
    canvas.removeEventListener('pointerdown',pointerDown)
    canvas.removeEventListener('pointerup',pointerUp)
    controls.dispose()
    if(original) releaseCopy(original)
    if(group) release(group)
    stage.dispose()
    release(stage.pedestal)
    env.dispose()
    renderer.dispose()
  }
  return {update,frameView,pose,restorePose,buildGroup,capture,highlight,setTool,dispose,
    zoom(factor){camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();request()},
  }
}
