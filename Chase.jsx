import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {district,human,vehicle} from './District'
import {active,advance,goal,traffic,clamp} from './rescue.mjs'

function create(){
 const scene=district()
 const add=o=>{scene.add(o);return o}
 const van=add(vehicle('van')),player=add(human('#ef5327',true))
 const cars=traffic(0).map(b=>add(vehicle(b.kind)))
 const people=Array.from({length:13},(_,i)=>add(human(['#efb850','#61aeca','#af4861','#7fc4ae'][i%4])))
 const sisters=[add(human('#d55579')),add(human('#7a62c8'))]
 const ladder=add(new T.Group())
 const mat=new T.MeshLambertMaterial({color:'#ffb435'})
 for(let i=-2;i<12;i++){
  const rail=i<0
  const bar=new T.Mesh(new T.BoxGeometry(rail?.09:1,rail?4.95:.06,.11),mat)
  bar.position.set(rail?i===-2?-.5:.5:0,rail?2.47:.26+i*.395,0)
  ladder.add(bar)
 }
 const pin=add(new T.Mesh(new T.OctahedronGeometry(.45),new T.MeshBasicMaterial({color:'#ffcd40'})))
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
 return {scene,van,player,people,cars,sisters,ladder,pin,ring,rain}
}
function pose(actor,x,y,z,a,t,walking){
 actor.position.set(x,y,z);actor.rotation.y=a
 actor.userData.limbs.forEach((b,i)=>b.rotation.x=walking?Math.sin(t*8)*.49*(i===0||i===3?1:-1):0)
}

export default function Chase({game,keys,update,sfx}){
 const world=useMemo(create,[]),target=useRef(new T.Vector3()),look=useRef(new T.Vector3()),prev=useRef(''),last=useRef(0)
 useFrame(({camera,gl,clock},delta)=>{
  const p=game.current,t=clock.elapsedTime,dt=Math.min(.15,delta)
  const {van,player,people,cars,sisters,ladder,pin,ring,rain}=world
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
  pose(player,p.x,Math.abs(p.x)>7?.14:0,-p.s,p.yaw,t,p.v>0&&active(p))
  traffic(anim).forEach((b,i)=>{
   cars[i].position.set(b.x,0,-b.s)
   cars[i].rotation.y=b.x>0?Math.PI:0
   cars[i].visible=b.s<151&&b.s> -12&&!(b.x<0&&Math.abs(b.s-57)<5)
  })
  people.forEach((m,i)=>{
   const s=i===0?165:i*12+Math.sin(anim*.37+i)*3
   pose(m,i===0?-7.85:i%2?8.33:-8.46,.14,-s,i===0?Math.PI/2:Math.cos(anim*.37+i)>0?0:Math.PI,anim+i,i!==0)
  })
  const descended=p.phase==='escort'||p.phase==='safe'
  const climbing=p.phase==='descend'
  ladder.visible=climbing||descended||(p.phase==='deploy'&&!p.penalty)
  const carrying=p.phase==='deploy'
  ladder.position.set(carrying?p.x+.49:-8.18,carrying?.3:.14,carrying?-p.s:-174)
  if(!carrying){
   ladder.rotation.set(0,Math.PI/2,0)
   ladder.rotateX(-.32)
  }
  else {ladder.position.set(p.x+.53,1,-p.s+1.6);ladder.rotation.set(-Math.PI/2,0,0)}
  sisters.forEach((m,i)=>{
   m.userData.shadow.visible=descended
   const frac=climbing?clamp((p.hold-i*1.82)/2,0,1):0
   if(descended){
    m.position.lerp(target.current.set(p.x-1.1,p.x>7?.14:0,-p.s+.8+i*1.05),1-Math.exp(-dt*3))
    pose(m,m.position.x,m.position.y,m.position.z,p.yaw,p.t+i,p.v>0)
   }else pose(m,-9.62+frac*1.5,4.42-frac*4.28,-174+(i?1:-1)*(1-frac),Math.PI/2,p.t,frac>0&&frac<1)
  })
  const dest=goal(p)
  pin.visible=ring.visible=!!dest
  if(dest){
   pin.position.set(dest.x,3.1+.22*Math.sin(t*3),-dest.s);pin.rotation.y=t
   ring.position.set(dest.x,.19,-dest.s)
  }
  const positions=rain.geometry.attributes.position
  for(let i=1;i<positions.array.length;i+=6){
   positions.array[i]=(positions.array[i]+18-17*dt)%18
   positions.array[i+3]=positions.array[i]-.49
  }
  positions.needsUpdate=true;rain.position.set(p.x,-1,-p.s)
  for(const g of world.scene.children){
   if(g.userData.block)g.visible=Math.abs(g.position.z+p.s)<79&&g.position.z+p.s<17
  }
  const face=foot?0:p.yaw*.38
  const dist=(foot?5.6:9.6)+p.zoom
  const pos=target.current
  if(menu)pos.set(car.x+5.5+Math.sin(t*.28)*.8,2.4,6)
  else pos.set(clamp(p.x+Math.sin(face+p.look)*dist,-8.92,8.92),foot?(p.phase==='kit'?6.45:3.96):4.85,-p.s+Math.cos(face+p.look)*dist)
  if(climbing)pos.set(-9,2.67,-174)
  const snap=prev.current==='menu'&&!menu||!prev.current||p.reset
  if(climbing)pos.set(-3.1,3.45,-169.4)
  camera.position.lerp(pos,snap?1:1-Math.exp(-dt*10))
  if(p.impact>1.16)camera.position.x+=Math.sin(t*102)*.11
  if(menu)pos.set(-5.2,1.7,-1.2)
  else pos.set(p.x-Math.sin(face)*4,foot?1.24:1.42,-p.s-(foot?(p.phase==='kit'?-1:2.6):5.5))
  look.current.lerp(pos,snap?1:1-Math.exp(-dt*15))
  camera.lookAt(look.current)
  prev.current=p.phase;p.reset=false
 })
 return <>
 <color attach="background" args={['#b4c8dc']}/><fog attach="fog" args={['#9ab0c7',14,87]}/>
 <hemisphereLight args={['#d9eeff','#827c96',1.92]}/>
 <directionalLight position={[15,26,12]} color="#ffe4bc" intensity={2.02}/>
 <primitive object={world.scene}/>
 </>
}
