export const block=480, limit=4*block
export const gap=n=>Math.abs(n-Math.round(n/block)*block)
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const barriers=[{x:960,y:720},{x:720,y:960},{x:1680,y:1440}]
export const pools=[{x:1240,y:1440},{x:1440,y:850},{x:480,y:1130},{x:1320,y:480}]
export const holes=[{x:820,y:1440},{x:1440,y:1100},{x:1050,y:480}]
export function road(x,y,r=20){
 return x>=-80+r&&x<=limit+80-r&&y>=-80+r&&y<=limit+80-r&&
 Math.min(gap(x),gap(y))<=88-r&&!barriers.some(b=>distance({x,y},b)<52+r)
}
export const targets=[{x:1440,y:1440},{x:1440,y:480},{x:480,y:480}]
export function spawn(stage=0){
 return {x:480,y:1440,a:0,v:0,t:0,hits:0,stage,ouch:0,wet:false}
}
export function simulate(p,k,dt){
 p.t+=dt
 p.ouch=Math.max(0,p.ouch-dt)
 if(p.van){
  const dx=Number(k.has('d'))-Number(k.has('a')),dy=Number(k.has('s'))-Number(k.has('w'))
  const scale=118*dt/(Math.hypot(dx,dy)||1)
  const x=p.x+dx*scale,y=p.y+dy*scale
  if(dx||dy)p.a=Math.atan2(dy,dx)
  if(road(x,y,9)&&distance({x,y},p.van)<155){p.x=x;p.y=y}
  return
 }
 const turn=Number(k.has('d'))-Number(k.has('a'))
 const gas=Number(k.has('w'))-Number(k.has('s'))
 p.wet=pools.some(b=>distance(p,b)<89)
 const drag=k.has(' ')?740:gas?0:195
 p.v=Math.sign(p.v)*Math.max(0,Math.abs(p.v)-drag*dt)
 if(!k.has(' '))p.v+=gas*(gas*p.v<0?510:248)*dt
 p.v=Math.max(-115,Math.min(p.wet?128:294,p.v))
 if(holes.some(b=>distance(p,b)<27))p.v=Math.min(p.v,85)
 p.a+=turn*dt*(Math.abs(p.v)>145?1.95:2.65)
 if(!turn){
  const delta=Math.round(p.a/(Math.PI/2))*Math.PI/2-p.a
  if(Math.abs(delta)<.28)p.a+=delta*Math.min(1,dt*15)
 }
 const x=p.x+Math.cos(p.a)*p.v*dt,y=p.y+Math.sin(p.a)*p.v*dt
 const car=traffic(p.t).find(b=>distance({x,y},b)<(b.type===1?47:34))
 if(car&& !p.ouch && Math.abs(p.v)>45 && !p.horn){
  p.hits++;p.ouch=1;p.v*=.18
 }else if(road(x,y)){p.x=x;p.y=y}
 else{
  if(Math.abs(p.v)>40&&!p.ouch){p.hits++;p.ouch=1}
  p.v=0
 }
}
export function toggleFoot(p){
 if(p.van){
  if(distance(p,p.van)>58)return 'Walk closer to the van to get in'
  Object.assign(p,p.van);p.van=null
  return 'Back in the van'
 }
 if(Math.abs(p.v)>5)return 'Stop with Space before getting out'
 p.v=0;p.van={x:p.x,y:p.y,a:p.a}
 for(const side of [1,-1]){
  const x=p.x-Math.sin(p.a)*side*32,y=p.y+Math.cos(p.a)*side*32
  if(road(x,y,9)){p.x=x;p.y=y;break}
 }
 return 'On foot · WASD walk · F near van to return'
}
export const canAct=p=>distance(p,targets[p.stage])<95&&Math.abs(p.v)<25


export function traffic(t){
 return Array.from({length:32},(_,i)=>{
  const vertical=i%2, dir=i%4<2?1:-1, type=(Math.floor(i/4)+i)%4
  const a=(i*719+t*[83,69,91,108][type])%(limit+140)-70
  const lane=Math.floor(i/2)%5
  const openLane=vertical?(lane===2?0:lane):(lane===2?4:lane===3?1:lane)
  const b=openLane*block-dir*53
  const v=dir===1?a:limit-a
  return {x:vertical?b:v,y:vertical?v:b,a:vertical?dir*Math.PI/2:dir===1?0:Math.PI,type}
 })
}

// Route from the closest reachable junction along open street segments.
export function route(p){
 const goal=targets[p.stage], grid=n=>Math.round(n/block)*block
 const seeds=[{x:grid(p.x),y:grid(p.y)}]
 if(gap(p.x)>68)seeds.push({x:seeds[0].x+Math.sign(p.x-seeds[0].x)*block,y:seeds[0].y})
 if(gap(p.y)>68)seeds.push({x:seeds[0].x,y:seeds[0].y+Math.sign(p.y-seeds[0].y)*block})
 const clear=(a,b)=>!barriers.some(o=>distance(a,o)+distance(o,b)<distance(a,b)+60)
 const queue=seeds.filter(s=>clear(p,s)).map(s=>[s]),seen=new Set()
 while(queue.length){
  const path=queue.shift(),last=path.at(-1),key=last.x+','+last.y
  if(seen.has(key))continue
  seen.add(key)
  if(distance(last,goal)===0){
   while(path.length>1&&(distance(p,path[0])<60||distance(p,path[1])<block&&clear(p,path[1])))path.shift()
   return path
  }
  for(const [dx,dy] of [[1,0],[0,-1],[-1,0],[0,1]]){
   const next={x:last.x+dx*block,y:last.y+dy*block}
   if(road(next.x,next.y)&&clear(last,next))queue.push([...path,next])
  }
 }
 return [goal]
}
