// Street coordinates in metres. s increases north, world Z is -s.
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)
export const sites={
 drive:{x:-2.5,s:158}, witness:{x:-7.9,s:164}, deploy:{x:-8.1,s:174}, escort:{x:7.9,s:181}
}
export const blocks=[{x:-4.6,s:57,w:4.8},{x:1.2,s:108,w:4.4}]
export const water=[{x:4,s:79,rx:3.2,rs:11},{x:-4.7,s:134,rx:3,rs:10},{x:0,s:171,rx:5.4,rs:5}]
export const wet=(x,s)=>water.some(b=>((x-b.x)/b.rx)**2+((s-b.s)/b.rs)**2<1)
export function traffic(t){
 return [
  {kind:'auto',x:-3.8,s:18+t*5.6,len:2.7},
  {kind:'bus',x:5.25,s:193-(t*10+55)%220,len:9},
  {kind:'car',x:4.7,s:193-(t*13+130)%220,len:4},
  {kind:'scooter',x:-5.6,s:30+t*9,len:1.9}
 ]
}
export function fresh(){
 return {phase:'menu',x:-3,s:0,v:0,yaw:0,t:0,left:145,damage:0,penalty:0,
  verified:false,impact:0,hold:0,van:null,msg:'',until:0,wet:false,horn:0,look:0,zoom:0}
}
export const active=p=>['drive','witness','kit','deploy','descend','escort'].includes(p.phase)
export const goal=p=>p.phase==='kit'?p.van:sites[p.phase]
export const near=p=>p.phase==='drive'?Math.abs(p.s-158)<7&&p.x<.8:goal(p)&&distance(p,goal(p))<(p.phase==='kit'?3.6:2.5)
export const points=p=>Math.max(0,Math.floor((p.phase==='safe'?700+p.left*3:0)+(p.verified?50:0)-p.damage*60-p.penalty))
export function notice(p,msg,secs=2.8){p.msg=msg;p.until=p.t+secs}
function bump(p,msg){
 if(p.impact<=0){
  p.damage++;p.impact=1.4;p.left-=5
  notice(p,msg+' · −5 s',1.8)
 }
 p.v=0
}
export function advance(p,dt,keys){
 if(!active(p))return
 p.left-=dt;p.t+=dt;p.impact=Math.max(0,p.impact-dt);p.horn=Math.max(0,p.horn-dt)
 if(p.left<=0||p.damage>=5){p.phase='failed';return}
 const f=Number(keys.has('w'))-Number(keys.has('s')),r=Number(keys.has('d'))-Number(keys.has('a'))
 if(p.phase==='drive'){
  const speed=keys.has(' ')?0:f>0?(p.wet?7:18):f<0?-6:0
  p.v+=(speed-p.v)*(1-Math.exp(-dt*(keys.has(' ')?11:f?1.65:2.6)))
  p.yaw+=(-r*.48-p.yaw)*(1-Math.exp(-9*dt))
  const s=p.s+Math.cos(p.yaw)*p.v*dt
  const x=p.x-Math.sin(p.yaw)*(Math.abs(p.v)+1.9)*dt
  if(s>169||s< -3){p.v=0;notice(p,s>169?'Road closed · S to reverse':'Drive forward with W');return}
  if(Math.abs(x)>6.05){
   if(Math.abs(p.v)>8)bump(p,'Kerb strike')
   p.x=clamp(x,-6.05,6.05)
  }else p.x=x
  for(const b of blocks){
   if(Math.abs(x-b.x)<b.w/2+1&&Math.abs(s-b.s)<3){
    if(Math.abs(p.v)>3)bump(p,'Barrier hit')
    else{p.v=0;notice(p,'Blocked · reverse and steer around',1)}
    return
   }
  }
  for(const b of traffic(p.t)){
   if(!p.impact&&Math.abs(x-b.x)<(b.kind==='scooter'?1.35:1.97)&&Math.abs(s-b.s)<2.3+b.len/2){
    bump(p,'Traffic collision');return
   }
  }
  p.s=s
 }else if(p.phase==='descend'){
  p.hold+=dt
  if(p.hold>=4){p.phase='escort';p.hold=0;notice(p,'Both safe on the ground · lead them to the clinic')}
 }else{
  const step=(p.wet?1.8:p.phase==='escort'?3.6:5.2)*dt/(Math.hypot(f,r)||1)
  const x=clamp(p.x+r*step,-9.4,9.4),s=clamp(p.s+f*step,144,191)
  const solid=(a,b)=>(Math.abs(a-p.van.x)<1.32&&Math.abs(b-p.van.s)<2.62)||(a< -6.58&&Math.abs(b-165)<1.01)
  if(!solid(x,p.s))p.x=x
  if(!solid(p.x,s))p.s=s
  if(r||f)p.yaw=Math.atan2(-r,f)
  p.v=(f||r)?step/dt:0
  if(p.phase==='deploy'){
   p.hold=near(p)&&keys.has('e')?p.hold+dt:0
   if(p.hold>=2){p.hold=0;p.phase='descend'}
  }
 }
 p.wet=wet(p.x,p.s)
}
export function action(p,key){
 if(key==='h'){p.horn=.5;return}
 if(p.phase==='drive'&&key==='f'){
  if(!near(p)||Math.abs(p.v)>.65){notice(p,'Stop inside the left parking bay first');return}
  p.van={x:p.x,s:p.s,yaw:p.yaw}
  p.x+=p.s>163&&p.x< -4.9?1.65:-1.65;p.v=0;p.yaw=0;p.phase='witness'
 }else if(key==='e'&&near(p)){
  if(p.phase==='witness')p.phase='report'
  else if(p.phase==='kit')p.phase='choose'
  else if(p.phase==='escort')p.phase='safe'
 }
}
