import React,{useState,useRef,useEffect} from 'react'
import {Radio,Play,Settings,Pause,Map as MapIcon,ArrowRight,ShieldCheck,Volume2,BookOpen,Cpu,X} from 'lucide-react'
import {spawn,toggleFoot,simulate,targets,distance,canAct,route} from './drive.mjs'
import {district,render} from './City'
import missions from './missions.json'

const calls=[missions[0].calls[0],missions[1].calls[0],missions[1].calls[1]]
const sites=['Clock tower • Indiranagar','School depot • Koramangala','Flat 12 • Shivajinagar']
const goals=['Reach the stranded bus','Investigate the bus report','Rescue the balcony callers']
const keys=[['W / S','Accelerate / brake & reverse'],['A / D','Steer left / right, even at rest'],['Space','Handbrake'],['F','Exit when stopped / return near van'],['E','Investigate or rescue while stopped'],['R / V','Radio / verify report'],['H','Horn to warn traffic'],['M / Esc','Map / pause']]
const instructions=<><p>Follow the turquoise line to the gold circle. Slow down before corners. Release the steering key near a straight road to align with it.</p>
 {keys.map(([key,action])=><div className="keyrow" key={key}><kbd>{key}</kbd>{action}</div>)}
 <p>Collisions cost 40 points. Blue puddles slow you down. A synthesized voice can be a real plea for help.</p></>

function createAudio(){
 const ctx=new AudioContext()
 const bus=ctx.createGain()
 bus.gain.value=.24;bus.connect(ctx.destination)
 const motor=ctx.createOscillator(),vol=ctx.createGain()
 motor.type='triangle';motor.connect(vol);vol.connect(bus);vol.gain.value=0;motor.start()
 function tone(freq,secs=.16,delay=0){
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
  osc.frequency.value=freq;osc.type='triangle';osc.connect(amp);amp.connect(bus)
  amp.gain.setValueAtTime(.58,t);amp.gain.exponentialRampToValueAtTime(.001,t+secs)
  osc.start(t);osc.stop(t+secs)
 }
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const noise=buffer.getChannelData(0)
 for(let i=0;i<noise.length;i++)noise[i]=(Math.random()-.5)*.065
 const ambience=ctx.createBufferSource()
 ambience.buffer=buffer;ambience.loop=true;ambience.connect(bus);ambience.start()
 return {tone,ctx,update:(speed,on)=>{bus.gain.value=on?.24:0;vol.gain.value=speed?.18:0;motor.frequency.value=59+speed*.39}}
}

function Prediction({device,api,id}){
 const [d,set]=useState(null)
 useEffect(()=>{api('analyze/'+id+'?device='+device).then(set).catch(()=>set(false))},[id,device])
 return <div className="prediction">
 <label><Cpu/> Experimental voice detector</label>
 <b>{d===null?'Analyzing call…':!d?'Offline · rely on evidence':d.margin>0?'Possible synthetic speech':d.margin<0?'Possible human speech':'Inconclusive'}</b>
 <p>Audio can mislead. A speech aid can report a real emergency. Check the facts.</p>
 {d&&<details><summary>Technical details · {d.device.join()} · {d.ms} ms</summary>
 <small>AASIST / OpenVINO · {d.environment} · Spoof margin {d.margin} · Prep {d.prep} ms. Uncalibrated, positive favors synthesis.</small></details>}
 </div>
}

