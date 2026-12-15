import * as T from 'three'

// Original faceted silhouettes. Each joint is one vertex-coloured mesh.
const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function joint(parent,x,y,z){
 const root=new T.Group()
 parent.add(root);root.position.set(x,y,z)
 const pos=[],rgb=[]
 function loft(color,rows,n=9){
  const c=new T.Color(color)
  let previous
  for(const [h,w,d,dx=0,dz=0] of rows){
   const ring=Array.from({length:n},(_,i)=>{
    const a=(i+.5)*2*Math.PI/n
    return [dx+w*Math.sin(a),h,dz+d*Math.cos(a)]
   })
   if(previous)for(let i=0;i<n;i++){
    const j=(i+1)%n
    for(const v of [previous[i],previous[j],ring[i],ring[i],previous[j],ring[j]]){
     pos.push(...v);rgb.push(c.r,c.g,c.b)
    }
   }
   previous=ring
  }
 }
 function oval(color,x,y,z,a,b,c){
  loft(color,[-1,-.6,0,.6,1].map(f=>[y+f*b,a*Math.sqrt(1-f*f),c*Math.sqrt(1-f*f),x,z]),8)
 }
 function build(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  root.add(new T.Mesh(geo,fabric))
  return root
 }
 return {loft,oval,build,root}
}
export function person(color,role='street',variant=0){
 const g=new T.Group(),rig=new T.Group()
 g.add(rig)
 const unit=role==='unit',sister=role==='sister',vendor=role==='vendor'
 const skin=['#a45f3e','#b57453','#8c5136','#c78b63'][variant%4]
 const hair='#251b23',pants=unit?'#1c334a':sister?'#28314f':'#2e3847'
 const tape='#faff9d',boots='#17202c',sleeve=unit?'#203750':color
 const body=joint(rig,0,.88,0)
 body.loft(pants,[[-.11,0,0],[-.075,.184,.139],[.08,.17,.131],[.1,0,0]])
 body.loft(color,[[sister?-.19:.012,.205,.154],[.14,.164,.126],[.36,.212,.151],[.47,.243,.119],[.513,.105,.092],[.515,0,0]])
 body.loft(skin,[[.49,.071,.066],[.62,.065,.065]])
 body.loft(sister?'#ffe19c':sleeve,[[.47,.125,.114],[.512,.109,.1],[.548,.094,.086]])
 if(unit){
  body.loft(boots,[[.035,.214,.16],[.11,.205,.158]])
  body.loft(tape,[[.17,.188,.14],[.211,.19,.146]])
  for(const side of [-1,1]){
   body.loft(tape,[[.195,.027,.135,side*.116],[.399,.028,.151,side*.155],[.47,.024,.122,side*.162]],6)
   body.oval(pants,.162*side,.067,.116,.059,.073,.055)
  }
  body.oval('#142d43',.18,.414,-.092,.045,.109,.052)
  body.oval('#eef6ee',0,.341,.143,.104,.089,.018)
  for(const [w,h] of [[.07,.017],[.017,.063]])body.loft('#e0432d',[[.34-h,w,.009,0,.165],[.34+h,w,.009,0,.165]],8)
 }else if(sister||vendor){
  const scarf=sister?'#ffbf5d':'#f0e3ce'
  body.loft(scarf,[[.365,.036,.035,-.15,-.091],[.462,.056,.052,.02,-.117],[.519,.085,.081,.09,-.042]])
  body.loft(scarf,[[.045,.054,.018,-.12,.135],[.479,.058,.029,-.13,.109]])
 }
 body.build()
 const head=joint(body.root,0,.54,0)
 head.loft(skin,[[0,.035,.044,0,-.045],[.036,.094,.101,0,-.031],[.126,.131,.129],[.224,.132,.129],[.282,.094,.11],[.307,0,0]],12)
 head.oval(skin,0,.119,-.127,.022,.032,.026)
 head.oval('#673531',0,.066,-.132,.032,.006,.006)
 for(const sign of [-1,1]){
  head.oval(skin,sign*.128,.136,.005,.023,.042,.027)
  head.oval(hair,sign*.053,.149,-.12,.013,.016,.009)
  head.oval(hair,sign*.054,.179,-.12,.033,.006,.009)
  if(sister)head.oval('#f6ce67',sign*.137,.09,.002,.014,.021,.014)
 }
 head.oval(hair,0,.216,.056,.153,.148,.119)
 head.oval(hair,-.031,.261,-.039,.134,.087,.127)
 if(sister){
  head.oval(hair,0,.12,.125,.146,.203,.096)
  head.oval(hair,0,variant===1?.29:.17,.191,.097,.093,.093)
  if(variant!==1)head.oval(hair,0,-.03,.171,.072,.173,.06)
 }else if(vendor)head.oval(hair,0,.092,-.127,.056,.014,.012)
 if(unit){
  head.loft('#ffba26',[[.19,.183,.197,0,-.017],[.222,.166,.176],[.31,.148,.143],[.372,.083,.09],[.38,0,0]],12)
  head.loft('#252d3c',[[.208,.179,.194],[.248,.173,.182]],12)
  head.oval('#fff8bc',0,.273,-.166,.075,.022,.012)
  head.oval('#ffdc61',0,.34,0,.046,.059,.133)
 }
 head.build()
 const limbs=[]
 for(const side of [-1,1]){
  const thigh=joint(rig,side*.102,.851,0),calf=joint(thigh.root,0,-.39,0)
  thigh.loft(pants,[[-.425,.077,.081],[-.29,.09,.096],[-.07,.108,.12],[.08,.082,.096]])
  calf.loft(pants,[[-.37,.056,.064],[-.19,.081,.086,0,.018],[0,.079,.081],[.045,.065,.071]])
  calf.loft(boots,[[-.46,.085,.146,0,-.044],[-.391,.084,.145,0,-.047],[-.327,.074,.08],[-.264,.072,.076]])
  if(unit)calf.loft(tape,[[-.263,.079,.09],[-.218,.082,.094]])
  const arm=joint(body.root,side*.219,.432,0),fore=joint(arm.root,0,-.289,0)
  arm.loft(sleeve,[[-.316,.061,.061],[-.169,.075,.084],[-.045,.09,.094],[.043,.065,.068],[.071,0,0]])
  fore.loft(unit?sleeve:skin,[[-.281,.044,.045],[-.125,.061,.061],[.018,.062,.064]])
  fore.oval(unit?boots:skin,0,-.307,-.008,.054,.088,.061)
  if(unit)fore.loft(tape,[[-.22,.059,.061],[-.18,.06,.062]])
  limbs.push({side,thigh:thigh.build(),calf:calf.build(),arm:arm.build(),fore:fore.build()})
 }
 g.userData={rig,body:body.root,head:head.root,limbs,stride:variant,weight:0}
 g.scale.setScalar(unit?1.055:sister?.94+variant*.026:.96+variant%4*.028)
 return g
}
export function animate(m,x,y,z,yaw,t,dt,speed=0,act=''){
 const u=m.userData,running=speed>3.9,climb=act==='climb'
 m.position.set(x,y,z)
 m.rotation.y+=Math.atan2(Math.sin(yaw-m.rotation.y),Math.cos(yaw-m.rotation.y))*(1-Math.exp(-dt*17))
 u.weight=T.MathUtils.damp(u.weight,speed||climb?1:0,12,dt)
 u.stride+=dt*(climb?6:running?13:8)
 const f=u.stride,w=u.weight,wave=Math.sin(f)*w
 u.rig.position.y=.007*Math.sin(t*2.7)+Math.abs(wave)*(running?.086:.044)
 u.body.rotation.set(running?-.18:-.04*w,wave*.12,.032*wave)
 u.head.rotation.y=.13*Math.sin(t*1.5+f*.1)*(1-w)
 u.head.rotation.x=act==='signal'?.26:.05*Math.sin(t*2.1)
 for(const {side,thigh,calf,arm,fore} of u.limbs){
  const s=side*wave,lift=Math.max(0,side*Math.cos(f))*w
  thigh.rotation.x=s*(running?.76:.49)+(climb?.54:.12)*lift
  calf.rotation.x=-.06-(running?1.14:.76)*lift
  arm.rotation.z=side*(.10+.055*w)
  arm.rotation.x=climb?2.41-s*.48:-s*(running?.8:.48)
  fore.rotation.x=climb?.48:.27+(running?.84:.23)*w
  if(act==='carry'&&side===1){arm.rotation.x=.14;fore.rotation.x=1.29}
  if(act==='signal'&&side<0){arm.rotation.x=2.36;fore.rotation.x=.46;arm.rotation.z=.26*Math.sin(t*6)}
 }
}
