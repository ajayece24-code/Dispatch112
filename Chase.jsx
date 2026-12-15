import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {animate} from './Actors'
import {district,human,vehicle} from './District'
import {active,advance,goal,traffic,clamp,water,near} from './rescue.mjs'

function create(){
 const scene=district()
 const add=o=>{scene.add(o);return o}
 const van=add(vehicle('van')),player=add(human('#ed5723','unit'))
 const cars=traffic(0).map(b=>add(vehicle(b.kind)))
 const people=Array.from({length:13},(_,i)=>add(human(['#efb850','#61aeca','#af4861','#7fc4ae'][i%4],i?'street':'vendor',i%4)))
 const sisters=[add(human('#d55579','sister',1)),add(human('#6958ce','sister',2))]
 const ladder=add(new T.Group())
 const mat=new T.MeshLambertMaterial({color:'#ffb435'})
 for(let i=-2;i<12;i++){
  const rail=i<0
  const bar=new T.Mesh(new T.BoxGeometry(rail?.09:1,rail?4.95:.06,.11),mat)
  bar.position.set(rail?i===-2?-.5:.5:0,rail?2.47:.26+i*.395,0)
  ladder.add(bar)
 }
 const marker=document.createElement('canvas')
 marker.width=384;marker.height=112
 const map=new T.CanvasTexture(marker);map.colorSpace=T.SRGBColorSpace
 const pin=add(new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false})))
 pin.renderOrder=20
 const ripples=add(new T.InstancedMesh(new T.RingGeometry(.89,1,14),new T.MeshBasicMaterial({color:'#d8faff',transparent:true,opacity:.43,depthWrite:false}),72))
 ripples.frustumCulled=false
 const ripple=new T.Object3D()
 const trail=[]
 const ring=add(new T.Mesh(new T.RingGeometry(1.68,1.8,40),new T.MeshBasicMaterial({color:'#ffcb37',side:T.DoubleSide})))
 ring.rotation.x=-Math.PI/2
 const drops=new Float32Array(6*820)
 for(let i=0;i<drops.length;i+=6){
  drops[i]=Math.random()*30-15;drops[i+1]=Math.random()*18;drops[i+2]=Math.random()*40-33
  drops[i+3]=drops[i]+.055;drops[i+4]=drops[i+1]-.49;drops[i+5]=drops[i+2]
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xcce9ff,transparent:true,opacity:.36,depthWrite:false})))
 rain.frustumCulled=false
 return {scene,van,player,people,cars,sisters,ladder,pin,ring,rain,trail,ripples,ripple}
}
export default function Chase({game,keys,update,sfx}){
 const world=useMemo(create,[]),target=useRef(new T.Vector3()),look=useRef(new T.Vector3()),prev=useRef(''),last=useRef(0)
 useFrame(({camera,gl,clock},delta)=>{
  const p=game.current,t=clock.elapsedTime,dt=Math.min(.15,delta)
  const {van,player,people,cars,sisters,ladder,pin,ring,rain,trail,ripples,ripple}=world
  const old=p.phase
  const steps=Math.ceil(dt*60)
  for(let i=0;i<steps;i++)advance(p,dt/steps,keys.current)
  if(old!==p.phase||t-last.current>.085){
   last.current=t;update()
   Object.assign(gl.domElement.dataset,{s:p.s.toFixed(2),x:p.x.toFixed(2),speed:p.v.toFixed(2),phase:p.phase})
  }
  if(sfx.current)sfx.current.tick(p)
  const menu=p.phase==='menu',car=p.van||p,foot=!!p.van,anim=menu?t:p.t
  van.position.set(car.x,0,-car.s);van.rotation.y=car.yaw
  van.userData.flash.forEach((m,i)=>m.visible=(Math.sin(t*14)>0)===(i===0))
  player.visible=foot
  const walking=p.v>0&&active(p)
  animate(player,p.x,Math.abs(p.x)>7?.14:0,-p.s,p.phase==='safe'?-Math.PI*.7:p.yaw,t,dt,walking?p.v:0,
   p.phase==='deploy'&&!p.penalty?'carry':p.phase==='descend'||p.phase==='safe'?'signal':'')
  traffic(anim).forEach((b,i)=>{
   cars[i].position.set(b.x,0,-b.s)
   cars[i].rotation.y=b.x>0?Math.PI:0
   cars[i].visible=b.s<151&&b.s> -12
  })
  people.forEach((m,i)=>{
   const s=i===0?165:i*12+Math.sin(anim*.37+i)*3
   m.visible=Math.abs(s-p.s)<50&&s>p.s-12
   if(m.visible)animate(m,i===0?-7.85:i%2?8.12:-8.13,.14,-s,i===0?Math.PI:Math.cos(anim*.37+i)>0?0:Math.PI,anim+i,dt,i?1.1:0,!i&&p.phase==='witness'?'signal':'')
  })
  const descended=p.phase==='escort'||p.phase==='safe'
  const climbing=p.phase==='descend'
  ladder.visible=climbing||descended||(p.phase==='deploy'&&!p.penalty)
  const carrying=p.phase==='deploy'
  if(!carrying){
   ladder.position.set(-8.18,.14,-174)
   ladder.rotation.set(0,Math.PI/2,0)
   ladder.rotateX(-.32)
  }else{
   const a=player.rotation.y
   ladder.position.set(p.x+.53*Math.cos(a)+1.6*Math.sin(a),1,-p.s-.53*Math.sin(a)+1.6*Math.cos(a))
   ladder.rotation.set(0,a,0)
   ladder.rotateX(-Math.PI/2)
  }
  if(!descended)trail.length=0
  else if(!trail.length||Math.hypot(p.x-trail[0].x,p.s-trail[0].s)>.14){
   trail.unshift({x:p.x,s:p.s})
   if(trail.length>24)trail.pop()
  }
  sisters.forEach((m,i)=>{
   m.visible=p.s>120
   if(!m.visible)return
   m.userData.shadow.visible=descended
   const frac=climbing?clamp((p.hold-i*1.82)/2,0,1):0
   if(p.phase==='safe'){
    const x=8.2+i*.55,z=-183.1-i*.95
    const dx=x-m.position.x,dz=z-m.position.z
    const angle=Math.hypot(dx,dz)>.15?Math.atan2(-dx,-dz):-Math.PI*.35
    m.position.lerp(target.current.set(x,.14,z),1-Math.exp(-dt*6))
    animate(m,m.position.x,m.position.y,m.position.z,angle,t+i,dt,Math.hypot(dx,dz)>.12?3:0)
   }else if(descended){
    const dest=trail[Math.min(trail.length-1,5+i*6)]
    const side=i?.28:-.28
    const x=dest.x+side*Math.cos(p.yaw),z=-dest.s-side*Math.sin(p.yaw)
    const dx=x-m.position.x,dz=z-m.position.z
    const angle=Math.hypot(dx,dz)>.15?Math.atan2(-dx,-dz):m.rotation.y
    m.position.lerp(target.current.set(x,Math.abs(x)>7?.14:0,z),1-Math.exp(-dt*6))
    animate(m,m.position.x,m.position.y,m.position.z,angle,t+i,dt,Math.hypot(dx,dz)>.12?3:0)
   }else animate(m,-9.62+frac*1.86,4.42-frac*4.28,-174+(i?1:-1)*(1-frac),frac>0?Math.PI/2:-Math.PI/2,t,dt,0,frac>0&&frac<1?'climb':frac===0?'signal':'')
  })
  const dest=goal(p)
  pin.visible=ring.visible=!!dest
  if(dest){
   const id=p.phase+Boolean(near(p))
   if(pin.name!==id){
    const c=pin.material.map.image.getContext('2d')
    const title={drive:'PARK HERE',witness:'FRUIT SELLER',deploy:'YELLOW SHEET',kit:'EQUIPMENT',escort:'CLINIC'}[p.phase]
    c.clearRect(0,0,384,112);c.fillStyle='#ffca59';c.beginPath();c.roundRect(3,2,378,78,18);c.fill()
    c.beginPath();c.moveTo(166,78);c.lineTo(218,78);c.lineTo(192,110);c.fill()
    c.fillStyle='#102030';c.font='900 35px Segoe UI';c.textAlign='center'
    c.fillText((near(p)?(p.phase==='drive'?'F  ':'E  '):'')+title,192,54,350)
    pin.material.map.needsUpdate=true;pin.name=id
   }
   pin.scale.set(.184,.054,1)
   pin.position.set(dest.x,(p.phase==='witness'?3.19:p.phase==='deploy'?4:3.15)+.09*Math.sin(t*3),-dest.s)
   pin.visible=Math.abs(dest.s-p.s)<67
   ring.position.set(dest.x,.19,-dest.s)
  }
  for(let i=0;i<72;i++){
   const w=water[i%3],f=(t*1.7+i*.618)%1,d=.8*Math.sin(i*17)
   ripple.position.set(w.x+Math.cos(i*2.56)*w.rx*d,.048,-w.s+Math.sin(i*2.56)*w.rs*d)
   ripple.rotation.x=-Math.PI/2;ripple.scale.setScalar(.03+f*.26);ripple.updateMatrix()
   ripples.setMatrixAt(i,ripple.matrix)
  }
  ripples.instanceMatrix.needsUpdate=true
  const positions=rain.geometry.attributes.position
  for(let i=1;i<positions.array.length;i+=6){
   positions.array[i]=(positions.array[i]+18-17*dt)%18
   positions.array[i+3]=positions.array[i]-.49
  }
  positions.needsUpdate=true;rain.position.set(p.x,-1,-p.s)
  for(const g of world.scene.children){
   if(g.userData.block)g.visible=Math.abs(g.position.z+p.s)<79&&g.position.z+p.s<17
  }
  const fov=foot?49:menu?48:54+Math.abs(p.v)*.37
  camera.fov=T.MathUtils.damp(camera.fov,fov,5,dt)
  camera.updateProjectionMatrix()
  const face=foot?0:p.yaw*.31
  const dist=(foot?5.95:9.15)+p.zoom
  const pos=target.current
  if(menu)pos.set(car.x+6.3+Math.sin(t*.28)*.55,2.25,6.7)
  else pos.set(clamp(p.x+Math.sin(face+p.look)*dist,-7.2,7.2),foot?(p.phase==='kit'?6.8:3.31):4.24,-p.s+Math.cos(face+p.look)*dist)
  // Pull inward before the camera crosses an awning, parked van or stall.
  if(foot&&Math.abs(pos.x-car.x)<1.85&&Math.abs(pos.z+car.s)<3.9)pos.y=Math.max(pos.y,4.9)
  if(foot&&p.x< -5.3&&p.s>164&&p.s<174)pos.x=Math.max(-5.35,pos.x)
  if(p.phase==='safe')pos.set(2.4,2.35,-177.2)
  const snap=prev.current==='menu'&&!menu||!prev.current||p.reset
  if(climbing)pos.set(-3.1,3.45,-169.4)
  camera.position.lerp(pos,snap?1:1-Math.exp(-dt*10))
  if(p.impact>1.16)camera.position.x+=Math.sin(t*102)*.11
  if(menu)pos.set(-5.2,1.7,-1.2)
  else pos.set(p.x-Math.sin(face)*4,foot?1.24:1.42,-p.s-(foot?(p.phase==='kit'?-1:2.6):5.5))
  if(climbing)pos.set(-8.75,2.72,-174)
  if(p.phase==='safe')pos.set(8.1,1.8,-184.8)
  look.current.lerp(pos,snap?1:1-Math.exp(-dt*15))
  camera.lookAt(look.current)
  prev.current=p.phase;p.reset=false
 })
 return <>
 <color attach="background" args={['#ebd1ba']}/><fog attach="fog" args={['#a7b6c5',11,77]}/>
 <hemisphereLight args={['#d2eaff','#91819b',1.72]}/>
 <directionalLight position={[15,26,12]} color="#ffdcaf" intensity={2.34}/>
 <primitive object={world.scene}/>
 </>
}
