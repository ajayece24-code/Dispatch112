import React from 'react'
export const places={'Indiranagar':[561,245],Ulsoor:[410,151],Koramangala:[424,470],Shivajinagar:[201,105],Domlur:[552,368],'Richmond Town':[168,364],'MG Road':[296,250]}
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const roads=['M-10 40 Q210 32 290 230 T735 410','M5 450L180 310 296 250 401 254 732 180','M32 600L209 389 231 290 187 101 133 -10','M513 -5L499 118 415 250 450 391 402 560','M-10 192L190 141 321 147 495 117 680 -22','M-30 347L170 363 293 349 399 401 722 340','M327 -10L341 150 294 249 292 348 239 552','M614 -5L581 143 604 315 550 371 624 570','M-40 520Q179 481 274 460 T710 520']
const river='M389 -70 C330 32 454 96 377 169 S491 235 366 317 S422 432 339 605'
export default function Map({calls=[],completed=[],select,active,time=0,hero=false}){
 return <svg viewBox="0 0 700 550" className="city" preserveAspectRatio={hero?'xMidYMid slice':'xMidYMid meet'}>
 <defs>
 {[0,1,2].map(i=><pattern key={i} id={'block'+i} width="92" height="66" patternUnits="userSpaceOnUse" patternTransform={'rotate('+[-16,21,8][i]+')'}>
 <rect width="92" height="66" fill="#243b4d"/>
 {Array.from({length:12},(_,k)=><rect key={k} x={2+k%4*22.5} y={2+Math.floor(k/4)*21} width="21" height="19" fill={['#0e2130','#132635','#11212e','#0c1b28','#152938'][k%5]} stroke="#0c1824" strokeWidth="2"/>)}
 </pattern>)}
 <pattern id="grid" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M0 70V0H70" fill="none" stroke="#88eaff" opacity=".17"/></pattern>
 <pattern id="stripe" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V7" stroke="#16d5ff" strokeWidth="2"/></pattern>
 </defs>
 <rect width="700" height="550" fill="url(#block0)"/><path d="M0 0H350L280 344 0 433Z" fill="url(#block1)"/><path d="M700 550H176L387 265 700 175Z" fill="url(#block2)"/>
 {roads.map(d=><path key={d} d={d} fill="none" stroke="#41586b" strokeWidth="4"/>)}
 {['#063957','#0a6688','url(#stripe)','#1dadcf','#064562'].map((color,i)=><path key={i} d={river} fill="none" stroke={color} opacity={[.6,.45,.38,1,1][i]} strokeWidth={[125+time*.5,92+time*.5,92+time*.5,38,35][i]}/>)}
 <rect width="700" height="550" fill="url(#grid)"/>
 {Object.entries(places).map(([name,[x,y]])=><text key={name} x={x} y={y+35} textAnchor="middle" fontSize="13" fontWeight="700" fill="#b2c9d9" stroke="#0c1924" strokeWidth="4" paintOrder="stroke">{name.toUpperCase()}</text>)}
 <path d="M230 300L296 250 404 254 562 245" stroke="#63eaff" strokeDasharray="6 6" fill="none" opacity={hero?1:0}/>
 <g transform="translate(230 300)" fill="#66eaff"><rect x="-13" y="-13" width="26" height="26" rx="5"/><path stroke="#04232b" strokeWidth="4" d="M-7 0H7M0 -7V7"/></g>
  {completed.map(c=>{
 const remaining=c.at+c.response+50-time
 if(remaining<=0)return null
 const [x,y]=places[c.place]
 const route='M230 300L'+x+' '+y
 return <g key={c.id} pointerEvents="none"><path d={route} stroke="#6ff3bc" strokeWidth="2" strokeDasharray="6 4"/>
 <g transform={'translate('+x+' '+y+')'}><circle r="13" fill="#6ff3bc"/><text textAnchor="middle" y="5" fontWeight="bold">{c.unit}</text>
 {!reduced()&&<animateTransform attributeName="transform" type="translate" from="230 300" to={x+' '+y} dur="1.5s" fill="freeze"/>}</g></g>
 })}
 {calls.map(c=>{const [x,y]=places[c.place],color=c.id===active?'#ff564f':'#ffbb50'
 return <g key={c.id} transform={'translate('+x+' '+y+')'} role={hero?undefined:"button"} aria-label={c.place} tabIndex={hero?undefined:0} onKeyDown={e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();select?.(c.id)}}} onClick={()=>select?.(c.id)} style={{cursor:hero?'default':'pointer'}} fill={color}>
 <circle r="21" opacity=".2">{!reduced()&&<animate attributeName="r" values="18;42;18" dur="3s" repeatCount="indefinite"/>}</circle>
 <circle r="15" stroke="white" strokeWidth="1.5"/><text textAnchor="middle" y="5" fill="#07121e" fontSize="16" fontWeight="900">{hero?'!':c.id}</text></g>})}
 </svg>
}