function initial(stage=0){
 return {...spawn(stage),remaining:stage?135:95,spent:0,score:0,kits:2,verified:false,
  horn:0,toast:'',until:0,progress:0,incoming:true,success:false,reason:'',penalty:0}
}
export default function Field({Lab,device,selectDevice,Audio,api,classic}){
 const [mode,setMode]=useState('home'),[modal,show]=useState(''),[sound,mute]=useState(true),[rain,weather]=useState(true)
 const canvas=useRef(),unit=useRef(initial()),held=useRef(new Set()),audio=useRef(),control=useRef()
 const [,refresh]=useState(0)
 const p=unit.current,c=calls[p.stage],mission=p.stage?'False Alarm':'First Response'
 const redraw=()=>refresh(v=>v+1)
 function effect(n,secs,delay){if(sound)audio.current?.tone(n,secs,delay)}
 function go(next){
  held.current.clear()
  setMode(next)
 }
 function start(stage){
  if(!audio.current&&window.AudioContext)audio.current=createAudio()
  audio.current?.ctx.resume()
  unit.current=initial(stage);show('');go('radio');effect(780);effect(1020,.25,.12)
 }
 function notice(msg){
  p.toast=msg;p.until=p.t+2;redraw()
 }
 function verify(){
  if(!p.verified){
   p.verified=true;p.remaining-=8;p.spent+=8;effect(650)
   if(p.remaining<=0){finish(false,'Verification took the last seconds of your response window.');return}
  }
  go('radio');redraw()
 }
 function finish(success,reason){
  p.success=success;p.reason=reason
  if(success){p.score+=Math.ceil(p.remaining)*2;effect(640);effect(960,.5,.2)}
  else effect(130,.7)
  go('result')
 }
 function interact(){
  if(p.remaining<=0){finish(false,'Response window closed.');return}
  if(!canAct(p)){notice(distance(p,targets[p.stage])>=95?'Follow the turquoise line to the gold circle':'Use Space to stop');return}
  p.v=0;effect(470)
  go(p.stage===1?'inspect':'rescue')
 }
 function resolve(send){
  if(send){p.kits--;p.score-=180;p.remaining-=25;p.spent+=25;p.penalty=180}
  else p.score+=p.verified?260:160
  if(p.remaining<=0){finish(false,'No time left to reach the next caller.');return}
  if(p.van){Object.assign(p,p.van);p.van=null}
  p.stage=2;p.verified=false;p.incoming=true
  effect(820);effect(1030,.22,.15)
  go('radio')
 }
 function command(key){
  if(modal){if(key==='escape')show('');return}
  if(key==='escape'){
   if(mode==='pause')go('drive')
   else if(mode==='drive')go('pause')
   else if(mode==='map'||mode==='radio'&&!p.incoming)go('drive')
   else if(mode==='radio'||mode==='inspect')show('pause')
   return
  }
  if(mode==='map'&&key==='m'){go('drive');return}
  if(mode==='radio'){
   if(key==='v')verify()
   if(key==='r'||key==='e'){p.incoming=false;go('drive')}
   return
  }
  if(mode!=='drive')return
  if(key==='f'){notice(toggleFoot(p));return}
  if(key==='m')go('map')
  if(key==='e')interact()
  if(key==='h'&&!p.van){p.horn=1;effect(336,.6);effect(420,.6)}
  if(key==='r')go('radio')
  if(key==='v')verify()
 }
 control.current={mode,modal,rain,sound,command,finish}
 useEffect(()=>{
  const scene=district(),el=canvas.current,k=held.current
  let frame,prior=performance.now(),last=0,clock=0
  function resize(){el.width=el.clientWidth;el.height=el.clientHeight}
  resize()
  function draw(now){
   const dt=Math.min(.08,(now-prior)/1000);prior=now
   const g=control.current,o=unit.current
   const active=!g.modal&&g.mode==='drive'
   if(active||g.mode==='home'||g.mode==='rescue')clock+=dt
   if(active){
    const hits=o.hits
    const n=Math.max(1,Math.ceil(dt*90))
    for(let i=0;i<n;i++)simulate(o,k,dt/n)
    o.horn=Math.max(0,o.horn-dt)
    if(o.hits>hits){
     o.score-=40;o.toast='Collision  −40 pts';o.until=o.t+1.6
     if(g.sound)audio.current?.tone(95,.45)
    }
    o.spent+=dt;o.remaining-=dt
    if(o.remaining<=0)g.finish(false,'Response window closed before you reached the callers.')
   }else if(g.mode==='home')o.t+=dt
   else if(g.mode==='rescue'){
    o.progress=Math.min(1,o.progress+dt*.7)
    if(o.progress===1){
     o.kits--;o.score+=calls[o.stage].people*200+(o.verified?60:0)
     g.finish(true,calls[o.stage].people+' people brought to safety at '+calls[o.stage].place+'.')
    }
   }
   audio.current?.update(active?Math.abs(o.v):0,g.sound&&!g.modal&&g.mode!=='home'&&g.mode!=='pause')
   if(active){
    el.dataset.x=o.x.toFixed(1);el.dataset.y=o.y.toFixed(1);el.dataset.heading=o.a.toFixed(3)
   }
   render(el,scene,o,clock,g.mode,g.rain,o.progress)
   if(now-last>80&&active){redraw();last=now}
   frame=requestAnimationFrame(draw)
  }
  function keydown(e){
   const key=e.key.toLowerCase()
   if(e.altKey||e.ctrlKey||e.metaKey)return
   if(!['w','a','s','d','f',' ','r','v','e','h','m','escape'].includes(key))return
   if(key===' '&&control.current.mode!=='drive')return
   e.preventDefault()
   if(!e.repeat){k.add(key);control.current.command(key)}
  }
  const up=e=>k.delete(e.key.toLowerCase())
  function blur(){k.clear();if(control.current.mode==='drive')setMode('pause')}
  window.addEventListener('resize',resize);window.addEventListener('keydown',keydown);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
  frame=requestAnimationFrame(draw)
  return ()=>{cancelAnimationFrame(frame);audio.current?.ctx.close();window.removeEventListener('resize',resize);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)}
 },[])
 const driving=mode==='drive',near=distance(p,targets[p.stage])<95
 const path=route(p)
 const meters=Math.ceil(path.reduce((n,b,i)=>n+distance(path[i-1]||p,b),0)/3)
 const regular=mode==='home'
 const close=()=>{if(modal)show('');else go('drive')}
 const contact=mode==='radio'&&!modal
 const button=(char,name)=><button onClick={()=>command(char)}><kbd>{char.toUpperCase()}</kbd>{name}</button>
 return <div className={'field '+mode}>
 <canvas ref={canvas} aria-label="Bengaluru emergency driving game"/>
 {regular&&<section className="cover" inert={!!modal}>
 <label><Radio/> DISPATCH 112 &nbsp; / &nbsp; FIELD UNIT 01</label>
 <h1>BENGALURU<br/><em>EMERGENCY</em></h1>
 <p>Monsoon shift · Bengaluru, India</p>
 <p>One van. Conflicting calls. Follow the evidence and get people home.</p>
 <button className="launch" onClick={()=>show('missions')}><Play/> Play Bengaluru Emergency <ArrowRight/></button>
 <div className="options">
 <button onClick={()=>show('guide')}><BookOpen/>How to Play</button>
 <button onClick={classic}><Radio/>Classic Dispatcher Mode</button>
 <button onClick={()=>show('lab')}><Cpu/>Intel Performance Lab</button>
 <button onClick={()=>show('settings')}><Settings/>Settings</button>
 <button onClick={()=>show('credits')}>Credits</button>
 </div></section>}
 {driving&&<>
 <div className="dispatch"><label>0{p.stage?2:1} / {mission}</label><b>{goals[p.stage]}</b><small>{sites[p.stage]} · {meters} m</small>
 <div><strong className={p.remaining<20?'danger':''}>{Math.max(0,Math.ceil(p.remaining))} s</strong>　{p.score} pts　{p.kits} {p.kits===1?'kit':'kits'}</div></div>
 <div className="dash"><button onClick={()=>go('pause')} aria-label="Pause driving"><Pause/></button>
 {button('r','Radio')}{button('m','Map')}{button('h','Horn')}
 <b>{p.van?'On foot':Math.round(Math.abs(p.v)*.24)+' km/h'}</b></div>
 <div className="prompt">{p.t<p.until?p.toast:near?canAct(p)?p.stage===1?'E  ·  Investigate':'E  ·  Rescue':'Space  ·  Stop here':p.van?'On foot · Stay near van · F to enter':p.wet?'Standing water · reduced speed':'W accelerate · A / D steer · S reverse · Space brake'}</div>
 <div className="touch">{['a','d','w','s',' '].map((key,i)=><button key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);held.current.add(key)}} onLostPointerCapture={()=>held.current.delete(key)}>{['↶','↷','↑','↓','Brake'][i]}</button>)}{button('e','Act')}</div>
 {p.ouch>0&&<div className="crash"/>}</>}
 {mode==='map'&&<button className="prompt" onClick={close}><MapIcon/> M · Return to road　Red = closed　Blue = water</button>}
 {mode==='rescue'&&<div className="prompt">Bringing callers to safety…</div>}
 {(modal||['radio','pause','inspect','result'].includes(mode))&&<div className="veil">
 <section role="dialog" aria-modal="true" className="sheet" key={modal||mode}>
 {modal&&<button aria-label="Close" className="float-right" onClick={close}><X/></button>}
 {modal==='missions'&&<><label>Start a field shift</label><h2>Choose a mission</h2>
 <button className="mission" onClick={()=>start(0)}><b>01　First Response</b><small>95 s · Reach the bus and rescue three people</small></button>
 <button className="mission" onClick={()=>start(1)}><b>02　False Alarm</b><small>135 s · Investigate a report, then answer a second call</small></button>
 <h3>Driving school</h3>{instructions}</>}
 {modal==='guide'&&<><h2>How to Play</h2><p>Listen on the radio. Verify for 8 seconds or accept right away. The driving clock stops during radio and map use.</p>{instructions}</>}
 {modal==='settings'&&<><h2>Settings</h2><button onClick={()=>mute(!sound)}><Volume2/>Effects {sound?'on':'off'}</button><button onClick={()=>weather(!rain)}>Rain streaks {rain?'on':'off'}</button><p>Radio playback has its own play and pause control.</p></>}
 {modal==='credits'&&<><h2>Credits</h2><p>Dispatch 112 · Game for Good 2026</p><p>Original fictional Bengaluru district. AASIST by NAVER CLOVA, ONNX export by SpeechAntiSpoofingBenchmarks. Inference by OpenVINO.</p><p>Staged recordings and synthetic dialogue. This exercise cannot verify real emergencies.</p></>}
 {modal==='lab'&&<Lab {...{device,selectDevice}}/>}
 {contact&&<>
 <label><Radio/> {p.incoming?'Incoming call':'Radio log'} · {mission}</label><h2>{sites[p.stage]}</h2>
 {p.stage===2&&<p className="evidence">{p.penalty?'Empty depot. One kit wasted, −180 pts and −25 s.':'False report cleared. Your crew is available.'} New caller on the line.</p>}
 <Audio key={c.id} id={c.id} paused={false}/><blockquote>“{c.line}”</blockquote>
 <Prediction id={c.id} {...{device,api}}/>
 {p.verified&&<p className="evidence"><ShieldCheck/> {c.report}</p>}
 <p>{goals[p.stage]}. Follow the line, brake in the gold circle and press E.</p>
 <div className="flex gap-2 flex-wrap"><button className="launch" onClick={()=>command('r')}>{p.incoming?'Accept & drive':'Resume driving'} · R</button>
 <button disabled={p.verified} onClick={verify}>Verify · V (8 s)</button><button onClick={()=>show('pause')}>Pause</button></div></>}
 {!modal&&mode==='inspect'&&<><label>On scene / Koramangala</label><h2>Check the depot</h2><p>The yard is dry. Several buses are parked behind a locked gate. No passengers are visible.</p>
 {p.verified?<p className="evidence">{c.report}</p>:<button onClick={()=>{p.verified=true;p.remaining-=8;p.spent+=8;redraw()}}>Check school register · 8 s</button>}
 <button className="launch" onClick={()=>resolve(false)}>Clear false report</button><button onClick={()=>resolve(true)}>Deploy a rescue kit here</button></>}
 {(modal==='pause'||mode==='pause')&&<><h2>Shift paused</h2><button onClick={close}>Resume</button><button onClick={()=>start(p.stage?1:0)}>Restart mission</button><button onClick={()=>{show('');go('home')}}>Main menu</button></>}
 {!modal&&mode==='result'&&<><label>{mission} · {p.score} points</label><h2>{p.success?'Mission complete':'Mission failed'}</h2><p>{p.reason}</p>
 <p>{Math.ceil(p.spent)} s response · {p.hits} {p.hits===1?'collision':'collisions'} · {p.kits} {p.kits===1?'kit':'kits'} left</p>
 {p.success&&p.stage===0&&<button className="launch" onClick={()=>start(1)}>Next · False Alarm <ArrowRight/></button>}
 <button onClick={()=>start(p.stage?1:0)}>Restart mission</button><button onClick={()=>go('home')}>Main menu</button></>}
 </section></div>}
 </div>
}
