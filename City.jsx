import {block,limit,barriers,pools,holes,traffic,targets,route,distance} from './drive.mjs'

const tau=Math.PI*2, streets=[0,480,960,1440,1920]
const shops=[
 ['DARSHINI','ದರ್ಶಿನಿ','#f29f43'],['CITY CARE +','ಆಸ್ಪತ್ರೆ','#39c3b0'],['METRO MART','ಅಂಗಡಿ','#df666d'],['SCHOOL DEPOT','ಶಾಲೆ','#edb34d'],
 ['FILTER COFFEE','ಕಾಫಿ','#d68454'],['MG ROAD','ಎಂ ಜಿ ರಸ್ತೆ','#739fed'],['BOOK HOUSE','ಪುಸ್ತಕ','#af8cdf'],['TIFFIN ROOM','ತಿಂಡಿ','#e39053'],
 ['SILK BOARD','ಸಿಲ್ಕ್ ಬೋರ್ಡ್','#8598bf'],['112 • RESCUE','ತುರ್ತು ಸೇವೆ','#fd5055'],['INDIRANAGAR','ಇಂದಿರಾನಗರ','#40aec9'],['CLOCK TOWER','ಗಡಿಯಾರ','#f79f46'],
 ['HSR LAYOUT','ಎಚ್ ಎಸ್ ಆರ್','#759ee3'],['BAKERY','ಬೇಕರಿ','#e57675'],['CITY CARE +','ಆಸ್ಪತ್ರೆ','#47bba3'],['KORAMANGALA','ಕೋರಮಂಗಲ','#ce8444']
]
function tools(c){
 function box(x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function text(t,x,y,color,size=12){
  c.fillStyle=color;c.font='bold '+size+'px Segoe UI, sans-serif';c.textAlign='center';c.fillText(t,x,y)
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,1,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,g)
 }
 return {box,dot,text,glow}
}
export function district(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=2320
 const c=tile.getContext('2d'),{box,dot,text,glow}=tools(c)
 c.translate(200,200)
 box(-200,-200,2320,2320,'#152c36')
 let seed=42
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const x of streets){
  for(let rot=0;rot<2;rot++){
   c.save();if(rot)c.transform(0,1,1,0,0,0)
   box(x-88,-88,176,2096,'#354557')
   for(let i=0;i<350;i++)box(x-86+rnd()*168,-88+rnd()*2090,rnd()*5,8+rnd()*72,'#0819270d')
   c.restore()
  }
 }
 for(const x of streets)for(const y of streets){
  box(x-86,y-86,172,172,'#354557')
  for(let j=0;j<4;j++){
   c.save();c.translate(x,y);c.rotate(j*tau/4)
   if(j===0&&y<limit||j===1&&x>0||j===2&&y>0||j===3&&x<limit){
    box(-82,88,2,304,'#dfad67');box(80,88,2,304,'#dfad67')
    for(let d=140;d<365;d+=44)box(-2,d,4,22,'#b2c9cf99')
    for(let d=-68;d<70;d+=15)box(d,95,8,19,'#c5d2da91')
    box(-78,120,71,3,'#c5d2da91')
   }
   c.restore()
  }
 }
 for(let n=0;n<16;n++){
  const x=n%4*block,y=Math.floor(n/4)*block,[en,kn,col]=shops[n]
  c.save();c.translate(x,y)
  box(88,88,304,304,'#8b9498',22);box(92,92,296,296,'#596976',20)
  for(let a=110;a<380;a+=22){box(a,95,1,289,'#405260');box(95,a,289,1,'#405260')}
  box(121,128,252,233,'#14223599',8)
  for(let b=0;b<2;b++){
   const u=b?281:114,w=b?80:158
   box(u,110,w,230,'#172534',6);box(u,267,w,64,'#263446')
   for(let k=u+6;k<u+w-14;k+=18){
    box(k,295,13,31,rnd()>.25?'#ffc87e':'#44688a')
    box(k,300,13,3,'#4d4c52')
    box(k,329,12,41,'#ffc55a18')
   }
   box(u-2,106,w+4,161,'#8191a1',4)
   box(u+3,111,w-6,150,['#42546c','#475e70','#76575c','#536578'][(n+b)%4])
   for(let k=0;k<8;k++)box(u+6,121+k*18,w-12,2,'#10293b38')
   box(u+13,126,47,47,'#24344577',4);box(u+8,120,43,43,'#8796a4',4)
   dot(u+29,141,15,'#334151');dot(u+29,141,5,'#71818f')
   for(let k=0;k<4;k++)box(u+14,130+k*7,30,2,'#89959f')
   box(u+11,211,48,33,'#273945',4)
   for(let k=0;k<6;k++)box(u+15+k*7,214,4,26,'#345880')
   for(let k=u;k<u+w-10;k+=12)box(k,288,12,8,(k-u)%24?col:'#ffefce')
  }
  if(n===11){
   dot(203,170,52,'#152639');dot(203,170,46,'#eac580');dot(203,170,42,'#fff2cd')
   for(let i=0;i<12;i++)dot(203+37*Math.cos(tau*i/12),170+37*Math.sin(tau*i/12),2,'#304059')
   box(201,141,4,30,'#17293a');box(202,168,23,5,'#17293a')
  }
  if(n===14||n===1){
   dot(196,174,58,'#274853');dot(196,174,52,'#c6e5e4');dot(196,174,48,'#274853')
   text('H',196,196,'#e8f6ef',64)
  }
  if(n===9){
   box(129,124,126,106,'#31394b',6);text('112',192,196,'#fff',54)
   box(135,132,114,8,col);box(135,215,114,8,col)
  }
  c.shadowColor=col;c.shadowBlur=12
  box(108,250,170,39,col,4);c.shadowBlur=0
  text(en,193,266,'#101e2e',15);text(kn,193,282,'#101e2e',13)
  for(const [a,b] of [[108,123],[372,192],[346,363],[123,362]]){
   dot(a+6,b+10,29,'#0e1c2d99')
   for(let k=0;k<9;k++){
    const dx=rnd()*31-15,dy=rnd()*31-15
    dot(a+dx,b+dy,14,'#193e40');dot(a+dx-2,b+dy-4,12,['#215651','#26705c','#368064'][k%3])
   }
  }
  for(const a of [92,388]){
   box(a-2,337,4,20,'#263141');dot(a,337,4,'#fff3b0');glow(a,337,79,'#ffcc6355')
  }
  c.restore()
 }
 for(const {x,y} of pools){
  for(let n=0;n<40;n++)dot(x+rnd()*94-47,y+rnd()*94-47,18+rnd()*20,'#2799c04a')
  for(let n=0;n<50;n++)box(x+rnd()*100-63,y+rnd()*110-55,5+rnd()*27,1,'#9edcfa88')
 }
 for(const {x,y} of holes){dot(x,y,20,'#617182');dot(x,y,18,'#172436');dot(x+9,y-6,9,'#172436');box(x-13,y+6,19,2,'#43718c')}
 for(const {x,y} of barriers){
  c.save();c.translate(x,y);if(x%480)c.rotate(tau/4)
  box(-59,-8,118,22,'#101f2f',4)
  for(let i=0;i<10;i++)box(-55+11*i,-8,11,14,i%2?'#ff6732':'#fff5ce')
  for(const a of [-49,49])dot(a,-12,5,'#ffbb32')
  c.restore()
 }
 return tile
}

