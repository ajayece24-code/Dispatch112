import React,{useState as state,useEffect} from 'react'
import {RotateCcw} from 'lucide-react'
import {stats} from './engine.mjs'
import {BarChart,Bar,XAxis,LabelList,ResponsiveContainer} from 'recharts'
export default function Debrief({s,m,ai,begin,sources,next}){
 const a=stats(s),key='shift-'+m.name+'-'+ai
 const [other]=state(()=>JSON.parse(localStorage.getItem('shift-'+m.name+'-'+!ai)||'null'))
 useEffect(()=>localStorage.setItem(key,JSON.stringify(a)),[])
 return <main className="report"><label>Shift debrief / {m.name} / {ai?'Assisted':'Unassisted'}</label><h2>{a.score} points · {a.saved} lives rescued</h2>
 <p>Simulated results · {a.average??'—'} {a.average===null?'':'seconds'} average dispatch delay · {a.waste} unnecessary deployments</p>
 <div style={{height:145}}><ResponsiveContainer><BarChart margin={{top:24}} data={['saved','verified','missed','waste'].map(name=>({name,value:a[name]}))}><XAxis dataKey="name" stroke="#aac4d7"/><Bar dataKey="value" fill="#56dcde" barSize={32}><LabelList dataKey="value" position="top" fill="white"/></Bar></BarChart></ResponsiveContainer></div>
 {s.calls.map(c=><div className="row" key={c.id}><b>{c.place}</b><span>Story — {c.role} · {c.people?c.people+' at risk':'No rescue needed'}<br/><small>Recording · {sources[c.id]?.source||'unknown'}</small></span><span>{c.verify?'Checked · ':''}{c.result}</span></div>)}
 <p>Roles are fictional. Audio labels describe the recordings only. {other&&'Previous '+(ai?'unassisted':'assisted')+' run on this mission earned '+other.score+' points and saved '+other.saved+'.'}</p>
 <button className="primary" onClick={()=>begin(!ai)}>Replay {ai?'without':'with'} AI <RotateCcw/></button>{next&&<button className="mt-3" onClick={next}>Next mission →</button>}</main>
}

