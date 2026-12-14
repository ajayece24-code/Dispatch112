import React,{useState,useEffect,useRef} from 'react'
import {Canvas} from '@react-three/fiber'
import {Radio,Play,ArrowRight,Pause,Volume2,VolumeX,ChevronRight} from 'lucide-react'
import Chase from './Chase'
import {fresh,goal,action,near,distance,notice,active,points,clamp} from './rescue.mjs'
import missions from './missions.json'

const call=missions[0].calls[2]
const objective={drive:'Park in the gold bay on the left',witness:'Speak to the fruit seller',kit:'Return to the van for equipment',deploy:'Bring the ladder to the yellow sheet',descend:'Stay with the sisters',escort:'Lead both sisters to the clinic'}
const interact={drive:'F  ·  Get out',witness:'E  ·  Ask the vendor',kit:'E  ·  Open equipment locker',deploy:'Hold E for 2 s  ·  Deploy ladder',escort:'E  ·  Hand over to clinic'}
function audio(){
 const ctx=new AudioContext(),gain=ctx.createGain()
 gain.connect(ctx.destination)
 const motor=ctx.createOscillator(),level=ctx.createGain()
 motor.type='triangle';motor.connect(level);level.connect(gain);motor.start();level.gain.value=0
 const clip=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=clip.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.09
 const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 noise.buffer=clip;noise.loop=true;filter.frequency.value=3800;noise.connect(filter);filter.connect(gain);noise.start()
 function tone(freq,delay=0){
  const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+delay
  osc.frequency.value=freq;osc.connect(vol);vol.connect(gain);vol.gain.setValueAtTime(.25,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.37);osc.start(t);osc.stop(t+.38)
 }
 let hit=0,phase=''
 return {ctx,tone,tick(p){
  gain.gain.value=p.mute||p.phase==='pause'||p.phase==='menu'?0:.38
  level.gain.value=p.phase==='drive'?.17:0
  motor.frequency.value=48+Math.abs(p.v)*4.1
  if(p.damage>hit)tone(98)
  if(phase!==p.phase&&p.phase==='safe'){tone(510);tone(760,.19)}
  hit=p.damage;phase=p.phase
 }}
}
class Guard extends React.Component{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 render(){return this.state.error?<div className="sheet"><h2>3D unavailable</h2><p>Enable hardware acceleration or open the 2D version.</p><button onClick={this.props.exit}>Open 2D game</button></div>:this.props.children}
}
export default function Rescue(props){
 return <Guard exit={props.exit}><Mission {...props}/></Guard>
}
function Mission({exit,Lab,device,selectDevice,api}){
 const game=useRef(fresh()),keys=useRef(new Set()),sfx=useRef(),radio=useRef(),command=useRef(),drag=useRef(null)
 const [,redraw]=useState(0),[analysis,set]=useState(null),[sound,enable]=useState(true)
 const update=()=>redraw(n=>n+1)
 const p=game.current,phase=p.phase,dest=goal(p),live=active(p),arrived=near(p)
 const setPhase=next=>{p.phase=next;keys.current.clear();update()}
 function start(){
  if(!sfx.current&&window.AudioContext)sfx.current=audio()
  sfx.current?.ctx.resume()
  const next=fresh()
  next.mute=!sound;next.phase='radio';next.reset=true
  game.current=next;keys.current.clear();set(null);update()
  api('analyze/3?device='+device).then(d=>{if(game.current===next)set(d)}).catch(()=>{if(game.current===next)set(false)})
 }
 function verify(){
  if(!p.verified){p.verified=true;p.left-=10;sfx.current?.tone(760);update()}
 }
 function pause(){
  if(live&&phase!=='descend'){p.returnTo=phase;setPhase('pause')}
  else if(phase==='pause')setPhase(p.returnTo)
 }
 command.current=key=>{
  if(key==='escape'){pause();return}
  if(phase==='log'&&key==='r'){setPhase(p.returnTo);return}
  if((phase==='radio'||phase==='log')&&key==='v')verify()
  if(phase==='radio'&&key==='r'&&p.listened&&analysis!==null)setPhase('drive')
  if(!live)return
  if(key==='h'){sfx.current?.tone(350);sfx.current?.tone(430)}
  if(key==='r'&&phase!=='descend'){p.returnTo=phase;setPhase('log');return}
  if(key==='v'&&!p.verified){verify();notice(p,'Neighbour confirms both residents · yellow sheet');return}
  if(key==='e'&&phase==='deploy'&&p.penalty&&near(p)){p.hold=0;setPhase('descend');return}
  action(p,key);update()
 }
 useEffect(()=>{
  function down(e){
   const k=e.key.toLowerCase()
   if(e.ctrlKey||e.metaKey||e.altKey||!['w','a','s','d','e','f','r','v','h',' ','escape'].includes(k))return
   if(active(game.current))e.preventDefault()
   if(!e.repeat){keys.current.add(k);command.current(k)}
  }
  const up=e=>keys.current.delete(e.key.toLowerCase())
  function blur(){keys.current.clear();if(active(game.current))command.current('escape')}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);sfx.current?.ctx.close()}
 },[])
 const title=phase==='menu'
 const dir=dest?Math.atan2(dest.x-p.x,dest.s-p.s):0
 function hint(){
  if(p.t<p.until)return p.msg
  if(phase==='drive'){
   if(arrived)return Math.abs(p.v)>.65?'Hold Space to stop':interact.drive
   if(p.s>164)return 'S  ·  Reverse into the bay'
   if(p.s>136)return 'Slow down · park on the left'
   if(p.s<60&&p.s>19)return 'Pass the barricade on the right'
   if(p.s>75&&p.s<111)return 'Move left of the second barricade'
   return 'W accelerate   ·   A / D steer   ·   S reverse   ·   Space brake'
  }
  if(phase==='descend')return 'Evacuating both residents…'
  if(phase==='deploy'&&p.penalty&&arrived)return 'E  ·  Signal the support crew'
  if(phase==='kit'&&!arrived&&p.s>p.van.s+2)return 'S to walk back · Approach the van'
  if(phase==='deploy'&&p.x< -6.58&&p.s<165)return 'D to step right around the fruit stall'
  return arrived?interact[phase]:'W / S forward & back   ·   A / D move sideways   ·   Follow the arrow'
 }
 return <div className="rescue3">
 <div className="view3" onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current!==null)p.look=clamp((e.clientX-drag.current)*.006,-1,1)}} onLostPointerCapture={()=>{drag.current=null;p.look=0}} onWheel={e=>{p.zoom=clamp(p.zoom+e.deltaY*.006,-1,3)}}>
 <Canvas dpr={[.7,1]} camera={{fov:56,near:.12,far:130}} gl={{antialias:true,powerPreference:'high-performance'}} fallback={<button onClick={exit}>WebGL unavailable · Open 2D game</button>}>
 <Chase {...{game,keys,update,sfx}}/>
 </Canvas></div>
 {title&&<div className="cover3">
 <label><Radio/> DISPATCH 112　/　BENGALURU</label>
 <h1>MONSOON<br/><em>RESCUE</em></h1>
 <h3>The yellow sheet</h3>
 <p>Two sisters. One disputed call. Reach Koramangala before the water cuts them off.</p>
 <button className="primary" onClick={start}><Play/> Start mission <ArrowRight/></button>
 <button onClick={()=>setPhase('lab')}>Intel Performance Lab</button>
 <button onClick={exit}>2D missions & classic dispatcher</button>
 <small>Keyboard · Headphones recommended</small>
 </div>}
 {live&&<>
 <div className="task3"><label>UNIT 03　/　{phase==='drive'?'KORAMANGALA':'ON SCENE'}</label>
 <b>{objective[phase]}</b>
 {dest&&<div><span style={{transform:'rotate('+dir+'rad)'}}>↑</span> {Math.round(distance(p,dest))} m　{phase==='drive'?Math.round(Math.abs(p.v)*3.6)+' km/h':'ON FOOT'}</div>}</div>
 <div className="timer3"><strong style={{color:p.left<30?'#ff715d':'#fff'}}>{Math.max(0,Math.ceil(p.left))} s</strong>　{5-p.damage}/5 integrity <button onClick={pause} aria-label="Pause"><Pause/></button></div>
 <div className="guide3"><b>{hint()}</b>
 {(phase==='descend'||phase==='deploy'&&arrived)&&<progress max={phase==='descend'?4:2} value={p.hold}/>}
 <small>R radio　·　Esc pause　·　Drag to look　·　Scroll to zoom</small></div>
 {p.impact>1&&<div className="crash"/>}</>}
 {!live&&!title&&<div className="overlay"><section className="sheet">
 {phase==='lab'&&<><button className="float-right" onClick={()=>setPhase('menu')}>Back</button><Lab {...{device,selectDevice}}/></>}
 {['radio','log'].includes(phase)&&<>
 <label><Radio/> Emergency radio　/　Koramangala</label>
 <h2>Two trapped upstairs</h2>
 <blockquote>“{call.line}”</blockquote>
 <audio controls autoPlay ref={radio} src="/audio/3.wav" onEnded={()=>{p.listened=true;update()}} onError={()=>{p.audioError=true;update()}}/>
 {!p.listened&&<button onClick={()=>{p.listened=true;update()}}>{p.audioError?'Audio unavailable · Use transcript':'Use transcript instead'}</button>}
 <div className="prediction"><label>Experimental · AASIST</label>
 <b>{analysis===null?'Analyzing the recording…':!analysis?'Offline · rely on field evidence':analysis.margin>0?'Possible synthetic speech':analysis.margin<0?'Possible human speech':'Inconclusive'}</b>
 <p>Voice origin cannot confirm a hoax. Human callers can be flagged too.</p>
 {analysis&&<details><summary>OpenVINO · {analysis.device.join()} · {analysis.ms} ms</summary><small>Uncalibrated spoof margin {analysis.margin} · preprocessing {analysis.prep} ms · {analysis.environment}</small></details>}</div>
 <p>Dispatch log says the building was cleared. The caller says two people remain.</p>
 {p.verified?<p className="evidence">{call.report} {call.detail}</p>:<button onClick={verify}>V · Verify with neighbour (10 s)</button>}
 <p>W to drive, A/D to steer, Space to brake. Park on the left and press F to get out.</p>
 <button disabled={!p.listened||analysis===null} className="primary" onClick={()=>setPhase(phase==='log'?p.returnTo:'drive')}>{phase==='log'?'Resume':'Respond'} · R <ChevronRight/></button>
 <button onClick={()=>setPhase('menu')}>Main menu</button></>}
 {phase==='report'&&<><label>Fruit seller · Eyewitness</label><h2>Which report do you trust?</h2><p>“The caretaker ticked every flat off his list. But I heard shouting above Sri Nivas just now. See the yellow cloth? The stairwell flooded.”</p>
 <p>{p.verified?'A neighbour independently confirmed two residents.':'The evacuation log still says everyone left.'}</p>
 <button className="primary" onClick={()=>setPhase('kit')}>Return to van for rescue gear</button>
 <button onClick={()=>setPhase('abandoned')}>Trust the log and close the call</button></>}
 {phase==='choose'&&<><label>Equipment locker</label><h2>Choose a rescue approach</h2><p>The balcony is reachable from the pavement. The stairwell is flooded. Carry the ladder and hold E to set it up, or spend 30 s and 90 points to have a crew set it up at your signal.</p>
 <button className="primary" onClick={()=>setPhase('deploy')}>Take the rescue ladder</button>
 <button onClick={()=>{p.penalty=90;p.left-=30;notice(p,'Support crew brought the ladder · −30 s');setPhase('deploy')}}>Wait for a second crew</button></>}
 {phase==='pause'&&<><h2>Mission paused</h2><p>{objective[p.returnTo]}. Follow the arrow to the next objective. On foot use WASD and E to interact.</p>
 <button className="primary" onClick={pause}>Resume</button>
 <button onClick={()=>{p.mute=sound;enable(!sound)}}>{sound?<Volume2/>:<VolumeX/>} Effects {sound?'on':'off'}</button></>}
 {['safe','failed','abandoned'].includes(phase)&&<>
 <label>Dispatch 112　/　Incident review</label>
 <h2>{phase==='safe'?'Both sisters safe':'Rescue unsuccessful'}</h2>
 <p>{phase==='safe'?'You brought both residents to the clinic. The evacuation list was wrong.':phase==='abandoned'?'The search ended too early. Two residents were still upstairs.':p.damage>=5?'The van could no longer respond.':'The water cut off access before the rescue was complete.'}</p>
 <h3>{points(p)} points · {Math.round(145-Math.max(0,p.left))} s</h3>
 <p>{p.damage} collisions · {p.verified?'Neighbour verified':'No radio verification'} · {p.penalty?'Support crew requested':'No extra crew'}</p>
 <p>The emergency was genuine. A voice score alone could never establish that.</p></>}
 {['safe','failed','abandoned','pause'].includes(phase)&&<><button onClick={start}>Restart mission</button><button onClick={()=>{game.current=fresh();update()}}>Main menu</button></>}
 </section></div>}
 </div>
}