function vehicle(c,z,t,player=false){
 const {box,dot,text,glow}=tools(c)
 c.save();c.translate(z.x,z.y);c.rotate(z.a)
 const type=player?4:z.type
 if(type===3){
  box(-15,-4,30,9,'#0b1721',5);box(-11,-5,22,10,'#e99550',5)
  dot(0,0,7,'#122034');dot(1,0,5,'#ecbe70');dot(14,0,2,'#fffad2')
 }else{
  const w=[34,76,46,0,62][type],h=[26,32,24,0,34][type]
  if(player){
   const beam=c.createLinearGradient(24,0,210,0);beam.addColorStop(0,'#fff8b955');beam.addColorStop(1,'#fff8b900')
   c.fillStyle=beam;c.beginPath();c.moveTo(25,-14);c.lineTo(210,-77);c.lineTo(210,77);c.lineTo(25,14);c.fill()
  }
  c.translate(-w/2,-h/2)
  box(-2,4,w+6,h+3,'#081725bb',7)
  for(const i of [5,w-15])box(i,-2,10,h+4,'#0c1821',2)
  box(0,0,w,h,['#16934d','#318ad1','#d86349','', '#fcf9e8'][type],6)
  box(w-16,2,10,h-4,'#102638',4);box(w-14,4,2,h-8,'#406277')
  box(4,3,w-22,h-6,['#ffd047','#c5e4f1','#933c37','','#eff5f6'][type],4)
  if(type===1)for(let i=7;i<56;i+=13)box(i,6,9,19,'#89aec8',1)
  for(const a of [3,h-7]){
   box(w-3,a,4,5,'#fff4a0');box(0,a,3,5,'#ff5353')
   if(player)box(4,a,35,4,'#ef484b')
  }
  if(player){
   box(15,9,5,16,'#ed3547');box(10,14,15,6,'#ed3547')
   for(const a of [5,18]){
    const col=(a===5)===(Math.sin(t*13)>0)?'#ff274d':'#19beff'
    box(37,a,7,11,col,2);glow(41,a+5,49,col+'99')
   }
  }
 }
 c.restore()
}

