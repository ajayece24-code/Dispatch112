import * as T from 'three'
import {person} from './Actors'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {blocks,water} from './rescue.mjs'

const dark='#192334',glass='#183b50',white='#eee7d5',gold='#ffb42d',red='#d42b39'
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g
}
function mesh(parent,geo,material,x,y,z){
 const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m
}
// Batch repeated architectural pieces and vehicle parts by primitive.
function batch(parent){
 const pieces={}
 function part(type,x,y,z,w,h,d,col,rz=0,ry=0,rx=0){
  const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d))
  ;(pieces[type]??=[]).push([matrix,new T.Color(col)])
 }
 const box=(...args)=>part('box',...args),tube=(...args)=>part('tube',...args),round=(...args)=>part('round',...args),leaf=(...args)=>part('leaf',...args)
 function done(){
  for(const [type,all] of Object.entries(pieces)){
   const geo=type==='box'?new T.BoxGeometry():type==='tube'?new T.CylinderGeometry(.5,.5,1,10):type==='round'?new RoundedBoxGeometry(1,1,1,1,.09):new T.DodecahedronGeometry(.5)
   const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),all.length)
   all.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   parent.add(m)
  }
 }
 return {box,tube,leaf,round,done}
}
function label(parent,x,y,z,w,h,title,sub,bg,color='#fff',rot=0){
 const map=texture(512,128,(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=color
  c.textAlign='center';c.font='900 '+(sub?56:76)+'px Arial';c.fillText(title,256,sub?58:90,485)
  if(sub){c.font='bold 41px Nirmala UI, sans-serif';c.fillText(sub,256,110,480)}
  c.fillRect(5,4,502,3);c.fillRect(5,121,502,3)
 })
 const m=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);m.rotation.y=rot;return m
}
function light(parent,x,y,z,color,size){
 const map=texture(64,64,c=>{
  const grad=c.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'white');grad.addColorStop(.23,'#ffffff55');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,64,64)
 })
 const m=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 m.position.set(x,y,z);m.scale.set(size,size,1);parent.add(m);return m
}
function shadow(parent,w,d,x=0,z=0){
 const map=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#050818dd');g.addColorStop(.62,'#06091799');g.addColorStop(1,'#06091700');c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const m=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,.035,z)
 m.rotation.x=-Math.PI/2
 return m
}

