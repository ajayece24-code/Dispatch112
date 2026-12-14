import React,{useState as state,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion} from 'framer-motion'
const Debrief=React.lazy(()=>import('./Debrief'))
import {Radio,ArrowRight,Ship,Pause,Play,PhoneIncoming,Cpu,MapPin,Clock,ShieldCheck,BookOpen,MessageCircle,RotateCcw,X,Waves,Check} from 'lucide-react'
import Map from './Map'
import Field from './Field'
const Rescue=React.lazy(()=>import('./Rescue.jsx'))
import missions from './missions.json'
import {act,pending,start,stats} from './engine.mjs'
import './style.css'

const pad=n=>String(n).padStart(2,'0')
const clock=t=>pad(Math.floor(t/60))+':'+pad(t%60)
async function api(path,method='GET'){
 const r=await fetch('/api/'+path,{method,signal:AbortSignal.timeout(path.startsWith('lab')?90000:20000)})
 const d=await r.json()
 if(!r.ok)throw Error(d.error)
 return d
}
function Lab({device,selectDevice}){
 const [info,show]=state(null)
 useEffect(()=>{
   let timer
   async function check(){
     try{
       const d=await api('status')
       show(d)
       if(d.gpu==='Verifying')timer=setTimeout(check,2000)
     }catch{show(false)}
   }
   check()
   return ()=>clearTimeout(timer)
 },[])
 const [data,set]=state(null)
 return <><h2>Intel Performance Lab</h2><p>Gameplay and Lab · GPU {info===false?'offline':info?.gpu||'checking…'}</p>
 <div className="flex gap-2">{['AUTO','CPU','GPU'].map(d=><button key={d} disabled={data==='busy'||(d==='GPU'&&info?.gpu!=='Verified')} aria-pressed={device===d} className={device===d?'selected':''} onClick={()=>{selectDevice(d);set(null)}}>{d}</button>)}</div>
 <p>Auto prefers verified Intel graphics. CPU takes over if needed.</p>
 <p>Call 01 · 3 warm-ups and 20 interleaved passes each. Median / p95 inference.</p>
 <details><summary>Recorded Windows results · i5-12450H</summary>
 <p>Call 01 / median and p95 in ms, three-runtime run</p>
 <p>ONNX CPU 103.63 / 145.28<br/>OpenVINO CPU 162.59 / 189.22<br/>OpenVINO UHD GPU 56.18 / 57.76</p>
 <p>Private Windows demo · 8/14 correct. Six of seven human voices flagged as synthetic. External sample · 8/20 correct. ASVspoof LA subset · 95/100 correct, 86 spoofs. Small samples, different domains. Always check context.</p></details>
 <button onClick={async()=>{set('busy');try{set(await api('lab?device='+device,'POST'))}catch{set('error')}}} disabled={data==='busy'}>Run benchmark <Cpu/></button>
 {data==='busy'?<p>Benchmarking…</p>:data==='error'?<p>Benchmark unavailable. Check the local API and model.</p>:data&&<><p>{data.environment} · {data.cpu} · Detected {data.devices.join(', ')}</p><h3>OpenVINO {data.device.join()} {data.openvino.toFixed(2)} / {data.openvinoP95.toFixed(2)} ms</h3><h3>ONNX Runtime {data.baseline.toFixed(2)} / {data.baselineP95.toFixed(2)} ms</h3><p>Maximum logit difference over 14 clips · {data.openvinoDelta.toExponential(2)}</p></>}</>
}
function Audio({id,paused}){
 const ref=useRef(),[bars,set]=state([]),[ratio,seek]=state(0),[playing,toggle]=state(false),[error,fail]=state(false)
 const url='/audio/'+id+'.wav'
 useEffect(()=>{
 if(!window.AudioContext)return
 const ctx=new AudioContext()
 fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
 const a=b.getChannelData(0),n=Math.floor(a.length/70)
 set(Array.from({length:70},(_,i)=>Math.max(...a.slice(i*n,i*n+n).map(Math.abs))))
 }).catch(()=>{}).finally(()=>ctx.close())
 },[])
 useEffect(()=>{if(paused)ref.current.pause()},[paused])
 return <div className="flex items-center gap-3 my-4"><audio ref={ref} src={url} onError={()=>fail(true)} onPlay={()=>toggle(true)} onPause={()=>toggle(false)} onTimeUpdate={e=>seek(e.target.currentTime/e.target.duration)}/>
 <button aria-label="Play or pause recording" disabled={error} onClick={()=>playing?ref.current.pause():ref.current.play().catch(()=>fail(true))}>{playing?<Pause/>:<Play/>}</button>
 {error?'Audio unavailable':<div className="wave">{bars.map((v,i)=><i key={i} style={{height:3+v*45,opacity:i/70<=ratio?1:.42}}/>)}</div>}</div>
}
function Analysis({id,device}){
 const [d,set]=state(null)
 useEffect(()=>{api('analyze/'+id+'?device='+device).then(set).catch(()=>set(false))},[])
 return <section className="analysis"><label><Cpu/> OpenVINO · AASIST</label>
 {d===null?'Analyzing waveform…':!d?'AI offline · use caller evidence':<>
 <h3>Spoof margin <strong>{d.margin>0?'+':''}{d.margin}</strong></h3>
 <small>{d.environment} · {d.device.join()} · {d.ms} ms inference · {d.prep} ms prep</small>
 <p>Experimental · Positive suggests synthetic speech. Human voices can score positive too. A synthetic voice can report a real emergency. Verify the facts.</p></>}</section>
}
function App(){
 const [premium,setPremium]=state(true)
 const [classic,setClassic]=state(false)
 const [device,selectDevice]=state('AUTO')
 const [index,choose]=state(0),[ai,assist]=state(true),[s,update]=state(null),[id,select]=state(1),[panel,show]=state(''),[round,reset]=state(0)
 const [sources,saveSources]=state({})
 useEffect(()=>{fetch('/audio/sources.json',{cache:'no-store'}).then(r=>r.json()).then(saveSources).catch(()=>{})},[])
 const human=Object.values(sources).filter(x=>x.source==='human').length
 const m=missions[index],q=s?pending(s):[],c=q.find(x=>x.id===id)||q[0],a=s&&stats(s)
 function begin(mode,mission=index){choose(mission);assist(mode);update(start(missions[mission]));select(missions[mission].calls[0].id);show('');reset(round+1)}
 function move(action){
 const next=act(s,c.id,action),list=pending(next)
 update(next)
 if(action==='hold')select(list.find(x=>x.id!==c.id)?.id||c.id)
 else if(!list.some(x=>x.id===c.id))select(list[0]?.id)
 }
 if(premium)return <React.Suspense fallback="Loading Bengaluru…"><Rescue {...{Lab,device,selectDevice,api}} exit={()=>setPremium(false)}/></React.Suspense>
 if(!classic)return <Field {...{device,selectDevice,Lab,Analysis,Audio,api}} classic={()=>setClassic(true)}/>
 return <>
 <header inert={!!panel}><b className="flex items-center gap-2"><Radio/> DISPATCH <em>112</em></b>
 {s?<><label>{m.name}</label><span><Clock/> {clock(s.time)} · {a.score} PTS</span><button onClick={()=>c?show('Pause'):update(null)}>{c?<><Pause/> Pause shift</>:'Main menu'}</button></>:<><button onClick={()=>setClassic(false)}>Field mode</button><button onClick={()=>show('Guide')}><BookOpen/> How to play</button><button onClick={()=>show('Lab')}><Cpu/> Intel Lab</button></>}</header>
 {!s?<main className="menu" inert={!!panel}>
 <div className="art"><Map hero calls={[m.calls[0],m.calls[1]]} active={m.calls[0].id}/></div>
 <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="intro">
 <label><span className="dot"/> Bengaluru &nbsp; / &nbsp; Flood simulation</label>
 <h1>DISPATCH <em>112</em><br/><span>HOAX HOUR</span></h1>
 <p>Every second counts. Not every voice can be trusted.</p><p className="briefing">Flood hoaxes divert scarce boats. Check the evidence. Protect real callers.</p>
 </motion.div>
 <div className="chooser"><label>Select mission</label><div className="choices">{missions.map((x,i)=><button key={i} className={index===i?'selected':''} aria-pressed={index===i} onClick={()=>choose(i)}><label>0{i+1} / {['Training','Intermediate','Expert'][i]} {index===i&&<Check/>}</label><h3>{x.name}</h3><small>{x.calls.length} calls · {x.units} rescue {x.units===1?'unit':'units'}</small></button>)}</div>
 <div className="flex items-center gap-3 flex-wrap"><button className="primary" onClick={()=>begin(ai)}>Start shift <ArrowRight/></button><button onClick={()=>assist(!ai)}><Cpu/> AI assistance {ai?'on':'off'}</button><small>Fictional exercise · {Object.keys(sources).length===14 ? human+' human / '+(14-human)+' synthetic voices' : 'Voice sources pending'}</small></div></div>
 </main>:!c?<React.Suspense fallback="Preparing debrief..."><Debrief key={round} {...{s,m,ai,begin,sources}} next={index<2?()=>begin(ai,index+1):null}/></React.Suspense>:
 <main className="console" inert={!!panel}>
 <aside><label><PhoneIncoming/> Call queue / {q.length}</label>
 {q.map(x=><button key={x.id} className={x===c?'selected':''} aria-pressed={x===c} onClick={()=>select(x.id)}><b>#{pad(x.id)} {x.place}</b><small>{x.until-s.time}s left</small></button>)}
 <label><Ship/> Rescue fleet</label>
 {s.fleet.map((t,i)=><p key={i}>Boat {pad(i+1)} <strong>{t>s.time?'Busy '+(t-s.time)+'s':'Ready'}</strong></p>)}
 <label>Incident feed</label><div aria-live="polite" className="event">{s.feed[0]}</div>{s.feed.slice(1,5).map((f,i)=><p key={i}>{f}</p>)}</aside>
 <article><label><MapPin/> Bengaluru / Sector 04</label><Map calls={q} completed={s.calls.filter(x=>x.unit)} time={s.time} select={select} active={c.id}/>
 <div className="flex justify-between"><label><Waves/> Flood extent +{Math.round(s.time*.25)} m</label><label>{a.saved} rescued</label></div></article>
 <section className="call"><motion.div key={round+'-'+c.id} initial={{opacity:.45}} animate={{opacity:1}}>
 <label>Incoming / {pad(c.id)} <em>{c.until-s.time}s remaining</em></label><h2>{c.place}</h2><progress aria-label="Response window" className={c.until-s.time<=20?'urgent':''} max={c.until-c.at} value={c.until-s.time}/>
 <Audio id={c.id} paused={!!panel}/><small>Fictional caller · Voice source revealed at debrief</small>
 <blockquote>“{c.line}”</blockquote>
 {c.ask&&<p>Caller — {c.detail}</p>}{c.verify&&<p>Field report — {c.report}</p>}
 {ai&&<Analysis id={c.id} device={device}/>}</motion.div>
 <div className="actions">
 <button className="primary" disabled={s.fleet.every(t=>t>s.time)} onClick={()=>move('dispatch')}><Ship/> Dispatch unit · 10s</button>
 <button disabled={c.ask} onClick={()=>move('ask')}><MessageCircle/> Ask · 10s</button><button disabled={c.verify} onClick={()=>move('verify')}><ShieldCheck/> Verify · 20s</button>
 <button onClick={()=>move('hold')}>Hold · 10s</button><button onClick={()=>move('dismiss')}>Dismiss · 10s</button></div></section>
 </main>}
 {panel&&<div className="overlay"><div className="dialog" role="dialog" aria-modal="true" aria-label={panel} onKeyDown={e=>{if(e.key==="Escape")show("")}}><button autoFocus className="float-right" aria-label="Close" onClick={()=>show('')}><X/></button>
 {panel==='Lab'?<Lab {...{device,selectDevice}}/>:panel==='Pause'?<><h2>Shift paused</h2><button onClick={()=>show('')}>Resume</button><button onClick={()=>begin(ai)}>Restart</button><button onClick={()=>{show('');update(null)}}>Main menu</button></>:<><h2>How to play</h2><p>Select a numbered call on the map or in the queue. Listen, read and decide before its window closes. Only actions advance time.</p><p>Ask for details or verify with a field team. Hold to rotate calls. Dispatch commits a boat for 50 seconds. Dismiss closes the case permanently.</p><p>Voice sources appear in the debrief. Each decision costs the time shown. The model hears the recording, never the story. An assistive voice may represent real danger.</p><p>+100 per life, +25 per correct dismissal, +15 per verified correct decision. Lose 100 per missed emergency or 50 per wasted trip.</p><button onClick={()=>show('')}>Understood</button></>}</div></div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)