function drawMap(c,p,w,h,full,path){
 const {box,dot,text}=tools(c)
 const size=full?Math.min(w*.85,h*.74):Math.min(178,w*.29)
 c.save();c.translate(full?(w-size)/2:w-size-22,full?(h-size)/2:26)
 box(-6,-6,size+12,size+12,'#081824ed',13)
 c.scale(size/2240,size/2240);c.translate(160,160)
 for(const n of streets){box(-80,n-28,2080,56,'#506479');box(n-28,-80,56,2080,'#506479')}
 for(const b of barriers)dot(b.x,b.y,45,'#ff7261')
 for(const b of pools)dot(b.x,b.y,65,'#488bbd')
 c.strokeStyle='#58f4eb';c.lineWidth=24;c.beginPath();c.moveTo(p.x,p.y)
 for(const a of path)c.lineTo(a.x,a.y)
 c.stroke()
 if(full){
  for(const [i,n] of ['HSR Layout','Shivajinagar','Koramangala','Indiranagar'].entries())text(n,240+i*480,250,'#e3f4ff',50)
  text('112 HQ',480,1350,'#fff',56)
 }
 const g=targets[p.stage]
 dot(g.x,g.y,75,'#ffb439');dot(p.x,p.y,64,'#fff')
 c.translate(p.x,p.y);c.rotate(p.a)
 c.fillStyle='#105562';c.beginPath();c.moveTo(56,0);c.lineTo(-34,-36);c.lineTo(-34,36);c.fill()
 c.restore()
}