export function vehicle(type){
 const g=group(),{box,round,tube,leaf,done}=batch(g)
 const van=type==='van',bus=type==='bus',auto=type==='auto',bike=type==='scooter'
 const w=van?2.12:bus?2.42:auto?1.5:bike?.48:1.82
 const d=van?4.85:bus?9:auto?2.6:bike?1.9:4.25
 const h=van?2.45:bus?3:auto?1.79:bike?.9:1.48
 const color=van?'#edf3f1':bus?'#1589b4':auto?'#159559':bike?'#ae3238':'#dc6135'
 shadow(g,w*2,d*1.52)
 for(const end of [-1,1])for(const side of [-1,1]){
  if((bike||auto&&end<0)&&side===-1)continue
  const x=side*(bike||auto&&end<0?0:w/2-.055),z=end*d*.34,r=bus?.46:bike?.24:.34
  tube(x,r,z,2*r,.19,2*r,'#111824',Math.PI/2)
  tube(x+side*.1,r,z,1.18*r,.05,1.18*r,'#99adbb',Math.PI/2)
  tube(x+side*.13,r,z,r*.52,.045,r*.52,dark,Math.PI/2)
  if(!bike)for(let n=0;n<6;n++)tube(x+side*.135,r+Math.sin(n*1.047)*r*.43,z+Math.cos(n*1.047)*r*.43,.052,.024,.052,dark,Math.PI/2)
 }
 round(0,h*.38,0,w,h*.44,d,color)
 if(bike){
  round(0,.84,.15,.52,.24,1.1,dark);round(0,1.22,.08,.57,.72,.48,'#ffb736')
  leaf(0,1.78,.04,.49,.51,.48,dark);box(0,1.1,-.55,1,.08,.08,dark)
  round(0,1.77,-.14,.36,.15,.15,'#7db9c4')
  round(0,.85,-.56,.53,.78,.31,color,0,0,-.18)
  round(0,.65,.82,.45,.15,.09,red)
  for(const side of [-1,1]){
   tube(side*.27,1.28,-.23,.143,.69,.143,gold,0,0,.91)
   tube(side*.23,.61,-.13,.19,.61,.19,dark)
   tube(side*.41,1.22,-.53,.031,.31,.031,dark)
   leaf(side*.41,1.4,-.53,.17,.1,.07,dark)
  }
 }else{
  round(0,h*.74,van?.15:0,w*.97,h*.46,d*(auto?.84:van?.92:bus?.98:.68),auto?gold:van?white:glass)
  round(0,h*.97,0,w*.99,.17,auto?d*.88:van||bus?d*.98:d*.62,auto?gold:white)
  for(const side of [-1,1]){
   box(w*.505*side,h*.49,0,.03,.19,d*.99,van?red:auto?gold:white)
   for(let i=0;i<(bus?8:van?2:1);i++){
    const z=bus?i-3.5:van?-1.45+i*1.65:0
    box(w*.49*side,h*.757,z,.04,h*.29,bus?.87:van?1.21:1.63,glass)
   }
   box(side*w*.55,h*.7,-d*.33,.22,.3,.16,dark)
   box(side*w*.37,.81,-d/2,.31,.22,.09,'#ffedac')
   box(side*w*.39,.86,d/2,.23,.34,.07,red)
  }
  box(0,h*.75,-d*(auto?.429:van?.431:.495),w*.83,h*.31,.06,glass)
  box(0,.42,d/2,w,.2,.15,dark)
 }
 if(auto){
  round(0,1.25,1.111,1.21,.45,.06,glass)
  box(0,1.38,1.15,1.07,.028,.03,'#52758a')
  for(let i=0;i<5;i++)box(0,.52+i*.051,1.31,.68,.027,.033,dark)
  label(g,0,.88,1.34,.6,.166,'KA 05 849','',gold,dark)
  round(0,.57,-1.22,.66,.54,.44,color)
  for(const side of [-1,1])box(.741*side,1.27,0,.05,.66,.077,dark)
 }
 if(bus||type==='car'){
  box(0,.52,-d/2-.04,w*.96,.17,.09,dark)
  for(let j=0;j<4;j++)box(0,.61+.064*j,-d/2-.07,w*.45,.034,.05,'#a4b6be')
  if(bus){
   for(const x of [-.55,.55])box(x,1.27,-4.55,1.08,.86,.13,glass)
   box(0,1.07,-4.61,2.32,.11,.08,white)
   for(const side of [-1,1])for(let i=-3;i<=3;i++)box(side*1.201,2.18,i,.06,.89,.064,'#ccd3ce')
  }else{
   round(0,.86,-1.58,1.79,.22,.98,color)
   box(0,1.45,0,1.66,.095,2.35,color)
  }
  for(const side of [-1,1])light(g,side*w*.37,.85,-d/2-.1,'#ffdf91',1.44)
 }
 if(van){
  box(0,.365,2.55,2.23,.145,.27,'#303a45')
  for(let j=0;j<17;j++)box(-.96+j*.12,.45,2.59,.045,.021,.16,'#abbac1')
  for(const side of [-1,1]){
   const x=side*.442
   box(x,1.45,2.406,.875,1.82,.07,'#b4c6cb')
   box(x,1.45,2.448,.834,1.77,.04,'#f3f4ed')
   round(x,1.9,2.48,.748,.71,.08,dark)
   box(x,1.91,2.528,.674,.62,.025,glass)
   box(x,1.28,2.48,.84,.13,.05,red)
   for(let k=0;k<3;k++)box(x,.7+k*.151,2.48,.75,.094,.04,k===1?gold:red,-side*.16)
   box(x*.23,1.47,2.508,.13,.057,.061,dark)
   box(side*.975,1.41,2.41,.13,.61,.055,dark)
   for(let i=0;i<3;i++)box(side*.975,1.22+i*.19,2.45,.11,.15,.06,i===1?gold:'#ff273b')
   box(side*.94,2.48,.25,.09,.095,3.85,'#718999')
   box(side*.45,2.63,1.46,.78,.17,.32,side>0?'#146cff':'#ff2339')
  }
  for(const side of [-1,1]){
   label(g,side*1.066,1.54,1.43,1.59,.45,'RESCUE 112','',white,red,side*Math.PI/2)
   box(side*1.075,1.86,1.47,.023,.104,1.49,red)
   box(side*1.075,1.86,1.46,.026,.42,.105,red)
   for(const z of [-1.65,1.65])round(side*1.047,.601,z,.086,.27,.97,'#263649')
   for(const y of [.89,1.76,2.21])box(side*.833,y,2.51,.088,.07,.05,'#718799')
   box(side*1.066,.85,.02,.03,.074,4.63,gold)
   box(side*1.071,1.49,-.64,.025,1.62,.025,'#697884')
   box(side*1.068,1.44,-.86,.048,.065,.22,dark)
  }
  for(let j=0;j<5;j++)box(0,2.527,-1.62+.59*j,1.8,.056,.072,'#8194a1')
  box(0,2.55,1.46,1.78,.09,.4,dark)
  round(0,2.52,-.42,1.25,.22,1.12,'#bcccd2')
  for(let i=0;i<6;i++)box(0,2.642,-.78+i*.13,.94,.018,.056,'#657385')
  box(-.44,1.91,2.55,.12,.46,.04,white);box(-.44,1.91,2.55,.46,.12,.04,white)
  label(g,.448,1.9,2.55,.62,.32,'112','',glass)
  label(g,0,.86,2.56,1.27,.265,'RESCUE','',red)
  label(g,0,.48,2.595,.7,.16,'KA 01 R 112','',gold,dark)
  g.userData.flash=[light(g,-.52,2.72,1.7,'#ff253a',2.45),light(g,.52,2.72,1.7,'#287cff',2.45)]
  for(const x of [-.96,.96])light(g,x,1.39,2.54,'#ff3035',.72)
 }
 if(bus)label(g,0,2.63,-4.55,1.96,.39,'500 D   SILK BOARD','',dark,gold,Math.PI)
 done()
 return g
}

export function human(color,role,variant){
 const g=person(color,role,variant)
 g.userData.shadow=shadow(g,1.3,.88)
 return g
}

const stores=[
 ['112 RESCUE','ತುರ್ತು ಸೇವೆ','#ba3034'],['NANDI COFFEE','ನಂದಿ ಕಾಫಿ','#993c21'],
 ['MALLIGE SILKS','ಮಲ್ಲಿಗೆ ಸಿಲ್ಕ್ಸ್','#873260'],['METRO PHARMA','ಔಷಧಿ','#156559'],
 ['DARSHINI','ದರ್ಶಿನಿ','#be5319'],['AUTO WORKS','ಆಟೋ ವರ್ಕ್ಸ್','#244b83'],
 ['CITY BAKERY','ಬೇಕರಿ','#ad3340'],['BOOK HOUSE','ಪುಸ್ತಕ ಮನೆ','#394675'],
 ['CHAI POINT','ಚಹಾ ಅಂಗಡಿ','#19735b'],['UDUPI TIFFIN','ಉಡುಪಿ ತಿಂಡಿ','#9c411d'],['SAGAR STORES','ಸಾಗರ್ ಅಂಗಡಿ','#137a80']
]
function building(parent,side,i){
 const g=group(parent,side*10.7,0,-i*12-6)
 g.userData.block=true
 g.rotation.y=-side*Math.PI/2
 const {box,tube,leaf,done}=batch(g)
 const seed=i*7+(side+1)*2+60
 const hospital=side===1&&i===15,flat=side===-1&&i===14
 const [en,kn,bg]=hospital?['CITY HOSPITAL','ಆಸ್ಪತ್ರೆ','#007e80']:flat?['SRI NIVAS','ಶ್ರೀ ನಿವಾಸ','#3c527e']:stores[seed%stores.length]
 const col=['#cf9a79','#a7c4bb','#e2c298','#b7a7ab','#d6a99a','#97aece'][seed%6]
 if(i===3&&side===1||i===9&&side===-1){
  box(0,.8,-.5,12,1.6,1,'#beaa88');box(0,1.62,-.5,12,.14,1.17,white)
  for(let n=-5;n<=5;n+=2){
   box(n,1.1,0,.35,2.2,.43,'#a05b42')
   for(let j=0;j<3;j++)leaf(n+j*.32,2.4+j*.3,-1.3,2.45,2.68,2.4,['#2d5445','#507840','#355934'][j])
  }
  box(0,3,-6,12,6,4,col)
  done();return
 }
 const floors=flat?3:1+seed%4,H=4+floors*3.12
 box(0,H/2,-5,11.84,H,9.9,col)
 box(0,1.68,0,11.45,3.25,.14,'#283343')
 for(let j=-2;j<=2;j++){
  const x=j*2.17
  box(x,1.34,.105,1.94,2.5,.12,j===0||seed%3===1?'#273e4c':'#e99c52')
  box(x,1.43,.18,.072,2.6,.1,dark);box(x,1.94,.18,2,.07,.08,dark)
  if(j===0){
   for(const dir of [-1,1]){
    box(dir*.19,1.17,.32,.05,.57,.07,'#e1ceb0')
    box(dir*.5,1.6,.252,.81,.15,.018,bg)
   }
   box(0,.095,.56,2.23,.19,.98,'#c4beb2')
  }else if(seed%3===1){
   for(let n=1;n<13;n++)box(x,n*.19,.242,1.96,.026,.03,'#58717b')
  }else{
   box(x,.48,.26,1.91,.85,.29,bg)
   box(x,.94,.34,1.92,.09,.42,white)
   for(let a=-3;a<=3;a++)box(x+a*.23,1.1,.38,.155,.26+Math.cos(a)*.1,.16,[red,gold,'#197871'][Math.abs(a)%3])
  }
  box(x,2.57,.28,2.09,.13,.19,'#fff3bd')
 }
 for(let k=0;k<floors;k++){
  const y=5.52+3.12*k
  for(const a of [-3.65,0,3.65]){
   box(a,y,.06,2.42,1.94,.22,'#655c59')
   box(a,y,.205,2.21,1.73,.12,(k+seed+Math.abs(a))%3<1?'#ffc684':'#264354')
   for(const x of [-.65,0,.65])box(a+x,y,.309,.057,1.76,.085,'#aaa99b')
   box(a,y+.97,.3,2.67,.14,.91,white)
  }
  if(seed%2===1){
   box(4.92,y-.54,.41,1.34,.73,.63,'#d3d0c5')
   tube(4.92,y-.54,.76,.58,.08,.58,'#495566',0,0,Math.PI/2)
   for(let r=-2;r<=2;r++)box(4.92,y-.54+r*.108,.81,.59,.031,.021,'#afbcbc')
  }
  const width=flat?10:seed%2?6.1:10.8
  box(0,y-1.22,.35,width,.24,2.09,white)
  if(flat&&!k){
   for(const side of [-1,1])box(side*3,y-.29,1.29,3.94,.085,.08,dark)
  }else box(0,y-.29,1.29,width,.085,.08,dark)
  for(let j=0;j<width;j+=.44)if(!flat||k||Math.abs(j-width/2)>1.05)box(j-width/2,y-.75,1.29,.05,.9,.05,dark)
  if(k%2===0){
   tube(1.2,y-.94,.96,.48,.4,.48,'#c85932')
   leaf(1.2,y-.52,.96,.73,.86,.72,'#497748')
   box(-2.4,y-.8,.84,1,.46,.59,seed%2?'#c87267':'#329397')
  }
 }
 box(0,H,.12,12.02,.38,.68,white)
 box(0,H+.49,-.2,11.8,.78,.18,col)
 tube(-2,H+1.14,-2,2.12,2.22,2.12,dark)
 for(let n=0;n<4;n++)tube(-2,H+.37+n*.54,-2,2.16,.072,2.16,'#425262')
 if(seed%3===2){
  for(const x of [-5.1,-1.74,1.74,5.1])box(x,H/2+2,.25,.32,H-4,.49,'#f3dfc2')
  box(0,H+.34,.18,12.15,.47,.94,bg)
 }
 box(5.62,H/2,.2,.23,H,.24,'#59677a')
 box(0,3.49,.42,11.46,1.37,.23,bg)
 label(g,0,3.49,.55,10.99,1.31,en,kn,bg)
 if(seed%3===0&&!flat)box(0,2.61,.94,11.65,.234,1.94,'#485e67')
 else for(let a=0;a<16;a++)if(!flat||Math.abs(a-7.5)>2)box(-5.29+a*.71,2.64,1,.72,.16,1.91,a%2?bg:white,0,0,.22)
 for(const a of [-5.45,5.45])box(a,1.4,.54,.24,2.8,.25,col)
 if(i%2===0||hospital){
  const sign=group(g,-side*4.7,4.42,1.64)
  sign.rotation.y=side*Math.PI/2
  label(sign,0,0,0,2.83,1.16,hospital?'HOSPITAL':en.split(' ')[0],kn,bg)
 }
 if(flat){
  box(2.35,4.75,1.48,1.93,1.87,.054,'#ffce09')
  for(let n=0;n<6;n++)box(1.47+n*.33,4.75,1.51,.034,1.87,.02,'#ffea45')
 }
 done()
}
function asphalt(){
 let seed=15
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 return texture(768,2048,(c,w,h)=>{
  c.fillStyle='#344053';c.fillRect(0,0,w,h)
  for(let i=0;i<360;i++){
   c.fillStyle=i%2?'#17223524':'#a6bcc110';c.fillRect(rand()*w,rand()*h,rand()*24,rand()*930)
  }
  for(const x of [24,738]){c.fillStyle='#dda665';c.fillRect(x,0,5,h)}
  for(const x of [192,570])for(let k=0;k<h;k+=256){c.fillStyle='#abbbbd';c.fillRect(x,k,6,108)}
  for(const x of [376,389]){c.fillStyle='#d5c997';c.fillRect(x,0,4,h)}
  c.fillStyle='#c2cacb'
  for(let x=45;x<735;x+=51)c.fillRect(x,912,26,156)
  for(let i=0;i<64000;i++){
   c.fillStyle=i%2?'#010b2430':'#d5eef31c';c.fillRect(rand()*w,rand()*h,rand()*9,rand()*3)
  }
  for(const x of [83,670,243,504]){
   for(let i=0;i<1300;i++){
    c.fillStyle=x===83||x===670?'#ffb35619':'#a2d5f415'
    c.fillRect(x+rand()*60-30,rand()*h,rand()*18,rand()*8)
   }
  }
 })
}
export function district(){
 const g=group()
 const road=asphalt();road.wrapT=T.RepeatWrapping;road.repeat.y=6
 mesh(g,new T.PlaneGeometry(14,240),new T.MeshPhongMaterial({map:road,specular:0x53647a,shininess:18}),0,0,-90).rotation.x=-Math.PI/2
 for(const side of [-1,1]){
  for(let i=-2;i<18;i++)building(g,side,i)
  for(let i=-1;i<9;i++){
   const s=i*24,x=side*7.42
   const {box,tube,leaf,done}=batch(g)
   box(side*9,.043,-s-12,4,.176,24,'#787982')
   for(let j=0;j<16;j++)box(side*9,.138,-s-1.5*j,3.85,.009,.028,'#484b59')
   box(side*10.23,.141,-s-12,1.18,.013,24,'#50525b')
   if(i===1&&side>0||i===4&&side<0){
    const stop=group(g,side*8.69,0,-s-17)
    box(side*9.29,1.31,-s-17,.17,2.46,5.45,'#176474')
    box(side*8.45,2.69,-s-17,2.79,.19,5.9,'#31505d')
    box(side*8.68,.63,-s-17,.81,.15,4.85,'#d6a760')
    for(const a of [-2.6,0,2.6])tube(side*8.18,1.3,-s-17+a,.11,2.62,.11,'#98b6b9')
    label(stop,-side*1.68,2.55,0,5.86,.53,'BUS STOP    •    500 D    /    SILK BOARD','', '#106c6d',white,-side*Math.PI/2)
    label(stop,0,2.58,2.98,2.46,.72,'BUS STOP','ಬಸ್ ನಿಲ್ದಾಣ','#165765')
   }
   for(let j=0;j<24;j++)box(7*side,.1,-s-j,.19,.22,.98,j%2?'#edb444':'#161e27')
   if(s!==168){
   tube(x,3.56,-s,.134,7.12,.134,dark)
   box(x-side*.98,7.12,-s,2.1,.12,.14,dark)
   box(x-side*2,7,-s,.87,.16,.48,'#fff5c1')
   light(g,x-side*2,6.89,-s,'#ffc777',3)
   if(i%2===1){
    box(x,3.68,-s,.66,1.97,.48,dark)
    for(let n=0;n<3;n++)tube(x,4.31-n*.61,-s+.26,.45,.09,.45,n===1?gold:'#5b3233',0,0,Math.PI/2)
    light(g,x,3.7,-s+.34,'#ffa116',1)
   }
   }
   if(i!==6&&i!==7){
    tube(x,2.26,-s-9,.39,4.5,.39,'#543833')
    shadow(g,5,6,x,-s-9).position.y=.153
    for(const a of [-1,1])tube(x+.56*a,3.71,-s-9,.24,2.7,.22,'#4b352c',-a*.55)
    for(let k=0;k<14;k++)leaf(x+Math.sin(k*2.4)*1.36,4.69+(k*17%5)*.6,-s-9+Math.cos(k*2.4)*1.6,2.18+k%4*.31,2.48,2.95,['#19413b','#326451','#577342','#719559'][k%4])
   }
   for(let l=0;l<2;l++)for(let n=0;n<6;n++){
    const a=7-l*.45-1.17*Math.sin(n*Math.PI/6),b=7-l*.45-1.17*Math.sin((n+1)*Math.PI/6)
    box(x+.19*l,(a+b)/2,-s-4*n-2,.046,.043,4.08,'#272b35',0,0,Math.atan((b-a)/4))
   }
   done()
  }
 }
 for(const b of blocks){
  const {box,done}=batch(g)
  box(b.x,.71,-b.s,b.w,.74,.42,'#e64b2d')
  for(let j=-1;j<=1;j++){
   box(b.x+j*1.35,.46,-b.s,.2,.96,.49,dark)
   box(b.x+j*1.35,.74,-b.s+.26,.35,.76,.05,white,-.31)
  }
  label(g,b.x,1.38,-b.s,2.25,.58,b.x<0?'KEEP RIGHT >':'< KEEP LEFT','',gold,dark)
  done()
 }
 for(const b of water){
  const pond=mesh(g,new T.CircleGeometry(1,48),new T.MeshPhongMaterial({color:'#497395',specular:'#b8e5ff',shininess:12,transparent:true,opacity:.53}),b.x,.023,-b.s)
  const pos=pond.geometry.attributes.position
  for(let i=1;i<pos.count;i++){
   const f=.96+.04*Math.sin(7*i)+.045*Math.cos(i*1.31)
   pos.setXY(i,pos.getX(i)*f,pos.getY(i)*f)
  }
  pond.rotation.x=-Math.PI/2;pond.scale.set(b.rx,b.rs,1)
  const {box,done}=batch(g)
  for(let i=1;i<96;i++)box(b.x+Math.sin(i*2.7)*b.rx*.78,.03,-b.s+Math.cos(i*2.7)*b.rs*(i%17)/20,.12+i%8*.083,.01,.023,'#8bafc0')
  done()
 }
 const {box,tube,leaf,done}=batch(g)
 for(const s of [41,89,149,194]){
  box(0,8.7,-s,19,.07,.07,dark)
  for(let j=-8;j<9;j++)box(j,8.4,-s,.53,.6,.06,[gold,'#ef5740','#258565'][Math.abs(j)%3],.05)
 }
 for(let k=-4;k<5;k++){
  const h=14+Math.sin(k)*9
  box(k*8,h/2,-241,7.9,h,10,'#586779')
  for(let f=2;f<h;f+=3)for(const a of [-2,0,2])box(k*8+a,f,-235.9,1.3,1.8,.2,'#293853')
 }
 for(let i=0;i<7;i++){
  tube(-8+i*2.6,2.7,-205,.42,5.4,.42,'#4b3932')
  for(let n=0;n<4;n++)leaf(-8+i*2.6+Math.cos(n)*1.55,5+n*.86,-205+Math.sin(n)*2,5,4,5,n%2?'#285347':'#426049')
 }
 box(0,.68,-201,16,1.4,.63,'#b4a695')
 label(g,0,1.63,-200.55,6,1.17,'ROAD CLOSED','',gold,dark)
 for(let k=0;k<12;k++)box(-7+k*1.3,.83,-200.64,.62,.86,.15,'#b93622',-.29)
 for(const x of [-1,1])tube(-8+x,.73,-165,.11,1.48,.11,dark)
 box(-8,.88,-165,2.26,.68,.91,'#b1412e')
 for(const x of [-8.96,-7.02])tube(x,1.53,-165,.06,2.68,.06,'#604335')
 for(let j=0;j<10;j++)box(-9.16+j*.258,2.77,-165,.261,.12,1.9,j%2?'#ec743a':'#fce5ac',0,0,.13)
 for(const x of [-8.72,-7.32])tube(x,.43,-164.54,.57,.13,.57,dark,0,0,Math.PI/2)
 label(g,-8,1,-164.52,2,.51,'FRUIT STALL','',dark)
 for(let k=0;k<11;k++)leaf(-9+k*.19,1.33,-165,.22,.22,.22,k%2?gold:'#6dcc4a')
 label(g,7.41,2.23,-182,2.48,.93,'+  SAFE POINT','', '#087154')
 for(const x of [6.17,8.65])box(x,1,-182,.09,2,.09,white)
 for(let a=0;a<12;a++)box(-5.9+a*.56,.024,-151,.34,.03,.18,gold)
 for(const x of [-6,.6])box(x,.024,-158,.13,.03,14,gold)
 done()
 return g
}