export function render(canvas,tile,p,time,mode,rain,progress){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const {box,dot,text,glow}=tools(c)
 const hero=mode==='home',zoom=hero?1.28:Math.max(.62,Math.min(1.25,w/1080,h/630))
 const cx=hero?w*.73:w*.5,cy=h*.53
 const x=hero?480+Math.sin(time*.12)*52:p.x,y=hero?1440:p.y
 c.save();box(0,0,w,h,'#10232e')
 c.translate(cx+(p.ouch>.78?Math.sin(time*170)*5:0),cy);c.scale(zoom,zoom);c.translate(-x,-y)
 c.drawImage(tile,-200,-200)
 for(const a of streets)for(const b of streets){
  if(Math.abs(a-x)>w/zoom||Math.abs(b-y)>h/zoom)continue
  const color=Math.sin(time*.65+a+b)>0?'#5bffc6':'#ff614c'
  box(a+81,b+80,12,25,'#152433',4);dot(a+87,b+87,4,color);glow(a+87,b+87,21,color+'77')
  if(a<limit&&b<limit){
   const k=a+126+(time*26+b)%220
   dot(k,b+99,9,'#192636');dot(k,b+96,8,b%960?'#d45e81':'#eab955')
   dot(k+2,b+94,3,'#ffcc98')
  }
 }
 const path=route(p),goal=targets[p.stage]
 if(!hero){
  c.strokeStyle='#73fdfa99';c.lineWidth=5;c.setLineDash([13,14]);c.lineDashOffset=-time*30
  c.beginPath();c.moveTo(p.x,p.y);for(const j of path)c.lineTo(j.x,j.y);c.stroke();c.setLineDash([])
  glow(goal.x,goal.y,105,'#ffbe4166')
  c.beginPath();c.arc(goal.x,goal.y,83+Math.sin(time*4)*5,0,tau);c.strokeStyle='#ffc050';c.lineWidth=4;c.stroke()
  if(p.stage===0){
   for(let i=0;i<8;i++)dot(goal.x-75+i*19,goal.y+54+Math.sin(i)*9,36,'#268db577')
   vehicle(c,{x:goal.x+22,y:goal.y+48,type:1,a:0},time)
  }
  if(p.stage===2){
   box(goal.x-62,goal.y+33,124,38,'#556778',3)
   for(let i=0;i<7;i++)box(goal.x-60+i*20,goal.y+64,16,4,'#edebdb')
   dot(goal.x+29,goal.y+50,16,'#e8434c');dot(goal.x+29,goal.y+50,4,'#fff')
  }
  if(p.stage!==1)for(let i=0;i<(p.stage?2:3);i++){
   const f=1-progress,u=goal.x+(i-1)*19,v=goal.y+45
   dot(p.x+(u-p.x)*f,p.y+(v-p.y)*f,8,'#ff9763')
   dot(p.x+(u-p.x)*f,p.y+(v-p.y)*f-3,5,'#ffdeae')
  }
  box(goal.x-64,goal.y-80,128,25,'#ffbf51',6);text(p.stage===1?'INVESTIGATE':'RESCUE ZONE',goal.x,goal.y-63,'#152132')
 }
 for(const j of traffic(time===0?0:p.t))vehicle(c,j,time)
 vehicle(c,p.van||p,time,true)
 if(p.van){
  c.save();c.translate(p.x,p.y);c.rotate(p.a)
  box(-8,-10,16,20,'#f38333',4);box(-5,-10,3,20,'#faff9e')
  dot(3,0,8,'#fff');dot(7,0,5,'#29465c');c.restore()
 }
 if(p.horn){c.strokeStyle='#fff6';c.beginPath();c.arc(p.x,p.y,34+(1-p.horn)*80,0,tau);c.stroke()}
 c.restore()
 if(rain){
  c.strokeStyle='#c4eaff50';c.lineWidth=1;c.beginPath()
  for(let i=0;i<w/4;i++){
   const u=((i*137.31-time*125)%w+w)%w,v=(i*73.9+time*(495+i%5*59))%h
   c.moveTo(u,v);c.lineTo(u-4,v+15)
  }
  c.stroke()
 }
 if(!hero){
  if(mode==='map')box(0,0,w,h,'#040d18bb')
  drawMap(c,p,w,h,mode==='map',path)
  if(mode==='drive'&&distance(p,goal)>100){
   const theta=Math.atan2(path[0].y-p.y,path[0].x-p.x)
   c.save();c.translate(cx,cy);c.rotate(theta);c.translate(88,0)
   c.beginPath();c.moveTo(13,0);c.lineTo(-9,-10);c.lineTo(-4,0);c.lineTo(-9,10);c.fillStyle='#7affef';c.fill();c.restore()
  }
 }
}
